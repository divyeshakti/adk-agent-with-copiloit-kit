import { RendererRegistry } from '@/core/registry.ts';
import { TextRenderer } from './TextRenderer.tsx';
import { ThoughtRenderer } from './ThoughtRenderer.tsx';
import { ToolCallRenderer } from './ToolCallRenderer.tsx';
import { ToolResultRenderer } from './ToolResultRenderer.tsx';
import { ArtifactRenderer } from './ArtifactRenderer.tsx';
import { AgentTransferRenderer } from './AgentTransferRenderer.tsx';
import { FallbackRenderer } from './FallbackRenderer.tsx';

export function createDefaultRegistry(): RendererRegistry {
  const registry = new RendererRegistry();

  registry
    .register('text', TextRenderer)
    .register('thought', ThoughtRenderer)
    .register('tool_call', ToolCallRenderer)
    .register('tool_result', ToolResultRenderer)
    .register('artifact', ArtifactRenderer)
    .register('agent_transfer', AgentTransferRenderer)
    .setFallback(FallbackRenderer);

  return registry;
}

export {
  TextRenderer,
  ThoughtRenderer,
  ToolCallRenderer,
  ToolResultRenderer,
  ArtifactRenderer,
  AgentTransferRenderer,
  FallbackRenderer,
};
