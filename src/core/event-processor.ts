import type {
  ADKEvent,
  ADKEventPart,
  ADKEventActions,
  MessageBlock,
  RenderablePart,
  PartStatus,
  AgentTransferPartData,
  StateChangePartData,
  ToolCallPartData,
  ToolResultPartData,
} from './types.ts';

let partCounter = 0;
function nextPartId(): string {
  return `part-${++partCounter}`;
}

// ---------------------------------------------------------------------------
// ADK sends camelCase from both SSE and REST endpoints, but our internal types
// use snake_case. Normalize at the boundary so the rest of the processor works
// unchanged.
// ---------------------------------------------------------------------------

interface RawADKPart {
  text?: string;
  thought?: boolean;
  thoughtSignature?: string;
  // camelCase (from ADK wire format)
  functionCall?: { name: string; args: Record<string, unknown>; id?: string };
  functionResponse?: { name: string; response: unknown; id?: string };
  inlineData?: { mimeType: string; data: string };
  // snake_case (our internal / mock format)
  function_call?: { name: string; args: Record<string, unknown>; id?: string };
  function_response?: { name: string; response: unknown; id?: string };
  inline_data?: { mime_type: string; data: string };
}

interface RawADKActions {
  // camelCase
  stateDelta?: Record<string, unknown>;
  artifactDelta?: Record<string, unknown>;
  transferToAgent?: string;
  // snake_case
  state_delta?: Record<string, unknown>;
  artifact_delta?: Record<string, unknown>;
  transfer_to_agent?: string;
  escalate?: string | boolean;
  // ADK extras we ignore
  requestedAuthConfigs?: unknown;
  requestedToolConfirmations?: unknown;
}

interface RawADKEvent {
  id: string;
  author: string;
  content?: { role?: string; parts?: RawADKPart[] };
  partial?: boolean;
  actions?: RawADKActions;
  // camelCase
  invocationId?: string;
  // snake_case
  invocation_id?: string;
  timestamp?: number;
  // extra fields we pass through
  [key: string]: unknown;
}

function isNonEmpty(obj: Record<string, unknown> | undefined): boolean {
  return !!obj && Object.keys(obj).length > 0;
}

/**
 * Normalize a raw ADK event (which may use camelCase or snake_case) into our
 * internal ADKEvent format (snake_case). Handles both formats gracefully.
 */
export function normalizeADKEvent(raw: RawADKEvent): ADKEvent {
  const parts: ADKEventPart[] | undefined =
    raw.content?.parts?.map((p: RawADKPart) => {
      const normalized: ADKEventPart = {};

      if (p.text !== undefined) normalized.text = p.text;
      if (p.thought !== undefined) normalized.thought = p.thought;

      // function_call: prefer camelCase, fall back to snake_case
      const fc = p.functionCall ?? p.function_call;
      if (fc) normalized.function_call = fc;

      // function_response
      const fr = p.functionResponse ?? p.function_response;
      if (fr) normalized.function_response = fr;

      // inline_data
      const id = p.inlineData ?? p.inline_data;
      if (id) {
        normalized.inline_data = {
          mime_type: (id as { mimeType?: string; mime_type?: string }).mimeType ??
                     (id as { mime_type?: string }).mime_type ?? 'application/octet-stream',
          data: id.data,
        };
      }

      return normalized;
    });

  // Normalize actions
  let actions: ADKEventActions | undefined;
  if (raw.actions) {
    const a = raw.actions;
    const stateDelta = isNonEmpty(a.stateDelta) ? a.stateDelta
                     : isNonEmpty(a.state_delta) ? a.state_delta
                     : undefined;
    const rawArtifactDelta = isNonEmpty(a.artifactDelta) ? a.artifactDelta
                           : isNonEmpty(a.artifact_delta) ? a.artifact_delta
                           : undefined;
    // ADK returns artifactDelta in two formats:
    // 1. Streaming: { "filename": versionNumber } — a name→version map
    // 2. Synthetic (restore/mock): { name, mimeType, data } — full content
    // Pass both through; the event processor handles each format.
    const artifactDelta = rawArtifactDelta;
    const transferToAgent = a.transferToAgent ?? a.transfer_to_agent;

    if (stateDelta || artifactDelta || transferToAgent || a.escalate) {
      actions = {};
      if (stateDelta) actions.state_delta = stateDelta;
      if (artifactDelta) actions.artifact_delta = artifactDelta;
      if (transferToAgent) actions.transfer_to_agent = transferToAgent;
      if (a.escalate) actions.escalate = a.escalate;
    }
  }

  return {
    id: raw.id,
    author: raw.author,
    content: parts ? { role: raw.content?.role, parts } : raw.content as ADKEvent['content'],
    partial: raw.partial,
    actions,
    invocation_id: raw.invocationId ?? raw.invocation_id,
    timestamp: raw.timestamp,
  };
}

