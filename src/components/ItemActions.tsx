import { useState, type ReactNode } from "react";
import { IS_ARTIFACT } from "../app/target";
import "./ui.css";

interface Props {
  favorite: boolean;
  onToggleFavorite: () => void;
  getMarkdown: () => string;
  title: string;
  onDelete: () => void;
  extra?: ReactNode;
}

export default function ItemActions({ favorite, onToggleFavorite, getMarkdown, title, onDelete, extra }: Props) {
  const [msg, setMsg] = useState("");
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const flash = (m: string) => {
    setMsg(m);
    window.setTimeout(() => setMsg(""), 2500);
  };

  async function copy(): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(getMarkdown());
      return true;
    } catch {
      // fallback para navegadores sem Clipboard API
      const ta = document.createElement("textarea");
      ta.value = getMarkdown();
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      ta.remove();
      return ok;
    }
  }

  async function share() {
    const text = getMarkdown();
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text });
        return;
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return;
      }
    }
    flash((await copy()) ? "Copiado (compartilhamento indisponível)." : "Não foi possível compartilhar.");
  }

  return (
    <div className="item-actions no-print">
      {extra}
      <button type="button" className="cbtn cbtn-ghost" aria-pressed={favorite} onClick={onToggleFavorite}>
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
          <path
            d="M10 2.8l2.1 4.5 4.9.6-3.6 3.4.9 4.9L10 13.7l-4.3 2.5.9-4.9L3 7.9l4.9-.6z"
            fill={favorite ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        {favorite ? "Favorito" : "Favoritar"}
      </button>
      <button type="button" className="cbtn cbtn-ghost" onClick={async () => flash((await copy()) ? "Copiado como texto." : "Não foi possível copiar.")}>
        Copiar texto
      </button>
      {!IS_ARTIFACT && (
        <>
          <button type="button" className="cbtn cbtn-ghost" onClick={share}>
            Compartilhar
          </button>
          <button type="button" className="cbtn cbtn-ghost" onClick={() => window.print()}>
            Imprimir / PDF
          </button>
        </>
      )}
      {IS_ARTIFACT && confirmingDelete ? (
        <>
          <button type="button" className="cbtn cbtn-ghost cbtn-danger" onClick={onDelete}>
            Confirmar exclusão
          </button>
          <button type="button" className="cbtn cbtn-ghost" onClick={() => setConfirmingDelete(false)}>
            Cancelar
          </button>
        </>
      ) : (
        <button
          type="button"
          className="cbtn cbtn-ghost cbtn-danger"
          onClick={() => {
            // confirm() é bloqueado no iframe do artefato: confirmação inline.
            if (IS_ARTIFACT) setConfirmingDelete(true);
            else if (window.confirm("Excluir este item da biblioteca? Esta ação não pode ser desfeita.")) onDelete();
          }}
        >
          Excluir
        </button>
      )}
      <span className="action-msg" role="status" aria-live="polite">
        {msg}
      </span>
    </div>
  );
}
