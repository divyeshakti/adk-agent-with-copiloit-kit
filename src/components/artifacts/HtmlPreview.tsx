import { useMemo } from 'react';

interface HtmlPreviewProps {
  html: string;
  title?: string;
}

export function HtmlPreview({ html, title }: HtmlPreviewProps) {
  const srcDoc = useMemo(() => {
    // Wrap raw HTML in a minimal document if it doesn't have <html> or <body>
    const hasDocument = /<html[\s>]/i.test(html) || /<body[\s>]/i.test(html);
    if (hasDocument) return html;

    return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
  </style>
</head>
<body>${html}</body>
</html>`;
  }, [html]);

  return (
    <div className="w-full h-full flex flex-col">
      {title && (
        <div className="px-4 py-2 text-[var(--text-xs)] font-medium text-[var(--color-text-muted)] border-b border-[var(--color-border)] bg-[var(--color-surface)]">
          {title}
        </div>
      )}
      <iframe
        srcDoc={srcDoc}
        sandbox="allow-scripts allow-same-origin"
        className="flex-1 w-full border-0 bg-white"
        title={title ?? 'HTML Preview'}
      />
    </div>
  );
}
