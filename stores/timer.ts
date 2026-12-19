import { createStore } from "zustand/vanilla";
import { recordFocus } from "@/core/economy/ledger";
import type { Repository } from "@/core/save/repository";
import type { Save } from "@/core/save/schema";
import * as engine from "@/core/timer/engine";
import type { Plan, TimerEvent, TimerState, Transition } from "@/core/timer/types";

export interface TimerStore {
  timer: TimerState;
  /** The time of the latest tick or action. Views derive the countdown from it. */
  now: number;
  start(plan: Plan): void;
  pause(): void;
  resume(): void;
  skip(): void;
  stop(): void;
  tick(): void;
}

interface Dependencies {
  repository: Repository<TimerState>;
  /** The part of the save store the timer needs. */
  saves: { getState(): { save: Save; update(change: (save: Save) => Save): void } };
  clock?: () => number;
  newRunId?: () => string;
  onEvent?: (event: TimerEvent) => void;
}

export function createTimerStore({
  repository,
  saves,
  clock = Date.now,
  newRunId = () => crypto.randomUUID(),
  onEvent,
}: Dependencies) {
  const store = createStore<TimerStore>((set) => {
    const apply = (transition: (state: TimerState, now: number) => Transition) => {
      const now = clock();
      // Another tab may have paused or moved on, so start from what is stored.
      const current = repository.load();
      const { state, events } = transition(current, now);
      if (state !== current) repository.save(state);
      set((previous) => ({
        now,
        // Keep the old object when nothing changed, so views don't re-render.
        timer: state === current && JSON.stringify(previous.timer) === JSON.stringify(state) ? previous.timer : state,
      }));
      for (const event of events) {
        if (event.type === "focusEnded") {
          saves.getState().update((save) => recordFocus(save, event));
        }
        onEvent?.(event);
      }
    };

    return {
      timer: repository.load(),
      now: clock(),
      start: (plan) => apply((_, now) => engine.start(plan, newRunId(), now)),
      pause: () => apply(engine.pause),
      resume: () => apply(engine.resume),
      skip: () => apply(engine.skip),
      stop: () => apply(engine.stop),
      tick: () =>
        apply((state, now) =>
          engine.tick(state, now, {
            autoStartNext: saves.getState().save.settings.autoStartNext,
          }),
        ),
    };
  });
  repository.subscribe((timer) => store.setState({ timer, now: clock() }));
  return store;
}
