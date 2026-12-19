import { TIMER } from "@/content/copy";
import { formatClock, remainingMs } from "@/core/timer/engine";
import type { TimerState } from "@/core/timer/types";

/** The countdown as shown to the user. Empty when nothing is being timed. */
export function clockText(timer: TimerState, now: number): string {
  if (timer.status === "idle" || timer.status === "complete") return "";
  return formatClock(remainingMs(timer, now));
}

export function statusText(timer: TimerState): string {
  switch (timer.status) {
    case "idle":
      return "";
    case "complete":
      return TIMER.COMPLETE;
    case "paused":
      return TIMER.PAUSED;
    case "ready":
      return timer.phase === "focus" ? TIMER.STUDY_READY : TIMER.BREAK_READY;
    case "running":
      return timer.phase === "focus" ? TIMER.STUDY : TIMER.BREAK;
  }
}

/** What skipping does next, or null when there is nothing to skip. */
export function skipText(timer: TimerState): string | null {
  if (timer.status === "idle" || timer.status === "complete") return null;
  if (timer.phase === "break") return TIMER.SKIP_TO_STUDY;
  if (timer.status === "ready") return null;
  return timer.round >= timer.plan.sessions ? TIMER.FINISH : TIMER.SKIP_TO_BREAK;
}

/** The main control's label, or null when the timer isn't in use. */
export function toggleText(timer: TimerState): string | null {
  switch (timer.status) {
    case "running":
      return TIMER.PAUSE;
    case "paused":
      return TIMER.RESUME;
    case "ready":
      return TIMER.BEGIN;
    default:
      return null;
  }
}
