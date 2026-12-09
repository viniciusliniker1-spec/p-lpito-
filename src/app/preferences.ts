import { useCallback, useEffect, useSyncExternalStore } from "react";

export type ThemePreference = "system" | "light" | "dark";

const THEME_KEY = "pulpito:theme";
const SCALE_KEY = "pulpito:font-scale";
export const READING_SCALES = [0.9, 1, 1.12, 1.25, 1.4] as const;

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function read(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
function write(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* ignora */ }
}

function getTheme(): ThemePreference {
  const v = read(THEME_KEY);
  return v === "light" || v === "dark" ? v : "system";
}
function getScale(): number {
  const n = Number.parseFloat(read(SCALE_KEY) ?? "");
  return Number.isFinite(n) && n >= 0.8 && n <= 1.6 ? n : 1;
}

function applyTheme(pref: ThemePreference) {
  const dark = pref === "dark" || (pref === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
}
function applyScale(scale: number) {
  document.documentElement.style.setProperty("--reading-scale", String(scale));
}

/** Aplica as preferências salvas (chamar uma vez na inicialização). */
export function initPreferences() {
  applyTheme(getTheme());
  applyScale(getScale());
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (getTheme() === "system") applyTheme("system");
  });
}

/** Tema: preferência salva e setter. */
export function useTheme(): { theme: ThemePreference; setTheme: (t: ThemePreference) => void } {
  const theme = useSyncExternalStore(subscribe, getTheme, () => "system" as const);
  const setTheme = useCallback((t: ThemePreference) => {
    write(THEME_KEY, t);
    applyTheme(t);
    emit();
  }, []);
  useEffect(() => applyTheme(theme), [theme]);
  return { theme, setTheme };
}

/** Escala do texto de leitura (`--reading-scale`, 1 = normal). */
export function useReadingScale(): { scale: number; setScale: (s: number) => void } {
  const scale = useSyncExternalStore(subscribe, getScale, () => 1);
  const setScale = useCallback((s: number) => {
    write(SCALE_KEY, String(s));
    applyScale(s);
    emit();
  }, []);
  return { scale, setScale };
}
