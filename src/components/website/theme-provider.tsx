"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { fallbackSiteTheme, themeStorageKey, type SiteTheme } from "@/lib/content/site-appearance";

const DefaultTheme = createContext<SiteTheme>(fallbackSiteTheme);
const preferenceEvent = "tucs-theme-change";
let sessionChoice: SiteTheme | null = null;

function readChoice(): SiteTheme | null {
  if (sessionChoice) return sessionChoice;
  try {
    const stored = window.localStorage.getItem(themeStorageKey);
    return stored === "light" || stored === "dark" ? stored : null;
  } catch { return null; }
}

function paint(theme: SiteTheme) {
  document.documentElement.dataset.theme = theme;
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === themeStorageKey || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(preferenceEvent, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(preferenceEvent, listener);
  };
}

export function ThemeProvider({ children, defaultTheme }: { children: ReactNode; defaultTheme: SiteTheme }) {
  useEffect(() => {
    const sync = () => paint(readChoice() ?? defaultTheme);
    sync();
    return subscribe(sync);
  }, [defaultTheme]);
  return <DefaultTheme.Provider value={defaultTheme}>{children}</DefaultTheme.Provider>;
}

export function useSiteTheme() {
  const defaultTheme = useContext(DefaultTheme);
  const theme = useSyncExternalStore(subscribe, () => readChoice() ?? defaultTheme, () => defaultTheme);
  function setTheme(value: SiteTheme) {
    try {
      window.localStorage.setItem(themeStorageKey, value);
      sessionChoice = null;
    }
    catch { sessionChoice = value; }
    paint(value);
    window.dispatchEvent(new Event(preferenceEvent));
  }
  return { theme, setTheme };
}