function processEventParts(event: ADKEvent): RenderablePart[] {
  const parts: RenderablePart[] = [];
  const status: PartStatus = event.partial ? 'streaming' : 'complete';

  // Process content parts
  if (event.content?.parts) {
    for (const part of event.content.parts) {
      if (part.thought && part.text) {
        parts.push({
          id: nextPartId(),
          type: 'thought',
          data: { text: part.text },
          status,
        });
      } else if (part.text) {
        parts.push({
          id: nextPartId(),
          type: 'text',
          data: { text: part.text },
          status,
        });
      }

      if (part.function_call) {
        parts.push({
          id: part.function_call.id ?? nextPartId(),
          type: 'tool_call',
          data: {
            toolName: part.function_call.name,
            args: part.function_call.args,
            callId: part.function_call.id,
            startedAt: event.timestamp ?? Date.now(),
          },
          status,
        });
      }

      if (part.function_response) {
        const response = part.function_response.response;
        const isError =
          typeof response === 'object' &&
          response !== null &&
          'error' in response;
        parts.push({
          id: part.function_response.id ?? nextPartId(),
          type: 'tool_result',
          data: {
            toolName: part.function_response.name,
            result: part.function_response.response,
            callId: part.function_response.id,
            isError,
          },
          status: isError ? 'error' : status,
        });
      }

      if (part.inline_data) {
        parts.push({
          id: nextPartId(),
          type: 'artifact',
          data: {
            name: 'inline_data',
            mimeType: part.inline_data.mime_type,
            data: part.inline_data.data,
          },
          status,
        });
      }
    }
  }

  // Process action-based parts
  if (event.actions) {
    if (event.actions.transfer_to_agent) {
      const transferData: AgentTransferPartData = {
        fromAgent: event.author,
        toAgent: event.actions.transfer_to_agent,
      };
      parts.push({
        id: nextPartId(),
        type: 'agent_transfer',
        data: transferData,
        status: 'complete',
      });
    }

    if (event.actions.state_delta) {
      const stateData: StateChangePartData = {
        delta: event.actions.state_delta,
      };
      parts.push({
        id: nextPartId(),
        type: 'state_change',
        data: stateData,
        status: 'complete',
      });
    }

    if (event.actions.artifact_delta) {
      const delta = event.actions.artifact_delta;
      // Full artifact (synthetic restore events or mock): { name, mimeType, data }
      if ('name' in delta && typeof delta.name === 'string') {
        parts.push({
          id: nextPartId(),
          type: 'artifact',
          data: {
            name: delta.name as string,
            mimeType: delta.mimeType as string | undefined,
            data: delta.data,
            version: delta.version as number | undefined,
          },
          status: 'complete',
        });
      } else {
        // Streaming format: { "filename": versionNumber, ... }
        // Create a pending artifact part for each entry so the UI knows
        // an artifact was produced. The actual content will be fetched
        // after the stream completes.
        for (const [name, version] of Object.entries(delta)) {
          parts.push({
            id: nextPartId(),
            type: 'artifact',
            data: {
              name,
              version: typeof version === 'number' ? version : undefined,
              data: null, // content not yet available
              pending: true,
            },
            status: 'streaming',
          });
        }
      }
    }
  }

  return parts;
}

