import { expect, it } from "vitest";
import { parseSave } from "./migrate";
import { DEFAULT_SAVE } from "./schema";

it("upgrades a version 1 save without losing anything", () => {
  const v1 = {
    version: 1,
    profile: { companionId: "porcupine", themeId: "standard" },
    settings: {
      plan: { sessions: 6, focusMin: 45, breakMin: 10 },
      autoStartNext: false,
      alarmId: "bell",
      volume: 0.3,
      motion: "reduced",
      readableFont: true,
      miniWindowOnStart: true,
    },
    rooms: {},
    tasks: [],
    history: [{ id: "a:1", startedAt: 1, endedAt: 2, minutes: 45, completed: true }],
    ledger: [{ id: "focus:a:1", at: 2, delta: 45, reason: "focus" }],
  };
  expect(parseSave(v1)).toEqual({
    ...v1,
    version: 2,
    settings: { ...v1.settings, miniWindowView: "companion", notifications: false },
  });
});

it("accepts a current save and refuses anything else", () => {
  expect(parseSave(DEFAULT_SAVE)).toEqual(DEFAULT_SAVE);
  for (const bad of [null, "text", {}, { version: 99 }, { ...DEFAULT_SAVE, ledger: "no" }]) expect(parseSave(bad)).toBeNull();
});
