import type { ContentPartType, RendererComponent } from './types.ts';

export class RendererRegistry {
  private renderers = new Map<string, RendererComponent>();
  private fallback: RendererComponent | null = null;

  register<T = unknown>(type: ContentPartType, renderer: RendererComponent<T>): this {
    this.renderers.set(type, renderer as RendererComponent);
    return this;
  }

  unregister(type: ContentPartType): this {
    this.renderers.delete(type);
    return this;
  }

  setFallback(renderer: RendererComponent): this {
    this.fallback = renderer;
    return this;
  }

  resolve(type: ContentPartType): RendererComponent | null {
    return this.renderers.get(type) ?? this.fallback;
  }

  has(type: ContentPartType): boolean {
    return this.renderers.has(type);
  }

  types(): string[] {
    return [...this.renderers.keys()];
  }

  clone(): RendererRegistry {
    const copy = new RendererRegistry();
    for (const [type, renderer] of this.renderers) {
      copy.renderers.set(type, renderer);
    }
    copy.fallback = this.fallback;
    return copy;
  }
}
