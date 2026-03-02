import { Bot } from 'lucide-react';

/**
 * Animated loading indicator shown when the agent is processing a request
 * but hasn't started streaming a response yet. Mimics the MessageBlock layout
 * so it feels like a natural part of the conversation.
 */
export function ThinkingIndicator() {
  return (
    <div className="px-5 py-4 animate-in fade-in duration-300">
      <div className="flex gap-3">
        {/* Avatar — matches agent MessageBlock */}
        <div className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center bg-[var(--color-accent-muted)] text-[var(--color-accent)]">
          <Bot size={15} strokeWidth={2} />
        </div>

        {/* Animated dots */}
        <div className="pt-1.5">
          <div className="flex items-center gap-1.5 h-5">
            <span
              className="block w-2 h-2 rounded-full bg-[var(--color-text-muted)] animate-bounce"
              style={{ animationDelay: '0ms', animationDuration: '1.2s' }}
            />
            <span
              className="block w-2 h-2 rounded-full bg-[var(--color-text-muted)] animate-bounce"
              style={{ animationDelay: '150ms', animationDuration: '1.2s' }}
            />
            <span
              className="block w-2 h-2 rounded-full bg-[var(--color-text-muted)] animate-bounce"
              style={{ animationDelay: '300ms', animationDuration: '1.2s' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
