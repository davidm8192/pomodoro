import type { LedgerEntry, Save } from "../save/schema";
import type { FocusEnded } from "../timer/types";

export const ACORNS_PER_MINUTE = 1;

export function balance(ledger: readonly LedgerEntry[]): number {
  return ledger.reduce((sum, entry) => sum + entry.delta, 0);
}

/** Items bought or received. Starter items are owned by everyone and not listed. */
export function acquiredItemIds(ledger: readonly LedgerEntry[]): Set<string> {
  return new Set(ledger.flatMap((entry) => (entry.itemId ? [entry.itemId] : [])));
}

/** Records a study session and its acorns. Safe to call twice for one session. */
export function recordFocus(save: Save, event: FocusEnded): Save {
  if (event.minutes < 1 || save.history.some((record) => record.id === event.id)) return save;
  const { id, startedAt, endedAt, minutes, completed } = event;
  return {
    ...save,
    history: [...save.history, { id, startedAt, endedAt, minutes, completed }],
    ledger: [
      ...save.ledger,
      { id: `focus:${id}`, at: endedAt, delta: minutes * ACORNS_PER_MINUTE, reason: "focus" },
    ],
  };
}
