import { useMemo } from 'react';
import { useEventStreamStore } from './useEventStream.ts';
import type { ADKEvent } from '@/core/types.ts';

/**
 * Derives the current ADK session state by replaying all `state_delta` actions.
 * Read-only from the UI's perspective.
 */
export function useSessionState(): Record<string, unknown> {
  const rawEvents = useEventStreamStore((s) => s.rawEvents);

  return useMemo(() => {
    const state: Record<string, unknown> = {};
    for (const event of rawEvents as ADKEvent[]) {
      if (event.actions?.state_delta) {
        Object.assign(state, event.actions.state_delta);
      }
    }
    return state;
  }, [rawEvents]);
}
