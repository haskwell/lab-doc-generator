import { useEffect, useState, type ReactNode } from "react";
import {
  ThemeContext,
  paletteValues,
  modeValues,
  type Palette,
  type Mode,
} from "./themeContext";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [palette, setPaletteState] = useState<Palette>(() => {
    const stored = localStorage.getItem("palette") as Palette | null;
    return stored && paletteValues.includes(stored) ? stored : paletteValues[0];
  });

  const [mode, setModeState] = useState<Mode>(() => {
    const stored = localStorage.getItem("mode") as Mode | null;
    return stored && modeValues.includes(stored) ? stored : modeValues[1]; // default: dark
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-palette", palette);
    localStorage.setItem("palette", palette);
  }, [palette]);

  useEffect(() => {
    document.documentElement.setAttribute("data-mode", mode);
    localStorage.setItem("mode", mode);
  }, [mode]);

  const setPalette = (p: Palette) => setPaletteState(p);
  const setMode = (m: Mode) => setModeState(m);

  return (
    <ThemeContext.Provider value={{ palette, mode, setPalette, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}
