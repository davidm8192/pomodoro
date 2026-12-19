import { WORLD } from "@/content/scenes";

export interface Fit {
  px: number;
  left: number;
  top: number;
}

/** The largest scale at which one art pixel is a whole number of device pixels. */
export function fit(width: number, height: number, dpr: number): Fit {
  const devicePixels = Math.max(1, Math.floor(Math.min((width * dpr) / WORLD.w, (height * dpr) / WORLD.h)));
  const px = devicePixels / dpr;
  const snap = (value: number) => Math.round(value * dpr) / dpr;
  return { px, left: snap((width - WORLD.w * px) / 2), top: snap((height - WORLD.h * px) / 2) };
}
