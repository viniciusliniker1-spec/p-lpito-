import { useEffect, useId, useState } from "react";
import { formatReference, getPassageText, parseReference } from "../services/bible";
import { PassageText } from "./ProseText";
import "./ui.css";

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  /** chamado quando o texto da passagem muda (string vazia se inválido/indisponível) */
  onText?: (text: string) => void;
  placeholder?: string;
  hint?: string;
}

export function safeParse(input: string) {
  try {
    return input.trim() ? parseReference(input) : null;
  } catch {
    return null;
  }
}

export default function PassageInput({ label, value, onChange, onText, placeholder = "Ex.: Lucas 15.11-32", hint }: Props) {
  const id = useId();
  const ref = safeParse(value);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "ok" | "fail">("idle");

  const key = ref ? formatReference(ref) : "";
  useEffect(() => {
    setText("");
    onText?.("");
    if (!ref) {
      setState("idle");
      return;
    }
    setState("loading");
    const ctrl = new AbortController();
    const t = window.setTimeout(() => {
      getPassageText(ref, ctrl.signal)
        .then((txt) => {
          setText(txt);
          onText?.(txt);
          setState("ok");
        })
        .catch(() => {
          if (!ctrl.signal.aborted) setState("fail");
        });
    }, 350);
    return () => {
      window.clearTimeout(t);
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const invalid = value.trim().length > 1 && !ref;
  return (
    <div className="field-block">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <input
        id={id}
        className="cinput"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        autoCapitalize="words"
        aria-invalid={invalid}
        aria-describedby={`${id}-status`}
      />
      <p id={`${id}-status`} className={`field-status ${invalid ? "bad" : ref ? "good" : ""}`} aria-live="polite">
        {invalid && "Não reconheci essa referência. Tente algo como “Jo 3.16” ou “Rm 5.1-11”."}
        {ref && `Reconhecido: ${formatReference(ref)}`}
        {!invalid && !ref && (hint ?? "")}
      </p>
      {state === "loading" && <div className="skeleton-line" aria-label="Carregando texto bíblico" />}
      {state === "fail" && <p className="muted small">Não foi possível carregar o texto agora (sem conexão?). Você ainda pode continuar.</p>}
      {state === "ok" && text && (
        <details className="passage-preview">
          <summary>Prévia do texto bíblico</summary>
          <PassageText text={text} />
        </details>
      )}
    </div>
  );
}
