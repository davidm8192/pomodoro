import { describe, expect, it } from "vitest";
import { IDLE, LATE_TICK_MS, formatClock, pause, remainingMs, resume, skip, start, stop, tick } from "./engine";
import type { Plan, TimerEvent, TimerState } from "./types";

const MIN = 60_000;
const T0 = 1_800_000_000_000;
const plan: Plan = { sessions: 2, focusMin: 25, breakMin: 5 };
const auto = { autoStartNext: true };
const manual = { autoStartNext: false };

const begin = (p: Plan = plan) => start(p, "run", T0).state;
const focusEvents = (events: TimerEvent[]) => events.filter((e) => e.type === "focusEnded");

describe("full cycle", () => {
  it("goes study, break, study, complete with no trailing break", () => {
    let state = begin();
    const seen: string[] = [];
    const credited: TimerEvent[] = [];
    for (let now = T0; now <= T0 + 60 * MIN; now += 1000) {
      const result = tick(state, now, auto);
      state = result.state;
      credited.push(...focusEvents(result.events));
      const label = state.status === "running" ? `${state.phase}${state.round}` : state.status;
      if (seen.at(-1) !== label) seen.push(label);
    }
    expect(seen).toEqual(["focus1", "break1", "focus2", "complete"]);
    expect(state).toMatchObject({ status: "complete", finishedAt: T0 + 55 * MIN });
    expect(credited).toMatchObject([
      { id: "run:1", minutes: 25, completed: true },
      { id: "run:2", minutes: 25, completed: true },
    ]);
  });

  it("completes a single-session plan without a break", () => {
    const { state, events } = tick(begin({ ...plan, sessions: 1 }), T0 + 25 * MIN, auto);
    expect(state.status).toBe("complete");
    expect(events.map((e) => e.type)).toEqual(["focusEnded", "phaseEnded", "planCompleted"]);
  });
});

describe("remaining time", () => {
  it("follows the clock no matter how many ticks were missed", () => {
    expect(remainingMs(begin(), T0 + 10 * MIN)).toBe(15 * MIN);
  });

  it("does not accumulate lateness across phases", () => {
    const { state } = tick(begin(), T0 + 25 * MIN + 40_000, auto);
    expect(state).toMatchObject({ phase: "break", endsAt: T0 + 30 * MIN });
  });
});

describe("pause and resume", () => {
  it("freezes time, then shifts the end", () => {
    const paused = pause(begin(), T0 + 10 * MIN).state;
    expect(remainingMs(paused, T0 + 500 * MIN)).toBe(15 * MIN);
    expect(tick(paused, T0 + 500 * MIN, auto).state).toBe(paused);
    expect(resume(paused, T0 + 500 * MIN).state).toMatchObject({ status: "running", endsAt: T0 + 515 * MIN });
  });

  it("credits only studied minutes, not paused ones", () => {
    const resumed = resume(pause(begin(), T0 + 10 * MIN).state, T0 + 100 * MIN).state;
    const { events } = skip(resumed, T0 + 103 * MIN);
    expect(focusEvents(events)).toMatchObject([{ minutes: 13, completed: false }]);
  });
});

describe("skip", () => {
  it("credits whole minutes and starts the break", () => {
    const { state, events } = skip(begin(), T0 + 7.9 * MIN);
    expect(focusEvents(events)).toMatchObject([{ minutes: 7, completed: false }]);
    expect(state).toMatchObject({ status: "running", phase: "break", round: 1 });
  });

  it("moves from a break to the next study session without credit", () => {
    const onBreak = skip(begin(), T0 + MIN).state;
    const { state, events } = skip(onBreak, T0 + 2 * MIN);
    expect(focusEvents(events)).toEqual([]);
    expect(state).toMatchObject({ phase: "focus", round: 2 });
  });

  it("works while paused, and on a waiting break", () => {
    const { state, events } = skip(pause(begin(), T0 + 3 * MIN).state, T0 + 60 * MIN);
    expect(focusEvents(events)).toMatchObject([{ minutes: 3 }]);
    expect(state).toMatchObject({ status: "running", phase: "break" });

    const waiting = tick(begin(), T0 + 25 * MIN, manual).state;
    expect(skip(waiting, T0 + 26 * MIN).state).toMatchObject({ status: "running", phase: "focus", round: 2 });
  });
});

describe("sleep and closed tabs", () => {
  it("waits for the user and caps credit at the planned length", () => {
    const { state, events } = tick(begin(), T0 + 8 * 60 * MIN, auto);
    expect(state).toMatchObject({ status: "ready", phase: "break", round: 1 });
    expect(focusEvents(events)).toMatchObject([{ minutes: 25, completed: true, endedAt: T0 + 25 * MIN }]);
  });

  it("treats a tick inside the grace period as on time", () => {
    expect(tick(begin(), T0 + 25 * MIN + LATE_TICK_MS, auto).state.status).toBe("running");
    expect(tick(begin(), T0 + 25 * MIN + LATE_TICK_MS + 1, auto).state.status).toBe("ready");
  });
});

describe("phaseEnded", () => {
  const ended = (events: TimerEvent[]) => events.filter((e) => e.type === "phaseEnded");

  it("says whether time ran out, the user skipped, or it was noticed late", () => {
    expect(ended(tick(begin(), T0 + 25 * MIN, auto).events)).toEqual([
      { type: "phaseEnded", phase: "focus", next: "break", completed: true, late: false },
    ]);
    expect(ended(skip(begin(), T0 + MIN).events)).toMatchObject([{ completed: false }]);
    expect(ended(tick(begin(), T0 + 300 * MIN, auto).events)).toMatchObject([{ completed: true, late: true }]);
  });

  it("has nothing next at the end of the plan", () => {
    expect(ended(tick(begin({ ...plan, sessions: 1 }), T0 + 25 * MIN, auto).events)).toMatchObject([{ next: null }]);
  });
});

describe("autoStartNext off", () => {
  it("waits, then starts a full phase on resume", () => {
    const { state } = tick(begin(), T0 + 25 * MIN, manual);
    expect(state.status).toBe("ready");
    expect(remainingMs(state, T0 + 99 * MIN)).toBe(5 * MIN);
    expect(resume(state, T0 + 40 * MIN).state).toMatchObject({ status: "running", phase: "break", endsAt: T0 + 45 * MIN });
  });
});

describe("stop", () => {
  it("credits a study session in progress and nothing else", () => {
    const { state, events } = stop(begin(), T0 + 12 * MIN);
    expect(state).toEqual(IDLE);
    expect(events).toMatchObject([{ type: "focusEnded", minutes: 12, completed: false }]);
    expect(stop(skip(begin(), T0 + MIN).state, T0 + 2 * MIN).events).toEqual([]);
  });
});

it("ignores actions that do not apply", () => {
  const complete: TimerState = { status: "complete", runId: "run", plan, finishedAt: T0 };
  for (const state of [IDLE, complete]) {
    expect(pause(state, T0).state).toBe(state);
    expect(resume(state, T0).state).toBe(state);
    expect(skip(state, T0).state).toBe(state);
    expect(tick(state, T0, auto).state).toBe(state);
  }
});

it("formats the clock", () => {
  expect(formatClock(25 * MIN)).toBe("25:00");
  expect(formatClock(60 * MIN)).toBe("1:00:00");
  expect(formatClock(59 * MIN + 59_001)).toBe("1:00:00");
  expect(formatClock(1)).toBe("00:01");
  expect(formatClock(0)).toBe("00:00");
});
