"use client";

import type { ReactNode } from "react";
import type { ItemDef, Point } from "@/content/types";
import { useCalmMotion } from "@/stores/useCalmMotion";
import Sprite, { px } from "./Sprite";
import { useView } from "./Stage";

/** What a behaviour currently offers on an object. */
export interface Interaction {
  label: string;
  /** Left out when the object can't be used right now. */
  onActivate?: () => void;
  /** Picks the sprite frame, through the item's `states`. */
  state?: string;
}

interface PlacedItemProps {
  item: ItemDef;
  at: Point;
  flip?: boolean;
  interaction?: Interaction;
  children?: ReactNode;
}

export default function PlacedItem({ item, at, flip, interaction, children }: PlacedItemProps) {
  const { visible } = useView();
  const calm = useCalmMotion();
  const center = at.x + item.sprite.w / 2;
  // Mostly off the side of a narrow window: just scenery, so nobody can tab to
  // something they can't see. The plain buttons still cover what it does.
  const reachable = center > visible.from && center < visible.to;
  const position = { left: px(at.x), top: px(at.y) };
  const frame = item.states?.[interaction?.state ?? ""] ?? 0;
  const art = <Sprite sprite={item.sprite} frame={frame} anim={calm ? undefined : item.anim} flip={flip} />;

  if (!interaction || !reachable) {
    return (
      <div className="absolute" style={position}>
        {art}
        {children}
      </div>
    );
  }

  const enabled = Boolean(interaction.onActivate);
  // Labels near an edge grow inwards, so they are never cut off.
  const third = (visible.to - visible.from) / 3;
  const align = center < visible.from + third ? "start" : center > visible.to - third ? "end" : "center";
  return (
    <button
      type="button"
      aria-label={interaction.label}
      aria-disabled={!enabled}
      onClick={interaction.onActivate}
      className="world-object group absolute hover:z-10 focus-visible:z-10"
      style={position}
    >
      <span className="world-art block" data-enabled={enabled}>
        {art}
        {children}
      </span>
      <span aria-hidden className="world-label" data-align={align}>
        {interaction.label}
      </span>
    </button>
  );
}
