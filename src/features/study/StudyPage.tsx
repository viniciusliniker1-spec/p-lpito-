import { Link, useNavigate, useParams } from "react-router-dom";
import EmptyState from "../../components/EmptyState";
import ItemActions from "../../components/ItemActions";
import NotesEditor from "../../components/NotesEditor";
import Section from "../../components/Section";
import { studyToMarkdown } from "../../components/exportMarkdown";
import { useItem } from "../../components/useItem";
import { deleteItem, updateItem, type SavedStudy } from "../../storage/library";
import StudyView from "./StudyView";
import "../../components/ui.css";
import "../sermon/sermon.css";
import "./study.css";

export default function StudyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [state, patch] = useItem<SavedStudy>(id, "study");

  if (state.status === "loading") {
    return (
      <section className="page page-sermon" aria-busy="true">
        <div className="skeleton-line" style={{ height: 32, width: "50%" }} />
        <div className="skeleton-line" style={{ marginTop: 16, height: 160 }} />
      </section>
    );
  }
  if (state.status === "missing") {
    return (
      <section className="page page-sermon">
        <EmptyState title="Estudo não encontrado" action={<Link className="cbtn cbtn-primary" to="/biblioteca">Ir para a biblioteca</Link>}>
          Ele pode ter sido excluído ou salvo em outro aparelho.
        </EmptyState>
      </section>
    );
  }
  const item = state.item;
  return (
    <section className="page page-sermon">
      <Link to="/biblioteca" className="back-link no-print">
        ‹ Biblioteca
      </Link>
      <ItemActions
        favorite={item.favorite}
        title={`Estudo: ${item.study.reference}`}
        getMarkdown={() => studyToMarkdown(item.study)}
        onToggleFavorite={async () => {
          patch({ favorite: !item.favorite });
          await updateItem(item.id, { favorite: !item.favorite });
        }}
        onDelete={async () => {
          await deleteItem(item.id);
          navigate("/biblioteca", { replace: true });
        }}
      />
      <div className="print-root tab-panel">
        <StudyView study={item.study} />
      </div>
      <div className="no-print">
        <Section title="Suas anotações" id="st-notas">
          <NotesEditor
            initial={item.preacherNotes}
            onSave={async (text) => {
              await updateItem(item.id, { preacherNotes: text });
            }}
          />
        </Section>
      </div>
    </section>
  );
}
