import type { ComponentProps } from "react";

interface ButtonProps extends ComponentProps<"button"> {
  tone?: "default" | "quiet" | "dark";
  size?: "icon" | "small" | "default";
}

const TONES = { default: "[--tone:var(--button)]", quiet: "[--tone:var(--panel)]", dark: "[--tone:var(--ink)]" };
const SIZES = {
  icon: "grid min-w-11 place-items-center",
  small: "px-4 py-1.5 text-lg narrow:px-3 narrow:text-base",
  default: "px-10 py-2 text-2xl short:py-1 short:text-xl",
};

export default function Button({ tone = "default", size = "default", className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`pixel-box hard-shadow lift face min-h-11 bg-(--face) font-pixelify font-bold tracking-widest whitespace-nowrap text-ink disabled:opacity-50 ${TONES[tone]} ${SIZES[size]} ${className}`}
      {...props}
    />
  );
}
