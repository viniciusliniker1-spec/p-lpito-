// CONTRATO (dono: agente app-core).
export interface BibleBook {
  osis: string;        // "John"
  name: string;        // "João"
  abbreviation: string;// "Jo"
  testament: "old" | "new";
  chapters: number;
}
export interface PassageRef {
  book: BibleBook;
  chapter: number;
  verseStart?: number;
  verseEnd?: number;
  chapterEnd?: number;   // para trechos que atravessam capítulos: "Rm 7.24-8.4"
}
export interface BibleVerse { number: number; text: string; }

export const bibleBooks: BibleBook[] = [];

/** Aceita "João 3.16", "Jo 3:16-18", "1 Coríntios 13", "Rm 7.24-8.4", "Salmo 23". null se inválido. */
export function parseReference(_input: string): PassageRef | null { throw new Error("não implementado"); }
/** "João 3.16-18" no padrão brasileiro. */
export function formatReference(_ref: PassageRef): string { throw new Error("não implementado"); }
export async function loadChapter(_book: BibleBook, _chapter: number, _signal?: AbortSignal): Promise<BibleVerse[]> { throw new Error("não implementado"); }
/** Texto da passagem com números de versículo ("16 Porque Deus amou..."). Lança se falhar. */
export async function getPassageText(_ref: PassageRef, _signal?: AbortSignal): Promise<string> { throw new Error("não implementado"); }
export const BIBLE_ATTRIBUTION = "Almeida 1819 (Bíblia Livre), domínio público — Midvash Bible Data";
