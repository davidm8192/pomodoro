import type { Theme } from "@/content/themes";

const VARIABLES: Record<keyof Theme["colors"], string> = {
  sky: "--sky",
  panel: "--panel",
  field: "--field",
  button: "--button",
  ink: "--ink",
  inkSoft: "--ink-soft",
  title: "--title",
};

/** Sets a document's colours and label font. The mini-window has its own document to set. */
export function applyLook({ theme, readableFont }: { theme: Theme; readableFont: boolean }, root: HTMLElement) {
  for (const key of Object.keys(VARIABLES) as (keyof Theme["colors"])[]) {
    root.style.setProperty(VARIABLES[key], theme.colors[key]);
  }
  // Every label uses this variable. Removing it falls back to the pixel font.
  if (readableFont) root.style.setProperty("--font-pixelify-sans", "system-ui, sans-serif");
  else root.style.removeProperty("--font-pixelify-sans");
}
