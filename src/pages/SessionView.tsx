import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { useParams, useOutletContext } from 'react-router';
import { ConversationView } from '@/components/ConversationView.tsx';
import { InputArea } from '@/components/InputArea.tsx';
import { DebugPanel } from '@/components/DebugPanel.tsx';
import { useRendererRegistry } from '@/hooks/useRendererRegistry.ts';
import {
  useSessionStore,
  useSessionBlocks,
  useSessionRawEvents,
  useSessionStatus,
} from '@/hooks/useSessionStore.ts';
import { streamFromADK } from '@/core/stream.ts';
import { getRunSSEUrl, buildRunSSEBody, getSession, getArtifact } from '@/core/adk-client.ts';
import type { ADKEvent } from '@/core/types.ts';
import type { AgentOutletContext } from './AgentPage.tsx';
import { Layers, Loader2 } from 'lucide-react';

/**
 * Decode base64 (standard or URL-safe) to a UTF-8 string.
 * ADK's getArtifact API returns URL-safe base64 which may lack padding.
 */
function decodeBase64(b64: string): string {
  // URL-safe → standard base64
  let s = b64.replace(/-/g, '+').replace(/_/g, '/');
  // Add padding
  const pad = s.length % 4;
  if (pad) s += '='.repeat(4 - pad);
  // Decode via binary string → UTF-8
  const binary = atob(s);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function SessionView() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const { agentName, userId } = useOutletContext<AgentOutletContext>();
  const registry = useRendererRegistry();

  const blocks = useSessionBlocks(sessionId);
  const rawEvents = useSessionRawEvents(sessionId);
  const status = useSessionStatus(sessionId);

  const pushEvent = useSessionStore((s) => s.pushEvent);
  const setStatus = useSessionStore((s) => s.setStatus);
  const initSession = useSessionStore((s) => s.initSession);

  const abortRef = useRef<AbortController | null>(null);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const fetchedArtifactsRef = useRef<Set<string>>(new Set());

  // Reset fetched artifacts when session changes
  useEffect(() => {
    fetchedArtifactsRef.current = new Set();
  }, [sessionId]);

  /**
   * Scan raw events for artifact names (from artifactDelta metadata) and fetch
   * any that haven't been fetched yet, injecting synthetic events with content.
   */
  const fetchArtifacts = useCallback(
    async (sid: string, events: ADKEvent[], signal?: AbortSignal) => {
      const artifactNames = new Set<string>();
      for (const event of events) {
        const raw = event as Record<string, unknown>;
        const actions = raw.actions as Record<string, unknown> | undefined;
        const delta = (actions?.artifactDelta ?? actions?.artifact_delta) as Record<string, unknown> | undefined;
        if (delta) {
          for (const name of Object.keys(delta)) {
            artifactNames.add(name);
          }
        }
      }

      for (const name of artifactNames) {
        if (fetchedArtifactsRef.current.has(name)) continue;
        if (signal?.aborted) return;
        try {
          const artifact = await getArtifact(agentName, userId, sid, name);
          if (signal?.aborted) return;

          fetchedArtifactsRef.current.add(name);
          const mime = artifact.inlineData.mimeType;
          const content = decodeBase64(artifact.inlineData.data);

          const syntheticEvent: ADKEvent = {
            id: `artifact-restore-${name}-${Date.now()}`,
            author: agentName,
            actions: {
              artifact_delta: { name, mimeType: mime, data: content, version: 0 },
            },
            timestamp: Date.now(),
          };
          pushEvent(sid, syntheticEvent);
        } catch (err) {
          console.warn(`[adk-ui] Failed to fetch artifact "${name}":`, err);
        }
      }
    },
    [agentName, userId, pushEvent],
  );

  // Ensure session is initialized and load history from API if store is empty
  useEffect(() => {
    if (!sessionId) return;
    initSession(sessionId);

    // If the store already has events for this session, skip the API call
    const existing = useSessionStore.getState().sessions[sessionId];
    if (existing && existing.rawEvents.length > 0) return;

    const controller = new AbortController();
    (async () => {
      try {
        setLoadingHistory(true);
        const session = await getSession(agentName, userId, sessionId);
        if (controller.signal.aborted) return;

        // Replay stored events
        const events: ADKEvent[] = [];
        if (session.events && Array.isArray(session.events)) {
          for (const event of session.events) {
            const adkEvent = event as unknown as ADKEvent;
            pushEvent(sessionId, adkEvent);
            events.push(adkEvent);
          }
        }

        if (controller.signal.aborted) return;

        // Fetch artifact content
        await fetchArtifacts(sessionId, events, controller.signal);
      } catch (err) {
        console.error('[adk-ui] Failed to load session history:', err);
      } finally {
        if (!controller.signal.aborted) setLoadingHistory(false);
      }
    })();

    return () => {
      controller.abort();
    };
  }, [sessionId, agentName, userId, initSession, pushEvent, fetchArtifacts]);

  // Derive session state from raw events
  const sessionState = useMemo(() => {
    const state: Record<string, unknown> = {};
    for (const event of rawEvents) {
      if (event.actions?.state_delta) {
        Object.assign(state, event.actions.state_delta);
      }
    }
    return state;
  }, [rawEvents]);

  const handleSend = useCallback(
    (text: string) => {
      if (!sessionId) return;

      // Cancel any in-flight stream
      abortRef.current?.abort();

      // Push user message immediately
      const userEvent: ADKEvent = {
        id: `user-${Date.now()}`,
        author: 'user',
        content: { role: 'user', parts: [{ text }] },
        invocation_id: `inv-${Date.now()}`,
        timestamp: Date.now(),
      };
      pushEvent(sessionId, userEvent);

      // Stream agent response
      const url = getRunSSEUrl();
      const body = buildRunSSEBody(agentName, userId, sessionId, text);
      abortRef.current = streamFromADK(
        url,
        body,
        (event) => pushEvent(sessionId, event),
        (s) => setStatus(sessionId, s),
      );
    },
    [sessionId, agentName, userId, pushEvent, setStatus],
  );

  // After a streaming run finishes, fetch any new artifact content
  const prevStatusRef = useRef<string>(status);
  useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;

    if (
      sessionId &&
      status === 'disconnected' &&
      (prev === 'connected' || prev === 'connecting')
    ) {
      // Stream just ended — fetch artifacts produced during this run
      const events = useSessionStore.getState().sessions[sessionId]?.rawEvents ?? [];
      fetchArtifacts(sessionId, events);
    }
  }, [status, sessionId, fetchArtifacts]);

  // Abort stream on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, [sessionId]);

  if (!sessionId) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-3 px-6">
          <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent-muted)] flex items-center justify-center mx-auto">
            <Layers size={22} className="text-[var(--color-accent)]" />
          </div>
          <p className="text-[var(--text-sm)] font-medium text-[var(--color-text)]">
            Select a session
          </p>
          <p className="text-[var(--text-xs)] text-[var(--color-text-muted)] mt-1">
            Pick a session from the sidebar or create a new one.
          </p>
        </div>
      </div>
    );
  }

  if (loadingHistory) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2
            size={24}
            className="animate-spin text-[var(--color-accent)] mx-auto"
          />
          <p className="text-[var(--text-sm)] text-[var(--color-text-muted)]">
            Loading conversation...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ConversationView blocks={blocks} registry={registry} status={status} />
      <InputArea
        onSend={handleSend}
        disabled={status === 'connecting' || status === 'connected'}
      />
      <DebugPanel
        events={rawEvents}
        status={status}
        sessionState={sessionState}
      />
    </>
  );
}
