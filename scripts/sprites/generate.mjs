// Draws the placeholder art. To use final art instead, replace a file in
// public/sprites/ with one of the same size and remove its entry here.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { Canvas } from "./canvas.mjs";

const here = new URL("./", import.meta.url);
const outDir = new URL("../../public/sprites/", here);
mkdirSync(outDir, { recursive: true });

const W = { 900: "#3A2620", 700: "#5D4237", 600: "#75503A", 500: "#8A5A3C", 450: "#9A683F", 400: "#B07A4E", 300: "#D2A06D", 200: "#EBCB98" };
const K = "#000000";
const CREAM = "#FFF7B1";
const STONE = ["#5C5A5E", "#77757A", "#929095"];

const sprites = {};
const source = (name) => readFileSync(new URL(`source/${name}.png`, here));

// --- Companion and gear, from the original art ------------------------------

const porcupine = Canvas.downsample(source("porcupine"), 37, 34);
const blink = new Canvas(37, 34).paste(porcupine, 0, 0);
const SKIN = "#E0C5BA";
blink.rect(14, 11, 2, 3, SKIN).rect(14, 13, 2, 1, K);
blink.rect(23, 12, 2, 3, SKIN).rect(23, 14, 2, 1, K);
sprites.porcupine = Canvas.sheet([porcupine, blink]);

sprites.gear = Canvas.downsample(source("gear"), 21, 21);

sprites.glasses = new Canvas(17, 7).art(0, 0, [
  " KKKKK    KKKKK  ",
  "K     K  K     K ",
  "K     KKKK     KK",
  "K     K  K     K ",
  "K     K  K     K ",
  " KKKKK    KKKKK  ",
].map((r) => r.slice(0, 17)), { K: "#2B2B33" });

// Corner icons, drawn to sit beside the gear.
const noteIcon = new Canvas(21, 21).box(2, 3, 17, 17, CREAM);
noteIcon.rect(3, 17, 15, 2, "#D9D39B").rect(5, 9, 11, 1, "#8C8A86").rect(5, 12, 8, 1, "#8C8A86").rect(5, 15, 10, 1, "#8C8A86");
noteIcon.box(8, 0, 5, 6, "#D8342B").rect(9, 1, 1, 2, "#F08A82");
sprites["icon-tasks"] = noteIcon;

const popIcon = new Canvas(21, 21).box(0, 5, 16, 14, "#9E9E9E").rect(1, 6, 14, 2, "#C9C7CB").rect(1, 8, 14, 1, K);
popIcon.box(9, 0, 12, 10, CREAM).rect(10, 1, 10, 2, "#B2DA9C").rect(10, 3, 10, 1, K);
sprites["icon-window"] = popIcon;

const viewIcon = new Canvas(21, 21).box(1, 2, 19, 17, CREAM).rect(1, 8, 19, 1, K).rect(10, 8, 1, 11, K);
viewIcon.rect(2, 3, 17, 5, "#B2DA9C").rect(2, 9, 8, 9, "#E0C5BA").rect(7, 5, 7, 1, "#47573E");
sprites["icon-view"] = viewIcon;

// --- Room shell ---------------------------------------------------------------

// Log wall: rounded logs, lit from above, with staggered joints.
const wall = new Canvas(96, 24);
for (const [row, joint] of [[0, 30], [1, 78]]) {
  const y = row * 12;
  wall.rect(0, y, 96, 12, W[500]);
  wall.rect(0, y, 96, 1, W[900]);
  wall.rect(0, y + 1, 96, 2, W[450]);
  wall.rect(0, y + 10, 96, 2, W[600]);
  wall.rect(joint, y + 1, 1, 11, W[700]);
  const grain = row ? [[8, 5, 14], [44, 7, 9], [60, 4, 7]] : [[4, 7, 10], [46, 5, 16], [74, 7, 12]];
  for (const [x, gy, w] of grain) wall.rect(x, y + gy, w, 1, W[600]);
  const [kx, ky] = row ? [30, y + 6] : [66, y + 6];
  wall.rect(kx, ky - 1, 3, 3, W[600]).set(kx + 1, ky, W[700]);
}
sprites.wall = wall;

// Skirting board, drawn where wall meets floor.
sprites.skirting = new Canvas(8, 5).rect(0, 0, 8, 5, W[700]).rect(0, 0, 8, 1, W[900]).rect(0, 1, 8, 1, W[500]).rect(0, 4, 8, 1, W[900]);

