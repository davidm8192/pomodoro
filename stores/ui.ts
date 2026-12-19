import { create } from "zustand";
import type { SceneId } from "@/content/types";

interface UiStore {
  scene: SceneId;
  /** Set while the doors are closing on the way to another scene. */
  nextScene: SceneId | null;
  exitDialogOpen: boolean;
  /** Begins a door transition. The scene changes once the doors are shut. */
  travel(to: SceneId): void;
  arrive(): void;
  setExitDialogOpen(open: boolean): void;
}

export const useUi = create<UiStore>((set) => ({
  scene: "outside",
  nextScene: null,
  exitDialogOpen: false,
  travel: (to) => set((state) => ({ nextScene: to === state.scene ? null : to, exitDialogOpen: false })),
  arrive: () => set((state) => (state.nextScene ? { scene: state.nextScene, nextScene: null } : state)),
  setExitDialogOpen: (exitDialogOpen) => set({ exitDialogOpen }),
}));
