import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_SAVE } from "@/core/save/schema";
import { COMPANIONS } from "./companions";
import { ICONS, ITEMS } from "./items";
import { SCENES } from "./scenes";
import { SOUNDS } from "./sounds";
import { THEMES } from "./themes";
import type { SpriteDef } from "./types";

/** Content is plain data, so mistakes in it are caught here rather than on screen. */

const strips: SpriteDef[] = [
  ...Object.values(ICONS),
  ...Object.values(ITEMS).map((item) => item.sprite),
  ...Object.values(COMPANIONS).flatMap((c) => [c.sheet, ...Object.values(c.wears ?? {}).map((w) => w.sprite)]),
];
const backdrops = Object.values(SCENES).flatMap((scene) => scene.backdrop.flatMap((layer) => layer.sprite ?? []));

function expectSize({ src }: SpriteDef, size: [number, number]) {
  const path = `public${src}`;
  expect(existsSync(path)).toBe(true);
  const png = readFileSync(path);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual(size);
}

it.each(strips.map((s) => [s.src, s] as const))("%s holds its frames side by side", (_, sprite) => {
  expectSize(sprite, [sprite.w * (sprite.frames ?? 1), sprite.h]);
});

it.each(backdrops.map((s) => [s.src, s] as const))("%s stacks its frames", (_, sprite) => {
  expectSize(sprite, [sprite.w, sprite.h * (sprite.frames ?? 1)]);
});

describe.each(Object.values(SCENES))("scene $id", (scene) => {
  const byId = new Map(scene.defaultLayout.map((placed) => [placed.instanceId, placed]));

  it("uses unique ids and known items", () => {
    expect(byId.size).toBe(scene.defaultLayout.length);
    for (const placed of scene.defaultLayout) expect(ITEMS).toHaveProperty(placed.itemId);
  });

  it("puts surface items on something, and nothing else", () => {
    for (const placed of scene.defaultLayout) {
      expect(Boolean(placed.on && byId.has(placed.on))).toBe(ITEMS[placed.itemId].zone === "surface");
    }
  });

  it("seats the companion on an item with a seat", () => {
    if (!scene.companionSeat) return;
    const host = byId.get(scene.companionSeat);
    expect(host && ITEMS[host.itemId].anchors?.seat).toBeDefined();
  });
});

it("only animates frames that exist", () => {
  for (const { anim, sprite } of [
    ...Object.values(ITEMS),
    ...Object.values(SCENES).flatMap((scene) => scene.backdrop),
  ]) {
    for (const { frame } of anim ?? []) expect(frame).toBeLessThan(sprite?.frames ?? 1);
  }
  for (const companion of Object.values(COMPANIONS)) {
    for (const anim of Object.values(companion.animations)) {
      for (const { frame } of anim) expect(frame).toBeLessThan(companion.sheet.frames ?? 1);
    }
  }
});

it("never sells anything useful", () => {
  for (const item of Object.values(ITEMS)) {
    if (item.behavior) expect(item.price).toBeUndefined();
  }
});

it("has the content a new save points at", () => {
  expect(COMPANIONS).toHaveProperty(DEFAULT_SAVE.profile.companionId);
  expect(THEMES).toHaveProperty(DEFAULT_SAVE.profile.themeId);
  expect(SOUNDS).toHaveProperty(DEFAULT_SAVE.settings.alarmId);
});
