import { useState, memo, useMemo } from 'react';
import { ChevronRight, Check, X, Clock } from 'lucide-react';
import type { RendererProps, ToolResultPartData } from '@/core/types.ts';

function formatElapsed(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function isArrayOfObjects(value: unknown): value is Record<string, unknown>[] {
  return Array.isArray(value) && value.length > 0 && typeof value[0] === 'object' && value[0] !== null;
}

function DataTable({ data }: { data: Record<string, unknown>[] }) {
  const columns = useMemo(() => {
    const keys = new Set<string>();
    for (const row of data) {
      for (const key of Object.keys(row)) keys.add(key);
    }
    return [...keys];
  }, [data]);

  return (
    <div className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-border)]">
      <table className="w-full text-[var(--text-xs)] border-collapse">
        <thead>
          <tr className="bg-[var(--color-bg-tertiary)]">
            {columns.map((col) => (
              <th key={col} className="px-3 py-1.5 text-left font-semibold text-[var(--color-text)] border-b border-[var(--color-border)] text-[0.6875rem]">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} className="hover:bg-[var(--color-surface-hover)] transition-colors duration-[var(--transition-fast)]">
              {columns.map((col) => (
                <td key={col} className="px-3 py-1.5 border-b border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  {String(row[col] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ResultContent({ result }: { result: unknown }) {
  // Table: array of objects
  if (isArrayOfObjects(result)) {
    return <DataTable data={result} />;
  }

  // String: render as text
  if (typeof result === 'string') {
    return (
      <pre className="text-[var(--text-xs)] font-mono overflow-x-auto whitespace-pre-wrap text-[var(--color-text-secondary)] bg-[var(--color-bg-secondary)] rounded-[var(--radius-md)] p-2.5 leading-relaxed">
        {result}
      </pre>
    );
  }

  // Object/other: JSON
  return (
    <pre className="text-[var(--text-xs)] font-mono overflow-x-auto whitespace-pre-wrap text-[var(--color-text-secondary)] bg-[var(--color-bg-secondary)] rounded-[var(--radius-md)] p-2.5 leading-relaxed">
      {JSON.stringify(result, null, 2)}
    </pre>
  );
}

export const ToolResultRenderer = memo(function ToolResultRenderer({ data }: RendererProps<ToolResultPartData>) {
  const [expanded, setExpanded] = useState(false);
  const hasError = data.isError;

  return (
    <div
      className={`rounded-[var(--radius-lg)] border bg-[var(--color-tool-bg)] ${
        hasError ? 'border-[var(--color-error)]/30' : 'border-[var(--color-tool-border)]'
      }`}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-2 px-3 py-2 text-left text-[var(--color-text-secondary)] hover:text-[var(--color-text)] transition-colors duration-[var(--transition-fast)] cursor-pointer"
        aria-expanded={expanded}
      >
        {hasError ? (
          <div className="shrink-0 w-4 h-4 rounded-full bg-[var(--color-error)]/10 flex items-center justify-center">
            <X size={10} className="text-[var(--color-error)]" strokeWidth={3} />
          </div>
        ) : (
          <div className="shrink-0 w-4 h-4 rounded-full bg-[var(--color-success)]/10 flex items-center justify-center">
            <Check size={10} className="text-[var(--color-success)]" strokeWidth={3} />
          </div>
        )}
        <span className="font-mono text-[var(--text-xs)] font-medium text-[var(--color-text)]">{data.toolName}</span>
        <span className={`text-[0.6875rem] ${hasError ? 'text-[var(--color-error)]' : 'text-[var(--color-text-muted)]'}`}>
          {hasError ? 'error' : 'completed'}
        </span>
        {data.elapsedMs !== undefined && (
          <span className="flex items-center gap-1 text-[0.6875rem] text-[var(--color-text-muted)] tabular-nums">
            <Clock size={10} />
            {formatElapsed(data.elapsedMs)}
          </span>
        )}
        <ChevronRight
          size={13}
          className={`ml-auto shrink-0 text-[var(--color-text-muted)] transition-transform duration-150 ${expanded ? 'rotate-90' : ''}`}
        />
      </button>
      {expanded && (
        <div className="border-t border-[var(--color-tool-border)] px-3 py-2.5">
          <ResultContent result={data.result} />
        </div>
      )}
    </div>
  );
});
