const KEY = "pulpito:bible-last";

export interface LastPosition { osis: string; chapter: number }

export function readLastPosition(): LastPosition | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<LastPosition>;
    return typeof v.osis === "string" && typeof v.chapter === "number" ? { osis: v.osis, chapter: v.chapter } : null;
  } catch {
    return null;
  }
}

export function saveLastPosition(pos: LastPosition) {
  try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch { /* ignora */ }
}
