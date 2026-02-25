import type { RendererRegistry } from '@/core/registry.ts';
import type { RenderablePart, UserAction } from '@/core/types.ts';

interface ContentRendererProps {
  part: RenderablePart;
  registry: RendererRegistry;
  onAction?: (action: UserAction) => void;
}

export function ContentRenderer({ part, registry, onAction }: ContentRendererProps) {
  const Renderer = registry.resolve(part.type);

  if (!Renderer) {
    return null;
  }

  return (
    <Renderer
      part={part}
      data={part.data}
      isStreaming={part.status === 'streaming'}
      onAction={onAction}
    />
  );
}
