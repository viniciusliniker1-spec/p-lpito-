// CONTRATO (dono: agente app-core). Assinaturas fixas.
import type { z } from "zod";
import { ApiError, HEADERS, ProgressEvent, type ApiErrorCode } from "../../shared/contracts";
import { parseSse } from "./sse";
import { IS_ARTIFACT } from "../app/target";
import { generateWithSample } from "./artifactPrompt";
import { getSample } from "./claudeRuntime";

export class PulpitoApiError extends Error {
  constructor(public readonly code: ApiErrorCode | "network" | "not_configured", message: string) {
    super(message);
    this.name = "PulpitoApiError";
  }
}

export interface StreamOptions {
  onProgress?: (event: ProgressEvent) => void;
  signal?: AbortSignal;
}

export const STORAGE_KEYS = {
  apiUrl: "pulpito:api-url",
  accessCode: "pulpito:access-code",
  installation: "pulpito:installation"
} as const;

function readStorage(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

/** URL base da API (sem barra final) ou "" se não configurada. */
export function getApiBaseUrl(): string {
  const saved = readStorage(STORAGE_KEYS.apiUrl).trim();
  const fromEnv = ((import.meta.env.VITE_PULPITO_API_URL as string | undefined) ?? "").trim();
  return (saved || fromEnv).replace(/\/+$/, "");
}

/** true quando VITE_PULPITO_API_URL (ou a URL salva em Ajustes) existe. */
export function apiConfigured(): boolean {
  if (IS_ARTIFACT) return true; // a capacidade sample pode resolver depois; o erro aparece ao gerar
  return getApiBaseUrl() !== "";
}

export function getAccessCode(): string {
  return readStorage(STORAGE_KEYS.accessCode).trim();
}

export function getInstallationId(): string {
  let id = readStorage(STORAGE_KEYS.installation);
  if (!id) {
    id = crypto.randomUUID();
    try {
      localStorage.setItem(STORAGE_KEYS.installation, id);
    } catch {
      /* armazenamento indisponível: id vale só para esta sessão */
    }
  }
  return id;
}

export function apiHeaders(): Record<string, string> {
  const headers: Record<string, string> = { [HEADERS.installation]: getInstallationId() };
  const code = getAccessCode();
  if (code) headers[HEADERS.accessCode] = code;
  return headers;
}

function errorFromPayload(payload: unknown, status?: number): PulpitoApiError {
  const parsed = ApiError.safeParse(payload);
  if (parsed.success) return new PulpitoApiError(parsed.data.code, parsed.data.message);
  if (status === 401 || status === 403) return new PulpitoApiError("unauthorized", "Acesso negado.");
  if (status === 429) return new PulpitoApiError("rate_limited", "Limite atingido.");
  return new PulpitoApiError("upstream", "Resposta inesperada do servidor.");
}

/**
 * POST JSON para um endpoint de geração e consome o SSE (progress/result/error).
 * Valida `result` com `schema`. Lança PulpitoApiError com mensagem em português.
 */
export async function streamGenerate<T>(
  endpoint: string,
  body: unknown,
  schema: z.ZodType<T>,
  options: StreamOptions = {}
): Promise<T> {
  if (IS_ARTIFACT) {
    const sample = await getSample();
    if (!sample) throw new PulpitoApiError("not_configured", friendlyMessage("not_configured"));
    return generateWithSample(sample, endpoint, body, schema, options);
  }
  const base = getApiBaseUrl();
  if (!base) throw new PulpitoApiError("not_configured", friendlyMessage("not_configured"));

  let response: Response;
  try {
    response = await fetch(base + endpoint, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "text/event-stream", ...apiHeaders() },
      body: JSON.stringify(body),
      signal: options.signal
    });
  } catch (error) {
    if (isAbort(error)) throw error;
    throw new PulpitoApiError("network", friendlyMessage("network"));
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/event-stream")) {
    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      /* corpo não é JSON */
    }
    throw errorFromPayload(payload, response.status);
  }
  if (!response.body) throw new PulpitoApiError("network", friendlyMessage("network"));

  return consumeStream(response.body, schema, options);
}

/** Consome um stream SSE já aberto (exportado para testes). */
export async function consumeStream<T>(
  stream: ReadableStream<Uint8Array>,
  schema: z.ZodType<T>,
  options: StreamOptions = {}
): Promise<T> {
  try {
    for await (const message of parseSse(stream, options.signal)) {
      if (message.event === "progress") {
        const parsed = ProgressEvent.safeParse(safeJson(message.data));
        if (parsed.success) options.onProgress?.(parsed.data);
      } else if (message.event === "result") {
        const parsed = schema.safeParse(safeJson(message.data));
        if (!parsed.success) {
          throw new PulpitoApiError("invalid_output", friendlyMessage("invalid_output"));
        }
        return parsed.data;
      } else if (message.event === "error") {
        throw errorFromPayload(safeJson(message.data));
      }
    }
  } catch (error) {
    if (error instanceof PulpitoApiError || isAbort(error)) throw error;
    throw new PulpitoApiError("network", friendlyMessage("network"));
  }
  throw new PulpitoApiError("network", friendlyMessage("network"));
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function isAbort(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

const MESSAGES: Record<ApiErrorCode | "network" | "not_configured", string> = {
  unauthorized: "Código de acesso inválido. Confira em Ajustes.",
  rate_limited: "Você atingiu o limite diário de gerações. Tente amanhã.",
  budget_exhausted: "O limite diário do serviço foi atingido. Tente novamente amanhã.",
  invalid_request: "Não foi possível processar o pedido. Revise os campos e tente de novo.",
  refused: "A IA não pôde atender a este pedido. Reformule o tema ou a passagem.",
  truncated: "A resposta ficou longa demais e foi cortada. Tente a profundidade “essencial” ou uma passagem menor.",
  invalid_output: "A resposta veio incompleta ou fora do formato. Tente gerar novamente.",
  upstream: "O serviço de IA está instável no momento. Tente novamente em instantes.",
  disabled: "A geração está temporariamente desativada pelo administrador.",
  network: "Sem conexão com o servidor. Verifique sua internet e tente de novo.",
  not_configured: "Configure o endereço da API em Ajustes."
};

const ARTIFACT_NOT_CONFIGURED = "Permita que o Púlpito use o Claude para gerar (o pedido aparece na primeira geração).";

function friendlyMessage(code: keyof typeof MESSAGES): string {
  if (IS_ARTIFACT && code === "not_configured") return ARTIFACT_NOT_CONFIGURED;
  return MESSAGES[code];
}

/** Mensagem amigável em pt-BR para exibir ao usuário. */
export function friendlyError(error: unknown): string {
  if (IS_ARTIFACT && error instanceof PulpitoApiError) return error.message;
  if (error instanceof PulpitoApiError) return MESSAGES[error.code] ?? error.message;
  if (isAbort(error)) return "Geração cancelada.";
  return "Algo deu errado. Tente novamente.";
}
