import { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Components } from 'react-markdown';
import { CodeBlock } from './CodeBlock.tsx';

interface MarkdownContentProps {
  content: string;
  className?: string;
}

const components: Components = {
  code(props) {
    const { children, className, ...rest } = props;
    const match = /language-(\w+)/.exec(className || '');

    // Inline code
    if (!match) {
      return (
        <code
          {...rest}
          className="px-1.5 py-0.5 rounded-[var(--radius-sm)] bg-[var(--color-bg-tertiary)] font-mono text-[0.85em] text-[var(--color-text)]"
        >
          {children}
        </code>
      );
    }

    // Fenced code block — delegate to CodeBlock with shiki
    const code = String(children).replace(/\n$/, '');
    return <CodeBlock code={code} language={match[1]} />;
  },

  pre({ children }) {
    return <>{children}</>;
  },

  a({ href, children }) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] underline underline-offset-2 decoration-[var(--color-accent)]/30 hover:decoration-[var(--color-accent)] transition-colors duration-[var(--transition-fast)]"
      >
        {children}
      </a>
    );
  },

  table({ children }) {
    return (
      <div className="overflow-x-auto my-3 rounded-[var(--radius-lg)] border border-[var(--color-border)]">
        <table className="w-full text-[var(--text-sm)] border-collapse">
          {children}
        </table>
      </div>
    );
  },

  thead({ children }) {
    return (
      <thead className="bg-[var(--color-bg-secondary)]">{children}</thead>
    );
  },

  th({ children }) {
    return (
      <th className="px-3 py-2 text-left font-semibold text-[var(--text-xs)] text-[var(--color-text)] border-b border-[var(--color-border)] uppercase tracking-wider">
        {children}
      </th>
    );
  },

  td({ children }) {
    return (
      <td className="px-3 py-2 border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
        {children}
      </td>
    );
  },

  blockquote({ children }) {
    return (
      <blockquote className="border-l-2 border-[var(--color-border-strong)] pl-4 my-3 text-[var(--color-text-secondary)] italic">
        {children}
      </blockquote>
    );
  },

  img({ src, alt }) {
    return (
      <img
        src={src}
        alt={alt || ''}
        className="max-w-full h-auto rounded-[var(--radius-lg)] my-3"
        loading="lazy"
      />
    );
  },

  hr() {
    return <hr className="my-5 border-[var(--color-border)]" />;
  },

  ul({ children }) {
    return <ul className="list-disc pl-5 my-2 space-y-1">{children}</ul>;
  },

  ol({ children }) {
    return <ol className="list-decimal pl-5 my-2 space-y-1">{children}</ol>;
  },

  li({ children }) {
    return <li className="text-[var(--color-text)] leading-relaxed">{children}</li>;
  },

  h1({ children }) {
    return <h1 className="text-lg font-bold mt-5 mb-2 text-[var(--color-text)]">{children}</h1>;
  },

  h2({ children }) {
    return <h2 className="text-base font-bold mt-4 mb-1.5 text-[var(--color-text)]">{children}</h2>;
  },

  h3({ children }) {
    return <h3 className="text-[var(--text-sm)] font-semibold mt-3 mb-1 text-[var(--color-text)]">{children}</h3>;
  },

  p({ children }) {
    return <p className="my-2 leading-relaxed">{children}</p>;
  },

  strong({ children }) {
    return <strong className="font-semibold text-[var(--color-text)]">{children}</strong>;
  },

  em({ children }) {
    return <em className="text-[var(--color-text-secondary)]">{children}</em>;
  },
};

export const MarkdownContent = memo(function MarkdownContent({ content, className }: MarkdownContentProps) {
  return (
    <div className={className}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
});
