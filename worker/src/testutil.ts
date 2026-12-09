import type Anthropic from "@anthropic-ai/sdk";
import type { Env } from "./env";

export class FakeKV {
  store = new Map<string, string>();
  async get(k: string) { return this.store.get(k) ?? null; }
  async put(k: string, v: string) { this.store.set(k, v); }
}

export const INSTALL = "123e4567-e89b-42d3-a456-426614174000";
export const ORIGIN = "http://localhost:5173";

export function makeEnv(over: Partial<Env> = {}): Env & { USAGE: FakeKV & KVNamespace } {
  return { ANTHROPIC_API_KEY: "test", USAGE: new FakeKV() as never, ...over } as never;
}

export interface FakeMsg {
  stop_reason?: string;
  text?: string;
  content?: unknown[];
  output_tokens?: number;
  thinking?: string;
}

/** Cliente falso: cada chamada a beta.messages.stream consome a próxima resposta da fila. */
export function fakeClient(queue: FakeMsg[]) {
  const calls: Record<string, unknown>[] = [];
  const client = {
    beta: {
      messages: {
        stream(params: Record<string, unknown>) {
          calls.push(params);
          const m = queue.shift() ?? { text: "{}" };
          const handlers: Record<string, ((...a: never[]) => void)[]> = {};
          return {
            on(ev: string, cb: (...a: never[]) => void) { (handlers[ev] ??= []).push(cb); },
            async finalMessage() {
              if (m.thinking) handlers.thinking?.forEach((cb) => (cb as (d: string, s: string) => void)(m.thinking!, m.thinking!));
              if (m.text) handlers.text?.forEach((cb) => (cb as (d: string, s: string) => void)(m.text!, m.text!));
              return {
                stop_reason: m.stop_reason ?? "end_turn",
                content: m.content ?? [{ type: "text", text: m.text ?? "" }],
                usage: { output_tokens: m.output_tokens ?? 100 }
              };
            }
          };
        }
      }
    }
  };
  return { client: client as unknown as Anthropic, calls };
}

export const ctxOf = () => {
  const promises: Promise<unknown>[] = [];
  return { ctx: { waitUntil: (p: Promise<unknown>) => void promises.push(p), passThroughOnException() {} } as unknown as ExecutionContext, done: () => Promise.all(promises) };
};

export function parseSse(text: string) {
  return text.split("\n\n").filter((b) => b.startsWith("event:")).map((b) => {
    const [e, d] = b.split("\n");
    return { event: e!.slice(7), data: JSON.parse(d!.slice(6)) };
  });
}
