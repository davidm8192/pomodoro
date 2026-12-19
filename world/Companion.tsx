"use client";

import { useEffect, useRef } from "react";
import type { CompanionDef, CompanionPose } from "@/content/types";
import { useCalmMotion } from "@/stores/useCalmMotion";
import Sprite, { px } from "./Sprite";

/** Height above rest, in whole art pixels, over time. Gives single-frame art some life. */
const BREATHE = { lifts: [0, -1], ms: 2600 };
const HOP = { lifts: [0, -2, -4, -5, -4, -2, 0, 0, 0, 0], ms: 900 };

interface CompanionProps {
  companion: CompanionDef;
  pose: CompanionPose;
}

export default function Companion({ companion, pose }: CompanionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useCalmMotion();

  useEffect(() => {
    if (calm) return;
    const { lifts, ms } = pose === "celebrate" ? HOP : BREATHE;
    const steps = [...lifts, lifts[0]].map((lift) => ({ transform: `translateY(${px(lift)})`, easing: "step-end" }));
    const animation = ref.current?.animate(steps, { duration: ms, iterations: Infinity });
    return () => animation?.cancel();
  }, [pose, calm]);

  const accessory = companion.wears?.[pose];
  const at = accessory && companion.anchors[accessory.at];

  return (
    <div ref={ref} role="img" aria-label={companion.name} className="relative w-fit">
      <Sprite
        sprite={companion.sheet}
        frame={companion.animations.idle[0].frame}
        anim={calm ? undefined : (companion.animations[pose] ?? companion.animations.idle)}
      />
      {accessory && at && (
        <Sprite sprite={accessory.sprite} className="absolute" style={{ left: px(at.x), top: px(at.y) }} />
      )}
    </div>
  );
}
