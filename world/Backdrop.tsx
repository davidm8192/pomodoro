"use client";

import { useEffect, useRef } from "react";
import type { BackdropLayer } from "@/content/types";
import { useCalmMotion } from "@/stores/useCalmMotion";
import { px, stepKeyframes } from "./Sprite";
import { useView } from "./Stage";

/** One band of background, repeated sideways past both edges of the world. */
export default function Backdrop({ layer }: { layer: BackdropLayer }) {
  const { from, to, color, sprite, anim, driftMs } = layer;
  const ref = useRef<HTMLDivElement>(null);
  const calm = useCalmMotion();
  const { devicePixels } = useView();

  useEffect(() => {
    if (calm || !sprite) return;
    const running: (Animation | undefined)[] = [];
    if (anim) {
      const { keyframes, duration } = stepKeyframes(anim, "backgroundPositionY", sprite.h);
      running.push(ref.current?.animate(keyframes, { duration, iterations: Infinity }));
    }
    if (driftMs) {
      // Far-off things glide one device pixel at a time. Moving by whole art
      // pixels would visibly tick at this speed, and part-pixels would blur.
      const drift = ref.current?.animate([{ transform: "none" }, { transform: `translateX(${px(sprite.w)})` }], {
        duration: driftMs * sprite.w,
        easing: `steps(${sprite.w * devicePixels})`,
        iterations: Infinity,
      });
      // Tied to the page's clock, so a resize doesn't send the clouds back to the start.
      if (drift) drift.startTime = 0;
      running.push(drift);
    }
    return () => running.forEach((animation) => animation?.cancel());
  }, [anim, driftMs, sprite, devicePixels, calm]);

  // A drifting layer starts one tile further left, so it never uncovers an edge.
  const lead = driftMs && sprite ? sprite.w : 0;
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute bg-repeat [image-rendering:pixelated]"
      style={{
        left: `calc(-100vw - ${lead} * var(--px))`,
        right: "-100vw",
        top: from === "top" ? "-100vh" : px(from),
        bottom: to === "bottom" ? "-100vh" : `calc(100% - ${px(to)})`,
        backgroundColor: color,
        backgroundImage: sprite && `url(${sprite.src})`,
        backgroundSize: sprite && `${px(sprite.w)} ${px(sprite.h * (sprite.frames ?? 1))}`,
        // Keeps the pattern aligned to the world rather than to the window.
        backgroundPositionX: `calc(100vw + ${lead} * var(--px))`,
        backgroundPositionY: from === "top" ? "bottom" : "top",
      }}
    />
  );
}
