import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ENDPOINTS, ExegesisResponse, SermonResponse, type Audience, type Depth, type ProgressEvent, type SermonRequest, type SermonStyle } from "../../../shared/contracts";
import GenerationProgress from "../../components/GenerationProgress";
import PassageInput, { safeParse } from "../../components/PassageInput";
import { audienceLabels, depthDescriptions, depthLabels, sermonStyleDescriptions, sermonStyleLabels } from "../../components/labels";
import { clipText } from "../../components/passage";
import { apiConfigured, friendlyError, streamGenerate } from "../../services/api";
import { formatReference } from "../../services/bible";
import { saveItem, type SavedSermon } from "../../storage/library";
import "../../components/ui.css";
import "./wizard.css";

const STEPS = [{ label: "Pesquisando o texto (original, contexto e costumes)" }, { label: "Escrevendo a pregação" }];
const MESSAGES = [
  [
    "Lendo o texto dentro do livro e do seu propósito…",
    "Examinando os termos-chave no hebraico e no grego…",
    "Reconstruindo costumes e pano de fundo histórico…",
    "Consultando a história da interpretação…",
    "Verificando a leitura wesleyana e as cautelas…"
  ],
  [
    "Definindo a ideia central a partir do texto…",
    "Organizando os pontos para que sigam o texto…",
    "Escrevendo exposição, ilustrações e aplicações…",
    "Redigindo introdução, conclusão e apelo…"
  ]
];
const OCCASIONS = ["Culto de domingo", "Santa Ceia", "Batismo", "Culto de jovens", "Dia das Mães", "Dia dos Pais", "Páscoa", "Natal", "Culto de ação de graças", "Reunião de oração"];

type Phase = "form" | "running" | "failed";

