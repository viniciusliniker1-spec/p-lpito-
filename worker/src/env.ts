export interface Env {
  ANTHROPIC_API_KEY: string;
  ACCESS_CODES?: string;
  ALLOWED_ORIGINS?: string;
  AI_ENABLED?: string;
  WEB_RESEARCH_ENABLED?: string;
  MODEL_DEEP?: string;
  MODEL_FAST?: string;
  MAX_GENERATIONS_PER_DAY?: string;
  GLOBAL_DAILY_OUTPUT_TOKENS?: string;
  USAGE: KVNamespace;
}

export const DEFAULT_MODEL = "claude-sonnet-5-5";
export const DEFAULT_ORIGINS = ["http://localhost:5173", "http://localhost:4173"];

export const modelDeep = (env: Env) => env.MODEL_DEEP?.trim() || DEFAULT_MODEL;
export const modelFast = (env: Env) => env.MODEL_FAST?.trim() || DEFAULT_MODEL;

export function csv(value: string | undefined): string[] {
  return (value ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

export function allowedOrigins(env: Env): string[] {
  const list = csv(env.ALLOWED_ORIGINS);
  return list.length ? list : DEFAULT_ORIGINS;
}

export function intVar(value: string | undefined, fallback: number): number {
  const n = Number.parseInt(value ?? "", 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export const aiEnabled = (env: Env) => (env.AI_ENABLED ?? "true").trim().toLowerCase() !== "false";
export const webResearchEnabled = (env: Env) => (env.WEB_RESEARCH_ENABLED ?? "").trim() === "true";
