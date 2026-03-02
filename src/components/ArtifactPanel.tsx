import { useCallback, useEffect, useMemo } from 'react';
import {
  X,
  Maximize2,
  Minimize2,
  Download,
  FileText,
  FileCode,
  Globe,
  Image as ImageIcon,
} from 'lucide-react';
import { useArtifactPanel } from '@/hooks/useArtifactPanel.ts';
import { HtmlPreview } from './artifacts/HtmlPreview.tsx';
import { MarkdownPreview } from './artifacts/MarkdownPreview.tsx';
import { PdfPreview } from './artifacts/PdfPreview.tsx';
import type { ArtifactPartData } from '@/core/types.ts';

function getArtifactCategory(artifact: ArtifactPartData): 'html' | 'markdown' | 'pdf' | 'image' | 'code' | 'unknown' {
  const mime = artifact.mimeType ?? '';
  const name = artifact.name.toLowerCase();

  if (mime === 'text/html' || name.endsWith('.html') || name.endsWith('.htm')) return 'html';
  if (mime === 'text/markdown' || mime === 'text/x-markdown' || name.endsWith('.md') || name.endsWith('.mdx')) return 'markdown';
  if (mime === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
  if (mime.startsWith('image/')) return 'image';
  if (
    mime === 'text/javascript' || mime === 'application/javascript' ||
    mime === 'text/typescript' || mime === 'text/python' || mime === 'text/css' ||
    name.endsWith('.js') || name.endsWith('.ts') || name.endsWith('.tsx') ||
    name.endsWith('.py') || name.endsWith('.css') || name.endsWith('.json')
  ) return 'code';

  return 'unknown';
}

function getCategoryIcon(category: ReturnType<typeof getArtifactCategory>) {
  switch (category) {
    case 'html': return <Globe size={14} />;
    case 'markdown': return <FileText size={14} />;
    case 'pdf': return <FileText size={14} />;
    case 'image': return <ImageIcon size={14} />;
    case 'code': return <FileCode size={14} />;
    default: return <FileText size={14} />;
  }
}

function getCategoryLabel(category: ReturnType<typeof getArtifactCategory>) {
  switch (category) {
    case 'html': return 'HTML App';
    case 'markdown': return 'Document';
    case 'pdf': return 'PDF';
    case 'image': return 'Image';
    case 'code': return 'Code';
    default: return 'File';
  }
}

function ArtifactContent({ artifact }: { artifact: ArtifactPartData }) {
  const category = getArtifactCategory(artifact);
  const content = typeof artifact.data === 'string' ? artifact.data : JSON.stringify(artifact.data, null, 2);

  switch (category) {
    case 'html':
      return <HtmlPreview html={content} />;
    case 'markdown':
      return <MarkdownPreview content={content} />;
    case 'pdf':
      return <PdfPreview data={content} title={artifact.name} />;
    case 'image':
      return (
        <div className="w-full h-full flex items-center justify-center p-8 bg-[var(--color-bg)]">
          <img
            src={`data:${artifact.mimeType};base64,${content}`}
            alt={artifact.name}
            className="max-w-full max-h-full object-contain rounded-[var(--radius-md)] shadow-[var(--shadow-md)]"
          />
        </div>
      );
    case 'code':
      return (
        <div className="w-full h-full overflow-auto bg-[var(--color-bg-secondary)]">
          <pre className="p-6 text-[var(--text-xs)] leading-relaxed font-[var(--font-mono)] text-[var(--color-text)]">
            <code>{content}</code>
          </pre>
        </div>
      );
    default:
      return (
        <div className="w-full h-full flex items-center justify-center p-8">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-[var(--color-bg-secondary)] flex items-center justify-center mx-auto">
              <FileText size={28} className="text-[var(--color-text-muted)]" />
            </div>
            <p className="text-[var(--text-sm)] text-[var(--color-text-muted)]">
              No preview available for this file type
            </p>
            <pre className="text-[var(--text-xs)] text-[var(--color-text-muted)] max-w-md overflow-auto text-left bg-[var(--color-bg-secondary)] p-4 rounded-[var(--radius-md)]">
              {content.slice(0, 500)}
              {content.length > 500 && '...'}
            </pre>
          </div>
        </div>
      );
  }
}

export function ArtifactPanel() {
  const isOpen = useArtifactPanel((s) => s.isOpen);
  const artifact = useArtifactPanel((s) => s.artifact);
  const isFullscreen = useArtifactPanel((s) => s.isFullscreen);
  const close = useArtifactPanel((s) => s.close);
  const toggleFullscreen = useArtifactPanel((s) => s.toggleFullscreen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, close]);

  const category = useMemo(
    () => (artifact ? getArtifactCategory(artifact) : 'unknown'),
    [artifact],
  );

  const handleDownload = useCallback(() => {
    if (!artifact) return;
    const content = typeof artifact.data === 'string' ? artifact.data : JSON.stringify(artifact.data, null, 2);
    const mime = artifact.mimeType ?? 'text/plain';

    let blob: Blob;
    if (mime === 'application/pdf' || mime.startsWith('image/')) {
      // base64 encoded binary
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
    a.download = artifact.name;
    a.click();
    URL.revokeObjectURL(url);
  }, [artifact]);

  if (!isOpen || !artifact) return null;

  const panelClasses = isFullscreen
    ? 'fixed inset-0 z-50'
    : 'fixed inset-y-0 right-0 z-50 w-[min(56rem,70vw)]';

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-200 ${
          isFullscreen
            ? 'bg-[var(--color-bg)]'
            : 'bg-black/30 backdrop-blur-[2px]'
        }`}
        onClick={isFullscreen ? undefined : close}
      />

      {/* Panel */}
      <div
        className={`${panelClasses} flex flex-col bg-[var(--color-surface)] shadow-[var(--shadow-lg)] transition-all duration-200`}
        style={!isFullscreen ? { borderLeft: '1px solid var(--color-border)' } : undefined}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--color-border)] bg-[var(--color-surface)] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-[var(--radius-md)] bg-[var(--color-accent-muted)] flex items-center justify-center shrink-0 text-[var(--color-accent)]">
              {getCategoryIcon(category)}
            </div>
            <div className="min-w-0">
              <div className="text-[var(--text-sm)] font-medium text-[var(--color-text)] truncate">
                {artifact.name}
              </div>
              <div className="text-[var(--text-xs)] text-[var(--color-text-muted)]">
                {getCategoryLabel(category)}
                {artifact.mimeType && ` \u00B7 ${artifact.mimeType}`}
                {artifact.version && ` \u00B7 v${artifact.version}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              onClick={handleDownload}
              className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface-hover)] transition-colors duration-[var(--transition-fast)] cursor-pointer text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
              title="Download"
            >
              <Download size={15} />
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface-hover)] transition-colors duration-[var(--transition-fast)] cursor-pointer text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button
              onClick={close}
              className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface-hover)] transition-colors duration-[var(--transition-fast)] cursor-pointer text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
              title="Close"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          <ArtifactContent artifact={artifact} />
        </div>
      </div>
    </>
  );
}
