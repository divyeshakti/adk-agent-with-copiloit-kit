import type {
  ADKEvent,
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
      parts.push({
        id: nextPartId(),
        type: 'artifact_update',
        data: event.actions.artifact_delta,
        status: 'complete',
      });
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
  event: ADKEvent,
): MessageBlock[] {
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
