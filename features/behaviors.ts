import { COMING_SOON, TIMER } from "@/content/copy";
import type { BehaviorId } from "@/content/types";
import type { TimerState } from "@/core/timer/types";
import { timerStore } from "@/stores";
import { useUi } from "@/stores/ui";
import type { Interaction } from "@/world/PlacedItem";
import { toggleText } from "./timerText";

export function toggleTimer() {
  const { timer, pause, resume } = timerStore.getState();
  if (timer.status === "running") pause();
  else resume();
}

/** Leaves the cabin, asking first if that would cut a session short. */
export function requestExit() {
  const { timer, stop } = timerStore.getState();
  if (timer.status === "complete") stop();
  else useUi.getState().setExitDialogOpen(true);
}

const isFreeTime = (timer: TimerState) =>
  timer.status === "complete" || (timer.status !== "idle" && timer.phase === "break");

/** What each kind of object offers, given the timer. Adding a useful object starts here. */
const BEHAVIORS: Record<BehaviorId, (timer: TimerState) => Interaction> = {
  clock: (timer) => {
    const label = toggleText(timer);
    return label ? { label, onActivate: toggleTimer } : { label: "alarm clock" };
  },
  exit: (timer) => ({
    label: timer.status === "complete" ? TIMER.HOME : TIMER.EXIT,
    onActivate: requestExit,
  }),
  shop: (timer) => ({
    label: `shop · ${COMING_SOON}`,
    state: isFreeTime(timer) ? "open" : "closed",
  }),
  tasks: () => ({ label: `tasks · ${COMING_SOON}` }),
  window: () => ({ label: `mini-window · ${COMING_SOON}` }),
};

export const interactionFor = (behavior: BehaviorId, timer: TimerState) => BEHAVIORS[behavior](timer);
