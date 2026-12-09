import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ENDPOINTS, ThemesResponse, type Audience, type ProgressEvent, type ThemeMode, type ThemeProposal } from "../../../shared/contracts";
import GenerationProgress from "../../components/GenerationProgress";
import { audienceLabels, sermonStyleLabels, themeModeHints, themeModeLabels } from "../../components/labels";
import { apiConfigured, friendlyError, streamGenerate } from "../../services/api";
import { saveItem, type SavedThemeSet } from "../../storage/library";
import "../../components/ui.css";
import "../sermon/wizard.css";
import "./themes.css";

const MESSAGES = [
  "Procurando textos que respondam a essa necessidade…",
  "Buscando achados no original e nos costumes que tornem cada texto vivo…",
  "Variando estilos e passagens para você ter boas escolhas…"
];

export default function ThemesPage() {
  const configured = apiConfigured();
  const [mode, setMode] = useState<ThemeMode>("livre");
  const [input, setInput] = useState("");
  const [audience, setAudience] = useState<Audience>("congregacao");
  const [count, setCount] = useState(6);
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<{ stage?: ProgressEvent["stage"]; chars: number }>({ chars: 0 });
  const [error, setError] = useState("");
  const [proposals, setProposals] = useState<ThemeProposal[]>([]);
  const [usedInput, setUsedInput] = useState("");
  const [saved, setSaved] = useState<"no" | "saving" | "yes" | "error">("no");
  const abortRef = useRef<AbortController | null>(null);
  const resultsRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    if (proposals.length) resultsRef.current?.focus();
  }, [proposals]);

  const hint = themeModeHints[mode];

  async function run() {
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setRunning(true);
    setError("");
    setProgress({ chars: 0 });
    try {
      const res = await streamGenerate(
        ENDPOINTS.themes,
        { mode, input: input.trim(), audience, count },
        ThemesResponse,
        { signal: ctrl.signal, onProgress: (e) => setProgress({ stage: e.stage, chars: e.chars }) }
      );
      setProposals(res.proposals);
      setUsedInput(input.trim() ? `${themeModeLabels[mode]}: ${input.trim()}` : themeModeLabels[mode]);
      setSaved("no");
    } catch (e) {
      if (!ctrl.signal.aborted) setError(friendlyError(e));
    } finally {
      setRunning(false);
    }
  }

  async function save() {
    setSaved("saving");
    try {
      await saveItem<SavedThemeSet>({ kind: "themes", input: usedInput, proposals });
      setSaved("yes");
    } catch {
      setSaved("error");
    }
  }

  if (running) {
    return (
      <section className="page page-themes">
        <GenerationProgress
          title="Buscando temas"
          steps={[{ label: "Propondo textos e temas" }]}
          current={0}
          stage={progress.stage}
          chars={progress.chars}
          messages={MESSAGES}
          onCancel={() => abortRef.current?.abort()}
        />
      </section>
    );
  }

  return (
    <section className="page page-themes">
      <p className="ceyebrow">Temas</p>
      <h1>Propor temas de pregação</h1>
      <p className="lede">Diga o que você tem em mente e receba propostas de textos, com a ideia central e um achado do original ou dos costumes para cada uma.</p>

      {!configured && (
        <div className="notice-box" role="note" style={{ marginBottom: "var(--space-5)" }}>
          A geração precisa de uma conexão com o servidor do Púlpito. <Link to="/ajustes">Configure em Ajustes</Link> a URL da API e o código de acesso.
        </div>
      )}
      {error && (
        <div className="error-box" role="alert" style={{ marginBottom: "var(--space-5)" }}>
          <p>{error}</p>
        </div>
      )}

      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault();
          if (configured) void run();
        }}
      >
        <div className="field-block" role="group" aria-labelledby="t-modo">
          <span id="t-modo" className="field-label">
            Como você quer começar?
          </span>
          <div className="pills">
            {(Object.keys(themeModeLabels) as ThemeMode[]).map((m) => (
              <button key={m} type="button" className="pill" aria-pressed={mode === m} onClick={() => setMode(m)}>
                {themeModeLabels[m]}
              </button>
            ))}
          </div>
        </div>

        <div className="field-block">
          <label htmlFor="t-input" className="field-label">
            {hint.label}
          </label>
          <input id="t-input" className="cinput" value={input} maxLength={500} onChange={(e) => setInput(e.target.value)} placeholder={hint.placeholder} />
          <div className="example-row" aria-label="Exemplos">
            <span className="muted small">Exemplos:</span>
            {hint.examples.map((ex) => (
              <button key={ex} type="button" onClick={() => setInput(ex)}>
                {ex}
              </button>
            ))}
          </div>
        </div>

        <div className="form-row-2">
          <div className="field-block">
            <label htmlFor="t-publico" className="field-label">
              Público
            </label>
            <select id="t-publico" className="cinput" value={audience} onChange={(e) => setAudience(e.target.value as Audience)}>
              {(Object.keys(audienceLabels) as Audience[]).map((a) => (
                <option key={a} value={a}>
                  {audienceLabels[a]}
                </option>
              ))}
            </select>
          </div>
          <div className="field-block">
            <label htmlFor="t-qtd" className="field-label">
              Quantidade de propostas
            </label>
            <select id="t-qtd" className="cinput" value={count} onChange={(e) => setCount(Number(e.target.value))}>
              {[3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="cbtn cbtn-primary cbtn-lg" disabled={!configured}>
            Propor temas
          </button>
        </div>
      </form>

      {proposals.length > 0 && (
        <>
          <div className="results-head">
            <h2 ref={resultsRef} tabIndex={-1}>
              {proposals.length} {proposals.length === 1 ? "proposta" : "propostas"}
            </h2>
            <button type="button" className="cbtn cbtn-ghost" onClick={save} disabled={saved === "saving" || saved === "yes"}>
              {saved === "yes" ? "Sugestões salvas" : saved === "saving" ? "Salvando…" : "Salvar sugestões"}
            </button>
          </div>
          {saved === "error" && <p className="field-status bad">Não foi possível salvar. Tente de novo.</p>}
          {saved === "yes" && (
            <p className="field-status good">
              Salvo na <Link to="/biblioteca">biblioteca</Link>.
            </p>
          )}
          <div className="theme-results">
            {proposals.map((p, i) => (
              <article className="theme-card" key={i}>
                <p className="theme-passage">{p.passage}</p>
                <h3>{p.title}</h3>
                <p className="theme-idea">{p.bigIdea}</p>
                {p.hiddenGem && (
                  <div className="theme-gem">
                    <span className="term-label">Achado</span>
                    <p>{p.hiddenGem}</p>
                  </div>
                )}
                {p.rationale && <p className="theme-rationale">{p.rationale}</p>}
                <div className="theme-tags-row">
                  <span className="theme-tag">{sermonStyleLabels[p.style]}</span>
                  {p.seriesPosition && <span className="theme-tag">{p.seriesPosition}</span>}
                </div>
                <div className="theme-actions">
                  <Link className="cbtn cbtn-primary" to={`/pregacao/nova?${new URLSearchParams({ passagem: p.passage, tema: p.title })}`}>
                    Gerar pregação
                  </Link>
                  <Link className="cbtn cbtn-ghost" to={`/estudo/novo?ref=${encodeURIComponent(p.passage)}`}>
                    Estudar texto
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