const floor = new Canvas(96, 32);
for (let row = 0; row < 4; row++) {
  const y = row * 8;
  floor.rect(0, y, 96, 8, row % 2 ? W[400] : "#B88455");
  floor.rect(0, y, 96, 1, W[500]);
  floor.rect((row * 41 + 17) % 96, y, 1, 8, W[500]);
  floor.rect((row * 29 + 50) % 88, y + 3, 11, 1, W[450]);
  floor.rect((row * 53 + 5) % 88, y + 5, 7, 1, W[300]);
}
sprites.floor = floor;

// --- Doors --------------------------------------------------------------------

function hangingSign(canvas, word, fill, ink) {
  const w = word.length * 4 + 5;
  const x = Math.floor((canvas.width - w) / 2);
  canvas.rect(x + 3, 0, 1, 2, K).rect(x + w - 4, 0, 1, 2, K);
  canvas.box(x, 1, w, 9, fill).text(x + 3, 3, word, ink);
}

// The exit: arched planks in a stone frame, like the original mockup.
const exit = new Canvas(40, 62);
const arch = (x) => Math.max(0, Math.round(9 - Math.sqrt(Math.max(0, 1 - ((x - 19.5) / 20) ** 2)) * 9));
for (let x = 0; x < 40; x++) {
  for (let y = 10 + arch(x); y < 62; y++) {
    const edge = x < 5 || x > 34 || y < 15 + arch(x);
    if (edge) {
      const block = Math.floor((x < 5 || x > 34 ? y : x) / 6);
      exit.set(x, y, (x < 5 || x > 34 ? y : x) % 6 === 0 ? K : STONE[block % 3]);
    } else {
      const plank = (x - 5) % 6;
      exit.set(x, y, plank === 0 ? W[700] : plank === 1 ? W[450] : W[500]);
    }
  }
}
for (let x = 0; x < 40; x++) exit.set(x, 10 + arch(x), K).set(x, 15 + arch(x), K);
exit.rect(0, 19, 1, 43, K).rect(39, 19, 1, 43, K).rect(5, 18, 1, 44, K).rect(34, 18, 1, 44, K).rect(0, 61, 40, 1, K);
for (const y of [27, 50]) exit.rect(27, y, 7, 2, "#2B2B33").set(28, y, STONE[2]).set(31, y, STONE[2]);
exit.rect(9, 38, 3, 1, K).rect(9, 41, 3, 1, K).rect(8, 39, 1, 2, K).rect(12, 39, 1, 2, K);
hangingSign(exit, "EXIT", "#D9D39B", W[700]);
sprites["door-exit"] = exit;

// The shop: a painted door with a window. Frames: closed, open.
function shopDoor(open) {
  const c = new Canvas(40, 62);
  c.box(0, 12, 40, 50, W[300]).rect(1, 13, 38, 1, W[200]).box(4, 16, 32, 46, open ? "#6FA287" : "#4F7A68");
  c.rect(5, 17, 1, 44, open ? "#8FBFA3" : "#648F7C");
  c.box(9, 21, 22, 17, open ? "#FFE08A" : "#2E3B44");
  c.rect(19, 22, 2, 15, open ? "#6FA287" : "#4F7A68").rect(10, 29, 20, 1, open ? "#6FA287" : "#4F7A68");
  if (open) c.rect(11, 23, 3, 1, "#FFF7D6").rect(22, 23, 3, 1, "#FFF7D6");
  else c.rect(11, 23, 3, 1, "#455763").rect(22, 23, 3, 1, "#455763");
  c.box(9, 43, 22, 13, open ? "#5F9079" : "#436A5A");
  c.box(31, 40, 3, 4, "#E8C35A");
  // Striped awning
  for (let x = 0; x < 40; x++) {
    const stripe = Math.floor(x / 5) % 2 ? "#F4EAD2" : "#C8574B";
    c.rect(x, 12, 1, 5 + (x % 5 > 0 && x % 5 < 4 ? 1 : 0), stripe);
  }
  c.rect(0, 11, 40, 1, K).rect(0, 12, 1, 6, K).rect(39, 12, 1, 6, K);
  hangingSign(c, open ? "OPEN" : "CLOSED", open ? CREAM : "#B9AE93", W[700]);
  return c;
}
sprites["door-shop"] = Canvas.sheet([shopDoor(false), shopDoor(true)]);

// --- Wall items -----------------------------------------------------------------

