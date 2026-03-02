import { useCallback, useMemo, memo } from 'react';
import {
  FileText,
  Download,
  ExternalLink,
  Globe,
  FileCode,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import type { RendererProps, ArtifactPartData } from '@/core/types.ts';
import { useArtifactPanel } from '@/hooks/useArtifactPanel.ts';

function getArtifactMeta(data: ArtifactPartData) {
  const mime = data.mimeType ?? '';
  const name = data.name.toLowerCase();

  if (mime === 'text/html' || name.endsWith('.html') || name.endsWith('.htm')) {
    return { icon: Globe, label: 'HTML App', color: 'text-orange-500', bgColor: 'bg-orange-50 dark:bg-orange-950/30' };
  }
  if (mime === 'text/markdown' || mime === 'text/x-markdown' || name.endsWith('.md') || name.endsWith('.mdx')) {
    return { icon: FileText, label: 'Markdown Document', color: 'text-blue-500', bgColor: 'bg-blue-50 dark:bg-blue-950/30' };
  }
  if (mime === 'application/pdf' || name.endsWith('.pdf')) {
    return { icon: FileText, label: 'PDF Document', color: 'text-red-500', bgColor: 'bg-red-50 dark:bg-red-950/30' };
  }
  if (mime.startsWith('image/')) {
    return { icon: ImageIcon, label: 'Image', color: 'text-emerald-500', bgColor: 'bg-emerald-50 dark:bg-emerald-950/30' };
  }
  if (
    mime === 'text/javascript' || mime === 'application/javascript' ||
    mime === 'text/typescript' || mime === 'text/python' || mime === 'text/css' ||
    name.endsWith('.js') || name.endsWith('.ts') || name.endsWith('.tsx') ||
    name.endsWith('.py') || name.endsWith('.css') || name.endsWith('.json')
  ) {
    return { icon: FileCode, label: 'Code', color: 'text-violet-500', bgColor: 'bg-violet-50 dark:bg-violet-950/30' };
  }

  return { icon: FileText, label: 'File', color: 'text-[var(--color-accent)]', bgColor: 'bg-[var(--color-accent-muted)]' };
}

function MiniPreview({ data }: { data: ArtifactPartData }) {
  const mime = data.mimeType ?? '';
  const name = data.name.toLowerCase();
  const content = typeof data.data === 'string' ? data.data : '';

  // Image thumbnail
  if (mime.startsWith('image/') && content) {
    return (
      <img
        src={`data:${mime};base64,${content}`}
        alt={data.name}
        className="w-full h-full object-cover"
      />
    );
  }

  // HTML mini-preview: show first few lines as code
  if (mime === 'text/html' || name.endsWith('.html')) {
    const lines = content.split('\n').slice(0, 8).join('\n');
    return (
      <div className="w-full h-full overflow-hidden p-2.5">
        <pre className="text-[0.55rem] leading-tight font-[var(--font-mono)] text-[var(--color-text-muted)] whitespace-pre-wrap break-all opacity-60">
          {lines}
        </pre>
      </div>
    );
  }

  // Markdown mini-preview: show structure
  if (mime === 'text/markdown' || name.endsWith('.md')) {
    const lines = content.split('\n').slice(0, 10);
    return (
      <div className="w-full h-full overflow-hidden p-2.5 space-y-0.5">
        {lines.map((line, i) => {
          if (line.startsWith('# ')) {
            return <div key={i} className="h-2 w-3/4 rounded-full bg-[var(--color-text)] opacity-15" />;
          }
          if (line.startsWith('## ')) {
            return <div key={i} className="h-1.5 w-1/2 rounded-full bg-[var(--color-text)] opacity-12 mt-1" />;
          }
          if (line.startsWith('- ') || line.startsWith('* ')) {
            return (
              <div key={i} className="flex items-center gap-1 ml-1">
                <div className="w-0.5 h-0.5 rounded-full bg-[var(--color-text)] opacity-20" />
                <div className="h-1 w-2/3 rounded-full bg-[var(--color-text)] opacity-8" />
              </div>
            );
          }
          if (line.trim() === '') {
            return <div key={i} className="h-1" />;
          }
          return <div key={i} className="h-1 rounded-full bg-[var(--color-text)] opacity-8" style={{ width: `${40 + Math.random() * 50}%` }} />;
        })}
      </div>
    );
  }

  // PDF placeholder
  if (mime === 'application/pdf' || name.endsWith('.pdf')) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <FileText size={24} className="text-[var(--color-text-muted)] opacity-30" />
      </div>
    );
  }

  // Code mini-preview
  const lines = content.split('\n').slice(0, 8).join('\n');
  return (
    <div className="w-full h-full overflow-hidden p-2.5">
      <pre className="text-[0.55rem] leading-tight font-[var(--font-mono)] text-[var(--color-text-muted)] whitespace-pre-wrap break-all opacity-60">
        {lines || data.name}
      </pre>
    </div>
  );
}

