import { memo } from 'react';
import { MarkdownContent } from '@/components/MarkdownContent.tsx';
import type { RendererProps, TextPartData } from '@/core/types.ts';

export const TextRenderer = memo(function TextRenderer({ data, isStreaming }: RendererProps<TextPartData>) {
  return (
    <div className="text-[var(--text-sm)] text-[var(--color-text)] leading-relaxed">
      <MarkdownContent content={data.text} />
      {isStreaming && (
        <span
          className="inline-block w-[3px] h-[1.1em] ml-0.5 -mb-[2px] bg-[var(--color-accent)] rounded-full animate-pulse"
          aria-label="Streaming"
        />
      )}
    </div>
  );
});
