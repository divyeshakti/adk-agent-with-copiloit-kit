import { useEffect, useState, useRef } from 'react';
import { codeToHtml } from 'shiki';
import { Copy, Check } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const [html, setHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let cancelled = false;

    codeToHtml(code, {
      lang: language || 'text',
      themes: {
        light: 'github-light',
        dark: 'github-dark',
      },
    })
      .then((result) => {
        if (!cancelled) setHtml(result);
      })
      .catch(() => {
        // Fallback: shiki failed (unknown lang, etc.) — just show raw
        if (!cancelled) setHtml(null);
      });

    return () => {
      cancelled = true;
    };
  }, [code, language]);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="group relative rounded-[var(--radius-lg)] border border-[var(--color-border)] overflow-hidden my-3">
      {/* Header bar */}
      {language && (
        <div className="flex items-center justify-between px-3 py-1.5 bg-[var(--color-bg-secondary)] border-b border-[var(--color-border)]">
          <span className="text-[0.6875rem] font-medium text-[var(--color-text-muted)] uppercase tracking-wider">{language}</span>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-[0.6875rem] opacity-0 group-hover:opacity-100 transition-opacity duration-[var(--transition-fast)] cursor-pointer text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
          >
            {copied ? <Check size={12} className="text-[var(--color-success)]" /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      )}

      {/* Code content */}
      {html ? (
        <div
          className="overflow-x-auto text-[var(--text-xs)] leading-relaxed [&_pre]:!m-0 [&_pre]:!p-3 [&_pre]:!bg-[var(--color-bg-secondary)] [&_code]:!font-mono .dark_[&_pre]:!bg-[var(--color-bg-secondary)]"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre className="overflow-x-auto p-3 bg-[var(--color-bg-secondary)] text-[var(--text-xs)] m-0 leading-relaxed">
          <code className="font-mono text-[var(--color-text)]">{code}</code>
        </pre>
      )}
    </div>
  );
}
