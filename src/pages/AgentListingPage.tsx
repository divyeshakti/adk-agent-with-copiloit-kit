import { useEffect, useState } from 'react';
import { listApps } from '@/core/adk-client.ts';
import { AgentCard } from '@/components/AgentCard.tsx';
import { Loader2, ServerOff, Layers } from 'lucide-react';

export function AgentListingPage() {
  const [apps, setApps] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError('');
        const appList = await listApps();
        if (!cancelled) setApps(appList);
      } catch {
        if (!cancelled) {
          setError('Could not reach ADK server. Is `pnpm agent:start` running?');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full">
        <div className="text-center space-y-3">
          <Loader2
            size={28}
            className="animate-spin text-[var(--color-accent)] mx-auto"
          />
          <p className="text-[var(--text-sm)] text-[var(--color-text-muted)]">
            Discovering agents...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center h-full">
        <div className="text-center space-y-3 px-6 max-w-md">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto">
            <ServerOff size={22} className="text-red-500" />
          </div>
          <p className="text-[var(--text-sm)] font-medium text-[var(--color-text)]">
            Cannot connect to ADK server
          </p>
          <p className="text-[var(--text-xs)] text-[var(--color-text-muted)]">
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 rounded-[var(--radius-lg)] text-[var(--text-xs)] font-medium bg-[var(--color-accent)] text-[var(--color-accent-text)] hover:bg-[var(--color-accent-hover)] transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (apps.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center h-full">
        <div className="text-center space-y-3 px-6">
          <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent-muted)] flex items-center justify-center mx-auto">
            <Layers size={22} className="text-[var(--color-accent)]" />
          </div>
          <p className="text-[var(--text-sm)] font-medium text-[var(--color-text)]">
            No agents found
          </p>
          <p className="text-[var(--text-xs)] text-[var(--color-text-muted)]">
            Start an ADK agent to see it listed here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-[var(--text-lg,1.125rem)] font-semibold text-[var(--color-text)]">
            Agents
          </h1>
          <p className="text-[var(--text-sm)] text-[var(--color-text-muted)] mt-1">
            Select an agent to start a conversation.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {apps.map((name) => (
            <AgentCard key={name} name={name} />
          ))}
        </div>
      </div>
    </div>
  );
}
