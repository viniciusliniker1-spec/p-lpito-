import type { CulturalNote, OriginalTerm, SermonResponse, StudyResponse } from "../../shared/contracts";
import { confidenceLabels } from "./labels";

/** Remove linhas em branco repetidas e espaços no fim das linhas. */
function tidy(lines: string[]): string {
  return (
    lines
      .join("\n")
      .replace(/[ \t]+$/gm, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim() + "\n"
  );
}

function section(out: string[], heading: string, body: string | string[] | undefined, level = 2) {
  const text = Array.isArray(body) ? body.map((b) => `- ${b}`).join("\n") : (body ?? "").trim();
  if (!text) return;
  out.push("", `${"#".repeat(level)} ${heading}`, "", text);
}

function termLine(t: OriginalTerm): string {
  const head = [`**${t.term}**`, t.transliteration && `(${t.transliteration})`, t.strong && `[${t.strong}]`].filter(Boolean).join(" ");
  const parts = [`- ${head}${t.verse ? `, ${t.verse}` : ""} — _${confidenceLabels[t.confidence]}_`];
  if (t.morphology) parts.push(`  - Morfologia: ${t.morphology}`);
  if (t.lexicalRange) parts.push(`  - Campo semântico: ${t.lexicalRange}`);
  if (t.contextualMeaning) parts.push(`  - Aqui significa: ${t.contextualMeaning}`);
  if (t.insight) parts.push(`  - O que o português esconde: ${t.insight}`);
  return parts.join("\n");
}

function cultureLine(n: CulturalNote): string {
  const parts = [`- **${n.topic}** — _${confidenceLabels[n.confidence]}_: ${n.explanation}`];
  if (n.relevance) parts.push(`  - Por que importa: ${n.relevance}`);
  return parts.join("\n");
}

export function sermonToMarkdown(s: SermonResponse): string {
  const o: string[] = [`# ${s.title}`];
  if (s.subtitle) o.push("", `_${s.subtitle}_`);
  o.push("", `**Texto:** ${s.reference}${s.estimatedMinutes ? ` · **Tempo estimado:** ${s.estimatedMinutes} min` : ""}`);
  if (s.bigIdea) o.push("", `> ${s.bigIdea}`);
  if (s.proposition) o.push("", `**Proposição:** ${s.proposition}`);
  if (s.purpose) o.push("", `**Propósito:** ${s.purpose}`);

  const i = s.introduction;
  section(o, "Introdução", [i.hook, i.context, i.transitionToText].filter(Boolean).join("\n\n"));
  section(o, "Leitura do texto", s.readingNote);

  s.points.forEach((p, idx) => {
    o.push("", `## ${idx + 1}. ${p.heading}${p.verses ? ` (${p.verses})` : ""}`);
    if (p.explanation) o.push("", p.explanation.trim());
    if (p.originalInsight) o.push("", `**Do original:** ${p.originalInsight}`);
    if (p.culturalInsight) o.push("", `**Contexto e costumes:** ${p.culturalInsight}`);
    if (p.illustration) o.push("", `**Ilustração:** ${p.illustration}`);
    if (p.applications.length) o.push("", "**Aplicação:**", "", ...p.applications.map((a) => `- ${a}`));
    if (p.crossReferences.length) o.push("", `**Referências cruzadas:** ${p.crossReferences.join("; ")}`);
    if (p.transition) o.push("", `_${p.transition}_`);
  });

  const c = s.conclusion;
  o.push("", "## Conclusão");
  if (c.summary) o.push("", c.summary);
  if (c.appeal) o.push("", `**Apelo:** ${c.appeal}`);
  if (c.closingPrayer) o.push("", `**Oração:** ${c.closingPrayer}`);

  section(o, "Notas doutrinárias", s.doctrinalNotes.map((d) => `**${d.doctrine}:** ${d.explanation}`));
  section(o, "Perguntas para células", s.discussionQuestions.map((q, n) => `${n + 1}. ${q}`).join("\n"));
  section(
    o,
    "Para aprofundar",
    s.sources.map((r) => `**${r.title}**${r.author ? `, ${r.author}` : ""}${r.note ? ` — ${r.note}` : ""}`)
  );
  return tidy(o);
}

export function studyToMarkdown(s: StudyResponse): string {
  const o: string[] = [`# Estudo: ${s.reference}`];
  section(o, "Resumo", s.summary);
  section(o, "Palavra por palavra", s.wordStudy.map(termLine).join("\n"));
  section(o, "Gramática e sintaxe", s.grammarSyntax);
  section(o, "Contexto literário", s.literaryContext);
  section(o, "Costumes e contexto histórico", s.historicalCultural.map(cultureLine).join("\n"));
  section(o, "Referências cruzadas", s.crossReferences.map((c) => `**${c.reference}** — ${c.connection}`));
  section(o, "História da interpretação", s.interpretations.map((v) => `**${v.tradition}:** ${v.view}${v.assessment ? ` _Avaliação:_ ${v.assessment}` : ""}`));
  const w = s.wesleyanPerspective;
  if (w.summary || w.doctrines.length) {
    section(o, "Perspectiva wesleyana", [w.summary, ...w.doctrines.map((d) => `- **${d.doctrine}:** ${d.explanation}`)].filter(Boolean).join("\n\n"));
  }
  section(o, "Temas teológicos", s.theologicalThemes);
  if (s.application.personal.length || s.application.church.length) {
    o.push("", "## Aplicação");
    if (s.application.personal.length) o.push("", "**Pessoal**", "", ...s.application.personal.map((a) => `- ${a}`));
    if (s.application.church.length) o.push("", "**Para a igreja**", "", ...s.application.church.map((a) => `- ${a}`));
  }
  section(o, "Perguntas para discussão", s.discussionQuestions.map((q, n) => `${n + 1}. ${q}`).join("\n"));
  section(o, "Sementes de pregação", s.sermonSeeds.map((x) => `**${x.title}** — ${x.bigIdea}`));
  section(o, "Incertezas", s.uncertainties);
  section(
    o,
    "Fontes",
    s.sources.map((r) => `**${r.title}**${r.author ? `, ${r.author}` : ""}${r.note ? ` — ${r.note}` : ""}`)
  );
  return tidy(o);
}
