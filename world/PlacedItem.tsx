"use client";

import { useId, type MouseEvent, type ReactNode } from "react";
import type { ItemDef, Point } from "@/content/types";
import { useHint } from "@/stores/ui";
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
  const label = interaction?.label ?? item.name;
  const hint = useHint({ source: useId(), name: item.name, action: label === item.name ? undefined : label });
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
  // Something that can't be used right now shakes its head instead.
  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (interaction.onActivate) return interaction.onActivate();
    if (calm) return;
    const step = px(1);
    event.currentTarget.firstElementChild?.animate(
      [0, 1, -1, 1, 0].map((by) => ({ translate: `calc(${step} * ${by}) 0` })),
      { duration: 240, easing: "steps(1, end)" },
    );
  };
  return (
    <button
      type="button"
      aria-label={interaction.label}
      aria-disabled={!enabled}
      onClick={onClick}
      {...hint}
      className="world-object group absolute hover:z-10 focus-visible:z-10"
      style={position}
    >
      <span className="world-art block" data-enabled={enabled}>
        {art}
        {children}
      </span>
    </button>
  );
}
