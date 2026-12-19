"use client";

import { useMemo, type ReactNode } from "react";
import { ITEMS } from "@/content/items";
import type { BehaviorId, CompanionDef, CompanionPose, DisplayId, Point, SceneDef } from "@/content/types";
import type { PlacedItem as Placement } from "@/core/save/schema";
import Backdrop from "./Backdrop";
import { seatIn } from "./closeUp";
import Companion from "./Companion";
import PlacedItem, { type Interaction } from "./PlacedItem";
import { px } from "./Sprite";

interface SceneViewProps {
  scene: SceneDef;
  /** The user's own arrangement, when they have one. */
  layout?: readonly Placement[];
  companion: CompanionDef;
  pose: CompanionPose;
  /** What an object offers. Returning nothing leaves it as scenery. */
  interact: (behavior: BehaviorId) => Interaction | undefined;
  displays?: Record<DisplayId, ReactNode>;
}

/** Lower numbers are drawn first: walls, then rugs, then whatever stands furthest back. */
const WALL = -2000;
const FLAT = -1000;

export default function SceneView({ scene, layout, companion, pose, interact, displays }: SceneViewProps) {
  const { items, seat } = useMemo(() => {
    // Skip anything this version doesn't know, such as an item from a newer save.
    const placements = (layout ?? scene.defaultLayout).filter((placed) => ITEMS[placed.itemId]);
    const byId = new Map(placements.map((placed) => [placed.instanceId, placed]));

    const items = placements.flatMap((placed) => {
      const item = ITEMS[placed.itemId];
      const host = placed.on ? byId.get(placed.on) : undefined;
      if (placed.on && !host) return [];
      const at: Point = host ? { x: host.x + placed.x, y: host.y + placed.y } : placed;
      const base = host ? host.y + ITEMS[host.itemId].sprite.h + 0.5 : placed.y + item.sprite.h;
      const depth = item.zone === "wall" ? WALL : item.flat ? FLAT : base;
      return [{ placed, item, at, depth }];
    });

    return { items: items.sort((a, b) => a.depth - b.depth), seat: seatIn(scene, placements) };
  }, [scene, layout]);

  const behindSeat = items.filter((entry) => !seat || entry.depth <= seat.y);
  const inFront = items.filter((entry) => seat && entry.depth > seat.y);

  const render = ({ placed, item, at }: (typeof items)[number]) => (
    <PlacedItem
      key={placed.instanceId}
      item={item}
      at={at}
      flip={placed.flip}
      interaction={item.behavior && interact(item.behavior)}
    >
      {item.display && displays?.[item.display]}
    </PlacedItem>
  );

  return (
    <div role="group" aria-label={scene.name} className="absolute inset-0">
      {scene.backdrop.map((layer, i) => (
        <Backdrop key={i} layer={layer} />
      ))}
      {behindSeat.map(render)}
      {seat && (
        <div
          className="pointer-events-none absolute"
          style={{ left: px(seat.x - companion.pivot.x), top: px(seat.y - companion.pivot.y) }}
        >
          <Companion companion={companion} pose={pose} />
        </div>
      )}
      {inFront.map(render)}
    </div>
  );
}
