"use client";

import { useCallback, useSyncExternalStore } from "react";

const THEME_KEY = "dubeune-theme";
const THEME_EVENT = "dubeune-theme-change";

function readTheme(): "dark" | "light" {
  try {
    return localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
  } catch {
    return "dark"; // storage blocked: stay on the default
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(THEME_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(THEME_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** Obsidian (dark) / daylight (light), persisted and shared by the site and the dashboard. */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "dark" as const);
  const toggle = useCallback(() => {
    try {
      localStorage.setItem(THEME_KEY, readTheme() === "dark" ? "light" : "dark");
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);
  return { theme, toggle };
}
