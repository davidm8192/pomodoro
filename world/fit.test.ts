import { describe, expect, it } from "vitest";
import { SCENES, WORLD } from "@/content/scenes";
import { closeUpOf } from "./closeUp";
import { fit, fitCloseUp } from "./fit";

const SCREENS = [[1280, 720], [1440, 900], [1920, 1080], [768, 1024], [1211, 908], [375, 812], [320, 568], [900, 300]] as const;
const DENSITIES = [1, 1.25, 1.5, 2, 3];
const CASES = SCREENS.flatMap(([w, h]) => DENSITIES.map((dpr) => [w, h, dpr] as const));

describe.each(Object.values(SCENES))("$id", ({ focus }) => {
  it.each(CASES)("%i×%i at %s×: whole device pixels, and the focus stays in view", (w, h, dpr) => {
    const { px, left, top, visible } = fit(w, h, dpr, focus);
    for (const value of [px, left, top]) expect(value * dpr).toBeCloseTo(Math.round(value * dpr), 6);
    expect(px * dpr).toBeGreaterThanOrEqual(1);
    expect(px * WORLD.h).toBeLessThanOrEqual(h);
    expect(visible.from).toBeLessThanOrEqual(focus.x);
    expect(visible.to).toBeGreaterThanOrEqual(focus.x + focus.w);
  });
});

it("shows the whole world whenever it fits at a comfortable size", () => {
  const { visible } = fit(1211, 908, 2, SCENES.cabin.focus);
  expect(visible.from).toBeLessThanOrEqual(0);
  expect(visible.to).toBeGreaterThanOrEqual(WORLD.w);
});

it("zooms in on a phone instead of shrinking the room", () => {
  expect(fit(390, 844, 3, SCENES.cabin.focus).px).toBeGreaterThan(fit(390, 844, 3).px);
});

it("changes smoothly while the window is resized", () => {
  for (let w = 300; w < 1400; w++) {
    expect(Math.abs(fit(w + 1, 900, 2, SCENES.cabin.focus).px - fit(w, 900, 2, SCENES.cabin.focus).px)).toBeLessThanOrEqual(0.5);
  }
});

it("never shrinks below one device pixel", () => {
  expect(fit(200, 100, 1).px).toBe(1);
});

it("fills a small view with the companion and its desk", () => {
  const area = closeUpOf(SCENES.cabin);
  for (const [w, h] of [[300, 170], [240, 90], [500, 400]]) {
    const { px, left, top } = fitCloseUp(w, h, 2, area);
    expect(left + area.x * px).toBeGreaterThanOrEqual(-0.5);
    expect(left + (area.x + area.w) * px).toBeLessThanOrEqual(w + 0.5);
    expect(top + area.y * px).toBeGreaterThanOrEqual(-0.5);
    expect(top + (area.y + area.h) * px).toBeLessThanOrEqual(h + 0.5);
  }
});
