import { create } from "zustand";
import type { SceneId } from "@/content/types";

export type DialogId = "exit" | "settings" | "tasks";

export type MiniWindowState = { kind: "document"; window: Window } | { kind: "video" };

interface UiStore {
  scene: SceneId;
  /** Set while the doors are closing on the way to another scene. */
  nextScene: SceneId | null;
  dialog: DialogId | null;
  miniWindow: MiniWindowState | null;
  /** Begins a door transition. The scene changes once the doors are shut. */
  travel(to: SceneId): void;
  arrive(): void;
  openDialog(dialog: DialogId): void;
  closeDialog(): void;
}

export const useUi = create<UiStore>((set) => ({
  scene: "outside",
  nextScene: null,
  dialog: null,
  miniWindow: null,
  travel: (to) => 
    set((state) => ({
      nextScene: to === state.scene ? null : to,
      // Asking to leave makes no sense once we're leaving. Other dialogs can stay open.
      dialog: state.dialog === "exit" ? null : state.dialog,
    })),
  arrive: () => set((state) => (state.nextScene ? { scene: state.nextScene, nextScene: null } : state)),
  openDialog: (dialog) => set({ dialog }),
  closeDialog: () => set({ dialog: null }),
}));
