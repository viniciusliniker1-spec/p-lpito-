import { describe, expect, it } from "vitest";
import { bibleBooks, formatReference, parseReference } from "./bible";

const fmt = (s: string) => {
  const r = parseReference(s);
  return r ? formatReference(r) : null;
};

describe("bibleBooks", () => {
  it("tem 66 livros únicos", () => {
    expect(bibleBooks).toHaveLength(66);
    expect(new Set(bibleBooks.map((b) => b.osis)).size).toBe(66);
    expect(bibleBooks.filter((b) => b.testament === "old")).toHaveLength(39);
  });
});

describe("parseReference", () => {
  it.each([
    ["João 3.16", "João 3.16"],
    ["Jo 3:16-18", "João 3.16-18"],
    ["joão 3.16-18", "João 3.16-18"],
    ["Joao 3,16", "João 3.16"],
    ["Gn 1.1", "Gênesis 1.1"],
    ["Gênesis 1", "Gênesis 1"],
    ["Êx 20.1-17", "Êxodo 20.1-17"],
    ["Ex 20.1-17", "Êxodo 20.1-17"],
    ["Sl 23", "Salmos 23"],
    ["Salmo 23", "Salmos 23"],
    ["Salmos 23.1-6", "Salmos 23.1-6"],
    ["1Co 13", "1 Coríntios 13"],
    ["1 Co 13.4-7", "1 Coríntios 13.4-7"],
    ["1 Coríntios 13", "1 Coríntios 13"],
    ["I Coríntios 13", "1 Coríntios 13"],
    ["1º Coríntios 13", "1 Coríntios 13"],
    ["Primeira Coríntios 13", "1 Coríntios 13"],
    ["2 Timóteo 3.16", "2 Timóteo 3.16"],
    ["Rm 7.24-8.4", "Romanos 7.24-8.4"],
    ["Romanos 8.1–4", "Romanos 8.1-4"],
    ["Is 53", "Isaías 53"],
    ["Isaías 53.5", "Isaías 53.5"],
    ["Ap 22.20", "Apocalipse 22.20"],
    ["Cantares 2.4", "Cantares 2.4"],
    ["Jd 3", "Judas 1.3"],
    ["Jd 1.3", "Judas 1.3"],
    ["Fm 4-6", "Filemom 1.4-6"],
    ["Salmos 23-24", "Salmos 23-24"],
    ["Rm 8.1-8.4", "Romanos 8.1-4"]
  ])("%s → %s", (input, expected) => {
    expect(fmt(input)).toBe(expected);
  });

  it("distingue Jó de Jo", () => {
    expect(parseReference("Jó 1.1")?.book.osis).toBe("Job");
    expect(parseReference("Jó 1")?.book.osis).toBe("Job");
    expect(parseReference("Job 38")?.book.osis).toBe("Job");
    expect(parseReference("Jo 1.1")?.book.osis).toBe("John");
    expect(parseReference("João 1.1")?.book.osis).toBe("John");
    expect(parseReference("1 Jo 1.9")?.book.osis).toBe("1John");
    expect(parseReference("1 João 1.9")?.book.osis).toBe("1John");
    expect(parseReference("Jn 1.1")?.book.osis).toBe("Jonah");
  });

  it("estrutura de intervalos", () => {
    const r = parseReference("Rm 7.24-8.4");
    expect(r).toMatchObject({ chapter: 7, verseStart: 24, chapterEnd: 8, verseEnd: 4 });
    const v = parseReference("Jo 3.16-18");
    expect(v).toMatchObject({ chapter: 3, verseStart: 16, verseEnd: 18 });
  });

  it.each(["", "xyz 1", "João", "João 22", "João 0", "João 3.18-16", "Salmos 151", "Jo 3.16-2.1", "Judas 2", "3 3"])(
    "rejeita %j",
    (input) => {
      // "Judas 2" é o versículo 2 de Judas (livro de 1 capítulo), portanto válido
      if (input === "Judas 2") expect(parseReference(input)).not.toBeNull();
      else expect(parseReference(input)).toBeNull();
    }
  );
});
