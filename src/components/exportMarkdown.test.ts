import { describe, expect, it } from "vitest";
import { sampleSermon, sampleStudy } from "./__fixtures__/sample";
import { sermonToMarkdown, studyToMarkdown } from "./exportMarkdown";

describe("sermonToMarkdown", () => {
  const md = sermonToMarkdown(sampleSermon);
  it("começa com título e traz referência e ideia central", () => {
    expect(md.startsWith("# O Pai que corre\n")).toBe(true);
    expect(md).toContain("**Texto:** Lucas 15.11-32");
    expect(md).toContain("> Antes de sabermos pedir perdão");
  });
  it("numera os pontos e inclui versículos", () => {
    expect(md).toContain("## 1. A graça respeita a liberdade que a fere (v. 11-16)");
    expect(md).toContain("## 4. A graça também sai à porta pelos que ficaram (v. 25-32)");
  });
  it("inclui caixas, aplicação e conclusão", () => {
    expect(md).toContain("**Do original:**");
    expect(md).toContain("**Contexto e costumes:**");
    expect(md).toContain("**Aplicação:**");
    expect(md).toContain("## Conclusão");
    expect(md).toContain("**Apelo:**");
  });
  it("omite blocos vazios e não deixa linhas em branco repetidas", () => {
    const sparse = { ...sampleSermon, points: [{ ...sampleSermon.points[0], culturalInsight: "", originalInsight: "", transition: "" }], doctrinalNotes: [], sources: [] };
    const out = sermonToMarkdown(sparse);
    expect(out).not.toContain("Contexto e costumes");
    expect(out).not.toContain("## Notas doutrinárias");
    expect(out).not.toMatch(/\n{3,}/);
    expect(out.endsWith("\n")).toBe(true);
  });
});

describe("studyToMarkdown", () => {
  const md = studyToMarkdown(sampleStudy);
  it("traz termos com grego, Strong e confiança", () => {
    expect(md).toContain("# Estudo: João 3.16");
    expect(md).toContain("**μονογενῆ** (monogenē) [G3439]");
    expect(md).toContain("_Provável_");
    expect(md).toContain("_Debatido_");
  });
  it("traz sementes de pregação e aplicação", () => {
    expect(md).toContain("## Sementes de pregação");
    expect(md).toContain("**Pessoal**");
    expect(md).toContain("**Para a igreja**");
  });
  it("não deixa linhas em branco repetidas", () => {
    expect(md).not.toMatch(/\n{3,}/);
  });
});
