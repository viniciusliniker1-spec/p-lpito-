import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import {
  ExegesisResponse,
  SermonResponse,
  StudyResponse,
  ThemesResponse,
  type ApiErrorCode,
  type SermonGenerateRequest,
  type SermonRequest,
  type StudyRequest,
  type ThemesRequest
} from "../../shared/contracts";
import { BASE_SYSTEM, exegesisPrompt, researchPrompt, sermonPrompt, studyPrompt, themesPrompt } from "../../shared/prompts";
import { modelDeep, modelFast, webResearchEnabled, type Env } from "./env";

/* ───────────── Erros ───────────── */

export class GenError extends Error {
  constructor(public code: ApiErrorCode, message: string) {
    super(message);
  }
}

/** Converte qualquer falha em erro tipado com mensagem pt-BR, sem vazar detalhes internos. */
export function toGenError(e: unknown): GenError {
  if (e instanceof GenError) return e;
  if (e instanceof Anthropic.RateLimitError) {
    return new GenError("upstream", "O serviço de IA está com muita demanda no momento. Tente novamente em instantes.");
  }
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
    return new GenError("upstream", "O servidor não está autorizado a usar o serviço de IA. Avise o administrador.");
  }
  if (e instanceof Anthropic.PaymentRequiredError) {
    return new GenError("upstream", "O serviço de IA está temporariamente indisponível (limite de crédito). Avise o administrador.");
  }
  if (e instanceof Anthropic.BadRequestError) {
    return new GenError("upstream", "O serviço de IA não aceitou o pedido. Tente reduzir o texto ou mudar os parâmetros.");
  }
  if (e instanceof Anthropic.APIConnectionError) {
    return new GenError("upstream", "Falha de conexão com o serviço de IA. Tente novamente.");
  }
  if (e instanceof Anthropic.APIError) {
    return new GenError("upstream", "O serviço de IA está indisponível no momento. Tente novamente em instantes.");
  }
  return new GenError("upstream", "Ocorreu um erro inesperado ao gerar o conteúdo. Tente novamente.");
}

/* ───────────── Schema JSON para structured outputs ───────────── */

const UNSUPPORTED = ["$schema", "minLength", "maxLength", "minimum", "maximum", "exclusiveMinimum", "exclusiveMaximum",
  "multipleOf", "pattern", "format", "maxItems", "default", "maxProperties", "minProperties"];

type StreamParams = Parameters<Anthropic["beta"]["messages"]["stream"]>[0];
type Json = Record<string, unknown>;

function sanitize(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(sanitize);
  if (!node || typeof node !== "object") return node;
  const out: Json = {};
  for (const [k, v] of Object.entries(node as Json)) {
    if (UNSUPPORTED.includes(k)) continue;
    if (k === "minItems" && typeof v === "number" && v > 1) continue;
    out[k] = sanitize(v);
  }
  if (out.type === "object" || out.properties) {
    const props = (out.properties ?? {}) as Json;
    out.properties = props;
    out.required = Object.keys(props);
    out.additionalProperties = false;
  }
  return out;
}

/** Zod v4 (esquema de SAÍDA) → JSON Schema aceito por output_config.format. */
export function toOutputSchema(schema: z.ZodType): Json {
  const raw = z.toJSONSchema(schema, { target: "draft-7", io: "output" });
  return sanitize(raw) as Json;
}

/* ───────────── Chamada ao Claude ───────────── */

export type Effort = "low" | "medium" | "high";
export type ProgressFn = (stage: "pesquisando" | "pensando" | "escrevendo", chars: number) => void;

export interface Usage {
  outputTokens: number;
}

interface CallOpts {
  model: string;
  effort: Effort;
  maxTokens: number;
  user: string;
  signal?: AbortSignal;
  onProgress?: ProgressFn;
  usage: Usage;
}

const system = [{ type: "text" as const, text: BASE_SYSTEM, cache_control: { type: "ephemeral" as const } }];
// Fallback do servidor quando o modelo recusa por política. O SDK aceita "default" nos tipos.
const FALLBACK_BETAS: Anthropic.Beta.AnthropicBeta[] = ["server-side-fallback-2026-07-01"];

function textOf(content: Anthropic.Beta.BetaContentBlock[]): string {
  return content.map((b) => (b.type === "text" ? b.text : "")).join("");
}

function checkStop(stop: string | null | undefined) {
  if (stop === "refusal") {
    throw new GenError("refused", "O modelo recusou-se a gerar este conteúdo. Reformule o pedido e tente novamente.");
  }
  if (stop === "max_tokens" || stop === "model_context_window_exceeded") {
    throw new GenError("truncated", "A resposta foi longa demais e foi interrompida. Tente com profundidade 'essencial' ou um texto menor.");
  }
}

