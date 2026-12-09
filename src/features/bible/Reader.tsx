import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IconChevronLeft, IconChevronRight, IconClose, IconCopy } from "../../app/icons";
import {
  BIBLE_ATTRIBUTION, bibleBooks, formatReference, loadChapter, type BibleBook, type BibleVerse
} from "../../services/bible";
import { saveLastPosition } from "./lastPosition";

type State =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; verses: BibleVerse[] };

function neighbour(book: BibleBook, chapter: number, dir: -1 | 1): { book: BibleBook; chapter: number } | null {
  const next = chapter + dir;
  if (next >= 1 && next <= book.chapters) return { book, chapter: next };
  const idx = bibleBooks.findIndex((b) => b.osis === book.osis) + dir;
  const other = bibleBooks[idx];
  if (!other) return null;
  return { book: other, chapter: dir === 1 ? 1 : other.chapters };
}

export function Reader({ book, chapter }: { book: BibleBook; chapter: number }) {
  const navigate = useNavigate();
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [sel, setSel] = useState<{ start: number; end: number } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    saveLastPosition({ osis: book.osis, chapter });
    setSel(null);
    setState({ status: "loading" });
    const controller = new AbortController();
    loadChapter(book, chapter, controller.signal)
      .then((verses) => setState({ status: "ready", verses }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const offline = typeof navigator !== "undefined" && navigator.onLine === false;
        setState({
          status: "error",
          message: offline
            ? "Você está sem internet e este capítulo ainda não foi baixado. Conecte-se uma vez para lê-lo offline depois."
            : error instanceof Error ? error.message : "Não foi possível carregar o texto."
        });
      });
    return () => controller.abort();
  }, [book, chapter, attempt]);

  const toggle = useCallback((n: number) => {
    setSel((cur) => {
      if (!cur) return { start: n, end: n };
      if (cur.start === cur.end) {
        if (n === cur.start) return null;
        return { start: Math.min(n, cur.start), end: Math.max(n, cur.start) };
      }
      return { start: n, end: n };
    });
    setCopied(false);
  }, []);

  const prev = neighbour(book, chapter, -1);
  const next = neighbour(book, chapter, 1);
  const go = (t: { book: BibleBook; chapter: number } | null) => t && navigate(`/biblia/${t.book.osis}/${t.chapter}`);

  const selectedRef = sel
    ? formatReference({ book, chapter, verseStart: sel.start, verseEnd: sel.end > sel.start ? sel.end : undefined })
    : "";
  const range = sel && sel.end > sel.start;

  async function copy() {
    if (state.status !== "ready" || !sel) return;
    const lines = state.verses.filter((v) => v.number >= sel.start && v.number <= sel.end).map((v) => `${v.number} ${v.text}`);
    const text = `${selectedRef}\n${lines.join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className={`page bible-page${sel ? " has-sheet" : ""}`}>
      <div className="row row-between bible-head">
        <button className="icon-btn" aria-label="Capítulo anterior" disabled={!prev} onClick={() => go(prev)}>
          <IconChevronLeft />
        </button>
        <div style={{ textAlign: "center" }}>
          <Link to={`/biblia/${book.osis}`} className="bible-title" aria-label={`${book.name}: escolher outro capítulo`}>
            {book.name} {chapter}
          </Link>
          <div><Link to="/biblia" className="small faint">Outros livros</Link></div>
        </div>
        <button className="icon-btn" aria-label="Próximo capítulo" disabled={!next} onClick={() => go(next)}>
          <IconChevronRight />
        </button>
      </div>

      <div aria-live="polite" aria-busy={state.status === "loading"}>
        {state.status === "loading" && (
          <div className="stack-sm" role="status">
            <span className="sr-only">Carregando capítulo…</span>
            {[90, 100, 80, 95, 70, 100, 85].map((w, i) => (
              <div key={i} className="skeleton" style={{ height: 22, width: `${w}%` }} />
            ))}
          </div>
        )}
        {state.status === "error" && (
          <div className="notice notice-error stack-sm" role="alert">
            <p style={{ margin: 0 }}>{state.message}</p>
            <div><button className="btn btn-sm" onClick={() => setAttempt((a) => a + 1)}>Tentar de novo</button></div>
          </div>
        )}
        {state.status === "ready" && (
          <div className="bible-text">
            {state.verses.map((v) => {
              const selected = !!sel && v.number >= sel.start && v.number <= sel.end;
              return (
                <button
                  key={v.number}
                  type="button"
                  className={`verse reading${selected ? " is-selected" : ""}`}
                  aria-pressed={selected}
                  onClick={() => toggle(v.number)}
                >
                  <sup className="verse-num">{v.number}</sup>{" "}
                  <span>{v.text}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {state.status === "ready" && (
        <p className="small faint mt-5">
          {sel ? "" : "Toque num versículo para selecioná-lo; toque em outro para marcar um trecho."}
        </p>
      )}

      <div className="row row-between mt-5">
        <button className="btn" disabled={!prev} onClick={() => go(prev)}>
          <IconChevronLeft size={18} /> Anterior
        </button>
        <button className="btn" disabled={!next} onClick={() => go(next)}>
          Próximo <IconChevronRight size={18} />
        </button>
      </div>
      <p className="small faint mt-5">{BIBLE_ATTRIBUTION}</p>

      {sel && (
        <div className="sheet" role="region" aria-label="Versículos selecionados">
          <div className="row row-between mb-2">
            <strong className="serif">{selectedRef}</strong>
            <button className="icon-btn" aria-label="Limpar seleção" onClick={() => setSel(null)}><IconClose size={20} /></button>
          </div>
          <div className="sheet-actions">
            <Link className="btn btn-primary" to={`/estudo/novo?ref=${encodeURIComponent(selectedRef)}`}>
              {range ? "Estudar este trecho" : "Estudar este versículo"}
            </Link>
            <Link className="btn" to={`/pregacao/nova?passagem=${encodeURIComponent(selectedRef)}`}>Pregar este trecho</Link>
            <button className="btn btn-ghost" onClick={copy}><IconCopy size={18} /> {copied ? "Copiado" : "Copiar"}</button>
          </div>
        </div>
      )}
    </section>
  );
}
