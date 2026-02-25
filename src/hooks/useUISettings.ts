import { create } from 'zustand';

interface UISettingsState {
  showThoughts: boolean;
  toggleThoughts: () => void;
  setShowThoughts: (show: boolean) => void;
}

export const useUISettings = create<UISettingsState>((set) => ({
  showThoughts: true,
  toggleThoughts: () => set((s) => ({ showThoughts: !s.showThoughts })),
  setShowThoughts: (show) => set({ showThoughts: show }),
}));
