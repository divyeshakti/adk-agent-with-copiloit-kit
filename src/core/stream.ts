import type { ADKEvent, EventStreamConfig, EventStreamStatus } from './types.ts';

export type EventHandler = (event: ADKEvent) => void;
export type StatusHandler = (status: EventStreamStatus) => void;

/**
 * Connects to an ADK streaming endpoint via SSE.
 * Returns a cleanup function to close the connection.
 */
export function connectEventStream(
  config: EventStreamConfig,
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

  // Log headers config (EventSource doesn't support custom headers natively;
  // in production you'd use fetch-based SSE or pass auth via query params)
  if (headers && Object.keys(headers).length > 0) {
    console.info(
      '[adk-ui] EventSource does not support custom headers. ' +
      'Consider using a fetch-based SSE client or pass auth via URL parameters.'
    );
  }

  return () => {
    eventSource.close();
    onStatus('disconnected');
  };
}
