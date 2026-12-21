import { useEffect } from "react";
import { create } from "zustand";
import type { SceneId } from "@/content/types";

export type DialogId = "exit" | "settings" | "tasks";

/** What the pointer or keyboard is resting on, shown quietly in a corner instead of a label. */
export interface Hint {
  /** Which control set it, so leaving one control doesn't clear another's hint. */
  source: string;
  name: string;
  /** What using it would do, when that says more than the name. */
  action?: string;
}

export type MiniWindowState = { kind: "document"; window: Window } | { kind: "video" };

interface UiStore {
  scene: SceneId;
  /** Set while the doors are closing on the way to another scene. */
  nextScene: SceneId | null;
  dialog: DialogId | null;
  miniWindow: MiniWindowState | null;
  hint: Hint | null;
  /** Begins a door transition. The scene changes once the doors are shut. */
  travel(to: SceneId): void;
  arrive(): void;
  openDialog(dialog: DialogId): void;
  closeDialog(): void;
  showHint(hint: Hint): void;
  /** Clears the hint, if this source set it. */
  hideHint(source: string): void;
}

export const useUi = create<UiStore>((set) => ({
  scene: "outside",
  nextScene: null,
  dialog: null,
  miniWindow: null,
  hint: null,
  travel: (to) => 
    set((state) => ({
      nextScene: to === state.scene ? null : to,
      // Asking to leave makes no sense once we're leaving. Other dialogs can stay open.
      dialog: state.dialog === "exit" ? null : state.dialog,
    })),
  arrive: () => set((state) => (state.nextScene ? { scene: state.nextScene, nextScene: null, hint: null } : state)),
  openDialog: (dialog) => set({ dialog, hint: null }),
  closeDialog: () => set({ dialog: null }),
  showHint: (hint) => set({ hint }),
  hideHint: (source) => set((state) => (state.hint?.source === source ? { hint: null } : state)),
}));

/**
 * Pointer and focus handlers that show a control's hint. Controls in the
 * mini-window live in another document and leave the main page's hint alone.
 */
export function useHint(hint: Hint) {
  const { source, name, action } = hint;
  // Keep a showing hint current, as when the clock's "pause" turns into "resume".
  useEffect(() => {
    const shown = useUi.getState().hint;
    if (shown?.source === source && (shown.name !== name || shown.action !== action)) {
      useUi.getState().showHint({ source, name, action });
    }
  }, [source, name, action]);
  useEffect(() => () => useUi.getState().hideHint(source), [source]);

  const here = (event: { currentTarget: Element }) => event.currentTarget.ownerDocument === document;
  const show = (event: { currentTarget: Element }) => here(event) && useUi.getState().showHint(hint);
  const hide = (event: { currentTarget: Element }) => here(event) && useUi.getState().hideHint(hint.source);
  return { onPointerEnter: show, onFocus: show, onPointerLeave: hide, onBlur: hide };
}
