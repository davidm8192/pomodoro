import { z } from "zod";

/** Changing this shape means bumping SAVE_VERSION and adding a migration. */
export const SAVE_VERSION = 2;

export const MINI_WINDOW_VIEWS = ["clock", "companion", "tasks"] as const;
export type MiniWindowView = (typeof MINI_WINDOW_VIEWS)[number];

export const PLAN_LIMITS = {
  sessions: { min: 1, max: 12 },
  focusMin: { min: 1, max: 180 },
  breakMin: { min: 1, max: 60 },
} as const;

const within = ({ min, max }: { min: number; max: number }) => z.number().int().min(min).max(max);

export const planSchema = z.object({
  sessions: within(PLAN_LIMITS.sessions),
  focusMin: within(PLAN_LIMITS.focusMin),
  breakMin: within(PLAN_LIMITS.breakMin),
});

export const placedItemSchema = z.object({
  instanceId: z.string(),
  itemId: z.string(),
  x: z.number().int(),
  y: z.number().int(),
  flip: z.boolean().optional(),
  /** Instance this item sits on. Its x/y are then relative to that host. */
  on: z.string().optional(),
});

export const focusRecordSchema = z.object({
  id: z.string(),
  startedAt: z.number(),
  endedAt: z.number(),
  minutes: z.number().int().nonnegative(),
  completed: z.boolean(),
});

export const ledgerEntrySchema = z.object({
  id: z.string(),
  at: z.number(),
  delta: z.number().int(),
  reason: z.enum(["focus", "purchase", "gift"]),
  itemId: z.string().optional(),
});

export const taskSchema = z.object({
  id: z.string(),
  text: z.string(),
  done: z.boolean(),
  createdAt: z.number(),
});

export const saveSchema = z.object({
  version: z.literal(SAVE_VERSION),
  profile: z.object({ companionId: z.string(), themeId: z.string() }),
  settings: z.object({
    plan: planSchema,
    autoStartNext: z.boolean(),
    alarmId: z.string(),
    volume: z.number().min(0).max(1),
    motion: z.enum(["system", "full", "reduced"]),
    readableFont: z.boolean(),
    miniWindowOnStart: z.boolean(),
    miniWindowView: z.enum(MINI_WINDOW_VIEWS),
    notifications: z.boolean(),
  }),
  /** Only rooms the user has rearranged. Others use the scene's default layout. */
  rooms: z.record(z.string(), z.array(placedItemSchema)),
  tasks: z.array(taskSchema),
  /** Append-only. */
  history: z.array(focusRecordSchema),
  /** Append-only. Balance and ownership are derived from it. */
  ledger: z.array(ledgerEntrySchema),
});

export type Settings = z.infer<typeof saveSchema>["settings"];
export type Save = z.infer<typeof saveSchema>;
export type PlacedItem = z.infer<typeof placedItemSchema>;
export type FocusRecord = z.infer<typeof focusRecordSchema>;
export type LedgerEntry = z.infer<typeof ledgerEntrySchema>;
export type Task = z.infer<typeof taskSchema>;

export const DEFAULT_SAVE: Save = {
  version: SAVE_VERSION,
  profile: { companionId: "porcupine", themeId: "standard" },
  settings: {
    plan: { sessions: 3, focusMin: 25, breakMin: 5 },
    autoStartNext: true,
    alarmId: "bell",
    volume: 0.6,
    motion: "system",
    readableFont: false,
    miniWindowOnStart: false,
    miniWindowView: "companion",
    notifications: false,
  },
  rooms: {},
  tasks: [],
  history: [],
  ledger: [],
};
