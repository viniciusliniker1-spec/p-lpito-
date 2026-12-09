import { intVar, type Env } from "./env";

export type Endpoint = "themes" | "exegesis" | "sermon" | "study";

/** A pregação conta uma vez (exegese); o sermão é a segunda metade e custa 0. */
export const GENERATION_COST: Record<Endpoint, number> = { themes: 1, exegesis: 1, sermon: 0, study: 1 };

const TTL = 2 * 24 * 60 * 60;

export const dayKey = (now = new Date()) => now.toISOString().slice(0, 10);

export type LimitResult =
  | { ok: true }
  | { ok: false; code: "rate_limited" | "budget_exhausted"; message: string };

/**
 * Confere limites e já contabiliza a geração da instalação.
 * KV não é atômico: sob concorrência extrema o limite pode ser excedido por poucas
 * requisições — aceitável para um teto de custo, não para cobrança.
 */
export async function checkAndCount(env: Env, endpoint: Endpoint, installation: string, now = new Date()): Promise<LimitResult> {
  const day = dayKey(now);
  const maxTokens = intVar(env.GLOBAL_DAILY_OUTPUT_TOKENS, 2_000_000);
  const used = Number.parseInt((await env.USAGE.get(`tokens:${day}`)) ?? "0", 10) || 0;
  if (used >= maxTokens) {
    return { ok: false, code: "budget_exhausted", message: "O limite diário de uso do serviço foi atingido. Tente novamente amanhã." };
  }
  const cost = GENERATION_COST[endpoint];
  if (cost > 0) {
    const max = intVar(env.MAX_GENERATIONS_PER_DAY, 20);
    const key = `gen:${day}:${installation}`;
    const count = Number.parseInt((await env.USAGE.get(key)) ?? "0", 10) || 0;
    if (count + cost > max) {
      return { ok: false, code: "rate_limited", message: `Limite diário de ${max} gerações atingido neste aparelho. Tente novamente amanhã.` };
    }
    await env.USAGE.put(key, String(count + cost), { expirationTtl: TTL });
  }
  return { ok: true };
}

export async function addOutputTokens(env: Env, tokens: number, now = new Date()): Promise<void> {
  if (!(tokens > 0)) return;
  const key = `tokens:${dayKey(now)}`;
  const used = Number.parseInt((await env.USAGE.get(key)) ?? "0", 10) || 0;
  await env.USAGE.put(key, String(used + Math.round(tokens)), { expirationTtl: TTL });
}
