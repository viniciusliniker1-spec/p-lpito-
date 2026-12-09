/**
 * Geração no artefato do claude.ai: sem backend, sem system prompt controlável.
 * Monta o prompt (BASE_SYSTEM + tarefa + JSON Schema de saída) e chama sample.json.
 */
import { z } from "zod";
import {
  ENDPOINTS, ExegesisResponse, ProgressEvent, SermonGenerateRequest, SermonRequest, SermonResponse,
  StudyRequest, StudyResponse, ThemesRequest, ThemesResponse
} from "../../shared/contracts";
import { BASE_SYSTEM, exegesisPrompt, sermonPrompt, studyPrompt, themesPrompt } from "../../shared/prompts";
import type { Sample, SampleError } from "./claudeRuntime";
import { PulpitoApiError } from "./api";

export const SAMPLE_MODEL = "claude-sonnet-5-5";

interface Task { task: string; output: z.ZodType; effort: "medium" | "high" }

function taskFor(endpoint: string, body: unknown): Task {
  switch (endpoint) {
    case ENDPOINTS.themes:
      return { task: themesPrompt(ThemesRequest.parse(body)), output: ThemesResponse, effort: "medium" };
    case ENDPOINTS.exegesis:
      return { task: exegesisPrompt(SermonRequest.parse(body)), output: ExegesisResponse, effort: "high" };
    case ENDPOINTS.sermon: {
      const b = SermonGenerateRequest.parse(body);
      return { task: sermonPrompt(b.request, b.exegesis), output: SermonResponse, effort: "high" };
    }
    case ENDPOINTS.study:
      return { task: studyPrompt(StudyRequest.parse(body)), output: StudyResponse, effort: "high" };
    default:
      throw new PulpitoApiError("invalid_request", "Endpoint desconhecido.");
  }
}

type JsonSchema = Record<string, unknown>;

export function outputJsonSchema(schema: z.ZodType): JsonSchema {
  const js = z.toJSONSchema(schema, { io: "output" }) as JsonSchema;
  delete js.$schema;
  return js;
}

export function buildArtifactPrompt(endpoint: string, body: unknown): { prompt: string; effort: "medium" | "high"; jsonSchema: JsonSchema } {
  const { task, output, effort } = taskFor(endpoint, body);
  const jsonSchema = outputJsonSchema(output);
  const prompt =
    BASE_SYSTEM + "\n\n---\n\n" + task +
    "\n\n## Formato obrigatório da resposta\nResponda com UM único objeto JSON, sem texto antes ou depois e sem cerca de código, que siga exatamente este JSON Schema (todas as chaves obrigatórias; use \"\" ou [] quando não se aplicar):\n" +
    JSON.stringify(jsonSchema);
  return { prompt, effort, jsonSchema };
}

/** Preenche chaves ausentes (string → "", array → [], etc.) segundo o JSON Schema. */
export function normalizeToSchema(value: unknown, schema: JsonSchema): unknown {
  const type = schema.type;
  if (type === "object") {
    const props = (schema.properties ?? {}) as Record<string, JsonSchema>;
    const src = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
    const out: Record<string, unknown> = { ...src };
    for (const [key, sub] of Object.entries(props)) {
      if (out[key] === undefined || out[key] === null) {
        const d = defaultFor(sub);
        if (d !== undefined) out[key] = d;
      } else {
        out[key] = normalizeToSchema(out[key], sub);
      }
    }
    return out;
  }
  if (type === "array") {
    const items = (schema.items ?? {}) as JsonSchema;
    return Array.isArray(value) ? value.map((v) => normalizeToSchema(v, items)) : [];
  }
  if (type === "string" && typeof value === "number") return String(value);
  if ((type === "number" || type === "integer") && typeof value === "string" && value.trim() !== "" && !Number.isNaN(Number(value))) return Number(value);
  return value;
}

function defaultFor(schema: JsonSchema): unknown {
  if ("default" in schema) return schema.default;
  if (schema.enum) return undefined;
  switch (schema.type) {
    case "string": return "";
    case "array": return [];
    case "boolean": return false;
    case "object": return normalizeToSchema({}, schema);
    default: return undefined;
  }
}

const MSG = {
  cancelled: "Geração cancelada.",
  notGranted: "Permita que o Púlpito use o Claude para gerar (o pedido aparece na primeira geração).",
  usageLimit: "Você atingiu o limite de uso da sua assinatura Claude. Tente mais tarde.",
  rateLimited: "Muitos pedidos em pouco tempo. Aguarde um instante e tente de novo.",
  refused: "A IA não pôde atender a este pedido. Reformule o tema ou a passagem.",
  truncated: "A resposta ficou longa demais e foi cortada. Tente a profundidade “essencial” ou uma passagem menor.",
  invalid: "A resposta veio incompleta ou fora do formato. Tente gerar novamente.",
  expired: "Sua sessão do Claude expirou. Entre de novo.",
  tooLarge: "O pedido ficou grande demais. Tente a profundidade “essencial” ou uma passagem menor.",
  upstream: "O serviço de IA está instável no momento. Tente novamente em instantes."
};

export function mapSampleError(error: unknown): PulpitoApiError {
  if (error instanceof PulpitoApiError) return error;
  const e = (error ?? {}) as SampleError;
  const code = e.code ?? (error instanceof DOMException && error.name === "AbortError" ? "cancelled" : "");
  switch (code) {
    case "cancelled": return new PulpitoApiError("network", MSG.cancelled);
    case "not_granted": case "sampling_disabled": case "not_declared": case "capability_disabled":
      return new PulpitoApiError("not_configured", MSG.notGranted);
    case "rate_limited":
      return new PulpitoApiError("rate_limited", e.reason === "usage_limit" ? MSG.usageLimit : MSG.rateLimited);
    case "refused": return new PulpitoApiError("refused", MSG.refused);
    case "invalid_json": case "empty_completion": return new PulpitoApiError("truncated", MSG.truncated);
    case "session_expired": return new PulpitoApiError("unauthorized", MSG.expired);
    case "prompt_too_large": return new PulpitoApiError("invalid_request", MSG.tooLarge);
    default: return new PulpitoApiError("upstream", MSG.upstream);
  }
}

export interface ArtifactStreamOptions {
  onProgress?: (event: ProgressEvent) => void;
  signal?: AbortSignal;
}

export async function generateWithSample<T>(
  sample: Sample, endpoint: string, body: unknown, schema: z.ZodType<T>, options: ArtifactStreamOptions = {}
): Promise<T> {
  let built: ReturnType<typeof buildArtifactPrompt>;
  try {
    built = buildArtifactPrompt(endpoint, body);
  } catch (error) {
    if (error instanceof PulpitoApiError) throw error;
    throw new PulpitoApiError("invalid_request", "Não foi possível processar o pedido. Revise os campos e tente de novo.");
  }
  options.onProgress?.({ stage: "pensando", chars: 0 });
  let value: unknown;
  try {
    value = await sample.json(built.prompt, {
      onText: ({ text }) => options.onProgress?.({ stage: "escrevendo", chars: text.length }),
      signal: options.signal,
      model: SAMPLE_MODEL,
      modelTier: "default",
      effort: built.effort,
      cache: false
    });
  } catch (error) {
    throw mapSampleError(error);
  }
  const first = schema.safeParse(value);
  if (first.success) return first.data;
  const second = schema.safeParse(normalizeToSchema(value, built.jsonSchema));
  if (second.success) return second.data;
  throw new PulpitoApiError("invalid_output", MSG.invalid);
}
