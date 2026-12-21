"use client";

import { useId } from "react";
import type { SpriteDef } from "@/content/types";
import { useHint } from "@/stores/ui";
import Sprite from "@/world/Sprite";

interface IconButtonProps {
  icon: SpriteDef;
  label: string;
  /** Left out when it can't be used. The label then says why. */
  onClick?: () => void;
  className?: string;
}

/** A small pixel-art button at a corner. Like the room's objects, it names itself in the corner hint. */
export default function IconButton({ icon, label, onClick, className = "" }: IconButtonProps) {
  const hint = useHint({ source: useId(), name: label });
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={!onClick}
      onClick={onClick}
      {...hint}
      className={`world-object p-px [--px:2px] hover:z-10 focus-visible:z-10 ${className}`}
    >
      <span className="world-art block" data-enabled={Boolean(onClick)}>
        <Sprite sprite={icon} />
      </span>
    </button>
  );
}
