import { createContext, useContext, type ReactNode } from 'react';
import type { RendererRegistry } from '@/core/registry.ts';
import type { EventStreamConfig } from '@/core/types.ts';

interface AgentUIContextValue {
  registry: RendererRegistry;
  streamConfig: EventStreamConfig | null;
}

const AgentUIContext = createContext<AgentUIContextValue | null>(null);

interface AgentUIProviderProps {
  registry: RendererRegistry;
  streamConfig?: EventStreamConfig | null;
  children: ReactNode;
}

export function AgentUIProvider({ registry, streamConfig = null, children }: AgentUIProviderProps) {
  return (
    <AgentUIContext.Provider value={{ registry, streamConfig }}>
      {children}
    </AgentUIContext.Provider>
  );
}

export function useAgentUI(): AgentUIContextValue {
  const ctx = useContext(AgentUIContext);
  if (!ctx) {
    throw new Error('useAgentUI must be used within an <AgentUIProvider>');
  }
  return ctx;
}
