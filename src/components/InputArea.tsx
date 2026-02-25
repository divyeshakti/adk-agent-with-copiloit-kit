import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { ArrowUp } from 'lucide-react';

interface InputAreaProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function InputArea({ onSend, disabled }: InputAreaProps) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }, [text]);

  const hasText = text.trim().length > 0;

  return (
    <div className="bg-[var(--color-bg)] px-4 pb-4 pt-2">
      <div className="max-w-[720px] mx-auto">
        <div className="relative flex items-end bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-xl)] shadow-[var(--shadow-sm)] transition-shadow duration-[var(--transition-base)] focus-within:shadow-[var(--shadow-md)] focus-within:border-[var(--color-border-strong)]">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message..."
            disabled={disabled}
            rows={1}
            className="flex-1 resize-none bg-transparent px-4 py-3 text-[var(--text-sm)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none disabled:opacity-50 leading-relaxed"
          />
          <div className="pr-2 pb-2">
            <button
              onClick={handleSend}
              disabled={disabled || !hasText}
              className={`p-2 rounded-[var(--radius-lg)] transition-all duration-[var(--transition-fast)] cursor-pointer ${
                hasText
                  ? 'bg-[var(--color-accent)] text-[var(--color-accent-text)] hover:bg-[var(--color-accent-hover)] shadow-[var(--shadow-xs)]'
                  : 'bg-[var(--color-bg-secondary)] text-[var(--color-text-muted)]'
              } disabled:opacity-40 disabled:cursor-not-allowed`}
            >
              <ArrowUp size={16} strokeWidth={2.5} />
            </button>
          </div>
        </div>
        <p className="text-center text-[0.6875rem] text-[var(--color-text-muted)] mt-2">
          ADK Agent UI renders streaming events from Google ADK agents.
        </p>
      </div>
    </div>
  );
}
