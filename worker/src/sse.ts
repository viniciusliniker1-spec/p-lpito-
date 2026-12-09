const encoder = new TextEncoder();

export interface SseChannel {
  response: Response;
  /** Aborta quando o cliente desconecta (para interromper a geração). */
  signal: AbortSignal;
  send(event: string, data: unknown): void;
  close(): Promise<void>;
}

export function createSse(headers: Record<string, string>, pingMs = 15_000): SseChannel {
  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const writer = writable.getWriter();
  const controller = new AbortController();
  let chain: Promise<void> = Promise.resolve();
  let closed = false;

  const write = (text: string) => {
    if (closed) return;
    chain = chain.then(() => writer.write(encoder.encode(text))).catch(() => {
      closed = true;
      controller.abort();
    });
  };

  const timer = setInterval(() => write(": ping\n\n"), pingMs);

  return {
    signal: controller.signal,
    send(event, data) {
      write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    },
    async close() {
      clearInterval(timer);
      await chain;
      if (!closed) {
        closed = true;
        await writer.close().catch(() => {});
      }
    },
    response: new Response(readable, {
      status: 200,
      headers: {
        ...headers,
        "content-type": "text/event-stream; charset=utf-8",
        "cache-control": "no-cache, no-transform",
        "x-accel-buffering": "no"
      }
    })
  };
}

/** Emite progresso no máximo a cada `minMs`; mudança de estágio passa imediatamente. */
export function createProgress(
  emit: (p: { stage: "pesquisando" | "pensando" | "escrevendo"; chars: number }) => void,
  minMs = 400,
  now: () => number = Date.now
) {
  let last = -Infinity;
  let lastStage = "";
  return (stage: "pesquisando" | "pensando" | "escrevendo", chars: number) => {
    const t = now();
    if (stage !== lastStage || t - last >= minMs) {
      lastStage = stage;
      last = t;
      emit({ stage, chars });
    }
  };
}
