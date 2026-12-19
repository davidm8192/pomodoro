import { z } from "zod";
import { planSchema } from "../save/schema";
import type { TimerState } from "./types";

const run = {
  runId: z.string(),
  plan: planSchema,
  round: z.number().int().min(1),
  phase: z.enum(["focus", "break"]),
};

const timerStateSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("idle") }),
  z.object({ status: z.literal("running"), ...run, startedAt: z.number(), endsAt: z.number() }),
  z.object({ status: z.literal("paused"), ...run, startedAt: z.number(), remainingMs: z.number() }),
  z.object({ status: z.literal("ready"), ...run }),
  z.object({
    status: z.literal("complete"),
    runId: z.string(),
    plan: planSchema,
    finishedAt: z.number(),
  }),
]);

export function parseTimerState(raw: unknown): TimerState | null {
  const result = timerStateSchema.safeParse(raw);
  return result.success ? result.data : null;
}
