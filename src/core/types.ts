import type { ComponentType } from 'react';

// ---------------------------------------------------------------------------
// ADK Raw Event Types (what arrives from the wire)
// ---------------------------------------------------------------------------

export interface ADKEventPart {
  text?: string;
  thought?: boolean;
  function_call?: {
    name: string;
    args: Record<string, unknown>;
    id?: string;
  };
  function_response?: {
    name: string;
    response: unknown;
    id?: string;
  };
  inline_data?: {
    mime_type: string;
    data: string; // base64
  };
}

export interface ADKEventActions {
  state_delta?: Record<string, unknown>;
  artifact_delta?: Record<string, unknown>;
  transfer_to_agent?: string;
  escalate?: string | boolean;
}

export interface ADKEvent {
  id: string;
  author: string;
  content?: {
    role?: string;
    parts?: ADKEventPart[];
  };
  partial?: boolean;
  actions?: ADKEventActions;
  invocation_id?: string;
  timestamp?: number;
}

// ---------------------------------------------------------------------------
// Processed / Renderable Types (what the UI consumes)
// ---------------------------------------------------------------------------

export type ContentPartType =
  | 'text'
  | 'thought'
  | 'tool_call'
  | 'tool_result'
  | 'artifact'
  | 'artifact_update'
  | 'agent_transfer'
  | 'state_change'
  | 'error'
  | 'progress'
  | (string & {}); // open for extension while keeping autocomplete

export type PartStatus = 'streaming' | 'complete' | 'error';

export interface RenderablePart {
  id: string;
  type: ContentPartType;
  data: unknown;
  status: PartStatus;
}

export interface MessageBlock {
  id: string;
  author: string;
  authorType: 'user' | 'agent';
  timestamp: number;
  invocationId: string;
  parts: RenderablePart[];
  isStreaming: boolean;
  metadata?: Record<string, unknown>;
}

// ---------------------------------------------------------------------------
// Renderer contract
// ---------------------------------------------------------------------------

export interface UserAction {
  type: string;
  payload?: unknown;
}

export interface RendererProps<T = unknown> {
  part: RenderablePart;
  data: T;
  isStreaming: boolean;
  onAction?: (action: UserAction) => void;
}

export type RendererComponent<T = unknown> = ComponentType<RendererProps<T>>;

// ---------------------------------------------------------------------------
// Event stream
// ---------------------------------------------------------------------------

export type EventStreamStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export interface EventStreamConfig {
  url: string;
  sessionId?: string;
  headers?: Record<string, string>;
}

// ---------------------------------------------------------------------------
// Text-specific data shapes
// ---------------------------------------------------------------------------

export interface TextPartData {
  text: string;
}

export interface ThoughtPartData {
  text: string;
}

export interface ToolCallPartData {
  toolName: string;
  args: Record<string, unknown>;
  callId?: string;
  startedAt?: number;
}

export interface ToolResultPartData {
  toolName: string;
  result: unknown;
  callId?: string;
  isError?: boolean;
  elapsedMs?: number;
}

export interface ArtifactPartData {
  name: string;
  mimeType?: string;
  data: unknown;
  version?: number;
  /** True when artifact metadata arrived via streaming but content hasn't been fetched yet. */
  pending?: boolean;
}

export interface AgentTransferPartData {
  fromAgent: string;
  toAgent: string;
  reason?: string;
}

export interface StateChangePartData {
  delta: Record<string, unknown>;
}
