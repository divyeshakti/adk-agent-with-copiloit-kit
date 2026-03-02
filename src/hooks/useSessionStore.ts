import { create } from 'zustand';
import { processEvent } from '@/core/event-processor.ts';
import type { ADKEvent, MessageBlock, EventStreamStatus } from '@/core/types.ts';

interface SessionData {
  blocks: MessageBlock[];
  rawEvents: ADKEvent[];
  status: EventStreamStatus;
}

function createEmptySession(): SessionData {
  return { blocks: [], rawEvents: [], status: 'disconnected' };
}

interface SessionStoreState {
  sessions: Record<string, SessionData>;

  /** Initialize a session slot (no-op if already exists). */
  initSession: (sessionId: string) => void;

  /** Push a raw ADK event into a session, re-processing blocks. */
  pushEvent: (sessionId: string, event: ADKEvent) => void;

  /** Update connection status for a session. */
  setStatus: (sessionId: string, status: EventStreamStatus) => void;

  /** Clear a session's data. */
  resetSession: (sessionId: string) => void;

  /** Get a session's data (returns empty defaults if not found). */
  getSession: (sessionId: string) => SessionData;
}

export const useSessionStore = create<SessionStoreState>((set, get) => ({
  sessions: {},

  initSession: (sessionId) =>
    set((state) => {
      if (state.sessions[sessionId]) return state;
      return {
        sessions: {
          ...state.sessions,
          [sessionId]: createEmptySession(),
        },
      };
    }),

  pushEvent: (sessionId, event) =>
    set((state) => {
      const session = state.sessions[sessionId] ?? createEmptySession();
      return {
        sessions: {
          ...state.sessions,
          [sessionId]: {
            ...session,
            blocks: processEvent(session.blocks, event),
            rawEvents: [...session.rawEvents, event],
          },
        },
      };
    }),

  setStatus: (sessionId, status) =>
    set((state) => {
      const session = state.sessions[sessionId] ?? createEmptySession();
      return {
        sessions: {
          ...state.sessions,
          [sessionId]: { ...session, status },
        },
      };
    }),

  resetSession: (sessionId) =>
    set((state) => ({
      sessions: {
        ...state.sessions,
        [sessionId]: createEmptySession(),
      },
    })),

  getSession: (sessionId) => {
    return get().sessions[sessionId] ?? createEmptySession();
  },
}));

/** Selector hook: get blocks for a specific session. */
export function useSessionBlocks(sessionId: string | undefined): MessageBlock[] {
  return useSessionStore(
    (s) => (sessionId ? s.sessions[sessionId]?.blocks : undefined) ?? [],
  );
}

/** Selector hook: get raw events for a specific session. */
export function useSessionRawEvents(sessionId: string | undefined): ADKEvent[] {
  return useSessionStore(
    (s) => (sessionId ? s.sessions[sessionId]?.rawEvents : undefined) ?? [],
  );
}

/** Selector hook: get status for a specific session. */
export function useSessionStatus(sessionId: string | undefined): EventStreamStatus {
  return useSessionStore(
    (s) => (sessionId ? s.sessions[sessionId]?.status : undefined) ?? 'disconnected',
  );
}
