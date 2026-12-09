import { useEffect, useRef, useState } from "react";
import "./ui.css";

interface Props {
  initial: string;
  onSave: (text: string) => Promise<void> | void;
  delay?: number;
}

export default function NotesEditor({ initial, onSave, delay = 800 }: Props) {
  const [value, setValue] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const latest = useRef(value);
  const saved = useRef(initial);
  const saveRef = useRef(onSave);
  saveRef.current = onSave;

  useEffect(() => {
    latest.current = value;
    if (value === saved.current) return;
    setStatus("saving");
    const t = window.setTimeout(async () => {
      try {
        await saveRef.current(value);
        saved.current = value;
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }, delay);
    return () => window.clearTimeout(t);
  }, [value, delay]);

  // salva pendências ao sair
  useEffect(
    () => () => {
      if (latest.current !== saved.current) void saveRef.current(latest.current);
    },
    []
  );

  return (
    <div className="notes-editor">
      <label htmlFor="notes-area" className="field-label">
        Suas anotações
      </label>
      <textarea
        id="notes-area"
        className="cinput notes-area"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Ilustrações locais, nomes, avisos, ajustes para a sua igreja…"
        rows={14}
      />
      <p className="field-status" role="status" aria-live="polite">
        {status === "saving" && "Salvando…"}
        {status === "saved" && "Salvo neste aparelho."}
        {status === "error" && "Não foi possível salvar. Tente de novo."}
        {status === "idle" && "As anotações são salvas automaticamente, só neste aparelho."}
      </p>
    </div>
  );
}
