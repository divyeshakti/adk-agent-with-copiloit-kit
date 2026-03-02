import { useState } from 'react';
import { Outlet } from 'react-router';
import { AgentUIProvider } from '@/AgentUIProvider.tsx';
import { useRendererRegistry } from '@/hooks/useRendererRegistry.ts';
import { useUISettings } from '@/hooks/useUISettings.ts';
import { ArtifactPanel } from '@/components/ArtifactPanel.tsx';
import { Sun, Moon, Brain, EyeOff } from 'lucide-react';

export function RootLayout() {
  const registry = useRendererRegistry();
  const [dark, setDark] = useState(false);
  const showThoughts = useUISettings((s) => s.showThoughts);
  const toggleThoughts = useUISettings((s) => s.toggleThoughts);

  return (
    <AgentUIProvider registry={registry}>
      <div className={dark ? 'dark' : ''}>
        <div className="flex flex-col h-screen bg-[var(--color-bg)] text-[var(--color-text)] transition-colors duration-200">
          {/* Header */}
          <header className="flex items-center justify-between px-5 py-3 bg-[var(--color-surface)] border-b border-[var(--color-border)] shrink-0">
            <a
              href="/"
              className="flex items-center gap-2.5 no-underline"
            >
              <div className="w-6 h-6 rounded-lg bg-[var(--color-accent)] flex items-center justify-center">
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <span className="text-[var(--text-sm)] font-semibold tracking-tight text-[var(--color-text)]">
                ADK Agent UI
              </span>
            </a>
            <div className="flex items-center gap-1">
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

          {/* Page content */}
          <div className="flex-1 overflow-hidden">
            <Outlet />
          </div>

          {/* Global artifact panel */}
          <ArtifactPanel />
        </div>
      </div>
    </AgentUIProvider>
  );
}
