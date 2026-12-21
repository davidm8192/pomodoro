import type { ComponentProps } from "react";

interface ButtonProps extends ComponentProps<"button"> {
  /** `chosen` marks the current one of a set, such as the open tab. */
  tone?: "default" | "quiet" | "dark" | "chosen";
  size?: "icon" | "small" | "default";
  /** Stays put on hover and only sinks when clicked, for small corner controls such as close. */
  still?: boolean;
}

const TONES = { default: "[--tone:var(--button)]", quiet: "[--tone:var(--panel)]", dark: "[--tone:var(--ink)]", chosen: "[--tone:var(--field)]" };
const SIZES = {
  icon: "grid min-w-11 place-items-center",
  small: "type-button px-4 py-1.5 narrow:px-3",
  default: "type-button-large px-10 py-2 short:py-1",
};

export default function Button({ tone = "default", size = "default", still, className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`pixel-box hard-shadow face min-h-11 bg-(--face) whitespace-nowrap text-ink disabled:opacity-50 ${still ? "press" : "lift"} ${TONES[tone]} ${SIZES[size]} ${className}`}
      {...props}
    />
  );
}
