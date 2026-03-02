import { useParams } from 'react-router';
import { Plus, MessageSquare, Loader2, Bot, ArrowLeft } from 'lucide-react';
import type { ADKSession } from '@/core/adk-client.ts';
import { useNavigate } from 'react-router';

interface SessionSidebarProps {
  agentName: string;
  sessions: ADKSession[];
  loading: boolean;
  onNewSession: () => void;
  onSelectSession: (sessionId: string) => void;
}

export function SessionSidebar({
  agentName,
  sessions,
  loading,
  onNewSession,
  onSelectSession,
}: SessionSidebarProps) {
  const { sessionId: activeSessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();

  return (
    <div className="w-64 border-r border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col shrink-0">
      {/* Agent header */}
      <div className="px-4 py-3 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2 mb-2">
          <button
            onClick={() => navigate('/')}
            className="p-1 rounded-[var(--radius-md)] hover:bg-[var(--color-surface-hover)] transition-colors cursor-pointer text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
            title="Back to agents"
          >
            <ArrowLeft size={14} />
          </button>
          <div className="w-6 h-6 rounded-[var(--radius-md)] bg-[var(--color-accent-muted)] flex items-center justify-center">
            <Bot size={14} className="text-[var(--color-accent)]" />
          </div>
          <span className="text-[var(--text-sm)] font-medium text-[var(--color-text)] truncate">
            {agentName}
          </span>
        </div>
        <button
          onClick={onNewSession}
          className="flex items-center justify-center gap-1.5 w-full px-3 py-2 rounded-[var(--radius-lg)] text-[var(--text-xs)] font-medium bg-[var(--color-accent)] text-[var(--color-accent-text)] hover:bg-[var(--color-accent-hover)] transition-colors cursor-pointer"
        >
          <Plus size={13} />
          New Session
        </button>
      </div>

      {/* Session list */}
      <div className="flex-1 overflow-y-auto py-2">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 size={18} className="animate-spin text-[var(--color-text-muted)]" />
          </div>
        ) : sessions.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <p className="text-[var(--text-xs)] text-[var(--color-text-muted)]">
              No sessions yet. Create one to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-0.5 px-2">
            {sessions.map((session) => {
              const isActive = session.id === activeSessionId;
              return (
                <button
                  key={session.id}
                  onClick={() => onSelectSession(session.id)}
                  className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-[var(--radius-lg)] text-left text-[var(--text-xs)] transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--color-accent-muted)] text-[var(--color-accent)] font-medium'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-hover)]'
                  }`}
                >
                  <MessageSquare size={13} className="shrink-0" />
                  <span className="truncate">
                    {session.id.slice(0, 8)}...
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