export const ArtifactRenderer = memo(function ArtifactRenderer({ data, isStreaming }: RendererProps<ArtifactPartData>) {
  const openPanel = useArtifactPanel((s) => s.open);
  const meta = useMemo(() => getArtifactMeta(data), [data]);
  const Icon = meta.icon;
  const isPending = data.pending || (!data.data && isStreaming);

  const handleOpen = useCallback(() => {
    openPanel(data);
  }, [openPanel, data]);

  const handleDownload = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const content = typeof data.data === 'string' ? data.data : JSON.stringify(data.data, null, 2);
    const mime = data.mimeType ?? 'text/plain';

    let blob: Blob;
    if (mime === 'application/pdf' || mime.startsWith('image/')) {
      const binary = atob(content);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      blob = new Blob([bytes], { type: mime });
    } else {
      blob = new Blob([content], { type: mime });
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = data.name;
    a.click();
    URL.revokeObjectURL(url);
  }, [data]);

  if (isPending) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden shadow-[var(--shadow-xs)] max-w-[360px]">
        {/* Loading preview area */}
        <div className="h-[100px] bg-[var(--color-bg-secondary)] border-b border-[var(--color-border)] flex items-center justify-center">
          <Loader2 size={20} className="animate-spin text-[var(--color-text-muted)]" />
        </div>
        {/* Info bar */}
        <div className="flex items-center gap-3 px-3.5 py-2.5">
          <div className={`w-8 h-8 rounded-[var(--radius-md)] flex items-center justify-center shrink-0 ${meta.bgColor}`}>
            <Icon size={16} className={meta.color} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[var(--text-sm)] font-medium truncate text-[var(--color-text)]">{data.name}</div>
            <div className="text-[var(--text-xs)] text-[var(--color-text-muted)]">
              Generating...
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="group rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden shadow-[var(--shadow-xs)] hover:shadow-[var(--shadow-sm)] hover:border-[var(--color-border-strong)] transition-all duration-[var(--transition-base)] cursor-pointer max-w-[360px]"
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleOpen(); }}
    >
      {/* Mini preview area */}
      <div className="h-[100px] bg-[var(--color-bg-secondary)] border-b border-[var(--color-border)] relative overflow-hidden">
        <MiniPreview data={data} />
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-[var(--color-accent)]/0 group-hover:bg-[var(--color-accent)]/5 transition-colors duration-[var(--transition-base)] flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-lg)] bg-[var(--color-surface)] shadow-[var(--shadow-sm)] text-[var(--text-xs)] font-medium text-[var(--color-accent)]">
            <ExternalLink size={12} />
            Open Preview
          </div>
        </div>
      </div>

      {/* Info bar */}
      <div className="flex items-center gap-3 px-3.5 py-2.5">
        <div className={`w-8 h-8 rounded-[var(--radius-md)] flex items-center justify-center shrink-0 ${meta.bgColor}`}>
          <Icon size={16} className={meta.color} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[var(--text-sm)] font-medium truncate text-[var(--color-text)]">{data.name}</div>
          <div className="text-[var(--text-xs)] text-[var(--color-text-muted)]">
            {meta.label}
            {data.version && ` \u00B7 v${data.version}`}
          </div>
        </div>
        <button
          className="shrink-0 p-1.5 rounded-[var(--radius-md)] hover:bg-[var(--color-surface-hover)] transition-colors duration-[var(--transition-fast)] cursor-pointer opacity-0 group-hover:opacity-100 text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
          title="Download"
          onClick={handleDownload}
        >
          <Download size={14} />
        </button>
      </div>
    </div>
  );
});
