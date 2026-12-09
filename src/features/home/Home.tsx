import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { IconArrowRight, IconBible, IconPen, IconThemes } from "../../app/icons";
import { formatReference, parseReference } from "../../services/bible";
import { listItems, type LibraryItem } from "../../storage/library";
import { formatDate, itemKindLabel, itemPath, itemTitle } from "../library/itemMeta";

const MEDITATIONS = [
  "Salmos 23", "João 3.16-17", "Romanos 8.28-39", "Filipenses 4.4-9", "Isaías 40.28-31", "Provérbios 3.5-6",
  "Mateus 5.3-12", "Lucas 15.11-24", "Efésios 2.8-10", "Hebreus 11.1-6", "Tiago 1.2-8", "1 Coríntios 13",
  "Salmos 51.1-12", "Josué 1.8-9", "Gálatas 5.22-25", "Romanos 12.1-2", "Salmos 121", "Isaías 53.4-6",
  "Mateus 11.28-30", "João 15.1-8", "2 Coríntios 5.17-21", "Miqueias 6.8", "Lamentações 3.21-26", "Colossenses 3.12-17",
  "1 João 1.5-10", "Salmos 139.1-12", "Habacuque 3.17-19", "Apocalipse 3.20", "Tito 2.11-14", "Salmos 46"
];

function dayIndex(date = new Date()): number {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
}

function greeting(): string {
  const h = new Date().getHours();
  return h < 5 ? "Boa madrugada" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export default function Home() {
  const navigate = useNavigate();
  const [passage, setPassage] = useState("");
  const [recent, setRecent] = useState<LibraryItem[] | null>(null);

  useEffect(() => {
    let alive = true;
    listItems().then((items) => alive && setRecent(items.slice(0, 4))).catch(() => alive && setRecent([]));
    return () => { alive = false; };
  }, []);

  const parsed = useMemo(() => (passage.trim() ? parseReference(passage) : null), [passage]);
  const formatted = parsed ? formatReference(parsed) : "";

  const meditation = useMemo(() => {
    const text = MEDITATIONS[dayIndex() % MEDITATIONS.length];
    const ref = parseReference(text);
    return { text, ref };
  }, []);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (parsed) navigate(`/biblia/${parsed.book.osis}/${parsed.chapter}`);
  }

  return (
    <section className="page stack-lg">
      <header>
        <p className="eyebrow">{greeting()}</p>
        <h1 className="page-title">O que vamos preparar hoje?</h1>
        <p className="muted">Pesquisa no texto, nas línguas originais e no contexto, para pregar com fidelidade.</p>
      </header>

      <div className="home-actions">
        <Link to="/pregacao/nova" className="card card-link home-action home-action-primary">
          <IconPen size={28} />
          <span className="home-action-title">Nova pregação</span>
          <span className="home-action-text">Do texto ao esboço completo, com pesquisa exegética.</span>
        </Link>
        <Link to="/temas" className="card card-link home-action">
          <IconThemes size={28} />
          <span className="home-action-title">Propor temas</span>
          <span className="home-action-text">Ideias de pregação a partir de um livro, ocasião ou necessidade.</span>
        </Link>
        <Link to="/estudo/novo" className="card card-link home-action">
          <IconBible size={28} />
          <span className="home-action-title">Estudar um versículo</span>
          <span className="home-action-text">Palavras originais, contexto e leituras ao longo da história.</span>
        </Link>
      </div>

      <form className="card stack-sm" onSubmit={onSubmit}>
        <div className="field">
          <label htmlFor="quick-passage">Digite uma passagem</label>
          <input
            id="quick-passage"
            value={passage}
            onChange={(e) => setPassage(e.target.value)}
            placeholder="Ex.: Romanos 8.28-39"
            autoComplete="off"
            autoCapitalize="none"
            enterKeyHint="go"
            aria-describedby="quick-passage-status"
          />
        </div>
        <div id="quick-passage-status" aria-live="polite" className="small muted">
          {passage.trim() === "" ? "Aceita abreviações: Jo 3.16, 1Co 13, Sl 23." : parsed ? formatted : "Referência não reconhecida."}
        </div>
        {parsed && (
          <div className="row">
            <Link className="btn btn-primary" to={`/pregacao/nova?passagem=${encodeURIComponent(formatted)}`}>Pregar</Link>
            <Link className="btn" to={`/estudo/novo?ref=${encodeURIComponent(formatted)}`}>Estudar</Link>
            <button type="submit" className="btn btn-ghost">Ler</button>
          </div>
        )}
      </form>

      <section aria-labelledby="meditar">
        <h2 id="meditar" className="eyebrow">Passagem para meditar</h2>
        <div className="card meditation">
          <p className="serif meditation-ref">{meditation.text}</p>
          {meditation.ref && (
            <Link className="btn btn-ghost btn-sm" to={`/biblia/${meditation.ref.book.osis}/${meditation.ref.chapter}`}>
              Ler no contexto <IconArrowRight size={16} />
            </Link>
          )}
        </div>
      </section>

      <section aria-labelledby="recentes">
        <div className="row row-between mb-2">
          <h2 id="recentes" className="eyebrow" style={{ margin: 0 }}>Recentes</h2>
          {recent && recent.length > 0 && <Link to="/biblioteca" className="small">Ver biblioteca</Link>}
        </div>
        {recent === null ? (
          <div className="skeleton" style={{ height: 72 }} aria-hidden="true" />
        ) : recent.length === 0 ? (
          <p className="muted small">Suas pregações e estudos salvos aparecerão aqui.</p>
        ) : (
          <ul className="plain-list stack-sm">
            {recent.map((item) => {
              const path = itemPath(item) ?? "/biblioteca";
              return (
                <li key={item.id}>
                  <Link to={path} className="card card-link recent-item">
                    <span className="small faint">{itemKindLabel(item)} · {formatDate(item.createdAt)}</span>
                    <span className="serif recent-title">{itemTitle(item)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </section>
  );
}
