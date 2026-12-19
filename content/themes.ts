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
}

export const THEMES: Record<string, Theme> = {
  standard: {
    id: "standard",
    name: "Sunny day",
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
};

export const DEFAULT_THEME = THEMES.standard;
