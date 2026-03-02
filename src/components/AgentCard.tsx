import { useNavigate } from 'react-router';
import { Bot, ChevronRight } from 'lucide-react';

interface AgentCardProps {
  name: string;
}

export function AgentCard({ name }: AgentCardProps) {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate(`/agent/${name}`)}
      className="group flex items-center gap-3 p-4 rounded-[var(--radius-xl)] bg-[var(--color-surface)] border border-[var(--color-border)] hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)] transition-all duration-[var(--transition-base)] cursor-pointer text-left w-full"
    >
      <div className="w-10 h-10 rounded-[var(--radius-lg)] bg-[var(--color-accent-muted)] flex items-center justify-center shrink-0">
        <Bot size={20} className="text-[var(--color-accent)]" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[var(--text-sm)] font-medium text-[var(--color-text)] truncate">
          {name}
        </div>
        <div className="text-[var(--text-xs)] text-[var(--color-text-muted)]">
          ADK Agent
        </div>
      </div>
      <ChevronRight
        size={16}
        className="text-[var(--color-text-muted)] group-hover:text-[var(--color-text-secondary)] transition-colors shrink-0"
      />
    </button>
  );
}
