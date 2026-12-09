import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import ExegesisView from "../../components/ExegesisView";
import ItemActions from "../../components/ItemActions";
import NotesEditor from "../../components/NotesEditor";
import { sermonToMarkdown } from "../../components/exportMarkdown";
import { useItem } from "../../components/useItem";
import { deleteItem, updateItem, type SavedSermon } from "../../storage/library";
import SermonView from "./SermonView";
import "../../components/ui.css";
import "./sermon.css";

type Tab = "sermao" | "pesquisa" | "notas";
const TABS: { id: Tab; label: string }[] = [
  { id: "sermao", label: "Sermão" },
  { id: "pesquisa", label: "Pesquisa" },
  { id: "notas", label: "Notas" }
];

export default function SermonPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [state, patch] = useItem<SavedSermon>(id, "sermon");
  const [tab, setTab] = useState<Tab>("sermao");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  if (state.status === "loading") {
    return (
      <section className="page page-sermon" aria-busy="true">
        <div className="skeleton-line" style={{ height: 32, width: "60%" }} />
        <div className="skeleton-line" style={{ marginTop: 16, height: 160 }} />
      </section>
    );
  }
  if (state.status === "missing") {
    return (
      <section className="page page-sermon">
        <EmptyState title="Pregação não encontrada" action={<Link className="cbtn cbtn-primary" to="/biblioteca">Ir para a biblioteca</Link>}>
          Ela pode ter sido excluída ou salva em outro aparelho.
        </EmptyState>
      </section>
    );
  }
  const item = state.item;

  function onKey(e: React.KeyboardEvent) {
    const i = TABS.findIndex((t) => t.id === tab);
    const next = e.key === "ArrowRight" ? TABS[(i + 1) % TABS.length] : e.key === "ArrowLeft" ? TABS[(i + TABS.length - 1) % TABS.length] : null;
    if (next) {
      e.preventDefault();
      setTab(next.id);
      tabRefs.current[next.id]?.focus();
    }
  }

  return (
    <section className="page page-sermon">
      <Link to="/biblioteca" className="back-link no-print">
        ‹ Biblioteca
      </Link>
      <ItemActions
        favorite={item.favorite}
        title={item.sermon.title}
        getMarkdown={() => sermonToMarkdown(item.sermon)}
        onToggleFavorite={async () => {
          patch({ favorite: !item.favorite });
          await updateItem(item.id, { favorite: !item.favorite });
        }}
        onDelete={async () => {
          await deleteItem(item.id);
          navigate("/biblioteca", { replace: true });
        }}
        extra={
          <Link className="cbtn cbtn-primary pulpit-link" to={`/pregacao/${item.id}/pulpito`}>
            Modo Púlpito
          </Link>
        }
      />

      <div className="ctabs" role="tablist" aria-label="Seções da pregação" onKeyDown={onKey}>
        {TABS.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[t.id] = el;
            }}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            className="ctab"
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="panel-sermao" aria-labelledby="tab-sermao" hidden={tab !== "sermao"} className="tab-panel print-root">
        <SermonView sermon={item.sermon} passageText={item.request.passageText} />
      </div>
      <div role="tabpanel" id="panel-pesquisa" aria-labelledby="tab-pesquisa" hidden={tab !== "pesquisa"} className="tab-panel">
        <p className="muted small">Dossiê exegético que embasou a pregação, com o grau de confiança de cada achado.</p>
        <ExegesisView data={item.exegesis} />
      </div>
      <div role="tabpanel" id="panel-notas" aria-labelledby="tab-notas" hidden={tab !== "notas"} className="tab-panel">
        <NotesEditor
          initial={item.preacherNotes}
          onSave={async (text) => {
            await updateItem(item.id, { preacherNotes: text });
          }}
        />
      </div>
    </section>
  );
}
