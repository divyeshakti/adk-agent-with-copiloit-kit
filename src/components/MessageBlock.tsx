import { Bot, User } from 'lucide-react';
import { ContentRenderer } from './ContentRenderer.tsx';
import type { MessageBlock as MessageBlockType } from '@/core/types.ts';
import type { RendererRegistry } from '@/core/registry.ts';

interface MessageBlockProps {
  block: MessageBlockType;
  registry: RendererRegistry;
}

export function MessageBlock({ block, registry }: MessageBlockProps) {
  const isAgent = block.authorType === 'agent';

  return (
    <div className="px-5 py-4">
      <div className="flex gap-3">
        {/* Avatar */}
        <div
          className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center ${
            isAgent
              ? 'bg-[var(--color-accent-muted)] text-[var(--color-accent)]'
              : 'bg-[var(--color-bg-tertiary)] text-[var(--color-text-secondary)]'
          }`}
        >
          {isAgent ? <Bot size={15} strokeWidth={2} /> : <User size={15} strokeWidth={2} />}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1 pt-0.5">
          {/* Author label */}
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[var(--text-sm)] font-semibold text-[var(--color-text)]">
              {block.author}
            </span>
            {block.isStreaming && (
              <span className="flex items-center gap-1">
                <span className="w-1 h-1 rounded-full bg-[var(--color-accent)] animate-pulse" />
                <span className="w-1 h-1 rounded-full bg-[var(--color-accent)] animate-pulse [animation-delay:150ms]" />
                <span className="w-1 h-1 rounded-full bg-[var(--color-accent)] animate-pulse [animation-delay:300ms]" />
              </span>
            )}
          </div>

          {/* Parts */}
          <div className="space-y-2">
            {block.parts.map((part) => (
              <ContentRenderer key={part.id} part={part} registry={registry} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
