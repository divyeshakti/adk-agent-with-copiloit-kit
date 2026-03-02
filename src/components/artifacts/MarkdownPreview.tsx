import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CodeBlock } from '@/components/CodeBlock.tsx';

interface MarkdownPreviewProps {
  content: string;
  title?: string;
}

export function MarkdownPreview({ content, title }: MarkdownPreviewProps) {
  return (
    <div className="w-full h-full flex flex-col overflow-hidden">
      {title && (
        <div className="px-4 py-2 text-[var(--text-xs)] font-medium text-[var(--color-text-muted)] border-b border-[var(--color-border)] bg-[var(--color-surface)] shrink-0">
          {title}
        </div>
      )}
      <div className="flex-1 overflow-y-auto">
        <article className="max-w-[720px] mx-auto px-8 py-6 prose-article">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h1 className="text-2xl font-bold text-[var(--color-text)] mt-0 mb-4 pb-2 border-b border-[var(--color-border)]">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="text-xl font-semibold text-[var(--color-text)] mt-8 mb-3">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-lg font-semibold text-[var(--color-text)] mt-6 mb-2">
                  {children}
                </h3>
              ),
              h4: ({ children }) => (
                <h4 className="text-base font-semibold text-[var(--color-text)] mt-4 mb-2">
                  {children}
                </h4>
              ),
              p: ({ children }) => (
                <p className="text-[var(--text-sm)] text-[var(--color-text-secondary)] leading-relaxed mb-4">
                  {children}
                </p>
              ),
              ul: ({ children }) => (
                <ul className="text-[var(--text-sm)] text-[var(--color-text-secondary)] leading-relaxed mb-4 pl-5 space-y-1 list-disc">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="text-[var(--text-sm)] text-[var(--color-text-secondary)] leading-relaxed mb-4 pl-5 space-y-1 list-decimal">
                  {children}
                </ol>
              ),
              li: ({ children }) => (
                <li className="text-[var(--text-sm)] text-[var(--color-text-secondary)]">
                  {children}
                </li>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-3 border-[var(--color-accent)] pl-4 my-4 text-[var(--color-text-muted)] italic">
                  {children}
                </blockquote>
              ),
              a: ({ href, children }) => (
                <a
                  href={href}
                  className="text-[var(--color-accent)] hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {children}
                </a>
              ),
              code: ({ className, children }) => {
                const match = /language-(\w+)/.exec(className ?? '');
                const text = String(children).replace(/\n$/, '');
                if (match) {
                  return (
                    <div className="my-4">
                      <CodeBlock code={text} language={match[1]} />
                    </div>
                  );
                }
                return (
                  <code className="px-1.5 py-0.5 rounded-[var(--radius-sm)] bg-[var(--color-bg-secondary)] text-[var(--color-accent)] text-[0.8em] font-[var(--font-mono)]">
                    {children}
                  </code>
                );
              },
              table: ({ children }) => (
                <div className="my-4 overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-border)]">
                  <table className="w-full text-[var(--text-xs)] border-collapse">
                    {children}
                  </table>
                </div>
              ),
              thead: ({ children }) => (
                <thead className="bg-[var(--color-bg-secondary)]">{children}</thead>
              ),
              th: ({ children }) => (
                <th className="px-3 py-2 text-left font-semibold text-[var(--color-text)] border-b border-[var(--color-border)]">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="px-3 py-2 text-[var(--color-text-secondary)] border-b border-[var(--color-border)]">
                  {children}
                </td>
              ),
              hr: () => <hr className="my-6 border-[var(--color-border)]" />,
              strong: ({ children }) => (
                <strong className="font-semibold text-[var(--color-text)]">{children}</strong>
              ),
              em: ({ children }) => <em className="italic">{children}</em>,
            }}
          >
            {content}
          </ReactMarkdown>
        </article>
      </div>
    </div>
  );
}
