// CONTRATO (dono: agente app-core). Assinaturas fixas; implementação a cargo do app-core.
import type { z } from "zod";
import type { ApiErrorCode, ProgressEvent } from "../../shared/contracts";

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

/** true quando VITE_PULPITO_API_URL (ou a URL salva em Ajustes) existe. */
export function apiConfigured(): boolean {
  throw new Error("não implementado");
}

/**
 * POST JSON para um endpoint de geração e consome o SSE (progress/result/error).
 * Valida `result` com `schema`. Lança PulpitoApiError com mensagem em português.
 */
export async function streamGenerate<T>(
  _endpoint: string,
  _body: unknown,
  _schema: z.ZodType<T>,
  _options: StreamOptions = {}
): Promise<T> {
  throw new Error("não implementado");
}

/** Mensagem amigável em pt-BR para exibir ao usuário. */
export function friendlyError(_error: unknown): string {
  throw new Error("não implementado");
}
