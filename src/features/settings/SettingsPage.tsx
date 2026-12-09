import { useState, type FormEvent } from "react";
import { READING_SCALES, useReadingScale, useTheme, type ThemePreference } from "../../app/preferences";
import { SETTINGS_EVENT } from "../../app/Layout";
import { IconEye, IconEyeOff } from "../../app/icons";
import { getApiBaseUrl, STORAGE_KEYS } from "../../services/api";
import { BIBLE_ATTRIBUTION } from "../../services/bible";
import { IS_ARTIFACT } from "../../app/target";
import { ENDPOINTS } from "../../../shared/contracts";

const THEMES: { id: ThemePreference; label: string }[] = [
  { id: "system", label: "Automático" },
  { id: "light", label: "Claro" },
  { id: "dark", label: "Escuro" }
];
const SCALE_LABELS = ["Pequeno", "Padrão", "Médio", "Grande", "Muito grande"];

type Test = { status: "idle" } | { status: "testing" } | { status: "ok" | "fail"; text: string };

function load(key: string): string {
  try { return localStorage.getItem(key) ?? ""; } catch { return ""; }
}

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { scale, setScale } = useReadingScale();
  const [apiUrl, setApiUrl] = useState(() => load(STORAGE_KEYS.apiUrl));
  const [code, setCode] = useState(() => load(STORAGE_KEYS.accessCode));
  const [showCode, setShowCode] = useState(false);
  const [saved, setSaved] = useState(false);
  const [test, setTest] = useState<Test>({ status: "idle" });

  function save(e?: FormEvent) {
    e?.preventDefault();
    try {
      const url = apiUrl.trim().replace(/\/+$/, "");
      if (url) localStorage.setItem(STORAGE_KEYS.apiUrl, url); else localStorage.removeItem(STORAGE_KEYS.apiUrl);
      if (code.trim()) localStorage.setItem(STORAGE_KEYS.accessCode, code.trim()); else localStorage.removeItem(STORAGE_KEYS.accessCode);
    } catch { /* armazenamento indisponível */ }
    window.dispatchEvent(new Event(SETTINGS_EVENT));
    setSaved(true);
  }

  async function testConnection() {
    save();
    const base = getApiBaseUrl();
    if (!base) {
      setTest({ status: "fail", text: "Informe o endereço da API primeiro." });
      return;
    }
    setTest({ status: "testing" });
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 10_000);
      const response = await fetch(base + ENDPOINTS.health, { signal: controller.signal });
      clearTimeout(timer);
      setTest(response.ok
        ? { status: "ok", text: "Conexão estabelecida." }
        : { status: "fail", text: `O servidor respondeu com erro (${response.status}).` });
    } catch {
      setTest({ status: "fail", text: "Não foi possível conectar. Confira o endereço e a sua internet." });
    }
  }

  return (
    <section className="page stack-lg">
      <header>
        <h1 className="page-title">Ajustes</h1>
      </header>

      {IS_ARTIFACT ? (
        <section className="card stack-sm" aria-labelledby="conexao">
          <h2 id="conexao">Geração com IA</h2>
          <p style={{ margin: 0 }}>
            A geração usa a sua assinatura Claude (modelo Sonnet). Na primeira geração, o Claude pede sua permissão.
          </p>
        </section>
      ) : (
      <form className="card stack" onSubmit={save}>
          <h2>Conexão com a IA</h2>
          <div className="field">
            <label htmlFor="api-url">Endereço da API (opcional)</label>
            <input
              id="api-url" type="url" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false}
              value={apiUrl} onChange={(e) => { setApiUrl(e.target.value); setSaved(false); }}
              placeholder={getApiBaseUrl() || "https://pulpito-api.seu-subdominio.workers.dev"}
            />
            <small className="hint">Se vazio, usa o endereço definido na publicação do app.</small>
          </div>
          <div className="field">
            <label htmlFor="access-code">Código de acesso</label>
            <div className="row" style={{ flexWrap: "nowrap" }}>
              <input
                id="access-code" className="grow" style={{ width: "auto" }}
                type={showCode ? "text" : "password"} autoComplete="off" autoCapitalize="none" spellCheck={false}
                value={code} onChange={(e) => { setCode(e.target.value); setSaved(false); }}
              />
              <button
                type="button" className="icon-btn" onClick={() => setShowCode((s) => !s)}
                aria-label={showCode ? "Ocultar código" : "Mostrar código"} aria-pressed={showCode}
              >
                {showCode ? <IconEyeOff size={20} /> : <IconEye size={20} />}
              </button>
            </div>
            <small className="hint">Fornecido por quem administra o serviço. Fica salvo só neste aparelho.</small>
          </div>
          <div className="row">
            <button type="submit" className="btn btn-primary">Salvar</button>
            <button type="button" className="btn" onClick={() => void testConnection()} disabled={test.status === "testing"}>
              {test.status === "testing" ? "Testando…" : "Testar conexão"}
            </button>
          </div>
          <div aria-live="polite">
            {saved && test.status === "idle" && <p className="small muted" style={{ margin: 0 }}>Ajustes salvos.</p>}
            {(test.status === "ok" || test.status === "fail") && (
              <p className={`notice ${test.status === "ok" ? "notice-gold" : "notice-error"}`} style={{ margin: 0 }}>{test.text}</p>
            )}
          </div>
        </form>
      )}

      <section className="card stack" aria-labelledby="aparencia">
        <h2 id="aparencia">Aparência</h2>
        <div role="radiogroup" aria-label="Tema" className="row">
          {THEMES.map((t) => (
            <button
              key={t.id} type="button" role="radio" aria-checked={theme === t.id}
              className={`chip${theme === t.id ? " is-active" : ""}`} onClick={() => setTheme(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="field">
          <label htmlFor="font-scale">Tamanho do texto de leitura: {SCALE_LABELS[READING_SCALES.indexOf(scale as (typeof READING_SCALES)[number])] ?? "Personalizado"}</label>
          <input
            id="font-scale" type="range" min={0} max={READING_SCALES.length - 1} step={1}
            value={Math.max(0, READING_SCALES.findIndex((s) => s >= scale))}
            onChange={(e) => setScale(READING_SCALES[Number(e.target.value)])}
          />
        </div>
        <p className="reading" style={{ margin: 0 }}>
          “Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito.”
        </p>
      </section>

      <section className="card stack-sm" aria-labelledby="sobre">
        <h2 id="sobre">Sobre</h2>
        <p className="notice notice-gold" style={{ margin: 0 }}>
          O Púlpito é uma ferramenta de preparo. Confira o texto, ore e pregue com sua própria voz.
        </p>
        <p className="small muted" style={{ margin: 0 }}>Texto bíblico: {BIBLE_ATTRIBUTION}.</p>
        <p className="small muted" style={{ margin: 0 }}>
          {IS_ARTIFACT
            ? "Seus sermões e estudos ficam salvos na sua conta Claude. Para gerar conteúdo, o pedido é enviado ao Claude pela sua assinatura."
            : "Seus sermões e estudos ficam salvos apenas neste aparelho. Para gerar conteúdo, o pedido é enviado ao serviço de IA configurado acima; nenhuma conversa é armazenada lá."}
        </p>
      </section>
    </section>
  );
}
