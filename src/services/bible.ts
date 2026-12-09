// CONTRATO (dono: agente app-core). Assinaturas fixas.
import { IS_ARTIFACT } from "../app/target";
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

/** [osis, nome, abreviação, testamento, capítulos, apelidos extras (minúsculos)] */
type BookRow = [string, string, string, "old" | "new", number, string[]];

const ROWS: BookRow[] = [
  ["Gen", "Gênesis", "Gn", "old", 50, ["gen", "gên", "genesis"]],
  ["Exod", "Êxodo", "Êx", "old", 40, ["ex", "êxo", "exo", "exodo"]],
  ["Lev", "Levítico", "Lv", "old", 27, ["lev", "levitico"]],
  ["Num", "Números", "Nm", "old", 36, ["num", "nú", "numeros"]],
  ["Deut", "Deuteronômio", "Dt", "old", 34, ["deut", "deu", "deuteronomio"]],
  ["Josh", "Josué", "Js", "old", 24, ["jos", "josue"]],
  ["Judg", "Juízes", "Jz", "old", 21, ["juiz", "juizes", "jui"]],
  ["Ruth", "Rute", "Rt", "old", 4, ["rut"]],
  ["1Sam", "1 Samuel", "1Sm", "old", 31, ["1 sam", "1 sa"]],
  ["2Sam", "2 Samuel", "2Sm", "old", 24, ["2 sam", "2 sa"]],
  ["1Kgs", "1 Reis", "1Rs", "old", 22, ["1 rei", "1 re"]],
  ["2Kgs", "2 Reis", "2Rs", "old", 25, ["2 rei", "2 re"]],
  ["1Chr", "1 Crônicas", "1Cr", "old", 29, ["1 cron", "1 cr", "1 cronicas"]],
  ["2Chr", "2 Crônicas", "2Cr", "old", 36, ["2 cron", "2 cr", "2 cronicas"]],
  ["Ezra", "Esdras", "Ed", "old", 10, ["esd"]],
  ["Neh", "Neemias", "Ne", "old", 13, ["nee"]],
  ["Esth", "Ester", "Et", "old", 10, ["est", "es"]],
  ["Job", "Jó", "Jó", "old", 42, ["job"]],
  ["Ps", "Salmos", "Sl", "old", 150, ["sal", "salmo", "salm", "ps", "psalm"]],
  ["Prov", "Provérbios", "Pv", "old", 31, ["pr", "prov", "proverbios", "provérbio", "proverbio"]],
  ["Eccl", "Eclesiastes", "Ec", "old", 12, ["ecl", "eclesiastes"]],
  ["Song", "Cantares", "Ct", "old", 8, ["cant", "cantares de salomão", "cantares de salomao", "cântico dos cânticos", "cantico dos canticos", "cânticos", "canticos", "cântico", "cantico", "cnt"]],
  ["Isa", "Isaías", "Is", "old", 66, ["isa", "isaias"]],
  ["Jer", "Jeremias", "Jr", "old", 52, ["jer"]],
  ["Lam", "Lamentações", "Lm", "old", 5, ["lam", "lamentacoes"]],
  ["Ezek", "Ezequiel", "Ez", "old", 48, ["eze", "ezeq"]],
  ["Dan", "Daniel", "Dn", "old", 12, ["dan"]],
  ["Hos", "Oseias", "Os", "old", 14, ["ose", "oséias", "oseias"]],
  ["Joel", "Joel", "Jl", "old", 3, ["joe"]],
  ["Amos", "Amós", "Am", "old", 9, ["amos"]],
  ["Obad", "Obadias", "Ob", "old", 1, ["oba"]],
  ["Jonah", "Jonas", "Jn", "old", 4, ["jon"]],
  ["Mic", "Miqueias", "Mq", "old", 7, ["miq", "miqueas", "miquéias"]],
  ["Nah", "Naum", "Na", "old", 3, ["nau"]],
  ["Hab", "Habacuque", "Hc", "old", 3, ["hab"]],
  ["Zeph", "Sofonias", "Sf", "old", 3, ["sof"]],
  ["Hag", "Ageu", "Ag", "old", 2, ["age"]],
  ["Zech", "Zacarias", "Zc", "old", 14, ["zac"]],
  ["Mal", "Malaquias", "Ml", "old", 4, ["mal"]],
  ["Matt", "Mateus", "Mt", "new", 28, ["mat"]],
  ["Mark", "Marcos", "Mc", "new", 16, ["mar", "marc"]],
  ["Luke", "Lucas", "Lc", "new", 24, ["luc"]],
  ["John", "João", "Jo", "new", 21, ["joao", "joa"]],
  ["Acts", "Atos", "At", "new", 28, ["atos dos apóstolos", "atos dos apostolos", "ato"]],
  ["Rom", "Romanos", "Rm", "new", 16, ["rom"]],
  ["1Cor", "1 Coríntios", "1Co", "new", 16, ["1 cor", "1 corintios"]],
  ["2Cor", "2 Coríntios", "2Co", "new", 13, ["2 cor", "2 corintios"]],
  ["Gal", "Gálatas", "Gl", "new", 6, ["gal", "galatas"]],
  ["Eph", "Efésios", "Ef", "new", 6, ["efe", "efesios"]],
  ["Phil", "Filipenses", "Fp", "new", 4, ["fil", "filip", "flp"]],
  ["Col", "Colossenses", "Cl", "new", 4, ["col"]],
  ["1Thess", "1 Tessalonicenses", "1Ts", "new", 5, ["1 tes", "1 tess", "1 tessalonicenses"]],
  ["2Thess", "2 Tessalonicenses", "2Ts", "new", 3, ["2 tes", "2 tess", "2 tessalonicenses"]],
  ["1Tim", "1 Timóteo", "1Tm", "new", 6, ["1 tim", "1 timoteo"]],
  ["2Tim", "2 Timóteo", "2Tm", "new", 4, ["2 tim", "2 timoteo"]],
  ["Titus", "Tito", "Tt", "new", 3, ["tit"]],
  ["Phlm", "Filemom", "Fm", "new", 1, ["flm", "file", "filemon", "filêmon"]],
  ["Heb", "Hebreus", "Hb", "new", 13, ["heb"]],
  ["Jas", "Tiago", "Tg", "new", 5, ["tia", "tiag"]],
  ["1Pet", "1 Pedro", "1Pe", "new", 5, ["1 ped", "1 pd"]],
  ["2Pet", "2 Pedro", "2Pe", "new", 3, ["2 ped", "2 pd"]],
  ["1John", "1 João", "1Jo", "new", 5, ["1 joao", "1 joa"]],
  ["2John", "2 João", "2Jo", "new", 1, ["2 joao", "2 joa"]],
  ["3John", "3 João", "3Jo", "new", 1, ["3 joao", "3 joa"]],
  ["Jude", "Judas", "Jd", "new", 1, ["juda"]],
  ["Rev", "Apocalipse", "Ap", "new", 22, ["apo", "apoc", "apocalipses"]]
];

