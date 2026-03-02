import { FileText } from 'lucide-react';

interface PdfPreviewProps {
  data: string; // base64 encoded PDF
  title?: string;
}

export function PdfPreview({ data, title }: PdfPreviewProps) {
  const dataUri = `data:application/pdf;base64,${data}`;

  return (
    <div className="w-full h-full flex flex-col">
      {title && (
        <div className="px-4 py-2 text-[var(--text-xs)] font-medium text-[var(--color-text-muted)] border-b border-[var(--color-border)] bg-[var(--color-surface)] shrink-0">
          {title}
        </div>
      )}
      {data ? (
        <iframe
          src={dataUri}
          className="flex-1 w-full border-0"
          title={title ?? 'PDF Preview'}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto">
              <FileText size={28} className="text-[var(--color-text-muted)]" />
            </div>
            <div>
              <p className="text-[var(--text-sm)] font-medium text-[var(--color-text)]">
                PDF Document
              </p>
              <p className="text-[var(--text-xs)] text-[var(--color-text-muted)] mt-1">
                {title ?? 'No preview available'}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
