import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import type { SermonResponse } from "../../../shared/contracts";
import ProseText from "../../components/ProseText";
import { firstSentences } from "../../components/passage";
import { useItem } from "../../components/useItem";
import type { SavedSermon } from "../../storage/library";
import "../../components/ui.css";
import "./pulpit.css";

interface PSection {
  key: string;
  label: string;
  outline: ReactNode;
  full: ReactNode;
}

function list(items: string[], max?: number) {
  const shown = max ? items.map((i) => firstSentences(i, max)) : items;
  return (
    <ul className="pm-list">
      {shown.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ul>
  );
}

export function buildPulpitSections(s: SermonResponse): PSection[] {
  const out: PSection[] = [];
  out.push({
    key: "abertura",
    label: "Abertura",
    outline: (
      <>
        <p className="pm-eyebrow">{s.reference}</p>
        <h1>{s.title}</h1>
        {s.bigIdea && <p className="pm-idea">{s.bigIdea}</p>}
        {s.introduction.hook && (
          <>
            <span className="pm-label">Introdução</span>
            <p>{firstSentences(s.introduction.hook, 220)}</p>
          </>
        )}
        {s.introduction.transitionToText && <p className="pm-ill">{firstSentences(s.introduction.transitionToText, 160)}</p>}
      </>
    ),
    full: (
      <>
        <p className="pm-eyebrow">{s.reference}</p>
        <h1>{s.title}</h1>
        {s.bigIdea && <p className="pm-idea">{s.bigIdea}</p>}
        <span className="pm-label">Introdução</span>
        <ProseText text={[s.introduction.hook, s.introduction.context, s.introduction.transitionToText].filter(Boolean).join("\n\n")} />
        {s.readingNote && (
          <>
            <span className="pm-label">Leitura do texto</span>
            <p className="pm-ill">{s.readingNote}</p>
          </>
        )}
      </>
    )
  });
  s.points.forEach((p, i) => {
    out.push({
      key: `p${i}`,
      label: `Ponto ${i + 1}`,
      outline: (
        <>
          <p className="pm-eyebrow">
            Ponto {i + 1}
            {p.verses ? ` · ${p.verses}` : ""}
          </p>
          <h2>{p.heading}</h2>
          {p.originalInsight && (
            <>
              <span className="pm-label">Original</span>
              <p>{firstSentences(p.originalInsight, 150)}</p>
            </>
          )}
          {p.culturalInsight && (
            <>
              <span className="pm-label">Costume</span>
              <p>{firstSentences(p.culturalInsight, 150)}</p>
            </>
          )}
          {p.illustration && (
            <>
              <span className="pm-label">Ilustração</span>
              <p className="pm-ill">{firstSentences(p.illustration, 150)}</p>
            </>
          )}
          {p.applications.length > 0 && (
            <>
              <span className="pm-label">Aplicação</span>
              {list(p.applications, 170)}
            </>
          )}
        </>
      ),
      full: (
        <>
          <p className="pm-eyebrow">
            Ponto {i + 1}
            {p.verses ? ` · ${p.verses}` : ""}
          </p>
          <h2>{p.heading}</h2>
          <ProseText text={p.explanation} />
          {p.originalInsight && (
            <>
              <span className="pm-label">Do original</span>
              <p>{p.originalInsight}</p>
            </>
          )}
          {p.culturalInsight && (
            <>
              <span className="pm-label">Contexto e costumes</span>
              <p>{p.culturalInsight}</p>
            </>
          )}
          {p.illustration && (
            <>
              <span className="pm-label">Ilustração</span>
              <p className="pm-ill">{p.illustration}</p>
            </>
          )}
          {p.applications.length > 0 && (
            <>
              <span className="pm-label">Aplicação</span>
              {list(p.applications)}
            </>
          )}
          {p.transition && <p className="pm-ill">{p.transition}</p>}
        </>
      )
    });
  });
  out.push({
    key: "conclusao",
    label: "Conclusão",
    outline: (
      <>
        <p className="pm-eyebrow">Conclusão</p>
        {s.conclusion.summary && <p>{firstSentences(s.conclusion.summary, 220)}</p>}
        {s.conclusion.appeal && (
          <>
            <span className="pm-label">Apelo</span>
            <p className="pm-appeal">{s.conclusion.appeal}</p>
          </>
        )}
        {s.conclusion.closingPrayer && (
          <>
            <span className="pm-label">Oração</span>
            <p className="pm-ill">{firstSentences(s.conclusion.closingPrayer, 160)}</p>
          </>
        )}
      </>
    ),
    full: (
      <>
        <p className="pm-eyebrow">Conclusão</p>
        <ProseText text={s.conclusion.summary} />
        {s.conclusion.appeal && (
          <>
            <span className="pm-label">Apelo</span>
            <p className="pm-appeal">{s.conclusion.appeal}</p>
          </>
        )}
        {s.conclusion.closingPrayer && (
          <>
            <span className="pm-label">Oração</span>
            <p className="pm-ill">{s.conclusion.closingPrayer}</p>
          </>
        )}
      </>
    )
  });
  return out;
}

const SCALES = [0.85, 1, 1.2, 1.45, 1.75, 2.1];
const fmt = (secs: number) => `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;

function useStopwatch() {
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const base = useRef({ acc: 0, start: 0 });
  useEffect(() => {
    if (!running) return;
    base.current.start = Date.now();
    const t = window.setInterval(() => setElapsedMs(base.current.acc + Date.now() - base.current.start), 500);
    return () => {
      window.clearInterval(t);
      base.current.acc += Date.now() - base.current.start;
    };
  }, [running]);
  const reset = () => {
    base.current = { acc: 0, start: Date.now() };
    setElapsedMs(0);
  };
  return { running, toggle: () => setRunning((r) => !r), reset, seconds: Math.floor(elapsedMs / 1000) };
}

export default function PulpitMode() {
  const { id } = useParams();
  const [state] = useItem<SavedSermon>(id, "sermon");

  // tema escuro forçado enquanto aberto
  useEffect(() => {
    const el = document.documentElement;
    const prev = el.getAttribute("data-theme");
    el.setAttribute("data-theme", "dark");
    return () => {
      if (prev === null) el.removeAttribute("data-theme");
      else el.setAttribute("data-theme", prev);
    };
  }, []);

  // Screen Wake Lock (silencioso se indisponível)
  useEffect(() => {
    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;
    const request = async () => {
      try {
        if ("wakeLock" in navigator && document.visibilityState === "visible") {
          const s = await navigator.wakeLock.request("screen");
          if (cancelled) void s.release().catch(() => {});
          else sentinel = s;
        }
      } catch {
        /* sem suporte ou negado: ignorar */
      }
    };
    void request();
    const onVis = () => void request();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVis);
      void sentinel?.release().catch(() => {});
    };
  }, []);

  const [scaleIdx, setScaleIdx] = useState(() => {
    const saved = Number(localStorage.getItem("pulpito.pulpitScale"));
    return Number.isInteger(saved) && saved >= 0 && saved < SCALES.length ? saved : 2;
  });
  const [full, setFull] = useState(false);
  const [index, setIndex] = useState(0);
  const watch = useStopwatch();
  const mainRef = useRef<HTMLDivElement>(null);

  const sections = useMemo(() => (state.status === "ready" ? buildPulpitSections(state.item.sermon) : []), [state]);
  const last = sections.length - 1;

  const go = useCallback(
    (delta: number) => {
      setIndex((i) => Math.min(Math.max(i + delta, 0), Math.max(last, 0)));
      mainRef.current?.scrollTo({ top: 0 });
    },
    [last]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const setScale = (i: number) => {
    const n = Math.min(Math.max(i, 0), SCALES.length - 1);
    setScaleIdx(n);
    try {
      localStorage.setItem("pulpito.pulpitScale", String(n));
    } catch {
      /* ignore */
    }
  };

  if (state.status !== "ready") {
    return (
      <div className="pm-root">
        <div className="pm-missing">
          {state.status === "loading" ? <p>Carregando…</p> : <p>Pregação não encontrada.</p>}
          <Link className="pm-btn" to="/biblioteca">
            Sair
          </Link>
        </div>
      </div>
    );
  }

  const { sermon, request } = state.item;
  const target = (request.durationMinutes || sermon.estimatedMinutes || 0) * 60;
  const ratio = target ? watch.seconds / target : 0;
  const timeClass = ratio > 1 ? "over" : ratio >= 0.85 ? "warn" : "";
  const current = sections[index];

  return (
    <div className="pm-root" style={{ ["--pm-scale" as string]: SCALES[scaleIdx] }} role="region" aria-label="Modo Púlpito">
      <div className="pm-bar">
        <Link className="pm-btn" to={`/pregacao/${state.item.id}`} aria-label="Sair do Modo Púlpito">
          Sair
        </Link>
        <div className="pm-timer" role="timer" aria-label="Cronômetro">
          <span className={`pm-time ${timeClass}`} aria-live="off">
            {fmt(watch.seconds)}
          </span>
          <span className="pm-target">/ {Math.round(target / 60)} min</span>
          <button type="button" className="pm-btn" onClick={watch.toggle}>
            {watch.running ? "Pausar" : watch.seconds > 0 ? "Retomar" : "Iniciar"}
          </button>
          <button type="button" className="pm-btn" onClick={watch.reset} disabled={watch.seconds === 0 && !watch.running} aria-label="Zerar cronômetro">
            Zerar
          </button>
        </div>
        <span className="pm-spacer" />
        <button type="button" className="pm-btn" aria-label="Diminuir fonte" disabled={scaleIdx === 0} onClick={() => setScale(scaleIdx - 1)}>
          A-
        </button>
        <button type="button" className="pm-btn" aria-label="Aumentar fonte" disabled={scaleIdx === SCALES.length - 1} onClick={() => setScale(scaleIdx + 1)}>
          A+
        </button>
        <button type="button" className="pm-btn" aria-pressed={full} aria-label="Texto completo" onClick={() => setFull(!full)}>
          Texto completo
        </button>
      </div>

      <div className="pm-main" ref={mainRef}>
        <button type="button" className="pm-zone prev" tabIndex={-1} aria-hidden="true" onClick={() => go(-1)} />
        <button type="button" className="pm-zone next" tabIndex={-1} aria-hidden="true" onClick={() => go(1)} />
        <div className="pm-content" aria-live="polite">
          {full ? current.full : current.outline}
        </div>
      </div>

      <div className="pm-nav">
        <button type="button" className="pm-btn" onClick={() => go(-1)} disabled={index === 0}>
          ‹ Anterior
        </button>
        <span className="pm-count" aria-label={`Seção ${index + 1} de ${sections.length}: ${current.label}`}>
          {index + 1} / {sections.length}
        </span>
        <button type="button" className="pm-btn" onClick={() => go(1)} disabled={index === last}>
          Próxima ›
        </button>
      </div>
    </div>
  );
}
