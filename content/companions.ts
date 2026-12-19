import { sprite } from "./items";
import type { CompanionDef } from "./types";

export const COMPANIONS: Record<string, CompanionDef> = {
  porcupine: {
    id: "porcupine",
    name: "Porcupine",
    sheet: sprite("porcupine", 37, 34, 2),
    pivot: { x: 18, y: 34 },
    anchors: { face: { x: 12, y: 10 }, head: { x: 8, y: 0 } },
    animations: {
      idle: [
        { frame: 0, ms: 3400 },
        { frame: 1, ms: 140 },
        { frame: 0, ms: 2200 },
        { frame: 1, ms: 120 },
        { frame: 0, ms: 160 },
        { frame: 1, ms: 120 },
      ],
    },
    wears: { study: { sprite: sprite("glasses", 17, 7), at: "face" } },
  },
};

export const DEFAULT_COMPANION = COMPANIONS.porcupine;
