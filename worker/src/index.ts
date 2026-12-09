import Anthropic from "@anthropic-ai/sdk";
import type { z } from "zod";
import {
  ENDPOINTS,
  HEADERS,
  SermonGenerateRequest,
  SermonRequest,
  StudyRequest,
  ThemesRequest,
  type ApiErrorCode
} from "../../shared/contracts";
import { GenError, runExegesis, runSermon, runStudy, runThemes, toGenError, type RunCtx, type Usage } from "./claude";
import { aiEnabled, allowedOrigins, csv, modelDeep, modelFast, webResearchEnabled, type Env } from "./env";
import { addOutputTokens, checkAndCount, type Endpoint } from "./limits";
import { createProgress, createSse } from "./sse";

const MAX_BODY_BYTES = 64 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ROUTES: Record<string, { endpoint: Endpoint; schema: z.ZodType; run: (c: RunCtx, req: never) => Promise<unknown> }> = {
  [ENDPOINTS.themes]: { endpoint: "themes", schema: ThemesRequest, run: runThemes as never },
  [ENDPOINTS.exegesis]: { endpoint: "exegesis", schema: SermonRequest, run: runExegesis as never },
  [ENDPOINTS.sermon]: { endpoint: "sermon", schema: SermonGenerateRequest, run: runSermon as never },
  [ENDPOINTS.study]: { endpoint: "study", schema: StudyRequest, run: runStudy as never }
};

export interface Deps {
  /** Injeção para testes. */
  makeClient?: (env: Env) => Anthropic;
}

const STATUS: Partial<Record<ApiErrorCode, number>> = {
  unauthorized: 401, rate_limited: 429, budget_exhausted: 429, invalid_request: 400, disabled: 503
};

function corsHeaders(origin: string | null, env: Env): Record<string, string> {
  if (origin && allowedOrigins(env).includes(origin)) {
    return {
      "access-control-allow-origin": origin,
      "access-control-allow-headers": `content-type, ${HEADERS.accessCode}, ${HEADERS.installation}`,
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-max-age": "86400",
      vary: "Origin"
    };
  }
  return { vary: "Origin" };
}

function json(body: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...headers, "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
}

const fail = (code: ApiErrorCode, message: string, headers: Record<string, string>, status?: number) =>
  json({ code, message }, status ?? STATUS[code] ?? 400, headers);

/** Comparação em tempo constante (via hash SHA-256, que iguala os comprimentos). */
async function safeEqual(a: string, b: string): Promise<boolean> {
  const enc = new TextEncoder();
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b))
  ]);
  const va = new Uint8Array(ha), vb = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i]! ^ vb[i]!;
  return diff === 0;
}

async function hasValidAccess(env: Env, provided: string | null): Promise<boolean> {
  const codes = csv(env.ACCESS_CODES);
  if (!codes.length) return true; // sem ACCESS_CODES: endpoint aberto (inseguro em produção)
  if (!provided) return false;
  let ok = false;
  for (const code of codes) ok = (await safeEqual(provided, code)) || ok;
  return ok;
}

async function readBody(request: Request): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) throw new GenError("invalid_request", "Pedido grande demais (limite de 64 KB).");
  const buf = await request.arrayBuffer();
  if (buf.byteLength > MAX_BODY_BYTES) throw new GenError("invalid_request", "Pedido grande demais (limite de 64 KB).");
  try {
    return JSON.parse(new TextDecoder().decode(buf));
  } catch {
    throw new GenError("invalid_request", "O corpo do pedido não é um JSON válido.");
  }
}

export async function handle(request: Request, env: Env, ctx: ExecutionContext, deps: Deps = {}): Promise<Response> {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  const originAllowed = !!origin && allowedOrigins(env).includes(origin);
  const cors = corsHeaders(origin, env);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (request.method === "OPTIONS") {
    return originAllowed ? new Response(null, { status: 204, headers: cors }) : new Response(null, { status: 403, headers: cors });
  }

  if (path === ENDPOINTS.health && request.method === "GET") {
    return json(
      { ok: true, aiEnabled: aiEnabled(env), webResearch: webResearchEnabled(env), models: { deep: modelDeep(env), fast: modelFast(env) } },
      200,
      cors
    );
  }

  const route = ROUTES[path];
  if (!route) return fail("invalid_request", "Rota não encontrada.", cors, 404);
  if (request.method !== "POST") return fail("invalid_request", "Método não permitido.", cors, 405);

  // Só /health aceita chamadas sem Origin; origens desconhecidas também são barradas.
  if (!originAllowed) return fail("unauthorized", "Origem não autorizada.", cors, 403);

  if (!(await hasValidAccess(env, request.headers.get(HEADERS.accessCode)))) {
    return fail("unauthorized", "Código de acesso ausente ou inválido.", cors);
  }
  const installation = request.headers.get(HEADERS.installation) ?? "";
  if (!UUID.test(installation)) return fail("invalid_request", "Identificação da instalação ausente ou inválida.", cors);
  if (!aiEnabled(env)) return fail("disabled", "A geração por IA está temporariamente desativada.", cors);

  let parsed: unknown;
  try {
    const raw = await readBody(request);
    const r = route.schema.safeParse(raw);
    if (!r.success) {
      const fields = [...new Set(r.error.issues.map((i) => i.path.join(".") || "(corpo)"))].slice(0, 6).join(", ");
      return fail("invalid_request", `Pedido inválido. Verifique os campos: ${fields}.`, cors);
    }
    parsed = r.data;
  } catch (e) {
    const g = toGenError(e);
    return fail(g.code, g.message, cors);
  }

  const limit = await checkAndCount(env, route.endpoint, installation.toLowerCase());
  if (!limit.ok) return fail(limit.code, limit.message, cors);

  const sse = createSse(cors);
  const usage: Usage = { outputTokens: 0 };
  const progress = createProgress((p) => sse.send("progress", p));
  const client = (deps.makeClient ?? ((e: Env) => new Anthropic({ apiKey: e.ANTHROPIC_API_KEY, maxRetries: 2 })))(env);

  ctx.waitUntil(
    (async () => {
      try {
        const result = await route.run({ client, env, usage, signal: sse.signal, onProgress: progress }, parsed as never);
        sse.send("result", result);
      } catch (e) {
        const g = toGenError(e);
        sse.send("error", { code: g.code, message: g.message });
      } finally {
        await addOutputTokens(env, usage.outputTokens).catch(() => {});
        await sse.close();
      }
    })()
  );
  return sse.response;
}

export default {
  fetch: (request: Request, env: Env, ctx: ExecutionContext) => handle(request, env, ctx)
} satisfies ExportedHandler<Env>;
