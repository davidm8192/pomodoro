import { COMING_SOON, MINI, TASKS, TIMER } from "@/content/copy";
import type { BehaviorId } from "@/content/types";
import type { TimerState } from "@/core/timer/types";
import { miniWindowSupport } from "@/platform/miniWindow";
import { saveStore, timerStore } from "@/stores";
import { useUi } from "@/stores/ui";
import type { Interaction } from "@/world/PlacedItem";
import { openMiniWindow, toggleMiniWindow } from "./miniwindow/control";
import { toggleText } from "./timerText";

export function toggleTimer() {
  const { timer, pause, resume } = timerStore.getState();
  if (timer.status === "running") pause();
  else resume();
}

/** Starts the saved plan. Call it from a click, so the mini-window is allowed to open too. */
export function startSession() {
  const { plan, miniWindowOnStart } = saveStore.getState().save.settings;
  if (miniWindowOnStart) void openMiniWindow();
  timerStore.getState().start(plan);
}

/** Leaves the cabin, asking first if that would cut a session short. */
export function requestExit() {
  const { timer, stop } = timerStore.getState();
  if (timer.status === "complete") stop();
  else useUi.getState().openDialog("exit");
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
  tasks: () => {
    const open = saveStore.getState().save.tasks.filter((task) => !task.done).length;
    return {
      label: TASKS.OPEN(open),
      state: String(Math.min(open, 5)),
      onActivate: () => useUi.getState().openDialog("tasks"),
    };
  },
  window: () => {
    if (miniWindowSupport() === "none") return { label: MINI.UNSUPPORTED };
    return { label: useUi.getState().miniWindow ? MINI.CLOSE : MINI.OPEN, onActivate: toggleMiniWindow };
  },
};

export const interactionFor = (behavior: BehaviorId, timer: TimerState) => BEHAVIORS[behavior](timer);
