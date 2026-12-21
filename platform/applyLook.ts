import type { Theme } from "@/content/themes";
import { typeVariables, type TypePairing } from "@/content/type";

const VARIABLES: Record<keyof Theme["colors"], string> = {
  sky: "--sky",
  panel: "--panel",
  field: "--field",
  button: "--button",
  ink: "--ink",
  inkSoft: "--ink-soft",
  title: "--title",
};

export interface Look {
  theme: Theme;
  type: TypePairing;
  readableFont: boolean;
}

/** Sets a document's colours and fonts. The mini-window has its own document to set. */
export function applyLook({ theme, type, readableFont }: Look, root: HTMLElement) {
  for (const key of Object.keys(VARIABLES) as (keyof Theme["colors"])[]) {
    root.style.setProperty(VARIABLES[key], theme.colors[key]);
  }
  for (const [name, value] of Object.entries(typeVariables(type, readableFont))) {
    root.style.setProperty(name, value);
  }
}
