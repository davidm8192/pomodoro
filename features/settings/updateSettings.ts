import type { Settings } from "@/core/save/schema";
import { saveStore } from "@/stores";

export function updateSettings(change: Partial<Settings>) {
  saveStore.getState().update((save) => ({ ...save, settings: { ...save.settings, ...change } }));
}
