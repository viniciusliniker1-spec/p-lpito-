import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IconSearch } from "../../app/icons";
import { bibleBooks, formatReference, parseReference, type BibleBook } from "../../services/bible";
import { readLastPosition } from "./lastPosition";

function plain(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function BookPicker() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const last = useMemo(readLastPosition, []);
  const lastBook = last ? bibleBooks.find((b) => b.osis === last.osis) : undefined;

  const q = plain(query.trim());
  const filter = (books: BibleBook[]) =>
    q ? books.filter((b) => plain(b.name).includes(q) || plain(b.abbreviation).startsWith(q)) : books;
  const old = filter(bibleBooks.filter((b) => b.testament === "old"));
  const nt = filter(bibleBooks.filter((b) => b.testament === "new"));
  const asReference = q ? parseReference(query) : null;

  return (
    <section className="page stack-lg">
      <header>
        <h1 className="page-title">Bíblia</h1>
        <p className="muted">Almeida 1819. Toque nos versículos para estudar ou pregar.</p>
      </header>

      {lastBook && last && !q && (
        <Link to={`/biblia/${lastBook.osis}/${last.chapter}`} className="card card-link">
          <span className="eyebrow">Continuar lendo</span>
          <span className="serif" style={{ fontSize: "var(--text-lg)", fontWeight: 600 }}>
            {lastBook.name} {last.chapter}
          </span>
        </Link>
      )}

      <div className="field">
        <label htmlFor="book-search">Buscar livro ou passagem</label>
        <div className="search-box">
          <IconSearch size={18} />
          <input
            id="book-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ex.: Romanos, 1Co, Sl 23"
            autoComplete="off"
            onKeyDown={(e) => {
              if (e.key === "Enter" && asReference) navigate(`/biblia/${asReference.book.osis}/${asReference.chapter}`);
            }}
          />
        </div>
      </div>

      {asReference && (
        <Link className="btn btn-primary" to={`/biblia/${asReference.book.osis}/${asReference.chapter}`}>
          Abrir {formatReference(asReference)}
        </Link>
      )}

      {[["Antigo Testamento", old], ["Novo Testamento", nt]].map(([title, books]) =>
        (books as BibleBook[]).length > 0 ? (
          <section key={title as string} aria-label={title as string}>
            <h2 className="eyebrow">{title as string}</h2>
            <ul className="plain-list book-grid">
              {(books as BibleBook[]).map((b) => (
                <li key={b.osis}>
                  <Link to={`/biblia/${b.osis}`} className="book-tile">
                    <span>{b.name}</span>
                    <span className="faint small">{b.abbreviation}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null
      )}
      {old.length === 0 && nt.length === 0 && !asReference && <p className="muted">Nenhum livro encontrado.</p>}
    </section>
  );
}

export function ChapterPicker({ book }: { book: BibleBook }) {
  return (
    <section className="page stack">
      <Link to="/biblia" className="small">← Todos os livros</Link>
      <h1 className="page-title">{book.name}</h1>
      <p className="muted">Escolha o capítulo.</p>
      <ul className="plain-list chapter-grid">
        {Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => (
          <li key={n}>
            <Link to={`/biblia/${book.osis}/${n}`} className="chapter-tile" aria-label={`Capítulo ${n}`}>{n}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
