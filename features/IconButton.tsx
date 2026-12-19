"use client";

import type { SpriteDef } from "@/content/types";
import Sprite from "@/world/Sprite";

interface IconButtonProps {
  icon: SpriteDef;
  label: string;
  /** Left out when it can't be used. The label then says why. */
  onClick?: () => void;
  labelSide?: "above" | "below";
  className?: string;
}

/** A small pixel-art button at a corner, with a name label like the room's objects. */
export default function IconButton({ icon, label, onClick, labelSide = "above", className = "" }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={!onClick}
      onClick={onClick}
      className={`world-object p-px [--px:2px] hover:z-10 focus-visible:z-10 ${className}`}
    >
      <span className="world-art block" data-enabled={Boolean(onClick)}>
        <Sprite sprite={icon} />
      </span>
      <span aria-hidden className="world-label" data-align="end" data-side={labelSide}>
        {label}
      </span>
    </button>
  );
}
