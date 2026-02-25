import { useEffect, useCallback, useRef } from 'react';
import { create } from 'zustand';
import { processEvent } from '@/core/event-processor.ts';
import { connectEventStream } from '@/core/stream.ts';
import type { ADKEvent, MessageBlock, EventStreamConfig, EventStreamStatus } from '@/core/types.ts';

interface EventStreamState {
  blocks: MessageBlock[];
  status: EventStreamStatus;
  rawEvents: ADKEvent[];
  pushEvent: (event: ADKEvent) => void;
  setStatus: (status: EventStreamStatus) => void;
  reset: () => void;
}

export const useEventStreamStore = create<EventStreamState>((set) => ({
  blocks: [],
  status: 'disconnected',
  rawEvents: [],
  pushEvent: (event) =>
    set((state) => ({
      blocks: processEvent(state.blocks, event),
      rawEvents: [...state.rawEvents, event],
    })),
  setStatus: (status) => set({ status }),
  reset: () => set({ blocks: [], rawEvents: [], status: 'disconnected' }),
}));

/**
 * Connects to an ADK event stream and populates the store.
 * Pass `config` to connect; pass `null` to stay disconnected.
 */
export function useEventStream(config: EventStreamConfig | null) {
  const pushEvent = useEventStreamStore((s) => s.pushEvent);
  const setStatus = useEventStreamStore((s) => s.setStatus);
  const cleanupRef = useRef<(() => void) | null>(null);

  const disconnect = useCallback(() => {
    cleanupRef.current?.();
    cleanupRef.current = null;
  }, []);

  useEffect(() => {
    if (!config) {
      disconnect();
      return;
    }

    cleanupRef.current = connectEventStream(config, pushEvent, setStatus);
    return disconnect;
  }, [config, pushEvent, setStatus, disconnect]);

  return {
    blocks: useEventStreamStore((s) => s.blocks),
    status: useEventStreamStore((s) => s.status),
    rawEvents: useEventStreamStore((s) => s.rawEvents),
    disconnect,
    reset: useEventStreamStore((s) => s.reset),
    pushEvent,
  };
}
