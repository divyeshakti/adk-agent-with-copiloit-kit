import type { ADKEvent, EventStreamStatus } from './types.ts';

export type EventHandler = (event: ADKEvent) => void;
export type StatusHandler = (status: EventStreamStatus) => void;

/**
 * Parse an SSE text stream into individual event data strings.
 * Handles the `data:` prefix and double-newline delimiters.
 */
async function* parseSSE(
  reader: ReadableStreamDefaultReader<Uint8Array>,
): AsyncGenerator<string> {
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    // SSE events are separated by double newlines
    const parts = buffer.split('\n\n');
    // Keep the last part as it may be incomplete
    buffer = parts.pop() ?? '';

    for (const part of parts) {
      const trimmed = part.trim();
      if (!trimmed) continue;

      // Collect all `data:` lines in this event block
      const dataLines: string[] = [];
      for (const line of trimmed.split('\n')) {
        if (line.startsWith('data:')) {
          dataLines.push(line.slice(5).trimStart());
        }
        // Ignore `event:`, `id:`, `retry:` lines for now
      }

      if (dataLines.length > 0) {
        yield dataLines.join('\n');
      }
    }
  }

  // Process any remaining buffer
  if (buffer.trim()) {
    const dataLines: string[] = [];
    for (const line of buffer.trim().split('\n')) {
      if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart());
      }
    }
    if (dataLines.length > 0) {
      yield dataLines.join('\n');
    }
  }
}

/**
 * Send a message to the ADK /run_sse endpoint and stream back events.
 *
 * This uses fetch (not EventSource) because /run_sse is a POST endpoint.
 * Returns an AbortController so the caller can cancel the stream.
 */
export function streamFromADK(
  url: string,
  body: {
    app_name: string;
    user_id: string;
    session_id: string;
    new_message: {
      role: string;
      parts: Array<{ text?: string }>;
    };
  },
  onEvent: EventHandler,
  onStatus: StatusHandler,
): AbortController {
  const controller = new AbortController();

  onStatus('connecting');

  (async () => {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (!response.ok) {
        console.error('[adk-ui] SSE request failed:', response.status, response.statusText);
        onStatus('error');
        return;
      }

      if (!response.body) {
        console.error('[adk-ui] Response body is null');
        onStatus('error');
        return;
      }

      onStatus('connected');

      const reader = response.body.getReader();
      for await (const data of parseSSE(reader)) {
        if (controller.signal.aborted) break;

        // ADK sometimes sends "[DONE]" as a terminal signal
        if (data === '[DONE]') break;

        try {
          const event: ADKEvent = JSON.parse(data);
          onEvent(event);
        } catch {
          // Some SSE data may not be JSON (e.g. keep-alive pings)
          console.debug('[adk-ui] Skipping non-JSON SSE data:', data.slice(0, 100));
        }
      }

      onStatus('disconnected');
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        onStatus('disconnected');
      } else {
        console.error('[adk-ui] Stream error:', err);
        onStatus('error');
      }
    }
  })();

  return controller;
}

/**
 * Legacy: Connects to an SSE endpoint via EventSource (GET-based).
 * Kept for backward compatibility with plain SSE endpoints.
 */
export function connectEventStream(
  config: { url: string; headers?: Record<string, string> },
  onEvent: EventHandler,
  onStatus: StatusHandler,
): () => void {
  const { url, headers } = config;

  onStatus('connecting');

  const eventSource = new EventSource(url);

  eventSource.onopen = () => {
    onStatus('connected');
  };

  eventSource.onmessage = (messageEvent) => {
    try {
      const event: ADKEvent = JSON.parse(messageEvent.data);
      onEvent(event);
    } catch {
      console.warn('[adk-ui] Failed to parse event:', messageEvent.data);
    }
  };

  eventSource.onerror = () => {
    onStatus('error');
  };

  if (headers && Object.keys(headers).length > 0) {
    console.info(
      '[adk-ui] EventSource does not support custom headers. ' +
      'Consider using streamFromADK() for POST-based SSE.'
    );
  }

  return () => {
    eventSource.close();
    onStatus('disconnected');
  };
}
