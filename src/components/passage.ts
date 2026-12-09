import { loadChapter, type PassageRef } from "../services/bible";

/** Corta o texto no limite, preferindo terminar numa linha (versículo) inteira. */
export function clipText(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const nl = cut.lastIndexOf("\n");
  return nl > max * 0.6 ? cut.slice(0, nl) : cut;
}

/** Versículos ao redor da referência (≈ `radius` antes e depois) como texto numerado. */
export async function loadContextText(ref: PassageRef, radius = 5, signal?: AbortSignal): Promise<string> {
  const verses = await loadChapter(ref.book, ref.chapter, signal);
  const start = ref.verseStart ?? 1;
  const end = ref.chapterEnd ? Number.POSITIVE_INFINITY : (ref.verseEnd ?? ref.verseStart ?? Number.POSITIVE_INFINITY);
  const from = Math.max(1, start - radius);
  const to = end === Number.POSITIVE_INFINITY ? Number.POSITIVE_INFINITY : end + radius;
  return verses
    .filter((v) => v.number >= from && v.number <= to)
    .map((v) => `${v.number} ${v.text}`)
    .join("\n");
}

export function firstSentences(text: string, maxChars = 140): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  const m = /^(.{40,}?[.!?…])(\s|$)/.exec(clean);
  if (m && m[1].length <= maxChars) return m[1];
  const cut = clean.slice(0, maxChars);
  const sp = cut.lastIndexOf(" ");
  return `${cut.slice(0, sp > 40 ? sp : maxChars)}…`;
}
