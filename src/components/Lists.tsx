import { Link } from "react-router-dom";
import type { CrossReference, DoctrineNote, InterpretationView, SourceRef } from "../../shared/contracts";
import "./ui.css";

export function studyLink(reference: string): string {
  return `/estudo/novo?ref=${encodeURIComponent(reference)}`;
}

export function InterpretationList({ items }: { items: InterpretationView[] }) {
  if (!items.length) return null;
  return (
    <div className="cstack">
      {items.map((it, i) => (
        <article className="note-card" key={i}>
          <h4>{it.tradition}</h4>
          {it.view && <p>{it.view}</p>}
          {it.assessment && (
            <p className="note-relevance">
              <span className="term-label">Avaliação</span> {it.assessment}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}

export function DoctrineList({ items }: { items: DoctrineNote[] }) {
  if (!items.length) return null;
  return (
    <dl className="doctrine-list">
      {items.map((d, i) => (
        <div key={i}>
          <dt>{d.doctrine}</dt>
          <dd>{d.explanation}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CrossRefList({ items }: { items: CrossReference[] }) {
  if (!items.length) return null;
  return (
    <ul className="crossref-list">
      {items.map((c, i) => (
        <li key={i}>
          <Link className="chip-link" to={studyLink(c.reference)}>
            {c.reference}
          </Link>
          <span>{c.connection}</span>
        </li>
      ))}
    </ul>
  );
}

/** Referências cruzadas só com a referência (chips). */
export function RefChips({ refs }: { refs: string[] }) {
  if (!refs.length) return null;
  return (
    <ul className="chip-row">
      {refs.map((r, i) => (
        <li key={i}>
          <Link className="chip-link" to={studyLink(r)}>
            {r}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function SourceList({ items }: { items: SourceRef[] }) {
  if (!items.length) return null;
  return (
    <ul className="source-list">
      {items.map((s, i) => (
        <li key={i}>
          <strong>{s.title}</strong>
          {s.author && <span>, {s.author}</span>}
          {s.note && <p>{s.note}</p>}
        </li>
      ))}
    </ul>
  );
}

export function BulletList({ items, className }: { items: string[]; className?: string }) {
  if (!items.length) return null;
  return (
    <ul className={className ?? "bullets"}>
      {items.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ul>
  );
}
