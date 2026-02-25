import { ArrowRight } from 'lucide-react';
import type { RendererProps, AgentTransferPartData } from '@/core/types.ts';

export function AgentTransferRenderer({ data }: RendererProps<AgentTransferPartData>) {
  return (
    <div className="flex items-center gap-3 py-3">
      <div className="flex-1 h-px bg-[var(--color-border)]" />
      <div className="flex items-center gap-2 text-[var(--text-xs)] text-[var(--color-text-muted)] bg-[var(--color-bg-secondary)] px-3 py-1 rounded-[var(--radius-full)]">
        <span className="font-medium text-[var(--color-text-secondary)]">{data.fromAgent}</span>
        <ArrowRight size={11} />
        <span className="font-medium text-[var(--color-text-secondary)]">{data.toAgent}</span>
      </div>
      <div className="flex-1 h-px bg-[var(--color-border)]" />
    </div>
  );
}
