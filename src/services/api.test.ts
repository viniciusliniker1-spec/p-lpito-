import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { consumeStream, friendlyError, PulpitoApiError } from "./api";
import { parseSse } from "./sse";

function streamOf(chunks: string[]): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const c of chunks) controller.enqueue(enc.encode(c));
      controller.close();
    }
  });
}

async function collect(chunks: string[]) {
  const out = [];
  for await (const m of parseSse(streamOf(chunks))) out.push(m);
  return out;
}

describe("parseSse", () => {
  it("separa eventos por linha em branco e ignora comentários", async () => {
    const out = await collect([": ping\n\nevent: progress\ndata: {\"a\":1}\n\nevent: result\ndata: {\"b\":2}\n\n"]);
    expect(out).toEqual([
      { event: "progress", data: '{"a":1}' },
      { event: "result", data: '{"b":2}' }
    ]);
  });

  it("junta eventos partidos entre chunks (inclusive no meio de uma palavra e de CRLF)", async () => {
    const out = await collect(["eve", "nt: prog", "ress\r", "\ndata: {\"x\":", "1}\r\n\r", "\nevent: result\ndata: 2\n", "\n"]);
    expect(out).toEqual([
      { event: "progress", data: '{"x":1}' },
      { event: "result", data: "2" }
    ]);
  });

  it("não quebra caracteres multibyte partidos entre chunks", async () => {
    const bytes = new TextEncoder().encode("event: result\ndata: \"graça\"\n\n");
    const cut = bytes.indexOf(0xc3) + 1;
    const stream = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(bytes.slice(0, cut));
        c.enqueue(bytes.slice(cut));
        c.close();
      }
    });
    const out = [];
    for await (const m of parseSse(stream)) out.push(m);
    expect(out[0].data).toBe('"graça"');
  });

  it("junta várias linhas data e despreza evento sem dados", async () => {
    const out = await collect(["event: x\n\ndata: a\ndata: b\n\n"]);
    expect(out).toEqual([{ event: "message", data: "a\nb" }]);
  });
});

describe("consumeStream", () => {
  const schema = z.object({ ok: z.boolean() });

  it("chama onProgress e resolve com o resultado validado", async () => {
    const onProgress = vi.fn();
    const result = await consumeStream(
      streamOf([
        'event: progress\ndata: {"stage":"pensando","chars":10}\n\n',
        'event: progress\ndata: {"stage":"inventado","chars":1}\n\n',
        'event: result\ndata: {"ok":true}\n\n'
      ]),
      schema,
      { onProgress }
    );
    expect(result).toEqual({ ok: true });
    expect(onProgress).toHaveBeenCalledTimes(1);
    expect(onProgress).toHaveBeenCalledWith({ stage: "pensando", chars: 10 });
  });

  it("lança PulpitoApiError em evento error", async () => {
    const p = consumeStream(streamOf(['event: error\ndata: {"code":"rate_limited","message":"x"}\n\n']), schema);
    await expect(p).rejects.toMatchObject({ code: "rate_limited" });
  });

  it("erro de rede quando termina sem result", async () => {
    await expect(consumeStream(streamOf(['event: progress\ndata: {"stage":"pensando","chars":1}\n\n']), schema)).rejects.toMatchObject({ code: "network" });
  });

  it("invalid_output quando o result não valida", async () => {
    await expect(consumeStream(streamOf(['event: result\ndata: {"ok":"não"}\n\n']), schema)).rejects.toMatchObject({ code: "invalid_output" });
  });
});

describe("friendlyError", () => {
  it("traduz códigos", () => {
    expect(friendlyError(new PulpitoApiError("unauthorized", "x"))).toBe("Código de acesso inválido. Confira em Ajustes.");
    expect(friendlyError(new PulpitoApiError("not_configured", "x"))).toBe("Configure o endereço da API em Ajustes.");
    expect(friendlyError(new Error("?"))).toMatch(/Algo deu errado/);
  });
});
