import { useCallback, useEffect, useState } from 'react';
import { Outlet, useNavigate, useParams } from 'react-router';
import { SessionSidebar } from '@/components/SessionSidebar.tsx';
import { createSession, listSessions, type ADKSession } from '@/core/adk-client.ts';
import { useSessionStore } from '@/hooks/useSessionStore.ts';

const USER_ID = 'ui-user';

export function AgentPage() {
  const { agentName } = useParams<{ agentName: string }>();
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<ADKSession[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const initSession = useSessionStore((s) => s.initSession);

  // Fetch existing sessions for this agent
  useEffect(() => {
    if (!agentName) return;
    let cancelled = false;

    (async () => {
      try {
        setLoadingSessions(true);
        const list = await listSessions(agentName, USER_ID);
        if (!cancelled) setSessions(list);
      } catch {
        // Agent might not have sessions yet — that's fine
        if (!cancelled) setSessions([]);
      } finally {
        if (!cancelled) setLoadingSessions(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [agentName]);

  const handleNewSession = useCallback(async () => {
    if (!agentName) return;
    try {
      const session = await createSession(agentName, USER_ID);
      initSession(session.id);
      setSessions((prev) => [session, ...prev]);
      navigate(`/agent/${agentName}/${session.id}`);
    } catch (err) {
      console.error('Failed to create session:', err);
    }
  }, [agentName, navigate, initSession]);

  const handleSelectSession = useCallback(
    (sessionId: string) => {
      if (!agentName) return;
      initSession(sessionId);
      navigate(`/agent/${agentName}/${sessionId}`);
    },
    [agentName, navigate, initSession],
  );

  if (!agentName) return null;

  return (
    <div className="flex h-full overflow-hidden">
      <SessionSidebar
        agentName={agentName}
        sessions={sessions}
        loading={loadingSessions}
        onNewSession={handleNewSession}
        onSelectSession={handleSelectSession}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Outlet context={{ agentName, userId: USER_ID }} />
      </div>
    </div>
  );
}

/** Type-safe accessor for the outlet context. */
export interface AgentOutletContext {
  agentName: string;
  userId: string;
}
