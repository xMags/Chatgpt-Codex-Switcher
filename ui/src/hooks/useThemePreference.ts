import { useEffect, useLayoutEffect, useState } from "react";
import type { ResolvedTheme, ThemeMode } from "../types/ui";

const THEME_STORAGE_KEY = "codex-switcher-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function readStoredMode(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") return saved;
  } catch {
    // Storage can be unavailable; fall through to the default.
  }
  return "system";
}

function readSystemTheme(): ResolvedTheme {
  if (typeof window.matchMedia !== "function") return "light";
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

/**
 * The user's theme choice ("light", "dark" or "system") and the theme actually shown.
 * "system" follows the operating system's colour scheme, including changes made while the app runs.
 * Applies the shown theme to the document and persists the choice.
 */
export function useThemePreference(): {
  themeMode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setThemeMode: (mode: ThemeMode) => void;
} {
  const [themeMode, setThemeMode] = useState<ThemeMode>(readStoredMode);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(readSystemTheme);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(DARK_QUERY);
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    // Re-read in case the system theme changed between the first render and this effect.
    setSystemTheme(query.matches ? "dark" : "light");
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, []);

  const resolvedTheme: ResolvedTheme = themeMode === "system" ? systemTheme : themeMode;

  // Applied before paint so a dark theme never flashes light on startup.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.setAttribute("data-theme", resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignore storage errors; the theme still applies for this session.
    }
  }, [themeMode]);

  return { themeMode, resolvedTheme, setThemeMode };
}
