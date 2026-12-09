import type { CulturalNote } from "../../shared/contracts";
import ConfidenceBadge from "./ConfidenceBadge";
import "./ui.css";

export default function CulturalNoteCard({ note }: { note: CulturalNote }) {
  return (
    <article className="note-card">
      <header className="note-head">
        <h4>{note.topic}</h4>
        <ConfidenceBadge level={note.confidence} />
      </header>
      {note.explanation && <p>{note.explanation}</p>}
      {note.relevance && (
        <p className="note-relevance">
          <span className="term-label">Por que importa</span> {note.relevance}
        </p>
      )}
      {note.sources.length > 0 && <p className="note-sources">Fontes: {note.sources.join("; ")}</p>}
    </article>
  );
}
