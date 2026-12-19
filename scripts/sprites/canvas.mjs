import { decodePng, encodePng } from "./png.mjs";

const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

// 3×5 letters for signs.
const FONT = {
  C: "111100100100111", D: "110101101101110", E: "111100110100111", I: "111010010010111",
  L: "100100100100111", N: "110101101101101", O: "111101101101111", P: "111101111100100",
  S: "111100111001111", T: "111010010010010", X: "101101010101101",
};

export class Canvas {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.rgba = new Uint8Array(width * height * 4);
  }

  /** Shrinks upscaled pixel art back to one pixel per pixel by sampling cell centres. */
  static downsample(file, width, height) {
    const source = decodePng(file);
    const out = new Canvas(width, height);
    const palette = [];
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const sx = Math.floor(((x + 0.5) * source.width) / width);
        const sy = Math.floor(((y + 0.5) * source.height) / height);
        const at = (sy * source.width + sx) * 4;
        if (source.rgba[at + 3] < 128) continue;
        const color = [...source.rgba.subarray(at, at + 3)];
        // Merge near-identical shades left over from image compression.
        let match = palette.find((p) => p.every((v, i) => Math.abs(v - color[i]) <= 6));
        if (!match) palette.push((match = color));
        out.rgba.set([...match, 255], (y * width + x) * 4);
      }
    }
    return out;
  }

  set(x, y, hex) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return this;
    this.rgba.set(hex ? [...parse(hex), 255] : [0, 0, 0, 0], (y * this.width + x) * 4);
    return this;
  }

  has(x, y) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return false;
    return this.rgba[(y * this.width + x) * 4 + 3] > 0;
  }

  rect(x, y, w, h, hex) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, hex);
    return this;
  }

  /** Filled box with a one-pixel outline. */
  box(x, y, w, h, fill, edge = "#000000") {
    return this.rect(x, y, w, h, edge).rect(x + 1, y + 1, w - 2, h - 2, fill);
  }

  ellipse(cx, cy, rx, ry, hex) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, hex);
      }
    }
    return this;
  }

  /** Draws rows of characters, looking each one up in `colors`. Spaces are skipped. */
  art(x, y, rows, colors) {
    rows.forEach((row, j) => [...row].forEach((c, i) => c !== " " && this.set(x + i, y + j, colors[c])));
    return this;
  }

  text(x, y, word, hex) {
    [...word].forEach((letter, n) => {
      [...FONT[letter]].forEach((on, i) => {
        if (on === "1") this.set(x + n * 4 + (i % 3), y + Math.floor(i / 3), hex);
      });
    });
    return this;
  }

  /** Adds an outline just outside everything drawn so far. */
  outline(hex = "#000000") {
    const edge = [];
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        if (this.has(x, y)) continue;
        if (this.has(x - 1, y) || this.has(x + 1, y) || this.has(x, y - 1) || this.has(x, y + 1)) edge.push([x, y]);
      }
    }
    edge.forEach(([x, y]) => this.set(x, y, hex));
    return this;
  }

  paste(other, dx, dy) {
    for (let y = 0; y < other.height; y++) {
      for (let x = 0; x < other.width; x++) {
        const at = (y * other.width + x) * 4;
        if (other.rgba[at + 3] && x + dx >= 0 && x + dx < this.width && y + dy >= 0 && y + dy < this.height) {
          this.rgba.set(other.rgba.subarray(at, at + 4), ((y + dy) * this.width + x + dx) * 4);
        }
      }
    }
    return this;
  }

  static sheet(frames) {
    const out = new Canvas(frames[0].width * frames.length, frames[0].height);
    frames.forEach((frame, i) => out.paste(frame, i * frame.width, 0));
    return out;
  }

  /** Frames one above another, for backgrounds that also repeat sideways. */
  static stack(frames) {
    const out = new Canvas(frames[0].width, frames[0].height * frames.length);
    frames.forEach((frame, i) => out.paste(frame, 0, i * frame.height));
    return out;
  }

  toPng() {
    return encodePng(this.width, this.height, this.rgba);
  }
}
