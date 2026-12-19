import { ALERTS } from "@/content/copy";
import { SOUNDS } from "@/content/sounds";
import type { Phase } from "@/core/timer/types";
import { notify } from "@/platform/notify";
import { playSound, unlockSound } from "@/platform/sound";
import { onTimerEvent, saveStore } from "@/stores";

/** Plays the chosen alarm. Rising for a break, falling for a return to study. */
export function ring(next: Phase | null) {
  const { alarmId, volume } = saveStore.getState().save.settings;
  const sound = SOUNDS[alarmId];
  if (sound) playSound(sound, volume, { falling: next === "focus" });
}

/** Rings and notifies when time runs out. Returns a cleanup. */
export function startAlerts(): () => void {
  document.addEventListener("pointerdown", unlockSound);
  document.addEventListener("keydown", unlockSound);
  const stop = onTimerEvent((event) => {
    // A skip needs no alarm, and one that went off hours ago would only startle.
    if (event.type !== "phaseEnded" || !event.completed || event.late) return;
    ring(event.next);
    if (saveStore.getState().save.settings.notifications) {
      const message = event.next === null ? ALERTS.DONE : event.next === "break" ? ALERTS.BREAK : ALERTS.STUDY;
      notify(message.title, message.body);
    }
  });
  return () => {
    stop();
    document.removeEventListener("pointerdown", unlockSound);
    document.removeEventListener("keydown", unlockSound);
  };
}
