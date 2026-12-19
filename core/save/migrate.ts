import { SAVE_VERSION, saveSchema, type Save } from "./schema";

type Migration = (old: Record<string, unknown>) => Record<string, unknown>;

/** Keyed by the version being upgraded from. Each returns the next version. */
const migrations: Record<number, Migration> = {};

/** Upgrades and validates stored data. Returns null when it can't be trusted. */
export function parseSave(raw: unknown): Save | null {
  if (typeof raw !== "object" || raw === null) return null;
  let data = raw as Record<string, unknown>;
  while (typeof data.version === "number" && data.version < SAVE_VERSION) {
    const migrate = migrations[data.version];
    if (!migrate) return null;
    data = migrate(data);
  }
  const result = saveSchema.safeParse(data);
  return result.success ? result.data : null;
}
