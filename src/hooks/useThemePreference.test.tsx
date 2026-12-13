import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useThemePreference } from "./useThemePreference";

type ChangeListener = (event: MediaQueryListEvent) => void;

let systemDark = false;
let listeners: ChangeListener[] = [];

function setSystemDark(dark: boolean) {
  systemDark = dark;
  for (const listener of listeners) listener({ matches: dark } as MediaQueryListEvent);
}

beforeEach(() => {
  systemDark = false;
  listeners = [];
  window.localStorage.clear();
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      get matches() {
        return systemDark;
      },
      addEventListener: (_type: string, listener: ChangeListener) => listeners.push(listener),
      removeEventListener: (_type: string, listener: ChangeListener) => {
        listeners = listeners.filter((item) => item !== listener);
      },
    }))
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute("data-theme");
});

describe("useThemePreference", () => {
  it("follows the system theme by default, including live changes", () => {
    const { result } = renderHook(() => useThemePreference());

    expect(result.current.themeMode).toBe("system");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");

    act(() => setSystemDark(true));

    expect(result.current.resolvedTheme).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("keeps a saved light or dark choice and ignores system changes", () => {
    window.localStorage.setItem("codex-switcher-theme", "dark");
    const { result } = renderHook(() => useThemePreference());

    act(() => setSystemDark(false));

    expect(result.current.themeMode).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("saves the chosen mode", () => {
    const { result } = renderHook(() => useThemePreference());

    act(() => result.current.setThemeMode("light"));

    expect(window.localStorage.getItem("codex-switcher-theme")).toBe("light");
    act(() => setSystemDark(true));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });
});