// The clouds outside cross the panes and come round again, one pixel a frame.
const WINDOW_FRAMES = 44;
function cabinWindow(drift) {
  const c = new Canvas(40, 34);
  c.box(1, 0, 38, 31, W[300]).box(4, 3, 32, 25, "#A9DCF7").rect(5, 4, 30, 8, "#C7E9FF");
  const puff = (x, y, rx, ry) => {
    const at = ((x + drift + 8) % WINDOW_FRAMES) - 8;
    const sky = new Canvas(40, 34).ellipse(at, y, rx, ry, "#FFFFFF");
    for (let j = 4; j < 27; j++) for (let i = 5; i < 35; i++) if (sky.has(i, j)) c.set(i, j, "#FFFFFF");
  };
  puff(12, 10, 4, 2);
  puff(15, 9, 3, 2);
  puff(31, 8, 3, 1.5);
  for (let x = 5; x < 35; x++) {
    const far = 19 + Math.round(Math.sin(x / 4) * 2);
    const near = 23 + Math.round(Math.sin(x / 5 + 2));
    c.rect(x, far, 1, 27 - far, "#8CC6A0").rect(x, near, 1, 27 - near, "#6FAE7C");
  }
  c.rect(19, 4, 2, 23, W[300]).rect(5, 15, 30, 1, W[300]);
  return c.rect(2, 1, 36, 1, W[200]).box(0, 30, 40, 4, W[400]).rect(1, 31, 38, 1, W[200]);
}
sprites.window = Canvas.sheet(Array.from({ length: WINDOW_FRAMES }, (_, i) => cabinWindow(i)));

// One note is pinned up for each open task, up to five.
function corkboard(notes) {
  const cork = new Canvas(52, 50);
  cork.box(0, 0, 52, 50, "#E9A755").rect(1, 1, 50, 1, "#F7C884").box(4, 4, 44, 42, "#C79A5E", "#7A5733");
  for (let y = 5; y < 45; y++) for (let x = 5; x < 47; x++) if ((x * 7 + y * 13) % 11 === 0) cork.set(x, y, "#A97C45");
  const PAPERS = [
    [21, 7, 11, 14, CREAM, [7, 7, 5, 7]],
    [8, 8, 9, 11, "#9BEDEA", [5, 4, 5]],
    [35, 9, 10, 12, "#F2EFE8", [6, 4, 6]],
    [9, 26, 12, 14, CREAM, [8, 6, 8, 5]],
    [26, 27, 11, 12, "#F093C2", [7, 5, 7]],
  ];
  for (const [x, y, w, h, fill, lines] of PAPERS.slice(0, notes)) {
    cork.rect(x + 1, y + 1, w, h, "#8D6638").rect(x, y, w, h, fill);
    lines.forEach((length, i) => cork.rect(x + 2, y + 3 + i * 2, length, 1, "#8C8A86"));
    cork.set(x + Math.floor(w / 2), y, "#D8342B").set(x + Math.floor(w / 2), y + 1, "#8E1E18");
  }
  return cork;
}
sprites.corkboard = Canvas.sheet([0, 1, 2, 3, 4, 5].map(corkboard));

// Timer sign: dark board on two short ropes. The digits are live text on top of it.
// The board's inside is 48 tall, so the 24px clock and 8px status sit with 7px all round.
const sign = new Canvas(200, 62);
for (const x of [18, 180]) for (let y = 0; y < 8; y++) sign.rect(x, y, 2, 1, y % 3 ? W[200] : W[400]);
for (const x of [17, 179]) sign.box(x, 0, 4, 4, STONE[2]).set(x + 1, 1, "#C9C7CB"); // pegs
sign.box(0, 6, 200, 56, W[700]).rect(1, 7, 198, 1, W[500]).rect(1, 60, 198, 1, "#4A3229");
sign.box(4, 10, 192, 48, W[900], "#2A1A16");
for (const [x, y, w] of [[12, 16, 18], [160, 19, 22], [20, 50, 12], [150, 52, 26], [90, 13, 20]]) sign.rect(x, y, w, 1, "#452E26");
for (const [x, y] of [[2, 8], [197, 8], [2, 59], [197, 59]]) sign.set(x, y, W[200]);
for (const [x, y] of [[0, 6], [199, 6], [0, 61], [199, 61]]) sign.set(x, y, null);
sprites["timer-sign"] = sign;

// --- Furniture --------------------------------------------------------------------

