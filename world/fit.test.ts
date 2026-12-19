import { expect, it } from "vitest";
import { WORLD } from "@/content/scenes";
import { fit } from "./fit";

const SCREENS = [[1280, 720], [1440, 900], [1920, 1080], [768, 1024], [1211, 908], [375, 812]] as const;
const DENSITIES = [1, 1.25, 1.5, 2, 3];

it.each(SCREENS.flatMap(([w, h]) => DENSITIES.map((dpr) => [w, h, dpr] as const)))(
  "%i×%i at %s× puts art pixels on whole device pixels and fits",
  (w, h, dpr) => {
    const { px, left, top } = fit(w, h, dpr);
    for (const value of [px, left, top]) expect(value * dpr).toBeCloseTo(Math.round(value * dpr), 6);
    expect(px * dpr).toBeGreaterThanOrEqual(1);
    expect(px * WORLD.w).toBeLessThanOrEqual(w);
    expect(px * WORLD.h).toBeLessThanOrEqual(h);
  },
);

it("never shrinks below one device pixel", () => {
  expect(fit(200, 100, 1).px).toBe(1);
});
