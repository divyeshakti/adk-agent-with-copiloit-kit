import { useState, memo } from 'react';
import { ChevronRight, Loader2, Terminal } from 'lucide-react';
import type { RendererProps, ToolCallPartData } from '@/core/types.ts';

export const ToolCallRenderer = memo(function ToolCallRenderer({ data, isStreaming }: RendererProps<ToolCallPartData>) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`rounded-[var(--radius-lg)] border bg-[var(--color-tool-bg)] transition-colors duration-[var(--transition-fast)] ${
        isStreaming
          ? 'border-[var(--color-accent)]/30'
          : 'border-[var(--color-tool-border)]'
      }`}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors duration-[var(--transition-fast)] cursor-pointer"
        aria-expanded={expanded}
      >
        {isStreaming ? (
          <Loader2 size={13} className="shrink-0 animate-spin text-[var(--color-accent)]" />
        ) : (
          <Terminal size={13} className="shrink-0 text-[var(--color-text-muted)]" />
        )}
        <span className="font-mono text-[var(--text-xs)] font-medium text-[var(--color-text)]">
          {data.toolName}
        </span>
        {isStreaming && (
          <span className="text-[var(--text-xs)] text-[var(--color-accent)] font-medium">running</span>
        )}
        <ChevronRight
          size={13}
          className={`ml-auto shrink-0 text-[var(--color-text-muted)] transition-transform duration-150 ${expanded ? 'rotate-90' : ''}`}
        />
      </button>
      {expanded && (
        <div className="border-t border-[var(--color-tool-border)] px-3 py-2.5">
          <div className="text-[0.6875rem] text-[var(--color-text-muted)] mb-1.5 font-medium uppercase tracking-wider">
            Arguments
          </div>
          <pre className="text-[var(--text-xs)] font-mono overflow-x-auto whitespace-pre-wrap text-[var(--color-text-secondary)] bg-[var(--color-bg-secondary)] rounded-[var(--radius-md)] p-2.5 leading-relaxed">
            {JSON.stringify(data.args, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
});