/**
 * Converts a raw ADK event into parts and either appends to an existing
 * message block (if the author and invocation match) or creates a new one.
 *
 * Returns a new array — does not mutate the input.
 */
export function processEvent(
  blocks: MessageBlock[],
  rawEvent: ADKEvent,
): MessageBlock[] {
  // Normalize camelCase ADK wire format to our internal snake_case
  const event = normalizeADKEvent(rawEvent as unknown as RawADKEvent);
  const parts = processEventParts(event);
  if (parts.length === 0) return blocks;

  const newBlocks = [...blocks];
  const lastBlock = newBlocks[newBlocks.length - 1];

  const isStreaming = event.partial === true;
  const authorType = event.author === 'user' ? 'user' : 'agent';

  // Append to existing block if same author + invocation and still streaming
  if (
    lastBlock &&
    lastBlock.author === event.author &&
    lastBlock.invocationId === (event.invocation_id ?? '') &&
    lastBlock.isStreaming
  ) {
    // For streaming text, merge into the last text part of the same type
    if (isStreaming && parts.length === 1 && (parts[0].type === 'text' || parts[0].type === 'thought')) {
      const existingPart = [...lastBlock.parts].reverse().find(p => p.type === parts[0].type);
      if (existingPart && existingPart.status === 'streaming') {
        const existingData = existingPart.data as { text: string };
        const newData = parts[0].data as { text: string };
        const updatedParts = lastBlock.parts.map(p =>
          p.id === existingPart.id
            ? { ...p, data: { text: existingData.text + newData.text } }
            : p
        );
        newBlocks[newBlocks.length - 1] = {
          ...lastBlock,
          parts: updatedParts,
          isStreaming,
        };
        return newBlocks;
      }
    }

    // Otherwise, finalize previous streaming parts and append new
    const updatedParts = lastBlock.parts.map(p =>
      p.status === 'streaming' && !isStreaming ? { ...p, status: 'complete' as const } : p
    );
    newBlocks[newBlocks.length - 1] = {
      ...lastBlock,
      parts: [...updatedParts, ...parts],
      isStreaming,
    };
    return newBlocks;
  }

  // Create a new message block
  const block: MessageBlock = {
    id: event.id,
    author: event.author,
    authorType,
    timestamp: event.timestamp ?? Date.now(),
    invocationId: event.invocation_id ?? '',
    parts,
    isStreaming,
  };

  const result = [...newBlocks, block];
  return computeToolElapsedTimes(result);
}

/**
 * For every tool_result with a callId, find the matching tool_call
 * and compute elapsedMs if not already set.
 */
function computeToolElapsedTimes(blocks: MessageBlock[]): MessageBlock[] {
  // Collect all tool_call parts with their startedAt
  const callTimestamps = new Map<string, number>();
  for (const block of blocks) {
    for (const part of block.parts) {
      if (part.type === 'tool_call') {
        const data = part.data as ToolCallPartData;
        if (data.callId && data.startedAt) {
          callTimestamps.set(data.callId, data.startedAt);
        }
      }
    }
  }

  // Patch tool_result parts that lack elapsedMs
  let changed = false;
  const patched = blocks.map((block) => {
    let blockChanged = false;
    const patchedParts = block.parts.map((part) => {
      if (part.type === 'tool_result') {
        const data = part.data as ToolResultPartData;
        if (data.callId && data.elapsedMs === undefined) {
          const startedAt = callTimestamps.get(data.callId);
          if (startedAt) {
            blockChanged = true;
            return {
              ...part,
              data: { ...data, elapsedMs: (block.timestamp || Date.now()) - startedAt },
            };
          }
        }
      }
      return part;
    });
    if (blockChanged) {
      changed = true;
      return { ...block, parts: patchedParts };
    }
    return block;
  });

  return changed ? patched : blocks;
}
