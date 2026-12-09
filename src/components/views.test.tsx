import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import SermonView from "../features/sermon/SermonView";
import { buildPulpitSections } from "../features/sermon/PulpitMode";
import StudyView from "../features/study/StudyView";
import ConfidenceBadge from "./ConfidenceBadge";
import ExegesisView from "./ExegesisView";
import OriginalTermCard from "./OriginalTermCard";
import { sampleExegesis, sampleSermon, sampleStudy, samplePassageText } from "./__fixtures__/sample";

afterEach(cleanup);
const wrap = (ui: React.ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe("ConfidenceBadge", () => {
  it("mostra rótulo por extenso e title explicativo", () => {
    render(<ConfidenceBadge level="consenso" />);
    const b = screen.getByText("Consenso").closest("span")!;
    expect(b.getAttribute("title")).toBe("Consenso: amplamente aceito entre estudiosos");
  });
});

describe("OriginalTermCard", () => {
  it("marca grego com lang=grc e oculta campos vazios", () => {
    const t = { ...sampleStudy.wordStudy[0], strong: "", morphology: "", lexicalRange: "" };
    const { container } = wrap(<OriginalTermCard term={t} />);
    expect(container.querySelector('[lang="grc"]')).not.toBeNull();
    expect(screen.queryByText("Campo semântico")).toBeNull();
  });
  it("usa dir=rtl e lang=he no hebraico", () => {
    const t = { ...sampleStudy.wordStudy[0], language: "hebraico" as const, term: "חֶסֶד" };
    const { container } = wrap(<OriginalTermCard term={t} />);
    const w = container.querySelector('[lang="he"]')!;
    expect(w.getAttribute("dir")).toBe("rtl");
  });
});

describe("SermonView", () => {
  it("renderiza título, ideia central, pontos e caixas", () => {
    wrap(<SermonView sermon={sampleSermon} passageText={samplePassageText} />);
    expect(screen.getByRole("heading", { level: 1, name: "O Pai que corre" })).toBeTruthy();
    expect(screen.getByText(/Antes de sabermos pedir perdão/)).toBeTruthy();
    expect(screen.getByRole("heading", { name: /A graça respeita a liberdade/ })).toBeTruthy();
    expect(screen.getAllByText("Do original").length).toBe(4);
    expect(screen.getByText("Perguntas para células")).toBeTruthy();
  });
  it("referências cruzadas viram links para o estudo", () => {
    wrap(<SermonView sermon={sampleSermon} passageText={samplePassageText} />);
    const link = screen.getAllByRole("link", { name: "Rm 8.15-16" })[0];
    expect(link.getAttribute("href")).toBe("/estudo/novo?ref=Rm%208.15-16");
  });
});

describe("ExegesisView", () => {
  it("mostra termos com selo de confiança e todas as seções", () => {
    wrap(<ExegesisView data={sampleExegesis} />);
    expect(screen.getByText("ἐσπλαγχνίσθη")).toBeTruthy();
    expect(screen.getAllByTestId("confidence-badge").length).toBeGreaterThanOrEqual(8);
    for (const h of ["Termos no original", "Costumes e contexto histórico", "Leitura wesleyana", "Armadilhas a evitar", "Incertezas", "História da interpretação"]) {
      expect(screen.getByRole("heading", { name: new RegExp(h) })).toBeTruthy();
    }
  });
});

describe("StudyView", () => {
  it("renderiza termos, sementes com link de pregação e incertezas", () => {
    wrap(<StudyView study={sampleStudy} />);
    expect(screen.getByRole("heading", { level: 1, name: "João 3.16" })).toBeTruthy();
    expect(screen.getByText("μονογενῆ")).toBeTruthy();
    const seeds = screen.getAllByRole("link", { name: "Gerar pregação" });
    expect(seeds).toHaveLength(3);
    expect(seeds[0].getAttribute("href")).toBe("/pregacao/nova?passagem=Jo%C3%A3o+3.16&tema=Deus+amou+assim");
    const unc = screen.getByRole("heading", { name: /Incertezas/ }).closest("section")!;
    expect(within(unc).getByRole("button")).toBeTruthy();
  });
});

describe("buildPulpitSections", () => {
  it("gera abertura, um bloco por ponto e conclusão", () => {
    const secs = buildPulpitSections(sampleSermon);
    expect(secs).toHaveLength(sampleSermon.points.length + 2);
    expect(secs[0].label).toBe("Abertura");
    expect(secs[secs.length - 1].label).toBe("Conclusão");
  });
});
