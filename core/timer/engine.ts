import type { FocusEnded, Phase, Plan, TimerEvent, TimerState, Transition } from "./types";

/**
 * Pure timer rules. Nothing here reads the clock: `now` is always passed in,
 * and remaining time is always derived from `endsAt`, so late or missing ticks
 * can never make a session run long.
 */

const MINUTE = 60_000;

/**
 * A tick arriving later than this after a phase ended means the computer slept
 * or the page was closed. The next phase then waits instead of running unseen.
 */
export const LATE_TICK_MS = 90_000;

export interface EngineOptions {
  autoStartNext: boolean;
}

type Running = Extract<TimerState, { status: "running" }>;
type Paused = Extract<TimerState, { status: "paused" }>;

export const IDLE: TimerState = { status: "idle" };

const same = (state: TimerState): Transition => ({ state, events: [] });

export function phaseLengthMs(plan: Plan, phase: Phase): number {
  return (phase === "focus" ? plan.focusMin : plan.breakMin) * MINUTE;
}

export function remainingMs(state: TimerState, now: number): number {
  switch (state.status) {
    case "running":
      return Math.max(0, state.endsAt - now);
    case "paused":
      return state.remainingMs;
    case "ready":
      return phaseLengthMs(state.plan, state.phase);
    default:
      return 0;
  }
}

function elapsedMs(state: Running | Paused, now: number): number {
  const length = phaseLengthMs(state.plan, state.phase);
  return Math.min(length, Math.max(0, length - remainingMs(state, now)));
}

function beginPhase(
  run: { runId: string; plan: Plan; round: number; phase: Phase },
  at: number,
): Transition {
  const { runId, plan, round, phase } = run;
  return {
    state: {
      status: "running",
      runId,
      plan,
      round,
      phase,
      startedAt: at,
      endsAt: at + phaseLengthMs(plan, phase),
    },
    events: [{ type: "phaseStarted", phase, round }],
  };
}

function focusEnded(state: Running | Paused, now: number, completed: boolean): FocusEnded {
  return {
    type: "focusEnded",
    id: `${state.runId}:${state.round}`,
    startedAt: state.startedAt,
    endedAt: now,
    minutes: Math.floor(elapsedMs(state, now) / MINUTE),
    completed,
  };
}

/** Leaves the current phase and lines up whatever follows it. */
function leavePhase(
  state: Running | Paused,
  endedAt: number,
  { completed, autoStart, late = false }: { completed: boolean; autoStart: boolean; late?: boolean },
): Transition {
  const events: TimerEvent[] = [];
  if (state.phase === "focus") events.push(focusEnded(state, endedAt, completed));

  const planDone = state.phase === "focus" && state.round >= state.plan.sessions;
  const nextPhase: Phase = state.phase === "focus" ? "break" : "focus";
  events.push({ type: "phaseEnded", phase: state.phase, next: planDone ? null : nextPhase, completed, late });

  if (planDone) {
    events.push({ type: "planCompleted" });
    return {
      state: { status: "complete", runId: state.runId, plan: state.plan, finishedAt: endedAt },
      events,
    };
  }

  const next = {
    runId: state.runId,
    plan: state.plan,
    round: state.phase === "focus" ? state.round : state.round + 1,
    phase: nextPhase,
  };
  if (!autoStart) return { state: { status: "ready", ...next }, events };

  const begun = beginPhase(next, endedAt);
  return { state: begun.state, events: [...events, ...begun.events] };
}

export function start(plan: Plan, runId: string, now: number): Transition {
  return beginPhase({ runId, plan, round: 1, phase: "focus" }, now);
}

export function pause(state: TimerState, now: number): Transition {
  if (state.status !== "running") return same(state);
  return same({
    status: "paused",
    runId: state.runId,
    plan: state.plan,
    round: state.round,
    phase: state.phase,
    startedAt: state.startedAt,
    remainingMs: remainingMs(state, now),
  });
}

/** Continues a paused phase, or begins one that was waiting. */
export function resume(state: TimerState, now: number): Transition {
  if (state.status === "ready") return beginPhase(state, now);
  if (state.status !== "paused") return same(state);
  return same({
    status: "running",
    runId: state.runId,
    plan: state.plan,
    round: state.round,
    phase: state.phase,
    startedAt: state.startedAt,
    endsAt: now + state.remainingMs,
  });
}

/** Ends the current phase (or a waiting break) early. The user is present, so the next one starts. */
export function skip(state: TimerState, now: number): Transition {
  if (state.status === "ready" && state.phase === "break") {
    return beginPhase({ ...state, round: state.round + 1, phase: "focus" }, now);
  }
  if (state.status !== "running" && state.status !== "paused") return same(state);
  return leavePhase(state, now, { completed: false, autoStart: true });
}

/** Abandons the plan, still crediting minutes already studied. */
export function stop(state: TimerState, now: number): Transition {
  const active = state.status === "running" || state.status === "paused";
  const events = active && state.phase === "focus" ? [focusEnded(state, now, false)] : [];
  return { state: IDLE, events };
}

export function tick(state: TimerState, now: number, options: EngineOptions): Transition {
  if (state.status !== "running" || now < state.endsAt) return same(state);
  const late = now - state.endsAt > LATE_TICK_MS;
  // Use the true end time, not the tick time, so lateness never accumulates.
  return leavePhase(state, state.endsAt, { completed: true, autoStart: options.autoStartNext && !late, late });
}

/** "25:00", or "1:00:00" once there is an hour to show. */
export function formatClock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const tail = `${pad(minutes)}:${pad(total % 60)}`;
  return hours > 0 ? `${hours}:${tail}` : tail;
}
