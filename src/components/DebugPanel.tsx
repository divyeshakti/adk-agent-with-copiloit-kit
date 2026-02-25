import { useState } from 'react';
import { Bug, X } from 'lucide-react';
import type { ADKEvent, EventStreamStatus } from '@/core/types.ts';

interface DebugPanelProps {
  events: ADKEvent[];
  status: EventStreamStatus;
  sessionState: Record<string, unknown>;
}

export function DebugPanel({ events, status, sessionState }: DebugPanelProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'events' | 'state'>('events');

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 p-2.5 rounded-[var(--radius-lg)] bg-[var(--color-surface)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] transition-colors duration-[var(--transition-fast)] cursor-pointer shadow-[var(--shadow-md)]"
        title="Debug Panel"
      >
        <Bug size={16} className="text-[var(--color-text-muted)]" />
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 w-96 h-[420px] bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-xl)] shadow-[var(--shadow-lg)] flex flex-col z-50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--color-border)]">
        <div className="flex items-center gap-2">
          <Bug size={13} className="text-[var(--color-text-muted)]" />
          <span className="text-[var(--text-xs)] font-semibold text-[var(--color-text)]">Debug</span>
          <span className={`inline-block w-1.5 h-1.5 rounded-full ${
            status === 'connected' ? 'bg-[var(--color-success)]' :
            status === 'connecting' ? 'bg-[var(--color-warning)]' :
            status === 'error' ? 'bg-[var(--color-error)]' :
            'bg-[var(--color-text-muted)]'
          }`} />
          <span className="text-[0.6875rem] text-[var(--color-text-muted)]">{status}</span>
        </div>
        <button onClick={() => setOpen(false)} className="p-1 rounded-[var(--radius-sm)] hover:bg-[var(--color-surface-hover)] transition-colors duration-[var(--transition-fast)] cursor-pointer">
          <X size={13} className="text-[var(--color-text-muted)]" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[var(--color-border)]">
        {(['events', 'state'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-[var(--text-xs)] font-medium cursor-pointer transition-colors duration-[var(--transition-fast)] ${
              tab === t
                ? 'border-b-2 border-[var(--color-accent)] text-[var(--color-accent)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]'
            }`}
          >
            {t === 'events' ? `Events (${events.length})` : 'Session State'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3 font-mono text-[var(--text-xs)]">
        {tab === 'events' ? (
          events.length === 0 ? (
            <p className="text-[var(--color-text-muted)] p-2">No events yet.</p>
          ) : (
            <div className="space-y-1.5">
              {events.map((event, i) => (
                <details key={`${event.id}-${i}`} className="border border-[var(--color-border)] rounded-[var(--radius-md)] overflow-hidden">
                  <summary className="px-2.5 py-1.5 cursor-pointer hover:bg-[var(--color-surface-hover)] text-[var(--color-text-secondary)] transition-colors duration-[var(--transition-fast)]">
                    [{event.author}] {event.id} {event.partial ? '(streaming)' : ''}
                  </summary>
                  <pre className="px-2.5 py-2 overflow-x-auto whitespace-pre-wrap text-[var(--color-text-muted)] bg-[var(--color-bg-secondary)] border-t border-[var(--color-border)] leading-relaxed">
                    {JSON.stringify(event, null, 2)}
                  </pre>
                </details>
              ))}
            </div>
          )
        ) : (
          <pre className="whitespace-pre-wrap text-[var(--color-text-secondary)] leading-relaxed">
            {JSON.stringify(sessionState, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}