const desk = new Canvas(61, 50);
for (const [x, h] of [[9, 24], [49, 24]]) desk.box(x, 16, 3, h, "#8B898C").rect(x - 1, 14 + h, 5, 2, K);
for (const x of [4, 53]) desk.box(x, 18, 4, 30, "#A3A1A4").rect(x - 1, 47, 6, 3, K).rect(x + 1, 19, 1, 28, "#C2C0C3");
desk.box(2, 11, 57, 9, "#A86437").rect(3, 12, 55, 1, "#C27A48").rect(3, 18, 55, 1, "#8A4F2A");
for (let y = 0; y < 11; y++) {
  const inset = Math.round((10 - y) * 0.4);
  desk.rect(inset, y, 61 - inset * 2, 1, y === 0 ? K : "#F0CDB2").set(inset, y, K).set(60 - inset, y, K);
}
desk.rect(5, 1, 51, 1, "#F9E0CC").box(0, 10, 61, 3, "#F9E0CC");
sprites.desk = desk;

sprites.clock = new Canvas(13, 14).art(0, 0, [
  "  KKK K KKK  ",
  " KSSKKKKKSSK ",
  " KSKBBBBBKSK ",
  "  KBBWWWBBK  ",
  " KBWWWKWWWBK ",
  " KBWWWKWWWBK ",
  "KBWWWWKWWWWBK",
  "KBWWWWKKKWWBK",
  "KBWWWWWWWWWBK",
  " KBWWWWWWWBK ",
  " KBBWWWWWBBK ",
  "  KBBBBBBBK  ",
  " KKKKKKKKKKK ",
  " KK       KK ",
], { K, S: "#A3A1A4", B: "#4F9FE8", W: "#FFFFFF" });

sprites.book = new Canvas(20, 9).art(0, 0, [
  "  KKKKKKKKKKKKKKKK  ",
  " KWWWWWWWKKWWWWWWWK ",
  " KWGGGGWWKKWGGGGWWK ",
  "KWWWWWWWWKKWWWWWWWWK",
  "KWGGGGGWWKKWGGGGGWWK",
  "KWWWWWWWWKKWWWWWWWWK",
  "KRRRRRRRRKKRRRRRRRRK",
  " KKKKKKKKKKKKKKKKKK ",
], { K, W: "#F6F3E6", G: "#A9A69A", R: "#C8574B" });

const plant = new Canvas(20, 32);
for (const [x, y, rx, ry, c] of [
  [10, 11, 6, 7, "#4E8C5C"], [5, 14, 4, 5, "#5FA06B"], [14, 14, 4, 5, "#437A50"],
  [8, 6, 3, 5, "#78B97F"], [13, 8, 3, 4, "#5FA06B"], [10, 14, 3, 4, "#6FAE7C"],
]) plant.ellipse(x, y, rx, ry, c);
plant.rect(9, 17, 2, 4, "#3C6B47");
plant.rect(4, 21, 12, 2, "#D9825B");
for (let y = 23; y < 31; y++) plant.rect(5 + Math.floor((y - 23) / 4), y, 10 - 2 * Math.floor((y - 23) / 4), 1, y < 25 ? "#A85C3C" : "#C86F4A");
sprites.plant = plant.outline();

const rug = new Canvas(100, 16);
for (const [rx, ry, c] of [[49, 7, "#7F3F3A"], [47, 6, "#B5564C"], [40, 4.6, CREAM], [38, 4, "#C8695C"], [24, 2.2, "#E29A7C"]]) rug.ellipse(49.5, 7.5, rx, ry, c);
sprites.rug = rug;

const shelf = new Canvas(30, 40);
shelf.box(0, 0, 30, 40, W[500]).rect(1, 1, 28, 1, W[300]);
const BOOKS = ["#C8574B", "#4F9FE8", "#E8C35A", "#6FAE7C", "#F2EFE8", "#8E6BB0"];
for (const [row, y] of [[0, 3], [1, 15], [2, 27]]) {
  shelf.rect(2, y, 26, 10, W[900]).rect(1, y + 10, 28, 2, W[400]);
  let x = 3;
  for (let i = 0; x < 25 && !(row === 1 && x > 15); i++) {
    const w = 2 + ((i + row) % 2);
    const h = 6 + ((i * 3 + row) % 3);
    shelf.rect(x, y + 10 - h, w, h, BOOKS[(i * 2 + row) % 6]);
    x += w + (i % 3 === 2 ? 1 : 0);
  }
}
shelf.box(19, 18, 7, 7, "#E8C35A").rect(21, 20, 3, 3, CREAM);
sprites.bookshelf = shelf;

// --- Outside -------------------------------------------------------------------------