export const bibleBooks: BibleBook[] = ROWS.map(([osis, name, abbreviation, testament, chapters]) => ({
  osis, name, abbreviation, testament, chapters
}));

/* ───────────────────────── Interpretação de referências ───────────────────────── */

function stripAccents(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC");
}

interface AliasEntry { alias: string; book: BibleBook }

/** Mapa alias → livro. Aliases acentuados têm prioridade ("jó" ≠ "jo"). */
const aliasMap = new Map<string, BibleBook>();
const aliasList: AliasEntry[] = [];
(function buildAliases() {
  const add = (alias: string, book: BibleBook, force: boolean) => {
    if (!force && aliasMap.has(alias)) return;
    aliasMap.set(alias, book);
  };
  const forms = (row: BookRow, book: BibleBook): string[] =>
    [book.name, book.abbreviation, ...row[5]].map((a) => a.toLowerCase().replace(/\s+/g, " "));
  // 1ª passada: formas exatas (com acento). "jo" é João; "jó" é Jó.
  ROWS.forEach((row, i) => forms(row, bibleBooks[i]).forEach((a) => add(normalizePrefix(a), bibleBooks[i], true)));
  // 2ª passada: formas sem acento, sem sobrescrever as exatas.
  ROWS.forEach((row, i) => forms(row, bibleBooks[i]).forEach((a) => add(stripAccents(normalizePrefix(a)), bibleBooks[i], false)));
  for (const [alias, book] of aliasMap) aliasList.push({ alias, book });
  aliasList.sort((a, b) => b.alias.length - a.alias.length);
})();

/** "1co", "1º cor", "I Co", "primeira coríntios" → "1 co" … */
function normalizePrefix(input: string): string {
  let s = input.replace(/\s+/g, " ").trim();
  s = s.replace(/^(primeir[oa])\s+/, "1 ").replace(/^(segund[oa])\s+/, "2 ").replace(/^(terceir[oa])\s+/, "3 ");
  s = s.replace(/^(iii)[\s.]+(?=[a-zà-ÿ])/, "3 ").replace(/^(ii)[\s.]+(?=[a-zà-ÿ])/, "2 ").replace(/^i[\s.]+(?=[a-zà-ÿ])/, "1 ");
  s = s.replace(/^([123])\s*[ºª°]?\.?\s*(?=[a-zà-ÿ])/, "$1 ");
  return s;
}

