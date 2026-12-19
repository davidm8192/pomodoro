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

export default function Sprite({ sprite, frame = 0, anim, flip, className = "", style }: SpriteProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!anim || anim.length < 2) return;
    const total = anim.reduce((sum, step) => sum + step.ms, 0);
    let elapsed = 0;
    const keyframes: Keyframe[] = anim.map((step) => {
      const offset = elapsed / total;
      elapsed += step.ms;
      return { offset, backgroundPositionX: px(-step.frame * sprite.w), easing: "step-end" };
    });
    keyframes.push({ ...keyframes[0], offset: 1 });
    const animation = ref.current?.animate(keyframes, { duration: total, iterations: Infinity });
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
