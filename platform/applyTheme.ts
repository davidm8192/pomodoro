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

export function applyTheme(theme: Theme, root: HTMLElement = document.documentElement) {
  for (const key of Object.keys(VARIABLES) as (keyof Theme["colors"])[]) {
    root.style.setProperty(VARIABLES[key], theme.colors[key]);
  }
}
