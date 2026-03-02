import { Layers } from 'lucide-react';

export function AgentEmptyState() {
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
