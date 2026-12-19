import { expect, it } from "vitest";
import { DEFAULT_SAVE } from "../save/schema";
import type { FocusEnded } from "../timer/types";
import { acquiredItemIds, balance, recordFocus } from "./ledger";

const event: FocusEnded = { type: "focusEnded", id: "run:1", startedAt: 0, endedAt: 1_500_000, minutes: 25, completed: true };

it("records a session once, however often it is reported", () => {
  const once = recordFocus(DEFAULT_SAVE, event);
  expect(recordFocus(once, event)).toBe(once);
  expect(once.history).toHaveLength(1);
  expect(balance(once.ledger)).toBe(25);
});

it("ignores sessions under a minute", () => {
  expect(recordFocus(DEFAULT_SAVE, { ...event, minutes: 0 })).toBe(DEFAULT_SAVE);
});

it("derives ownership and balance from purchases", () => {
  const ledger = [
    ...recordFocus(DEFAULT_SAVE, event).ledger,
    { id: "p1", at: 1, delta: -20, reason: "purchase" as const, itemId: "fern" },
  ];
  expect(balance(ledger)).toBe(5);
  expect([...acquiredItemIds(ledger)]).toEqual(["fern"]);
});
