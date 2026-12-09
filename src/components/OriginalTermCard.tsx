import type { OriginalTerm } from "../../shared/contracts";
import ConfidenceBadge from "./ConfidenceBadge";
import { languageLabels } from "./labels";
import "./ui.css";

const LANG_CODE = { hebraico: "he", aramaico: "arc", grego: "grc" } as const;

export default function OriginalTermCard({ term }: { term: OriginalTerm }) {
  const rtl = term.language !== "grego";
  const meta = [languageLabels[term.language], term.strong, term.morphology].filter(Boolean).join(" · ");
  return (
    <article className="term-card">
      <header className="term-head">
        <div className="term-word-wrap">
          <span className="term-word" lang={LANG_CODE[term.language]} dir={rtl ? "rtl" : "ltr"}>
            {term.term}
          </span>
          {term.transliteration && <em className="term-translit">{term.transliteration}</em>}
        </div>
        <ConfidenceBadge level={term.confidence} />
      </header>
      <p className="term-meta">
        {term.verse && <strong>{term.verse}</strong>}
        {term.verse && meta ? " · " : ""}
        {meta}
      </p>
      {term.lexicalRange && (
        <p className="term-row">
          <span className="term-label">Campo semântico</span> {term.lexicalRange}
        </p>
      )}
      {term.contextualMeaning && (
        <p className="term-row">
          <span className="term-label">Aqui significa</span> {term.contextualMeaning}
        </p>
      )}
      {term.insight && (
        <div className="term-insight">
          <span className="term-label">O que o português esconde</span>
          <p>{term.insight}</p>
        </div>
      )}
    </article>
  );
}
