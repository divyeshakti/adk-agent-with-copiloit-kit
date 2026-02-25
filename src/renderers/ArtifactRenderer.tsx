import { FileText, Download } from 'lucide-react';
import type { RendererProps, ArtifactPartData } from '@/core/types.ts';

export function ArtifactRenderer({ data }: RendererProps<ArtifactPartData>) {
  const isImage = data.mimeType?.startsWith('image/');

  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden shadow-[var(--shadow-xs)]">
      {isImage && typeof data.data === 'string' ? (
        <img
          src={`data:${data.mimeType};base64,${data.data}`}
          alt={data.name}
          className="max-w-full h-auto"
        />
      ) : (
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--color-accent-muted)] flex items-center justify-center shrink-0">
            <FileText size={18} className="text-[var(--color-accent)]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[var(--text-sm)] font-medium truncate text-[var(--color-text)]">{data.name}</div>
            {data.mimeType && (
              <div className="text-[var(--text-xs)] text-[var(--color-text-muted)]">{data.mimeType}</div>
            )}
          </div>
          <button
            className="shrink-0 p-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface-hover)] transition-colors duration-[var(--transition-fast)] cursor-pointer"
            title="Download"
          >
            <Download size={15} className="text-[var(--color-text-muted)]" />
          </button>
        </div>
      )}
    </div>
  );
}