const LARGE = [[14, 12, 12, 5], [28, 9, 13, 8], [42, 12, 12, 5]];
const SMALL = [[10, 8, 8, 3.5], [19, 6, 9, 5], [26, 8, 6, 3]];

/** A strip of clouds that repeats sideways, so it can drift forever. */
function clouds(width, height, placed, fill, shade) {
  const c = new Canvas(width, height);
  for (const [blobs, dx, dy] of placed) {
    for (const [x, y, rx, ry] of blobs) c.ellipse(x + dx, y + dy + 1, rx + 0.4, ry + 0.4, shade);
    for (const [x, y, rx, ry] of blobs) c.ellipse(x + dx, y + dy, rx + 0.4, ry - 0.2, fill);
  }
  return c;
}
sprites["clouds-near"] = clouds(304, 72, [[LARGE, 18, 10], [LARGE, 222, 46], [SMALL, 128, 38]], "#FFFFFF", "#E3F4FF");
sprites["clouds-far"] = clouds(232, 56, [[SMALL, 20, 34], [SMALL, 168, 4], [SMALL, 104, 22]], "#EAF6FF", "#DBF0FF");

// Grass with a gust of wind rolling through it. Each frame moves the gust along,
// and the last frame leads back into the first.
const MEADOW = 192;
const WIND_FRAMES = 48;
const GUSTS = [{ at: 0, width: 13, strength: 1 }, { at: 104, width: 8, strength: 0.75 }];
const scatter = (n) => Math.abs(Math.sin(n * 127.1 + 3.7) * 43758.5453) % 1;

/** How hard the wind blows at a column: 0 is still, 1 is the heart of a gust. */
function wind(x, frame) {
  return Math.max(...GUSTS.map(({ at, width, strength }) => {
    const centre = at + (frame * MEADOW) / WIND_FRAMES;
    const away = ((((x - centre) % MEADOW) + MEADOW * 1.5) % MEADOW) - MEADOW / 2;
    return strength * Math.exp(-((away / width) ** 2));
  }));
}

function meadow(frame) {
  const c = new Canvas(MEADOW, 24);
  const put = (x, y, hex) => c.set(((x % MEADOW) + MEADOW) % MEADOW, y, hex);
  c.rect(0, 5, MEADOW, 19, "#9CCB86").rect(0, 10, MEADOW, 14, "#8ABD77");

  for (let x = 0; x < MEADOW; x++) {
    const height = Math.floor(scatter(x) ** 2 * 5);
    const blow = wind(x, frame);
    for (let h = 0; h <= height; h++) {
      // Tips bend furthest.
      const lean = h >= 2 && blow > 0.75 && h === height ? 2 : h >= 1 && blow > 0.3 ? 1 : 0;
      put(x + lean, 5 - h, "#B2DA9C");
    }
    // The field catches the light as the gust passes.
    if (blow > 0.55 && scatter(x + 500) > 0.6) put(x, 7 + Math.floor(scatter(x + 900) * 5), "#B2DA9C");
  }

  for (let i = 0; i < 12; i++) {
    const x = i * 16 + Math.floor(scatter(i + 40) * 10);
    const y = 13 + Math.floor(scatter(i + 70) * 7);
    const lean = wind(x, frame) > 0.35 ? 1 : 0;
    put(x, y + 1, "#B2DA9C");
    put(x + lean, y, "#B2DA9C");
  }

  const PETALS = ["#FFFFFF", CREAM, "#F0A9C8"];
  for (let i = 0; i < 9; i++) {
    const x = 8 + i * 21 + Math.floor(scatter(i) * 9);
    const y = 11 + Math.floor(scatter(i + 20) * 7);
    const blow = wind(x, frame);
    const lean = blow > 0.7 ? 2 : blow > 0.25 ? 1 : 0;
    const petal = PETALS[i % 3];
    put(x, y + 4, "#5F9B58");
    put(x + Math.min(lean, 1), y + 3, "#5F9B58");
    put(x + lean, y + 2, "#5F9B58");
    for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) put(x + lean + dx, y + dy, petal);
    put(x + lean, y, "#E8A94A");
  }
  return c;
}
sprites.grass = Canvas.stack(Array.from({ length: WIND_FRAMES }, (_, i) => meadow(i)));

for (const [name, canvas] of Object.entries(sprites)) {
  writeFileSync(new URL(`${name}.png`, outDir), canvas.toPng());
}
console.log(`Wrote ${Object.keys(sprites).length} sprites to public/sprites/`);