const LETTER = /[a-zà-ÿ]/;

function matchBook(text: string): { book: BibleBook; rest: string } | null {
  const candidates = [text, stripAccents(text)];
  for (const candidate of candidates) {
    for (const { alias, book } of aliasList) {
      if (!candidate.startsWith(alias)) continue;
      const next = candidate.charAt(alias.length);
      if (next && LETTER.test(next)) continue;
      return { book, rest: candidate.slice(alias.length) };
    }
  }
  return null;
}

function toInt(text: string): number {
  return Number.parseInt(text, 10);
}

/** Aceita "João 3.16", "Jo 3:16-18", "1 Coríntios 13", "Rm 7.24-8.4", "Salmo 23". null se inválido. */
export function parseReference(input: string): PassageRef | null {
  if (!input) return null;
  const text = normalizePrefix(input.toLowerCase().replace(/[–—]/g, "-").replace(/\s+/g, " ").trim());
  const found = matchBook(text);
  if (!found) return null;
  const { book } = found;
  let rest = found.rest.replace(/^\.?\s*/, "").replace(/\s+/g, "").replace(/[:,]/g, ".").replace(/\.$/, "");
  if (!/^\d/.test(rest)) return null;

  const singleChapter = book.chapters === 1;
  let m: RegExpMatchArray | null;
  let ref: PassageRef;

  if ((m = rest.match(/^(\d+)$/))) {
    ref = singleChapter ? { book, chapter: 1, verseStart: toInt(m[1]) } : { book, chapter: toInt(m[1]) };
  } else if ((m = rest.match(/^(\d+)-(\d+)$/))) {
    ref = singleChapter
      ? { book, chapter: 1, verseStart: toInt(m[1]), verseEnd: toInt(m[2]) }
      : { book, chapter: toInt(m[1]), chapterEnd: toInt(m[2]) };
  } else if ((m = rest.match(/^(\d+)\.(\d+)$/))) {
    ref = { book, chapter: toInt(m[1]), verseStart: toInt(m[2]) };
  } else if ((m = rest.match(/^(\d+)\.(\d+)-(\d+)$/))) {
    ref = { book, chapter: toInt(m[1]), verseStart: toInt(m[2]), verseEnd: toInt(m[3]) };
  } else if ((m = rest.match(/^(\d+)\.(\d+)-(\d+)\.(\d+)$/))) {
    ref = { book, chapter: toInt(m[1]), verseStart: toInt(m[2]), chapterEnd: toInt(m[3]), verseEnd: toInt(m[4]) };
  } else {
    return null;
  }

  return normalizeRef(ref);
}

function normalizeRef(ref: PassageRef): PassageRef | null {
  const { book, chapter, verseStart, verseEnd, chapterEnd } = ref;
  const validChapter = (n: number) => Number.isInteger(n) && n >= 1 && n <= book.chapters;
  if (!validChapter(chapter)) return null;
  if (verseStart !== undefined && verseStart < 1) return null;
  if (verseEnd !== undefined && verseEnd < 1) return null;

  if (chapterEnd !== undefined) {
    if (!validChapter(chapterEnd)) return null;
    if (chapterEnd < chapter) return null;
    if (chapterEnd === chapter) {
      // "Rm 8.1-8.4" equivale a "Rm 8.1-4"
      if (verseStart === undefined) return { book, chapter };
      if (verseEnd === undefined || verseEnd < verseStart) return null;
      return verseEnd === verseStart ? { book, chapter, verseStart } : { book, chapter, verseStart, verseEnd };
    }
    return { book, chapter, verseStart, verseEnd, chapterEnd };
  }
  if (verseEnd !== undefined) {
    if (verseStart === undefined || verseEnd < verseStart) return null;
    if (verseEnd === verseStart) return { book, chapter, verseStart };
  }
  return ref;
}

/** "João 3.16-18" no padrão brasileiro. */
export function formatReference(ref: PassageRef): string {
  const { book, chapter, verseStart, verseEnd, chapterEnd } = ref;
  let out = `${book.name} ${chapter}`;
  if (chapterEnd !== undefined && chapterEnd !== chapter) {
    if (verseStart === undefined) return `${out}-${chapterEnd}`;
    out += `.${verseStart}-${chapterEnd}`;
    if (verseEnd !== undefined) out += `.${verseEnd}`;
    return out;
  }
  if (verseStart !== undefined) {
    out += `.${verseStart}`;
    if (verseEnd !== undefined && verseEnd !== verseStart) out += `-${verseEnd}`;
  }
  return out;
}

