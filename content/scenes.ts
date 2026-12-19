import { everyFrame, sprite } from "./items";
import type { SceneDef, SceneId } from "./types";

/** The world's size in art pixels. Everything is placed on this grid. */
export const WORLD = { w: 320, h: 180 } as const;

const FLOOR_Y = 132;

export const SCENES: Record<SceneId, SceneDef> = {
  outside: {
    id: "outside",
    name: "Outside",
    focus: { x: 80, w: 160 },
    backdrop: [
      { from: "top", to: "bottom", color: "var(--sky)" },
      { from: 18, to: 74, sprite: sprite("clouds-far", 232, 56), driftMs: 1000 },
      { from: 36, to: 108, sprite: sprite("clouds-near", 304, 72), driftMs: 480 },
      { from: 180, to: "bottom", color: "#8ABD77" },
      { from: 156, to: 180, sprite: sprite("grass", 192, 24, 48), anim: everyFrame(48, 130) },
    ],
    defaultLayout: [],
    openDuring: ["idle"],
  },
  cabin: {
    id: "cabin",
    name: "Cabin",
    // The timer sign and the desk.
    focus: { x: 58, w: 204 },
    backdrop: [
      { from: "top", to: FLOOR_Y, sprite: sprite("wall", 96, 24) },
      { from: FLOOR_Y, to: "bottom", sprite: sprite("floor", 96, 32) },
      { from: FLOOR_Y - 3, to: FLOOR_Y + 2, sprite: sprite("skirting", 8, 5) },
    ],
    defaultLayout: [
      { instanceId: "timer-sign", itemId: "timer-sign", x: 60, y: 0 },
      { instanceId: "door-exit", itemId: "door-exit", x: 16, y: 72 },
      { instanceId: "window", itemId: "window", x: 72, y: 62 },
      { instanceId: "corkboard", itemId: "corkboard", x: 200, y: 68 },
      { instanceId: "door-shop", itemId: "door-shop", x: 264, y: 72 },
      { instanceId: "rug", itemId: "rug", x: 106, y: 150 },
      { instanceId: "bookshelf", itemId: "bookshelf", x: 77, y: 100 },
      { instanceId: "desk", itemId: "desk", x: 126, y: 110 },
      { instanceId: "plant", itemId: "plant", x: 216, y: 118 },
      { instanceId: "book", itemId: "book", x: 20, y: 1, on: "desk" },
      { instanceId: "clock", itemId: "clock", x: 45, y: -7, on: "desk" },
    ],
    companionSeat: "desk",
    openDuring: ["idle", "focus", "break", "free"],
  },
};
