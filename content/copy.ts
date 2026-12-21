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

/** Desktop notifications. */
export const ALERTS = {
  BREAK: { title: "Time for a break", body: "Nicely done. Stretch, sip some water, look out of the window." },
  STUDY: { title: "Back to the desk", body: "Break's over. Your seat is still warm." },
  DONE: { title: "All done!", body: "That was the last session. The rest of the day is yours." },
} as const;

export const SETTINGS = {
  TITLE: "settings",
  /** Narrow views show the brief name. */
  TABS: { main: { full: "main" }, more: { full: "more" }, save: { full: "save file", brief: "save" } },
  TIMER: "timer",
  NEXT_SESSION: "Changes apply to your next session.",
  ALARM: "alarm",
  NO_ALARM: "no sound",
  PREVIEW: "play alarm",
  VOLUME: "volume",
  THEME: "theme",
  AUTO_START: "start the next part by itself",
  NOTIFICATIONS: "desktop notifications",
  NOTIFICATIONS_DENIED: "Your browser is blocking these. Allow notifications for this site, then try again.",
  NOTIFICATIONS_UNSUPPORTED: "This browser doesn't offer these.",
  MINI_WINDOW: "mini-window",
  MINI_WINDOW_ON_START: "open when I start",
  MINI_WINDOW_VIEW: "show",
  MINI_WINDOW_VIDEO: "In this browser, the mini-window only shows the clock.",
  MINI_WINDOW_NONE: "This browser can't float a window. The countdown is in the tab's title.",
  MOTION: "movement",
  MOTIONS: { system: "same as my device", full: "full", reduced: "reduced" },
  READABLE_FONT: "plain, easy-to-read font",
  SAVE_INTRO: "Everything is kept in this browser. Save a copy to back it up or move it elsewhere.",
  EXPORT: "save a copy",
  IMPORT: "load a copy",
  IMPORT_BAD: "That file isn't a Pomodoro Time! save, or it's from a newer version.",
  IMPORT_ASK: (minutes: number, tasks: number) =>
    `This copy has ${minutes} study minutes and ${tasks} ${tasks === 1 ? "task" : "tasks"}. Replace what's here now?`,
  IMPORT_YES: "replace",
  IMPORT_NO: "keep mine",
  IMPORT_DONE: "Loaded. Your previous save was kept in this browser as a backup.",
  DONE: "done",
} as const;

export const TASKS = {
  TITLE: "tasks",
  EMPTY: "Nothing pinned yet. What are you working on?",
  ADD: "pin",
  PLACEHOLDER: "add a task",
  REMOVE: (text: string) => `remove ${text}`,
  CLEAR: "clear finished",
  OPEN: (count: number) => (count ? `tasks · ${count} to do` : "tasks"),
} as const;

export const MINI = {
  OPEN: "pop out the clock",
  CLOSE: "put the clock back",
  UNSUPPORTED: "can't float here",
  VIEWS: { clock: "clock", companion: "clock and companion", tasks: "clock and tasks" },
  NEXT_VIEW: "change view",
} as const;

export const COMING_SOON = "coming soon";