/* ───────────────────────── Carregamento do texto ───────────────────────── */

const BIBLE_REVISION = "d9fe1779447717bbfcb578e505b893125cad581c";
const BASE_URL = `https://raw.githubusercontent.com/midvash/bible-data/${BIBLE_REVISION}/versions/pt/almeida-livre/books`;
const CACHE_NAME = "pulpito-bible-v1";

type BookData = Map<number, BibleVerse[]>;
const memory = new Map<string, Promise<BookData>>();

const LOAD_ERROR = "Não foi possível carregar o texto bíblico. Verifique sua conexão e tente de novo.";

function parseBookJson(json: unknown): BookData {
  const data: BookData = new Map();
  const chapters = (json as { chapters?: unknown })?.chapters;
  if (!Array.isArray(chapters)) throw new Error(LOAD_ERROR);
  for (const c of chapters) {
    const chapter = (c as { chapter?: unknown }).chapter;
    const verses = (c as { verses?: unknown }).verses;
    if (typeof chapter !== "number" || !Array.isArray(verses)) continue;
    data.set(
      chapter,
      verses
        .filter((v): v is BibleVerse => typeof v?.number === "number" && typeof v?.text === "string")
        .map((v) => ({ number: v.number, text: v.text.trim() }))
    );
  }
  if (data.size === 0) throw new Error(LOAD_ERROR);
  return data;
}

async function fetchBook(osis: string): Promise<BookData> {
  if (IS_ARTIFACT) {
    // fetch externo é bloqueado no artefato: os livros vão embutidos (public-artifact/bible).
    const response = await fetch(`./bible/${osis}.json`);
    if (!response.ok) throw new Error(LOAD_ERROR);
    return parseBookJson(await response.json());
  }
  const url = `${BASE_URL}/${osis}.json`;
  const cache = typeof caches !== "undefined" ? await caches.open(CACHE_NAME).catch(() => null) : null;
  const cached = cache ? await cache.match(url).catch(() => undefined) : undefined;
  if (cached) {
    try {
      return parseBookJson(await cached.json());
    } catch {
      /* cache corrompido: busca de novo */
    }
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(LOAD_ERROR);
  if (cache) await cache.put(url, response.clone()).catch(() => undefined);
  return parseBookJson(await response.json());
}

function loadBook(osis: string): Promise<BookData> {
  let promise = memory.get(osis);
  if (!promise) {
    promise = fetchBook(osis).catch((error) => {
      memory.delete(osis); // permite nova tentativa depois de falha
      throw error instanceof Error && error.message === LOAD_ERROR ? error : new Error(LOAD_ERROR);
    });
    memory.set(osis, promise);
  }
  return promise;
}

function withAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  return new Promise<T>((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException("Aborted", "AbortError"));
    const onAbort = () => reject(new DOMException("Aborted", "AbortError"));
    signal.addEventListener("abort", onAbort, { once: true });
    promise.then(
      (value) => { signal.removeEventListener("abort", onAbort); resolve(value); },
      (error) => { signal.removeEventListener("abort", onAbort); reject(error); }
    );
  });
}

export async function loadChapter(book: BibleBook, chapter: number, signal?: AbortSignal): Promise<BibleVerse[]> {
  const data = await withAbort(loadBook(book.osis), signal);
  const verses = data.get(chapter);
  if (!verses) throw new Error(`Capítulo ${chapter} não encontrado em ${book.name}.`);
  return verses;
}

/** Texto da passagem com números de versículo ("16 Porque Deus amou..."). Lança se falhar. */
export async function getPassageText(ref: PassageRef, signal?: AbortSignal): Promise<string> {
  const last = ref.chapterEnd ?? ref.chapter;
  const lines: string[] = [];
  for (let chapter = ref.chapter; chapter <= last; chapter++) {
    const verses = await loadChapter(ref.book, chapter, signal);
    const from = chapter === ref.chapter ? ref.verseStart ?? 1 : 1;
    let to: number;
    if (chapter === last) to = ref.verseEnd ?? (ref.chapterEnd === undefined ? ref.verseStart ?? Infinity : Infinity);
    else to = Infinity;
    // trecho de um capítulo só, sem verseEnd, mas com verseStart: um versículo
    for (const v of verses) if (v.number >= from && v.number <= to) lines.push(`${v.number} ${v.text}`);
  }
  if (lines.length === 0) throw new Error(`Passagem não encontrada: ${formatReference(ref)}.`);
  return lines.join("\n");
}

export const BIBLE_ATTRIBUTION = "Almeida 1819 (Bíblia Livre), domínio público — Midvash Bible Data";
