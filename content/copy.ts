export const APP_TITLE = "Pomodoro Time!";

export const MENU = {
  TITLE: "POMODORO",
  SUBTITLE: "TIME!",
  MINUTES: { full: "minutes", brief: "min" },
  START: "start",
} as const;

/** The choices on the menu steppers. Settings will allow custom values later. */
export const PLAN_FIELDS = [
  { key: "sessions", label: "sessions", options: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], inMinutes: false },
  { key: "focusMin", label: "study", options: [15, 25, 30, 45, 60], inMinutes: true },
  { key: "breakMin", label: "break", options: [5, 10, 15, 20, 25, 30], inMinutes: true },
] as const;

export const TIMER = {
  STUDY: "time to study",
  BREAK: "break time",
  PAUSED: "paused",
  STUDY_READY: "ready to study?",
  BREAK_READY: "time for a break",
  COMPLETE: "all done!",
  SESSION: (round: number, total: number) => `session ${round} of ${total}`,
  PAUSE: "pause",
  RESUME: "resume",
  BEGIN: "begin",
  SKIP: "skip",
  SKIP_TO_BREAK: "skip to break",
  SKIP_TO_STUDY: "skip to study",
  FINISH: "finish session",
  EXIT: "exit",
  HOME: "head outside",
} as const;

export const EXIT_DIALOG = {
  TITLE: "leave the cabin?",
  BODY: "This ends your session. The minutes you have studied still count.",
  CONFIRM: "leave",
  CANCEL: "keep going",
} as const;

export const COMING_SOON = "coming soon";
