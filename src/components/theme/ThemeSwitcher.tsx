import { paletteValues } from "../../theme/themeContext";
import { useTheme } from "../../theme/useTheme";

export default function ThemeSwitcher() {
  const { palette, mode, setPalette, setMode } = useTheme();
  const nextMode = mode === "light" ? "dark" : "light";

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setMode(nextMode)}
        className="rounded-md border border-border bg-elevated px-2.5 py-2 text-xs font-semibold text-text-secondary transition hover:bg-background hover:text-text-primary"
        aria-label={`Switch to ${nextMode} mode`}
        title={`Switch to ${nextMode} mode`}
      >
        {mode === "light" ? "Light" : "Dark"}
      </button>
      <select
        value={palette}
        onChange={(event) => setPalette(event.target.value as typeof palette)}
        aria-label="Color palette"
        className="rounded-md border border-border bg-elevated px-2 py-2 text-xs font-semibold text-text-secondary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
      >
        {paletteValues.map((value) => <option key={value} value={value}>{value}</option>)}
      </select>
    </div>
  );
}
