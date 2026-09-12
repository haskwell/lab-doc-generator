import { createContext } from "react";

// Single source of truth for available color palettes.
// Each palette has a "light" and "dark" mode variant defined in styles/theme.css
// as [data-palette="X"][data-mode="light"|"dark"].
export const paletteValues = ["default", "vscode", "orchid"] as const;
export type Palette = (typeof paletteValues)[number];

export const modeValues = ["light", "dark"] as const;
export type Mode = (typeof modeValues)[number];

type ThemeContextType = {
  palette: Palette;
  mode: Mode;
  setPalette: (palette: Palette) => void;
  setMode: (mode: Mode) => void;
};

export const ThemeContext = createContext<ThemeContextType | null>(null);
