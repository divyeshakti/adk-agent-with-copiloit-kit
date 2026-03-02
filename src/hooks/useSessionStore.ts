import { create } from 'zustand';
import { processEvent } from '@/core/event-processor.ts';
import type { ADKEvent, MessageBlock, EventStreamStatus, ArtifactPartData } from '@/core/types.ts';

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

  /** Update a pending artifact part in-place with fetched content. */
  updateArtifact: (
    sessionId: string,
    artifactName: string,
    content: { mimeType: string; data: string; version?: number },
  ) => void;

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

  updateArtifact: (sessionId, artifactName, content) =>
    set((state) => {
      const session = state.sessions[sessionId];
      if (!session) return state;

      let anyBlockChanged = false;
      const updatedBlocks = session.blocks.map((block) => {
        if (block.authorType !== 'agent') return block;

        let blockChanged = false;
        const updatedParts = block.parts.map((part) => {
          if (
            part.type === 'artifact' &&
            (part.data as ArtifactPartData).name === artifactName &&
            (part.data as ArtifactPartData).pending
          ) {
            blockChanged = true;
            return {
              ...part,
              status: 'complete' as const,
              data: {
                ...(part.data as ArtifactPartData),
                mimeType: content.mimeType,
                data: content.data,
                version: content.version,
                pending: false,
              },
            };
          }
          return part;
        });

        if (blockChanged) {
          anyBlockChanged = true;
          return { ...block, parts: updatedParts };
        }
        return block;
      });

      if (!anyBlockChanged) return state;

      return {
        sessions: {
          ...state.sessions,
          [sessionId]: { ...session, blocks: updatedBlocks },
        },
      };
    }),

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
