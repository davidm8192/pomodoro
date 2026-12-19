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

const windowSprite = new Canvas(40, 34);
windowSprite.box(1, 0, 38, 31, W[300]).box(4, 3, 32, 25, "#A9DCF7");
windowSprite.rect(5, 4, 30, 8, "#C7E9FF");
windowSprite.ellipse(12, 10, 4, 2, "#FFFFFF").ellipse(15, 9, 3, 2, "#FFFFFF").ellipse(28, 8, 3, 1.5, "#FFFFFF");
for (let x = 5; x < 35; x++) {
  const far = 19 + Math.round(Math.sin(x / 4) * 2);
  const near = 23 + Math.round(Math.sin(x / 5 + 2));
  windowSprite.rect(x, far, 1, 27 - far, "#8CC6A0").rect(x, near, 1, 27 - near, "#6FAE7C");
}
windowSprite.rect(19, 4, 2, 23, W[300]).rect(5, 15, 30, 1, W[300]);
windowSprite.rect(2, 1, 36, 1, W[200]).box(0, 30, 40, 4, W[400]).rect(1, 31, 38, 1, W[200]);
sprites.window = windowSprite;

const cork = new Canvas(52, 50);
cork.box(0, 0, 52, 50, "#E9A755").rect(1, 1, 50, 1, "#F7C884").box(4, 4, 44, 42, "#C79A5E", "#7A5733");
for (let y = 5; y < 45; y++) for (let x = 5; x < 47; x++) if ((x * 7 + y * 13) % 11 === 0) cork.set(x, y, "#A97C45");
function note(x, y, w, h, fill, lines) {
  cork.rect(x + 1, y + 1, w, h, "#8D6638").rect(x, y, w, h, fill);
  lines.forEach((length, i) => cork.rect(x + 2, y + 3 + i * 2, length, 1, "#8C8A86"));
  cork.set(x + Math.floor(w / 2), y, "#D8342B").set(x + Math.floor(w / 2), y + 1, "#8E1E18");
}
note(8, 8, 9, 11, "#9BEDEA", [5, 4, 5]);
note(21, 7, 11, 14, CREAM, [7, 7, 5, 7]);
note(35, 9, 10, 12, "#F2EFE8", [6, 4, 6]);
note(9, 26, 12, 14, CREAM, [8, 6, 8, 5]);
note(26, 27, 11, 12, "#F093C2", [7, 5, 7]);
sprites.corkboard = cork;

// Timer sign: dark board on two ropes. The digits are live text on top of it.
const sign = new Canvas(200, 58);
for (const x of [18, 180]) for (let y = 0; y < 14; y++) sign.rect(x, y, 2, 1, y % 3 ? W[200] : W[400]);
for (const x of [17, 179]) sign.box(x, 0, 4, 4, STONE[2]).set(x + 1, 1, "#C9C7CB"); // pegs
sign.box(0, 12, 200, 46, W[700]).rect(1, 13, 198, 1, W[500]).rect(1, 56, 198, 1, "#4A3229");
sign.box(4, 16, 192, 38, W[900], "#2A1A16");
for (const [x, y, w] of [[12, 22, 18], [160, 25, 22], [20, 46, 12], [150, 48, 26], [90, 19, 20]]) sign.rect(x, y, w, 1, "#452E26");
for (const [x, y] of [[2, 14], [197, 14], [2, 55], [197, 55]]) sign.set(x, y, W[200]);
for (const [x, y] of [[0, 12], [199, 12], [0, 57], [199, 57]]) sign.set(x, y, null);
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

const cloud = (w, h, blobs) => {
  const c = new Canvas(w, h);
  for (const [x, y, rx, ry] of blobs) c.ellipse(x, y + 1, rx + 0.4, ry + 0.4, "#E3F4FF");
  for (const [x, y, rx, ry] of blobs) c.ellipse(x, y, rx + 0.4, ry - 0.2, "#FFFFFF");
  return c;
};
sprites["cloud-large"] = cloud(56, 20, [[14, 12, 12, 5], [28, 9, 13, 8], [42, 12, 12, 5]]);
sprites["cloud-small"] = cloud(34, 13, [[10, 8, 8, 3.5], [19, 6, 9, 5], [26, 8, 6, 3]]);

const grass = new Canvas(64, 24);
grass.rect(0, 3, 64, 21, "#9CCB86").rect(0, 8, 64, 16, "#8ABD77");
for (let x = 0; x < 64; x++) {
  const h = [0, 2, 1, 0, 1, 3, 1, 0][(x * 5) % 8];
  grass.rect(x, 3 - h, 1, h + 1, "#B2DA9C");
  if ((x * 11) % 17 === 0) grass.rect(x, 12 + (x % 7), 1, 2, "#B2DA9C");
}
for (const [x, y, c] of [[9, 14, "#FFFFFF"], [37, 18, CREAM], [52, 12, "#F0A9C8"]]) {
  grass.set(x, y - 1, c).set(x - 1, y, c).set(x + 1, y, c).set(x, y + 1, c).set(x, y, "#E8C35A");
}
sprites.grass = grass;

for (const [name, canvas] of Object.entries(sprites)) {
  writeFileSync(new URL(`${name}.png`, outDir), canvas.toPng());
}
console.log(`Wrote ${Object.keys(sprites).length} sprites to public/sprites/`);
