import type { RendererProps } from '@/core/types.ts';

export function FallbackRenderer({ part }: RendererProps) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--color-border)] bg-[var(--color-bg-secondary)] px-3 py-2.5">
      <div className="text-[0.6875rem] text-[var(--color-text-muted)] mb-1.5 font-mono">
        Unknown type: {part.type}
      </div>
      <pre className="text-[var(--text-xs)] font-mono overflow-x-auto whitespace-pre-wrap text-[var(--color-text-secondary)] leading-relaxed">
        {JSON.stringify(part.data, null, 2)}
      </pre>
    </div>
  );
}
