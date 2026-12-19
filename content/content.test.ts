import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_SAVE } from "@/core/save/schema";
import { COMPANIONS } from "./companions";
import { ITEMS } from "./items";
import { SCENES } from "./scenes";
import { THEMES } from "./themes";
import type { SpriteDef } from "./types";

/** Content is plain data, so mistakes in it are caught here rather than on screen. */

const sprites: SpriteDef[] = [
  ...Object.values(ITEMS).map((item) => item.sprite),
  ...Object.values(COMPANIONS).flatMap((c) => [c.sheet, ...Object.values(c.wears ?? {}).map((w) => w.sprite)]),
  ...Object.values(SCENES).flatMap((scene) => scene.backdrop.flatMap((layer) => layer.sprite ?? [])),
];

it.each(sprites.map((s) => [s.src, s] as const))("%s exists at its declared size", (_, sprite) => {
  const path = `public${sprite.src}`;
  expect(existsSync(path)).toBe(true);
  const png = readFileSync(path);
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([sprite.w * (sprite.frames ?? 1), sprite.h]);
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
});
