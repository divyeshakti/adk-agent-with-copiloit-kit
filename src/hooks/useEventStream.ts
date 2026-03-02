import { useCallback, useRef } from 'react';
import { create } from 'zustand';
import { processEvent } from '@/core/event-processor.ts';
import { streamFromADK } from '@/core/stream.ts';
import { getRunSSEUrl, buildRunSSEBody } from '@/core/adk-client.ts';
import type { ADKEvent, MessageBlock, EventStreamStatus } from '@/core/types.ts';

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
 * Connection config for an ADK agent.
 */
export interface ADKConnectionConfig {
  appName: string;
  userId: string;
  sessionId: string;
  baseUrl?: string; // defaults to /api
}

/**
 * Hook for interacting with an ADK agent via the /run_sse endpoint.
 *
 * Provides `sendMessage(text)` which POSTs to the ADK API server
 * and streams events into the Zustand store.
 */
export function useADKStream(config: ADKConnectionConfig | null) {
  const pushEvent = useEventStreamStore((s) => s.pushEvent);
  const setStatus = useEventStreamStore((s) => s.setStatus);
  const abortRef = useRef<AbortController | null>(null);

  const sendMessage = useCallback(
    (text: string) => {
      if (!config) return;

      // Cancel any in-flight stream
      abortRef.current?.abort();

      const { appName, userId, sessionId, baseUrl } = config;

      // Push the user message into the store immediately for instant display
      const userEvent: ADKEvent = {
        id: `user-${Date.now()}`,
        author: 'user',
        content: { role: 'user', parts: [{ text }] },
        invocation_id: `inv-${Date.now()}`,
        timestamp: Date.now(),
      };
      pushEvent(userEvent);

      // Stream agent response via POST /run_sse
      const url = getRunSSEUrl(baseUrl);
      const body = buildRunSSEBody(appName, userId, sessionId, text);

      abortRef.current = streamFromADK(url, body, pushEvent, setStatus);
    },
    [config, pushEvent, setStatus],
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  return {
    blocks: useEventStreamStore((s) => s.blocks),
    status: useEventStreamStore((s) => s.status),
    rawEvents: useEventStreamStore((s) => s.rawEvents),
    sendMessage,
    cancel,
    reset: useEventStreamStore((s) => s.reset),
    pushEvent,
  };
}

/**
 * Legacy hook — kept for backward compatibility.
 * For ADK integration, prefer useADKStream.
 */
export function useEventStream(_config: { url: string } | null) {
  const pushEvent = useEventStreamStore((s) => s.pushEvent);
  const setStatus = useEventStreamStore((s) => s.setStatus);

  return {
    blocks: useEventStreamStore((s) => s.blocks),
    status: useEventStreamStore((s) => s.status),
    rawEvents: useEventStreamStore((s) => s.rawEvents),
    disconnect: () => setStatus('disconnected'),
    reset: useEventStreamStore((s) => s.reset),
    pushEvent,
  };
}
