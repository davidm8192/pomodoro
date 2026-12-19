export type Phase = "focus" | "break";

export interface Plan {
  sessions: number;
  focusMin: number;
  breakMin: number;
}

interface ActiveRun {
  runId: string;
  plan: Plan;
  /** 1-based study session number. */
  round: number;
  phase: Phase;
}

export type TimerState =
  | { status: "idle" }
  | (ActiveRun & {
      status: "running";
      /** When this phase first started, ignoring pauses. */
      startedAt: number;
      endsAt: number;
    })
  | (ActiveRun & {
      status: "paused";
      startedAt: number;
      remainingMs: number;
    })
  /** The next phase is lined up and waiting for the user. */
  | (ActiveRun & { status: "ready" })
  | { status: "complete"; runId: string; plan: Plan; finishedAt: number };

export type TimerStatus = TimerState["status"];

export interface FocusEnded {
  type: "focusEnded";
  /** Stable per study session, so recording it twice is harmless. */
  id: string;
  startedAt: number;
  endedAt: number;
  /** Whole minutes actually studied. */
  minutes: number;
  /** False when the session was skipped or abandoned early. */
  completed: boolean;
}

export interface PhaseEnded {
  type: "phaseEnded";
  phase: Phase;
  /** Null at the end of the plan. */
  next: Phase | null;
  /** True when time ran out, false when the user skipped. */
  completed: boolean;
  /** Noticed long afterwards, such as when a laptop wakes up. */
  late: boolean;
}

export type TimerEvent =
  | FocusEnded
  | PhaseEnded
  | { type: "phaseStarted"; phase: Phase; round: number }
  | { type: "planCompleted" };

export interface Transition {
  state: TimerState;
  events: TimerEvent[];
}
