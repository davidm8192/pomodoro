export interface Theme {
  id: string;
  name: string;
  colors: {
    sky: string;
    panel: string;
    field: string;
    button: string;
    ink: string;
    inkSoft: string;
    title: string;
  };
  /** The colour of the light falling on the world. Multiplied over it, so white changes nothing. */
  light?: string;
}

const DEFS: Theme[] = [
  {
    id: "standard",
    name: "sunny day",
    colors: {
      sky: "#C7E9FF",
      panel: "#FFF7B1",
      field: "#B2DA9C",
      button: "#D9D39B",
      ink: "#5D4237",
      inkSoft: "#47573E",
      title: "#000000",
    },
  },
  {
    id: "blossom",
    name: "blossom",
    colors: {
      sky: "#FFDDEB",
      panel: "#FFF3F1",
      field: "#F3BBCB",
      button: "#F0D3CF",
      ink: "#6B3A4E",
      inkSoft: "#6B2F47",
      title: "#4A1F33",
    },
    light: "#FFF0F4",
  },
  {
    id: "sunset",
    name: "sunset",
    colors: {
      sky: "#FFD9B0",
      panel: "#FFEFC9",
      field: "#F5B98D",
      button: "#EBCB98",
      ink: "#5D3A37",
      inkSoft: "#63321F",
      title: "#4A1E1A",
    },
    light: "#FFD9B8",
  },
  {
    id: "night",
    name: "starry night",
    colors: {
      sky: "#47579E",
      panel: "#E6E0F5",
      field: "#B3ACDC",
      button: "#CDC5E8",
      ink: "#3B3358",
      inkSoft: "#332C52",
      title: "#FFF7D6",
    },
    light: "#B6B8E6",
  },
];

export const THEMES: Record<string, Theme> = Object.fromEntries(DEFS.map((theme) => [theme.id, theme]));

export const DEFAULT_THEME = THEMES.standard;
