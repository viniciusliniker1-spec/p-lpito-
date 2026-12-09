import { useEffect, useState } from "react";
import "./ui.css";

export interface ProgressStep {
  label: string;
}

interface Props {
  steps: ProgressStep[];
  /** índice da etapa atual (0-based) */
  current: number;
  chars?: number;
  /** subetapa informada pelo servidor */
  stage?: "pesquisando" | "pensando" | "escrevendo";
  messages: string[];
  onCancel: () => void;
  title?: string;
}

const stageText = { pesquisando: "Pesquisando fontes", pensando: "Refletindo sobre o texto", escrevendo: "Redigindo" } as const;

export default function GenerationProgress({ steps, current, chars = 0, stage, messages, onCancel, title = "Preparando o material" }: Props) {
  const [msgIndex, setMsgIndex] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    setMsgIndex(0);
    if (messages.length < 2) return;
    const t = window.setInterval(() => setMsgIndex((i) => (i + 1) % messages.length), 6000);
    return () => window.clearInterval(t);
  }, [current, messages]);

  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="gen-progress" role="group" aria-label={title}>
      <h2 className="gen-title">{title}</h2>
      <ol className="gen-steps">
        {steps.map((s, i) => {
          const state = i < current ? "done" : i === current ? "active" : "todo";
          return (
            <li key={i} className={`gen-step ${state}`} aria-current={state === "active" ? "step" : undefined}>
              <span className="gen-marker" aria-hidden="true">
                {state === "done" ? (
                  <svg width="14" height="14" viewBox="0 0 16 16">
                    <path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span>{s.label}</span>
            </li>
          );
        })}
      </ol>
      <div className="gen-bar" aria-hidden="true">
        <span className="gen-bar-fill" />
      </div>
      <div className="gen-live" role="status" aria-live="polite">
        <p className="gen-message">{messages[msgIndex] ?? ""}</p>
        <p className="gen-meta">
          {stage ? `${stageText[stage]} · ` : ""}
          {chars > 0 ? `${chars.toLocaleString("pt-BR")} caracteres · ` : ""}
          {mm}:{ss}
        </p>
      </div>
      <p className="muted small">Isso costuma levar alguns minutos. Pode manter a tela aberta; nada é perdido se você cancelar.</p>
      <button type="button" className="cbtn cbtn-ghost" onClick={onCancel}>
        Cancelar
      </button>
    </div>
  );
}
