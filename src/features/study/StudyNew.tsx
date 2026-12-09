import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ENDPOINTS, StudyResponse, type ProgressEvent, type StudyRequest } from "../../../shared/contracts";
import GenerationProgress from "../../components/GenerationProgress";
import PassageInput, { safeParse } from "../../components/PassageInput";
import { clipText, loadContextText } from "../../components/passage";
import { apiConfigured, friendlyError, streamGenerate } from "../../services/api";
import { formatReference, getPassageText } from "../../services/bible";
import { saveItem, type SavedStudy } from "../../storage/library";
import "../../components/ui.css";
import "../sermon/wizard.css";

const STEPS = [{ label: "Estudando o versículo (original, contexto e interpretação)" }];
const MESSAGES = [
  "Lendo o versículo no seu contexto…",
  "Examinando as palavras-chave no original…",
  "Levantando costumes e pano de fundo histórico…",
  "Comparando como a igreja interpretou o texto ao longo da história…",
  "Organizando perguntas, aplicações e sementes de pregação…"
];

export default function StudyNew() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const configured = apiConfigured();
  const [reference, setReference] = useState(params.get("ref") ?? "");
  const [verseText, setVerseText] = useState("");
  const [focus, setFocus] = useState("");
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<{ stage?: ProgressEvent["stage"]; chars: number }>({ chars: 0 });
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);
  const ref = safeParse(reference);

  async function run() {
    if (!ref) return;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setRunning(true);
    setError("");
    setProgress({ chars: 0 });
    try {
      let text = verseText;
      if (!text) {
        try {
          text = await getPassageText(ref, ctrl.signal);
        } catch {
          text = "";
        }
      }
      let context = "";
      try {
        context = await loadContextText(ref, 5, ctrl.signal);
      } catch {
        context = "";
      }
      const request: StudyRequest = {
        reference: formatReference(ref),
        verseText: clipText(text, 4000),
        contextText: clipText(context, 8000),
        focus: focus.trim().slice(0, 300)
      };
      const study = await streamGenerate(ENDPOINTS.study, request, StudyResponse, {
        signal: ctrl.signal,
        onProgress: (e) => setProgress({ stage: e.stage, chars: e.chars })
      });
      const saved = await saveItem<SavedStudy>({ kind: "study", request, study });
      navigate(`/estudo/${saved.id}`, { replace: true });
    } catch (e) {
      if (!ctrl.signal.aborted) setError(friendlyError(e));
      setRunning(false);
    }
  }

  if (running) {
    return (
      <section className="page page-wizard">
        <GenerationProgress
          title={`Estudando ${ref ? formatReference(ref) : "o versículo"}`}
          steps={STEPS}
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
    <section className="page page-wizard">
      <p className="ceyebrow">Novo estudo</p>
      <h1>Estudo de versículo</h1>
      <p className="lede">Palavra por palavra no original, contexto, costumes, história da interpretação e sementes de pregação.</p>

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
          if (ref && configured) void run();
        }}
      >
        <PassageInput label="Referência" value={reference} onChange={setReference} onText={setVerseText} placeholder="Ex.: João 3.16" hint="Um versículo ou um trecho curto. Ex.: Filipenses 2.5-8" />
        <div className="field-block">
          <label htmlFor="s-foco" className="field-label">
            Pergunta ou foco <span className="muted">(opcional)</span>
          </label>
          <textarea id="s-foco" className="cinput" rows={3} maxLength={300} value={focus} onChange={(e) => setFocus(e.target.value)} placeholder="Ex.: O que “mundo” significa aqui? Qual a relação com a graça preveniente?" />
        </div>
        <div className="form-actions">
          <button type="submit" className="cbtn cbtn-primary cbtn-lg" disabled={!ref || !configured}>
            Gerar estudo
          </button>
        </div>
      </form>
    </section>
  );
}
