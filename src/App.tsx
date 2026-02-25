import { useCallback, useState } from 'react';
import { AgentUIProvider } from './AgentUIProvider.tsx';
import { ConversationView } from './components/ConversationView.tsx';
import { InputArea } from './components/InputArea.tsx';
import { DebugPanel } from './components/DebugPanel.tsx';
import { useRendererRegistry } from './hooks/useRendererRegistry.ts';
import { useEventStreamStore } from './hooks/useEventStream.ts';
import { useSessionState } from './hooks/useSessionState.ts';
import { MOCK_EVENTS } from './demo/mock-events.ts';
import type { ADKEvent } from './core/types.ts';
import { useUISettings } from './hooks/useUISettings.ts';
import { Sun, Moon, Play, Brain, EyeOff } from 'lucide-react';

function AppInner() {
  const registry = useRendererRegistry();
  const blocks = useEventStreamStore((s) => s.blocks);
  const rawEvents = useEventStreamStore((s) => s.rawEvents);
  const status = useEventStreamStore((s) => s.status);
  const pushEvent = useEventStreamStore((s) => s.pushEvent);
  const reset = useEventStreamStore((s) => s.reset);
  const sessionState = useSessionState();

  const [dark, setDark] = useState(false);
  const showThoughts = useUISettings((s) => s.showThoughts);
  const toggleThoughts = useUISettings((s) => s.toggleThoughts);

  const handleSend = useCallback(
    (text: string) => {
      const event: ADKEvent = {
        id: `user-${Date.now()}`,
        author: 'user',
        content: { role: 'user', parts: [{ text }] },
        invocation_id: `inv-${Date.now()}`,
        timestamp: Date.now(),
      };
      pushEvent(event);
    },
    [pushEvent],
  );

  const loadDemo = useCallback(() => {
    reset();
    let i = 0;
    const interval = setInterval(() => {
      if (i >= MOCK_EVENTS.length) {
        clearInterval(interval);
        return;
      }
      pushEvent(MOCK_EVENTS[i]);
      i++;
    }, 600);
  }, [pushEvent, reset]);

  return (
    <AgentUIProvider registry={registry}>
      <div className={`${dark ? 'dark' : ''}`}>
        <div className="flex flex-col h-screen bg-[var(--color-bg)] text-[var(--color-text)] transition-colors duration-200">
          {/* Header */}
          <header className="flex items-center justify-between px-5 py-3 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-lg bg-[var(--color-accent)] flex items-center justify-center">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <span className="text-[var(--text-sm)] font-semibold tracking-tight text-[var(--color-text)]">
                ADK Agent UI
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={loadDemo}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-lg)] text-[var(--text-xs)] font-medium bg-[var(--color-accent)] text-[var(--color-accent-text)] hover:bg-[var(--color-accent-hover)] transition-all duration-[var(--transition-fast)] cursor-pointer shadow-[var(--shadow-xs)]"
              >
                <Play size={11} fill="currentColor" />
                Run Demo
              </button>
              <button
                onClick={toggleThoughts}
                className={`p-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface-hover)] transition-all duration-[var(--transition-fast)] cursor-pointer ${!showThoughts ? 'text-[var(--color-text-muted)]' : 'text-[var(--color-text-secondary)]'}`}
                title={showThoughts ? 'Hide thoughts' : 'Show thoughts'}
              >
                {showThoughts ? <Brain size={16} /> : <EyeOff size={16} />}
              </button>
              <button
                onClick={() => setDark(!dark)}
                className="p-2 rounded-[var(--radius-md)] hover:bg-[var(--color-surface-hover)] transition-all duration-[var(--transition-fast)] cursor-pointer text-[var(--color-text-secondary)]"
                title={dark ? 'Light mode' : 'Dark mode'}
              >
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
            </div>
          </header>

          {/* Conversation */}
          <ConversationView blocks={blocks} registry={registry} />

          {/* Input */}
          <InputArea onSend={handleSend} />

          {/* Debug */}
          <DebugPanel events={rawEvents} status={status} sessionState={sessionState} />
        </div>
      </div>
    </AgentUIProvider>
  );
}

export default function App() {
  return <AppInner />;
}
