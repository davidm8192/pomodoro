import { expect, it } from "vitest";
import { balance } from "@/core/economy/ledger";
import type { Repository } from "@/core/save/repository";
import { DEFAULT_SAVE, type Save } from "@/core/save/schema";
import { IDLE } from "@/core/timer/engine";
import type { TimerState } from "@/core/timer/types";
import { createSaveStore } from "./save";
import { createTimerStore } from "./timer";

const MIN = 60_000;
const plan = { sessions: 2, focusMin: 25, breakMin: 5 };

/** One shared browser storage that several "tabs" can open. */
function browser() {
  const cell = <T,>(initial: T): Repository<T> => {
    let text = JSON.stringify(initial);
    return { load: () => JSON.parse(text), save: (v) => void (text = JSON.stringify(v)), subscribe: () => () => {} };
  };
  const saveRepo = cell<Save>(DEFAULT_SAVE);
  const timerRepo = cell<TimerState>(IDLE);
  const time = { now: 1_000_000 };
  let runs = 0;
  const openTab = () => {
    const saves = createSaveStore(saveRepo);
    const timer = createTimerStore({ repository: timerRepo, saves, clock: () => time.now, newRunId: () => `run${++runs}` });
    return { saves, timer };
  };
  return { openTab, time, saveRepo };
}

it("resumes a running session after a refresh", () => {
  const { openTab, time } = browser();
  openTab().timer.getState().start(plan);
  time.now += 10 * MIN;
  const { timer } = openTab();
  timer.getState().tick();
  expect(timer.getState().timer).toMatchObject({ status: "running", phase: "focus", endsAt: 1_000_000 + 25 * MIN });
});

it("records one session when two tabs both see it end", () => {
  const { openTab, time, saveRepo } = browser();
  const a = openTab();
  a.timer.getState().start(plan);
  const b = openTab();
  time.now += 25 * MIN;
  a.timer.getState().tick();
  b.timer.getState().tick();
  expect(saveRepo.load().history).toHaveLength(1);
  expect(balance(saveRepo.load().ledger)).toBe(25);
  expect(b.timer.getState().timer).toEqual(a.timer.getState().timer);
});

it("respects a pause made in another tab", () => {
  const { openTab, time } = browser();
  const a = openTab();
  a.timer.getState().start(plan);
  const b = openTab();
  a.timer.getState().pause();
  time.now += 60 * MIN;
  b.timer.getState().tick();
  expect(b.timer.getState().timer).toMatchObject({ status: "paused", remainingMs: 25 * MIN });
});

it("does not lose another tab's change when saving", () => {
  const { openTab, saveRepo } = browser();
  const a = openTab();
  const b = openTab();
  a.saves.getState().update((s) => ({ ...s, settings: { ...s.settings, volume: 0.1 } }));
  b.saves.getState().update((s) => ({ ...s, profile: { ...s.profile, themeId: "night" } }));
  expect(saveRepo.load()).toMatchObject({ settings: { volume: 0.1 }, profile: { themeId: "night" } });
});
