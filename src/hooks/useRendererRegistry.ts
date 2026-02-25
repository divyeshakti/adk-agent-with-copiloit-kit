import { useMemo } from 'react';
import { RendererRegistry } from '@/core/registry.ts';
import { createDefaultRegistry } from '@/renderers/index.ts';
import type { ContentPartType, RendererComponent } from '@/core/types.ts';

interface RegistryOverrides {
  [type: string]: RendererComponent;
}

/**
 * Creates a renderer registry, optionally extending the defaults with overrides.
 */
export function useRendererRegistry(overrides?: RegistryOverrides): RendererRegistry {
  return useMemo(() => {
    const registry = createDefaultRegistry();
    if (overrides) {
      for (const [type, renderer] of Object.entries(overrides)) {
        registry.register(type as ContentPartType, renderer);
      }
    }
    return registry;
  }, [overrides]);
}
