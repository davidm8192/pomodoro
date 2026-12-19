import { describe, expect, it } from "vitest";
import { THEMES } from "./themes";

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const luminance = (rgb: number[]) => {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe.each(Object.values(THEMES))("$name", ({ colors, light = "#FFFFFF" }) => {
  it("keeps text readable on every surface", () => {
    const c = Object.fromEntries(Object.entries(colors).map(([key, hex]) => [key, channels(hex)]));
    expect(contrast(c.ink, c.panel)).toBeGreaterThan(4.5);
    expect(contrast(c.ink, c.button)).toBeGreaterThan(4.5);
    expect(contrast(c.inkSoft, c.field)).toBeGreaterThan(4.5);
    // The sky is seen through the theme's light. The title sits above it.
    const sky = c.sky.map((v, i) => v * channels(light)[i]);
    expect(contrast(c.title, sky)).toBeGreaterThan(4.5);
  });
});
