import { ITEMS } from "@/content/items";
import type { Point, SceneDef } from "@/content/types";
import type { PlacedItem } from "@/core/save/schema";

/** Where the companion sits, given how the room is arranged. */
export function seatIn(scene: SceneDef, layout: readonly PlacedItem[]): Point | undefined {
  const host = layout.find((placed) => placed.instanceId === scene.companionSeat);
  const anchor = host && ITEMS[host.itemId]?.anchors?.seat;
  return host && anchor && { x: host.x + anchor.x, y: host.y + anchor.y };
}

/** A snapshot frame around the companion and its desk, for small views. */
export function closeUpOf(scene: SceneDef, layout: readonly PlacedItem[] = scene.defaultLayout) {
  const seat = seatIn(scene, layout) ?? { x: 160, y: 110 };
  return { x: seat.x - 36, y: seat.y - 38, w: 72, h: 54 };
}
