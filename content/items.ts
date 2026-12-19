import type { ItemDef, SpriteDef } from "./types";

export const sprite = (name: string, w: number, h: number, frames?: number): SpriteDef => ({
  src: `/sprites/${name}.png`,
  w,
  h,
  frames,
});

const DEFS: ItemDef[] = [
  // Fixtures
  {
    id: "timer-sign",
    name: "timer",
    zone: "wall",
    sprite: sprite("timer-sign", 200, 58),
    footprint: { w: 200, h: 58 },
    display: "timer",
    fixed: true,
    starter: true,
  },
  {
    id: "door-exit",
    name: "way out",
    zone: "wall",
    sprite: sprite("door-exit", 40, 62),
    footprint: { w: 40, h: 62 },
    behavior: "exit",
    fixed: true,
    starter: true,
  },
  {
    id: "door-shop",
    name: "shop",
    zone: "wall",
    sprite: sprite("door-shop", 40, 62, 2),
    footprint: { w: 40, h: 62 },
    behavior: "shop",
    states: { closed: 0, open: 1 },
    fixed: true,
    starter: true,
  },

  // Useful things: always owned, never sold
  {
    id: "desk",
    name: "desk",
    zone: "floor",
    sprite: sprite("desk", 61, 50),
    footprint: { w: 61, h: 12 },
    anchors: { seat: { x: 30, y: 2 } },
    starter: true,
  },
  {
    id: "clock",
    name: "alarm clock",
    zone: "surface",
    sprite: sprite("clock", 13, 14),
    footprint: { w: 13, h: 4 },
    behavior: "clock",
    starter: true,
  },
  {
    id: "corkboard",
    name: "tasks",
    zone: "wall",
    sprite: sprite("corkboard", 52, 50),
    footprint: { w: 52, h: 50 },
    behavior: "tasks",
    starter: true,
  },
  {
    id: "window",
    name: "window",
    zone: "wall",
    sprite: sprite("window", 40, 34),
    footprint: { w: 40, h: 34 },
    behavior: "window",
    starter: true,
  },

  // Decoration
  { id: "book", name: "open book", zone: "surface", sprite: sprite("book", 20, 9), footprint: { w: 20, h: 8 }, starter: true },
  { id: "bookshelf", name: "bookshelf", zone: "floor", sprite: sprite("bookshelf", 30, 40), footprint: { w: 30, h: 8 }, starter: true },
  { id: "plant", name: "potted plant", zone: "floor", sprite: sprite("plant", 20, 32), footprint: { w: 14, h: 6 }, starter: true },
  { id: "rug", name: "round rug", zone: "floor", sprite: sprite("rug", 100, 16), footprint: { w: 100, h: 16 }, flat: true, starter: true },

  // Outside
  { id: "cloud-large", name: "cloud", zone: "wall", sprite: sprite("cloud-large", 56, 20), footprint: { w: 56, h: 20 }, fixed: true },
  { id: "cloud-small", name: "cloud", zone: "wall", sprite: sprite("cloud-small", 34, 13), footprint: { w: 34, h: 13 }, fixed: true },
];

export const ITEMS: Record<string, ItemDef> = Object.fromEntries(DEFS.map((def) => [def.id, def]));
