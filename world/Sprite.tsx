"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { Anim, SpriteDef } from "@/content/types";

interface SpriteProps {
  sprite: SpriteDef;
  frame?: number;
  /** Plays instead of showing `frame`. */
  anim?: Anim;
  flip?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** A length in art pixels. */
export const px = (n: number) => `calc(${n} * var(--px))`;

/** Turns frames into an animation that jumps between them, `size` art pixels apart. */
export function stepKeyframes(anim: Anim, property: "backgroundPositionX" | "backgroundPositionY", size: number) {
  const duration = anim.reduce((sum, step) => sum + step.ms, 0);
  let elapsed = 0;
  const keyframes: Keyframe[] = anim.map((step) => {
    const offset = elapsed / duration;
    elapsed += step.ms;
    return { offset, [property]: px(-step.frame * size), easing: "step-end" };
  });
  keyframes.push({ ...keyframes[0], offset: 1 });
  return { keyframes, duration };
}

export default function Sprite({ sprite, frame = 0, anim, flip, className = "", style }: SpriteProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!anim || anim.length < 2) return;
    const { keyframes, duration } = stepKeyframes(anim, "backgroundPositionX", sprite.w);
    const animation = ref.current?.animate(keyframes, { duration, iterations: Infinity });
    return () => animation?.cancel();
  }, [anim, sprite.w]);

  return (
    <span
      ref={ref}
      aria-hidden
      className={`block bg-no-repeat [image-rendering:pixelated] ${flip ? "-scale-x-100" : ""} ${className}`}
      style={{
        width: px(sprite.w),
        height: px(sprite.h),
        backgroundImage: `url(${sprite.src})`,
        backgroundSize: `${px(sprite.w * (sprite.frames ?? 1))} ${px(sprite.h)}`,
        backgroundPositionX: px(-(anim?.[0].frame ?? frame) * sprite.w),
        ...style,
      }}
    />
  );
}
