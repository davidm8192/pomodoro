"use client";

import type { ReactNode } from "react";
import type { ItemDef, Point } from "@/content/types";
import Sprite, { px } from "./Sprite";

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
  const position = { left: px(at.x), top: px(at.y) };
  const frame = item.states?.[interaction?.state ?? ""] ?? 0;
  const art = <Sprite sprite={item.sprite} frame={frame} flip={flip} />;

  if (!interaction) {
    return (
      <div className="absolute" style={position}>
        {art}
        {children}
      </div>
    );
  }

  const enabled = Boolean(interaction.onActivate);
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
      <span aria-hidden className="world-label">
        {interaction.label}
      </span>
    </button>
  );
}
