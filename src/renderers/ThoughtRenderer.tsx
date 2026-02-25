import { useState, useEffect, memo } from 'react';
import { ChevronRight, Sparkles } from 'lucide-react';
import { MarkdownContent } from '@/components/MarkdownContent.tsx';
import { useUISettings } from '@/hooks/useUISettings.ts';
import type { RendererProps, ThoughtPartData } from '@/core/types.ts';

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export const ThoughtRenderer = memo(function ThoughtRenderer({ data, isStreaming }: RendererProps<ThoughtPartData>) {
  const showThoughts = useUISettings((s) => s.showThoughts);
  const [localExpanded, setLocalExpanded] = useState(false);

  // Auto-expand while streaming, collapse when done
  useEffect(() => {
    if (isStreaming) {
      setLocalExpanded(true);
    } else {
      setLocalExpanded(false);
    }
  }, [isStreaming]);

  // Respect global toggle — if global says hide, hide regardless of local
  if (!showThoughts) return null;

  const expanded = localExpanded;
  const words = wordCount(data.text);

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-thought-border)]/40 bg-[var(--color-thought-bg)] text-[var(--text-sm)]">
      <button
        onClick={() => setLocalExpanded(!localExpanded)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors duration-[var(--transition-fast)] cursor-pointer"
        aria-expanded={expanded}
      >
        <ChevronRight
          size={13}
          className={`shrink-0 text-[var(--color-text-muted)] transition-transform duration-150 ${expanded ? 'rotate-90' : ''}`}
        />
        <Sparkles size={13} className="shrink-0 text-[var(--color-warning)]" />
        <span className="text-[var(--text-xs)] font-medium text-[var(--color-text-secondary)]">
          Thinking
        </span>
        {isStreaming && (
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[var(--color-warning)] animate-pulse" />
        )}
        {!expanded && words > 0 && (
          <span className="ml-auto text-[var(--text-xs)] text-[var(--color-text-muted)] tabular-nums">
            {words} words
          </span>
        )}
      </button>
      {expanded && (
        <div className="px-3 pb-3 text-[var(--text-sm)] text-[var(--color-text-secondary)] leading-relaxed">
          <MarkdownContent content={data.text} />
          {isStreaming && (
            <span className="inline-block w-[3px] h-[0.9em] ml-0.5 -mb-[1px] bg-[var(--color-warning)] rounded-full animate-pulse" />
          )}
        </div>
      )}
    </div>
  );
});