export default function SermonWizard() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const configured = apiConfigured();

  const [passage, setPassage] = useState(params.get("passagem") ?? "");
  const [passageText, setPassageText] = useState("");
  const [theme, setTheme] = useState(params.get("tema") ?? "");
  const [audience, setAudience] = useState<Audience>("congregacao");
  const [occasion, setOccasion] = useState("");
  const [duration, setDuration] = useState(35);
  const [style, setStyle] = useState<SermonStyle>("classico");
  const [depth, setDepth] = useState<Depth>("aprofundado");
  const [notes, setNotes] = useState("");

  const [phase, setPhase] = useState<Phase>("form");
  const [runStep, setRunStep] = useState(0);
  const [progress, setProgress] = useState<{ stage?: ProgressEvent["stage"]; chars: number }>({ chars: 0 });
  const [failure, setFailure] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const requestRef = useRef<SermonRequest | null>(null);
  const exegesisRef = useRef<ExegesisResponse | null>(null);
  const sermonRef = useRef<SermonResponse | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const ref = safeParse(passage);
  const canGenerate = !!ref && configured;

  function buildRequest(): SermonRequest {
    return {
      passage: ref ? formatReference(ref) : passage.trim(),
      passageText: clipText(passageText, 12000),
      theme: theme.trim().slice(0, 300),
      audience,
      occasion: occasion.trim().slice(0, 200),
      durationMinutes: duration,
      depth,
      style,
      notes: notes.trim().slice(0, 3000)
    };
  }

  async function run(fresh: boolean) {
    if (fresh) {
      requestRef.current = buildRequest();
      exegesisRef.current = null;
      sermonRef.current = null;
    }
    const request = requestRef.current;
    if (!request) return;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const onProgress = (e: ProgressEvent) => setProgress({ stage: e.stage, chars: e.chars });
    setPhase("running");
    setFailure("");
    try {
      if (!exegesisRef.current) {
        setRunStep(0);
        setProgress({ chars: 0 });
        exegesisRef.current = await streamGenerate(ENDPOINTS.exegesis, request, ExegesisResponse, { onProgress, signal: ctrl.signal });
      }
      if (!sermonRef.current) {
        setRunStep(1);
        setProgress({ chars: 0 });
        sermonRef.current = await streamGenerate(ENDPOINTS.sermon, { request, exegesis: exegesisRef.current }, SermonResponse, { onProgress, signal: ctrl.signal });
      }
      const saved = await saveItem<SavedSermon>({ kind: "sermon", request, exegesis: exegesisRef.current, sermon: sermonRef.current });
      navigate(`/pregacao/${saved.id}`, { replace: true });
    } catch (e) {
      if (ctrl.signal.aborted) {
        if (exegesisRef.current) {
          setFailure("Geração cancelada. A pesquisa do texto foi preservada: você pode retomar a escrita sem refazê-la.");
          setPhase("failed");
        } else {
          setPhase("form");
        }
        return;
      }
      setFailure(friendlyError(e));
      setPhase("failed");
    }
  }

  const cancel = () => abortRef.current?.abort();

  if (phase === "running") {
    return (
      <section className="page page-wizard">
        <GenerationProgress
          title={ref ? `Preparando: ${formatReference(ref)}` : "Preparando a pregação"}
          steps={STEPS}
          current={runStep}
          stage={progress.stage}
          chars={progress.chars}
          messages={MESSAGES[runStep]}
          onCancel={cancel}
        />
      </section>
    );
  }

  if (phase === "failed") {
    const hasDossier = !!exegesisRef.current;
    return (
      <section className="page page-wizard">
        <h1>Não foi possível concluir</h1>
        <div className="error-box" role="alert">
          <p>{failure}</p>
          {hasDossier && <p>A pesquisa do texto (etapa 1) está guardada. Ao tentar de novo, só a escrita da pregação é refeita.</p>}
          <div className="form-actions">
            <button type="button" className="cbtn cbtn-primary" onClick={() => run(false)}>
              {hasDossier ? "Tentar escrever de novo" : "Tentar de novo"}
            </button>
            <button
              type="button"
              className="cbtn cbtn-ghost"
              onClick={() => {
                setPhase("form");
              }}
            >
              Voltar ao formulário
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page page-wizard">
      <p className="ceyebrow">Nova pregação</p>
      <h1>Prepare uma pregação expositiva</h1>
      <p className="lede">Primeiro o app pesquisa o texto (original, contexto, costumes e história da interpretação); depois escreve a pregação a partir desse dossiê.</p>

      {!configured && (
        <div className="notice-box" role="note" style={{ marginBottom: "var(--space-5)" }}>
          A geração precisa de uma conexão com o servidor do Púlpito. <Link to="/ajustes">Configure em Ajustes</Link> a URL da API e o código de acesso.
        </div>
      )}

      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault();
          if (canGenerate) void run(true);
        }}
      >
        <PassageInput label="Passagem" value={passage} onChange={setPassage} onText={setPassageText} hint="Livro, capítulo e versículos. Ex.: Romanos 5.1-11" />

        <div className="field-block">
          <label htmlFor="w-tema" className="field-label">
            Tema ou foco <span className="muted">(opcional)</span>
          </label>
          <input id="w-tema" className="cinput" value={theme} maxLength={300} onChange={(e) => setTheme(e.target.value)} placeholder="Ex.: a graça que alcança quem se afastou" />
        </div>

        <div className="form-row-2">
          <div className="field-block">
            <label htmlFor="w-publico" className="field-label">
              Público
            </label>
            <select id="w-publico" className="cinput" value={audience} onChange={(e) => setAudience(e.target.value as Audience)}>
              {(Object.keys(audienceLabels) as Audience[]).map((a) => (
                <option key={a} value={a}>
                  {audienceLabels[a]}
                </option>
              ))}
            </select>
          </div>
          <div className="field-block">
            <label htmlFor="w-ocasiao" className="field-label">
              Ocasião <span className="muted">(opcional)</span>
            </label>
            <input id="w-ocasiao" className="cinput" list="w-ocasioes" value={occasion} maxLength={200} onChange={(e) => setOccasion(e.target.value)} placeholder="Ex.: Santa Ceia" />
            <datalist id="w-ocasioes">
              {OCCASIONS.map((o) => (
                <option key={o} value={o} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="field-block">
          <label htmlFor="w-duracao" className="field-label">
            Duração
          </label>
          <div className="range-row">
            <input id="w-duracao" type="range" min={15} max={60} step={5} value={duration} onChange={(e) => setDuration(Number(e.target.value))} aria-valuetext={`${duration} minutos`} />
            <span className="range-value">{duration} min</span>
          </div>
        </div>

        <fieldset className="option-grid">
          <legend className="legend">Estilo</legend>
          {(Object.keys(sermonStyleLabels) as SermonStyle[]).map((s) => (
            <label key={s} className="option-card">
              <input type="radio" name="estilo" checked={style === s} onChange={() => setStyle(s)} />
              <div>
                <strong>{sermonStyleLabels[s]}</strong>
                <span>{sermonStyleDescriptions[s]}</span>
              </div>
            </label>
          ))}
        </fieldset>

        <fieldset className="option-grid two">
          <legend className="legend">Profundidade</legend>
          {(Object.keys(depthLabels) as Depth[]).map((d) => (
            <label key={d} className="option-card">
              <input type="radio" name="profundidade" checked={depth === d} onChange={() => setDepth(d)} />
              <div>
                <strong>{depthLabels[d]}</strong>
                <span>{depthDescriptions[d]}</span>
              </div>
            </label>
          ))}
        </fieldset>

        <div className="field-block">
          <label htmlFor="w-notas" className="field-label">
            Suas anotações <span className="muted">(opcional)</span>
          </label>
          <textarea id="w-notas" className="cinput" rows={4} maxLength={3000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Algo da sua igreja, uma ênfase, uma história que você quer usar…" />
        </div>

        <div className="form-actions">
          <button type="submit" className="cbtn cbtn-primary cbtn-lg" disabled={!canGenerate}>
            Gerar pregação
          </button>
          {!ref && passage.trim() === "" && <span className="muted small">Informe a passagem para começar.</span>}
        </div>
      </form>
    </section>
  );
}
