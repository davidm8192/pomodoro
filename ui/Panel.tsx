import type { ComponentProps } from "react";

export default function Panel({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`pixel-box hard-shadow [--focus:var(--wood-900)] bg-panel text-ink ${className}`} {...props} />;
}
