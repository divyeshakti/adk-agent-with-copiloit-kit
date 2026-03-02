import { useMemo } from 'react';
import { useSessionRawEvents } from './useSessionStore.ts';
import { useEventStreamStore } from './useEventStream.ts';
import type { ADKEvent } from '@/core/types.ts';

function deriveState(rawEvents: ADKEvent[]): Record<string, unknown> {
  const state: Record<string, unknown> = {};
  for (const event of rawEvents) {
    if (event.actions?.state_delta) {
      Object.assign(state, event.actions.state_delta);
    }
  }
  return state;
}

/**
 * Derives the current ADK session state by replaying all `state_delta` actions.
 * Read-only from the UI's perspective.
 *
 * When a `sessionId` is provided, reads from the session-keyed store.
 * Otherwise falls back to the global event stream store (legacy).
 */
export function useSessionState(sessionId?: string): Record<string, unknown> {
  const sessionEvents = useSessionRawEvents(sessionId);
  const globalEvents = useEventStreamStore((s) => s.rawEvents);

  const rawEvents = sessionId ? sessionEvents : globalEvents;

  return useMemo(() => deriveState(rawEvents), [rawEvents]);
}
