import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { IconChevronDown, IconDownload, IconSearch, IconStar, IconTrash, IconUpload } from "../../app/icons";
import { IS_ARTIFACT } from "../../app/target";
import { deleteItem, exportBackup, importBackup, listItems, updateItem, type LibraryItem } from "../../storage/library";
import { formatDate, itemKindLabel, itemPath, itemSubtitle, itemTitle } from "./itemMeta";

type Filter = "all" | "sermon" | "study" | "themes" | "favorites";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "sermon", label: "Pregações" },
  { id: "study", label: "Estudos" },
  { id: "themes", label: "Temas" },
  { id: "favorites", label: "Favoritos" }
];

function plain(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function searchText(item: LibraryItem): string {
  if (item.kind === "sermon") return [item.sermon.title, item.sermon.reference, item.request.passage, item.request.theme].join(" ");
  if (item.kind === "study") return [item.study.reference, item.request.reference, item.request.focus].join(" ");
  return [item.input, ...item.proposals.flatMap((p) => [p.title, p.passage])].join(" ");
}

export default function LibraryPage() {
  const [items, setItems] = useState<LibraryItem[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [confirming, setConfirming] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const refresh = useCallback(async () => {
    try {
      setItems(await listItems());
    } catch {
      setItems([]);
      setMessage({ kind: "error", text: "Não foi possível abrir a biblioteca neste navegador." });
    }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);

  const visible = useMemo(() => {
    const q = plain(query.trim());
    return (items ?? []).filter((item) => {
      if (filter === "favorites" ? !item.favorite : filter !== "all" && item.kind !== filter) return false;
      return !q || plain(searchText(item)).includes(q);
    });
  }, [items, filter, query]);

  async function toggleFavorite(item: LibraryItem) {
    await updateItem(item.id, { favorite: !item.favorite });
    await refresh();
  }
  async function remove(id: string) {
    await deleteItem(id);
    setConfirming(null);
    await refresh();
  }
  async function doExport() {
    if (IS_ARTIFACT) {
      // sem download no iframe do artefato: copia o JSON para a área de transferência.
      try {
        await navigator.clipboard.writeText(await (await exportBackup()).text());
        setMessage({ kind: "ok", text: "Backup copiado. Cole em um arquivo de texto e guarde." });
      } catch {
        setMessage({ kind: "error", text: "Não foi possível copiar o backup neste navegador." });
      }
      return;
    }
    const blob = await exportBackup();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pulpito-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ kind: "ok", text: "Backup exportado." });
  }
  async function doImport(file: File | undefined) {
    if (!file) return;
    try {
      const n = await importBackup(file);
      setMessage({ kind: "ok", text: `${n} ${n === 1 ? "item importado" : "itens importados"}.` });
      await refresh();
    } catch (error) {
      setMessage({ kind: "error", text: error instanceof Error ? error.message : "Não foi possível importar o arquivo." });
    }
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <section className="page stack">
      <header>
        <h1 className="page-title">Biblioteca</h1>
        <p className="muted">{IS_ARTIFACT ? "Tudo fica salvo na sua conta Claude. Copie um backup de vez em quando." : "Tudo fica salvo apenas neste aparelho. Exporte um backup de vez em quando."}</p>
      </header>

      <div className="field">
        <label htmlFor="lib-search">Buscar por título ou passagem</label>
        <div className="search-box">
          <IconSearch size={18} />
          <input id="lib-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex.: Romanos, graça" autoComplete="off" />
        </div>
      </div>

      <div className="row" role="group" aria-label="Filtrar por tipo">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>

      <div role="status" aria-live="polite">
        {message && <p className={`notice ${message.kind === "error" ? "notice-error" : "notice-gold"}`}>{message.text}</p>}
      </div>

      {items === null ? (
        <div className="stack-sm" role="status"><span className="sr-only">Carregando…</span>
          <div className="skeleton" style={{ height: 76 }} /><div className="skeleton" style={{ height: 76 }} />
        </div>
      ) : visible.length === 0 ? (
        <div className="card muted">
          {items.length === 0 ? (
            <>
              <p>Sua biblioteca está vazia.</p>
              <div className="row">
                <Link className="btn btn-primary" to="/pregacao/nova">Nova pregação</Link>
                <Link className="btn" to="/estudo/novo">Estudar um versículo</Link>
              </div>
            </>
          ) : <p style={{ margin: 0 }}>Nada encontrado com esses filtros.</p>}
        </div>
      ) : (
        <ul className="plain-list stack-sm">
          {visible.map((item) => {
            const path = itemPath(item);
            const isOpen = expanded === item.id;
            return (
              <li key={item.id} className="card lib-item">
                <div className="row" style={{ flexWrap: "nowrap", alignItems: "flex-start" }}>
                  <div className="grow">
                    <span className="small faint">{itemKindLabel(item)} · {formatDate(item.createdAt)}</span>
                    {path ? (
                      <Link to={path} className="lib-title serif">{itemTitle(item)}</Link>
                    ) : (
                      <button
                        type="button" className="lib-title serif lib-title-btn"
                        aria-expanded={isOpen} onClick={() => setExpanded(isOpen ? null : item.id)}
                      >
                        {itemTitle(item)} <IconChevronDown size={18} />
                      </button>
                    )}
                    <p className="small muted lib-sub">{itemSubtitle(item)}</p>
                  </div>
                  <button
                    type="button" className="icon-btn" aria-pressed={item.favorite}
                    aria-label={item.favorite ? "Remover dos favoritos" : "Marcar como favorito"}
                    onClick={() => void toggleFavorite(item)}
                  >
                    <IconStar filled={item.favorite} size={22} />
                  </button>
                </div>

                {item.kind === "themes" && isOpen && (
                  <ul className="plain-list stack-sm mt-3">
                    {item.proposals.map((p, i) => (
                      <li key={i} className="proposal">
                        <strong className="serif">{p.title}</strong>
                        <span className="small muted">{p.passage}</span>
                        <span className="small">{p.bigIdea}</span>
                        <div>
                          <Link
                            className="btn btn-sm"
                            to={`/pregacao/nova?passagem=${encodeURIComponent(p.passage)}&tema=${encodeURIComponent(p.title)}`}
                          >
                            Gerar pregação
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="row mt-2" style={{ justifyContent: "flex-end" }}>
                  {confirming === item.id ? (
                    <>
                      <span className="small">Excluir definitivamente?</span>
                      <button className="btn btn-danger btn-sm" onClick={() => void remove(item.id)}>Excluir</button>
                      <button className="btn btn-sm" onClick={() => setConfirming(null)}>Cancelar</button>
                    </>
                  ) : (
                    <button className="btn btn-ghost btn-sm" onClick={() => setConfirming(item.id)} aria-label={`Excluir ${itemTitle(item)}`}>
                      <IconTrash size={16} /> Excluir
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <hr />
      <div className="stack-sm">
        <h2 className="eyebrow">Backup</h2>
        <div className="row">
          <button className="btn" onClick={() => void doExport()} disabled={!items || items.length === 0}>
            <IconDownload size={18} /> {IS_ARTIFACT ? "Copiar backup (JSON)" : "Exportar backup"}
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            <IconUpload size={18} /> Importar backup
          </button>
          <input
            ref={fileRef} type="file" accept="application/json,.json" hidden
            aria-label="Arquivo de backup" onChange={(e) => void doImport(e.target.files?.[0])}
          />
        </div>
      </div>
    </section>
  );
}