async function streamOnce(
  client: Anthropic,
  opts: CallOpts,
  extra: Partial<StreamParams>,
  messages: Anthropic.Beta.BetaMessageParam[]
): Promise<Anthropic.Beta.BetaMessage> {
  const stream = client.beta.messages.stream(
    {
      model: opts.model,
      max_tokens: opts.maxTokens,
      system,
      messages,
      thinking: { type: "adaptive" },
      betas: FALLBACK_BETAS,
      fallbacks: "default",
      ...extra
    },
    opts.signal ? { signal: opts.signal } : undefined
  );
  stream.on("thinking", (_d, snap) => opts.onProgress?.("pensando", snap.length));
  stream.on("text", (_d, snap) => opts.onProgress?.("escrevendo", snap.length));
  const msg = await stream.finalMessage();
  opts.usage.outputTokens += msg.usage?.output_tokens ?? 0;
  return msg;
}

/** Gera JSON estruturado e valida com o schema Zod do contrato. */
export async function generateJson<T>(client: Anthropic, schema: z.ZodType<T>, opts: CallOpts): Promise<T> {
  try {
    const msg = await streamOnce(
      client,
      opts,
      { output_config: { effort: opts.effort, format: { type: "json_schema", schema: toOutputSchema(schema) } } },
      [{ role: "user", content: opts.user }]
    );
    checkStop(msg.stop_reason);
    let parsed: unknown;
    try {
      parsed = JSON.parse(textOf(msg.content));
    } catch {
      throw new GenError("invalid_output", "A resposta da IA veio malformada. Tente novamente.");
    }
    const r = schema.safeParse(parsed);
    if (!r.success) throw new GenError("invalid_output", "A resposta da IA não seguiu o formato esperado. Tente novamente.");
    return r.data;
  } catch (e) {
    throw toGenError(e);
  }
}

/** Pesquisa web opcional (ferramenta server-side). Retorna só o texto; falhas degradam para "". */
export async function runResearch(client: Anthropic, env: Env, reference: string, focus: string, base: Omit<CallOpts, "model" | "effort" | "maxTokens" | "user">): Promise<string> {
  const opts: CallOpts = { ...base, model: modelFast(env), effort: "medium", maxTokens: 16000, user: researchPrompt(reference, focus) };
  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: opts.user }];
  const texts: string[] = [];
  try {
    for (let turn = 0; turn < 4; turn++) {
      const msg = await streamOnce(
        client,
        { ...opts, onProgress: (_s, c) => base.onProgress?.("pesquisando", c) },
        { tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 5 }], output_config: { effort: opts.effort } },
        messages
      );
      texts.push(textOf(msg.content));
      if (msg.stop_reason === "pause_turn") {
        // Reenvia a conversa com o turno parcial do assistente para continuar (no máx. 3 vezes).
        messages.push({ role: "assistant", content: msg.content as unknown as Anthropic.Beta.BetaContentBlockParam[] });
        continue;
      }
      break;
    }
  } catch {
    // pesquisa é opcional: segue sem ela (a falha real aparece, se houver, na chamada principal)
  }
  return texts.join("\n").trim();
}

/* ───────────── Operações ───────────── */

export interface RunCtx {
  client: Anthropic;
  env: Env;
  usage: Usage;
  signal?: AbortSignal;
  onProgress?: ProgressFn;
}

const base = (c: RunCtx) => ({ signal: c.signal, onProgress: c.onProgress, usage: c.usage });

export function runThemes(c: RunCtx, req: ThemesRequest) {
  return generateJson(c.client, ThemesResponse, { ...base(c), model: modelFast(c.env), effort: "low", maxTokens: 8000, user: themesPrompt(req) });
}

export async function runExegesis(c: RunCtx, req: SermonRequest) {
  const research = webResearchEnabled(c.env) ? await runResearch(c.client, c.env, req.passage, req.theme, base(c)) : "";
  return generateJson(c.client, ExegesisResponse, { ...base(c), model: modelDeep(c.env), effort: "high", maxTokens: 64000, user: exegesisPrompt(req, research) });
}

export function runSermon(c: RunCtx, req: SermonGenerateRequest) {
  return generateJson(c.client, SermonResponse, { ...base(c), model: modelDeep(c.env), effort: "high", maxTokens: 64000, user: sermonPrompt(req.request, req.exegesis) });
}

export async function runStudy(c: RunCtx, req: StudyRequest) {
  const research = webResearchEnabled(c.env) ? await runResearch(c.client, c.env, req.reference, req.focus, base(c)) : "";
  return generateJson(c.client, StudyResponse, { ...base(c), model: modelDeep(c.env), effort: "high", maxTokens: 64000, user: studyPrompt(req, research) });
}
