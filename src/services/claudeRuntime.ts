/**
 * Runtime de artefatos do claude.ai: window.claude.use(nome) devolve uma Promise
 * do namespace da capacidade, ou null quando indisponível. Tipos mínimos.
 */
export interface SampleError { code?: string; reason?: string; message?: string; text?: string }

export interface SampleOptions {
  onText?: (event: { text: string; delta: string }) => void;
  signal?: AbortSignal;
  model?: string;
  effort?: "low" | "medium" | "high" | "xhigh" | "max";
  modelTier?: string;
  cache?: boolean;
}
export interface Sample { json(prompt: string, options?: SampleOptions): Promise<unknown> }

export interface DbSnapshot { id?: string; exists: boolean; data(): unknown }
export interface DbDoc {
  get(): Promise<DbSnapshot>;
  set(value: unknown): Promise<unknown>;
  update(patch: unknown): Promise<unknown>;
  delete(): Promise<unknown>;
}
export interface DbCollection {
  doc(id: string): DbDoc;
  get(): Promise<{ docs: DbSnapshot[] }>;
  orderBy?(field: string, direction?: "asc" | "desc"): { get(): Promise<{ docs: DbSnapshot[] }> };
}
export interface Db { collection(path: string): DbCollection }
export interface ClaudeUser { id(): Promise<string> }

declare global {
  interface Window {
    claude?: { use?: (name: string) => Promise<unknown> };
  }
}

const cache = new Map<string, Promise<unknown>>();

function resolve<T>(name: string): Promise<T | null> {
  let p = cache.get(name);
  if (!p) {
    try {
      p = typeof window !== "undefined" && typeof window.claude?.use === "function"
        ? Promise.resolve(window.claude.use(name)).then((v) => v ?? null, () => null)
        : Promise.resolve(null);
    } catch {
      p = Promise.resolve(null);
    }
    cache.set(name, p);
  }
  return p as Promise<T | null>;
}

export const getSample = () => resolve<Sample>("sample");
export const getDb = () => resolve<Db>("db");
export const getUser = () => resolve<ClaudeUser>("user");

/** Apenas para testes. */
export function __resetClaudeRuntime(): void { cache.clear(); }
