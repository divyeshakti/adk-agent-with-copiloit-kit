import { create } from 'zustand';
import type { ArtifactPartData } from '@/core/types.ts';

interface ArtifactPanelState {
  isOpen: boolean;
  artifact: ArtifactPartData | null;
  isFullscreen: boolean;
  open: (artifact: ArtifactPartData) => void;
  close: () => void;
  toggleFullscreen: () => void;
}

export const useArtifactPanel = create<ArtifactPanelState>((set) => ({
  isOpen: false,
  artifact: null,
  isFullscreen: false,
  open: (artifact) => set({ isOpen: true, artifact, isFullscreen: false }),
  close: () => set({ isOpen: false, artifact: null, isFullscreen: false }),
  toggleFullscreen: () => set((s) => ({ isFullscreen: !s.isFullscreen })),
}));
