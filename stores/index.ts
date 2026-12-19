import { useStore } from "zustand";
import { parseSave } from "@/core/save/migrate";
import { DEFAULT_SAVE } from "@/core/save/schema";
import { IDLE } from "@/core/timer/engine";
import { parseTimerState } from "@/core/timer/schema";
import type { TimerEvent } from "@/core/timer/types";
import { createLocalRepository } from "@/platform/localRepository";
import { createSaveStore, type SaveStore } from "./save";
import { createTimerStore, type TimerStore } from "./timer";

/** The app's live stores. Import only from code that runs in the browser. */

export const saveStore = createSaveStore(
  createLocalRepository({ key: "pomodoro.save", parse: parseSave, fallback: DEFAULT_SAVE }),
);

const timerListeners = new Set<(event: TimerEvent) => void>();

/** Hears about phase changes made in this tab. Returns an unsubscribe. */
export function onTimerEvent(listener: (event: TimerEvent) => void): () => void {
  timerListeners.add(listener);
  return () => timerListeners.delete(listener);
}

export const timerStore = createTimerStore({
  repository: createLocalRepository({ key: "pomodoro.timer", parse: parseTimerState, fallback: IDLE }),
  saves: saveStore,
  onEvent: (event) => timerListeners.forEach((listener) => listener(event)),
});

export const useSave = <T>(selector: (state: SaveStore) => T) => useStore(saveStore, selector);
export const useTimer = <T>(selector: (state: TimerStore) => T) => useStore(timerStore, selector);
