import { WORLD } from "@/content/scenes";

/** The columns of a scene that must stay in view when there isn't room for all of it. */
export interface Focus {
  x: number;
  w: number;
}

export interface Fit {
  /** CSS pixels per art pixel. Always a whole number of device pixels. */
  px: number;
  /** The same scale, counted in device pixels. */
  devicePixels: number;
  left: number;
  top: number;
  /** The art columns on screen, for deciding what can be reached. */
  visible: { from: number; to: number };
}

/** Below this, art is too small to enjoy or tap, so the sides are cropped instead. */
const COMFORTABLE_PX = 2;

/**
 * Shows the whole world when it fits comfortably. In a narrow window it zooms in
 * on the scene's focus, trading the edges of the room for a readable size.
 */
export function fit(width: number, height: number, dpr: number, focus: Focus = { x: 0, w: WORLD.w }): Fit {
  const whole = Math.min(width / WORLD.w, height / WORLD.h);
  const cropped = Math.min(width / focus.w, height / WORLD.h, COMFORTABLE_PX);
  const devicePixels = Math.max(1, Math.floor(Math.max(whole, cropped) * dpr + 1e-6));
  const px = devicePixels / dpr;
  const snap = (value: number) => Math.round(value * dpr) / dpr;

  const columns = width / px;
  const half = columns / 2;
  const center =
    columns >= WORLD.w ? WORLD.w / 2 : Math.min(WORLD.w - half, Math.max(half, focus.x + focus.w / 2));

  return {
    px,
    devicePixels,
    left: snap(width / 2 - center * px),
    top: snap((height - WORLD.h * px) / 2),
    visible: { from: center - half, to: center + half },
  };
}

/**
 * Fills a small view with one part of the world, as large as it will go.
 * Anything around it shows too, when the view is a different shape.
 */
export function fitCloseUp(
  width: number,
  height: number,
  dpr: number,
  area: { x: number; y: number; w: number; h: number },
): Fit {
  const devicePixels = Math.max(1, Math.floor(Math.min(width / area.w, height / area.h) * dpr + 1e-6));
  const px = devicePixels / dpr;
  const snap = (value: number) => Math.round(value * dpr) / dpr;
  const center = area.x + area.w / 2;
  return {
    px,
    devicePixels,
    left: snap(width / 2 - center * px),
    top: snap(height / 2 - (area.y + area.h / 2) * px),
    visible: { from: center - width / px / 2, to: center + width / px / 2 },
  };
}
