/**
 * Typefaces by role. Components ask for a role (`type-title`, `type-body`…),
 * never a font, so a pairing can be swapped without touching them.
 *
 * Press Start 2P is only sharp at multiples of 8px, so digits stay on that grid.
 * Pixelify Sans is never fully sharp, so its sizes follow the layout instead.
 */
export interface TextStyle {
  /** A CSS font-family value: the next/font variable from app/layout.tsx first. */
  family: string;
  size: string;
  /** Size in short views, when it differs. */
  short?: string;
  /** Letter spacing. Keep it a multiple of the font's pixel. */
  tracking?: string;
  weight?: number;
  uppercase?: boolean;
}

export const TYPE_ROLES = [
  "display", // the game's name on the menu
  "subtitle", // the arc under it
  "title", // dialog titles
  "heading", // a dialog's sections
  "label", // what a control or number is: stepper and field labels, the hint's name
  "button", // buttons, tabs, small tags
  "buttonLarge", // the big start button
  "body", // copy, hints, tasks, options
  "bodyLarge", // a dialog's main sentence
  "digits", // countdowns and number fields
] as const;

export type TypeRole = (typeof TYPE_ROLES)[number];

export interface TypePairing {
  id: string;
  name: string;
  roles: Record<TypeRole, TextStyle>;
}

const PRESS_START = "var(--font-press-start-2p), monospace";
const PIXELIFY = "var(--font-pixelify-sans), sans-serif";

/** The plain, easy-to-read setting replaces every role but the decorative ones. */
export const READABLE_FAMILY = "var(--font-atkinson), system-ui, sans-serif";
export const DECORATIVE_ROLES: readonly TypeRole[] = ["display", "subtitle", "digits"];

// Pixelify Sans everywhere but the digits. (December 2026: Jersey 10, Tiny5 and
// Galmuri were tried as title and body fonts, and this stayed as the cleanest look.)
const DEFS: TypePairing[] = [
  {
    id: "pixelify",
    name: "Pixelify",
    roles: {
      display: { family: PIXELIFY, size: "6rem", tracking: "0.25em", weight: 700 },
      subtitle: { family: PIXELIFY, size: "4rem" },
      title: { family: PIXELIFY, size: "30px", short: "24px", tracking: "0.1em", weight: 700 },
      heading: { family: PIXELIFY, size: "24px", tracking: "0.1em", weight: 700 },
      label: { family: PIXELIFY, size: "20px", tracking: "0.1em" },
      button: { family: PIXELIFY, size: "18px", tracking: "0.1em", weight: 700 },
      buttonLarge: { family: PIXELIFY, size: "24px", short: "20px", tracking: "0.1em", weight: 700 },
      body: { family: PIXELIFY, size: "18px" },
      bodyLarge: { family: PIXELIFY, size: "20px" },
      digits: { family: PRESS_START, size: "32px", short: "24px" },
    },
  },
];

export const TYPE_PAIRINGS: Record<string, TypePairing> = Object.fromEntries(DEFS.map((pairing) => [pairing.id, pairing]));
export const DEFAULT_TYPE = TYPE_PAIRINGS.pixelify;

/** The CSS variables a pairing sets, read by the `type-*` utilities in globals.css. */
export function typeVariables(pairing: TypePairing, readable: boolean): Record<string, string> {
  const variables: Record<string, string> = {};
  for (const role of TYPE_ROLES) {
    const style = pairing.roles[role];
    const plain = readable && !DECORATIVE_ROLES.includes(role);
    const name = `--type-${role.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
    variables[`${name}-family`] = plain ? READABLE_FAMILY : style.family;
    variables[`${name}-size`] = style.size;
    variables[`${name}-short`] = style.short ?? style.size;
    variables[`${name}-tracking`] = plain ? "normal" : (style.tracking ?? "normal");
    variables[`${name}-weight`] = String(plain ? 400 : (style.weight ?? 400));
    variables[`${name}-case`] = style.uppercase && !plain ? "uppercase" : "none";
  }
  return variables;
}
