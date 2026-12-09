// Baixa os 66 livros (Almeida 1819, Midvash, domínio público) para public-artifact/bible/<OSIS>.json
// em formato reduzido: {chapters:[{chapter, verses:[{number,text}]}]}.
// Uso: node scripts/fetch-bible.mjs
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = await readFile(join(root, "src/services/bible.ts"), "utf8");
const revision = source.match(/BIBLE_REVISION = "([0-9a-f]+)"/)?.[1];
if (!revision) throw new Error("BIBLE_REVISION não encontrada em src/services/bible.ts");
const base = `https://raw.githubusercontent.com/midvash/bible-data/${revision}/versions/pt/almeida-livre/books`;
const osisList = [...source.matchAll(/^\s*\["([A-Za-z0-9]+)", "[^"]+", "[^"]+", "(?:old|new)", \d+,/gm)].map((m) => m[1]);
if (osisList.length !== 66) throw new Error(`Esperados 66 livros, achei ${osisList.length}`);

const out = join(root, "public-artifact/bible");
await mkdir(out, { recursive: true });

for (const osis of osisList) {
  let json;
  for (let attempt = 1; attempt <= 3 && !json; attempt++) {
    const res = await fetch(`${base}/${osis}.json`);
    if (res.ok) json = await res.json();
    else if (attempt === 3) throw new Error(`${osis}: HTTP ${res.status}`);
  }
  const chapters = json.chapters.map((c) => ({
    chapter: c.chapter,
    verses: c.verses.map((v) => ({ number: v.number, text: String(v.text).trim() }))
  }));
  await writeFile(join(out, `${osis}.json`), JSON.stringify({ chapters }));
  console.log(osis, chapters.length);
}
