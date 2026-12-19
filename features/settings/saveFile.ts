import { parseSave } from "@/core/save/migrate";
import type { Save } from "@/core/save/schema";
import { saveStore } from "@/stores";

export function downloadSave() {
  const text = JSON.stringify(saveStore.getState().save, null, 2);
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `pomodoro-time-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  // Some browsers start the download after this function returns.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Reads a saved copy, or null when the file isn't one. */
export async function readSave(file: File): Promise<Save | null> {
  try {
    return parseSave(JSON.parse(await file.text()));
  } catch {
    return null;
  }
}

/** Swaps in a saved copy, keeping the current save beside it in this browser. */
export function replaceSave(next: Save) {
  const { save, update } = saveStore.getState();
  try {
    localStorage.setItem(`pomodoro.save.backup-${Date.now()}`, JSON.stringify(save));
  } catch {
    // Storage is full or refused. The user has already confirmed, so carry on.
  }
  update(() => next);
}
