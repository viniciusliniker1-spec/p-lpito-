import { describe, expect, it, vi } from "vitest";
import { ENDPOINTS, ExegesisResponse, SermonResponse, StudyResponse, ThemesResponse } from "../../shared/contracts";
import { BASE_SYSTEM } from "../../shared/prompts";
import { sampleExegesis, sampleSermon, sampleSermonRequest, sampleStudy, sampleStudyRequest } from "../components/__fixtures__/sample";
import { buildArtifactPrompt, generateWithSample, mapSampleError, normalizeToSchema } from "./artifactPrompt";
import { PulpitoApiError } from "./api";
import type { Sample } from "./claudeRuntime";

const sermonBody = { request: sampleSermonRequest, exegesis: sampleExegesis };

describe("buildArtifactPrompt", () => {
  it("monta BASE_SYSTEM + tarefa + schema de saída", () => {
    const { prompt, effort } = buildArtifactPrompt(ENDPOINTS.sermon, sermonBody);
    expect(prompt.startsWith(BASE_SYSTEM + "\n\n---\n\n")).toBe(true);
    expect(prompt).toContain("Escreva a pregação expositiva completa de Lucas 15.11-32");
    expect(prompt).toContain("## Formato obrigatório da resposta");
    expect(prompt).not.toContain("$schema");
    expect(effort).toBe("high");
    const json = prompt.slice(prompt.indexOf("este JSON Schema") + "este JSON Schema (todas as chaves obrigatórias; use \"\" ou [] quando não se aplicar):\n".length);
    expect(JSON.parse(json).type).toBe("object");
    expect(json).not.toContain("\n");
  });
  it("usa effort medium nos temas", () => {
    expect(buildArtifactPrompt(ENDPOINTS.themes, { mode: "livre", input: "graça" }).effort).toBe("medium");
  });
  it("prompt do sermão fica bem abaixo de 256 KiB", () => {
    const { prompt } = buildArtifactPrompt(ENDPOINTS.sermon, sermonBody);
    expect(new TextEncoder().encode(prompt).length).toBeLessThan(100 * 1024);
  });
  it("valida o corpo", () => {
    expect(() => buildArtifactPrompt(ENDPOINTS.exegesis, { passage: "" })).toThrow();
  });
});

function fake(value: unknown, texts: string[] = ["{", "{\"a\":1}"]): Sample {
  return { json: vi.fn(async (_p, o) => { texts.forEach((t) => o?.onText?.({ text: t, delta: t })); return value; }) };
}

describe("generateWithSample", () => {
  it("emite progresso, chama com modelo/effort e valida", async () => {
    const sample = fake(sampleStudy);
    const events: unknown[] = [];
    const out = await generateWithSample(sample, ENDPOINTS.study, sampleStudyRequest, StudyResponse, { onProgress: (e) => events.push(e) });
    expect(out.reference).toBe(sampleStudy.reference);
    expect(events[0]).toEqual({ stage: "pensando", chars: 0 });
    expect(events[1]).toEqual({ stage: "escrevendo", chars: 1 });
    expect(events[2]).toEqual({ stage: "escrevendo", chars: 7 });
    const opts = (sample.json as ReturnType<typeof vi.fn>).mock.calls[0][1];
    expect(opts).toMatchObject({ model: "claude-sonnet-5-5", modelTier: "default", effort: "high", cache: false });
  });
  it("normaliza chaves ausentes", async () => {
    const { subtitle: _c, discussionQuestions: _d, ...partial } = sampleSermon;
    const out = await generateWithSample(fake(partial), ENDPOINTS.sermon, sermonBody, SermonResponse);
    expect(out.subtitle).toBe("");
    expect(out.discussionQuestions).toEqual([]);
  });
  it("falha com invalid_output quando não dá para normalizar", async () => {
    await expect(generateWithSample(fake({ proposals: [{ title: "a" }] }), ENDPOINTS.themes, { mode: "livre" }, ThemesResponse))
      .rejects.toMatchObject({ code: "invalid_output" });
  });
  it("mapeia erros do sample", async () => {
    const reject = (e: unknown): Sample => ({ json: async () => { throw e; } });
    const run = (e: unknown) => generateWithSample(reject(e), ENDPOINTS.exegesis, sampleSermonRequest, ExegesisResponse).catch((x) => x as PulpitoApiError);
    expect(await run({ code: "cancelled" })).toMatchObject({ code: "network", message: "Geração cancelada." });
    expect(await run({ code: "not_granted" })).toMatchObject({ code: "not_configured" });
    expect(await run({ code: "rate_limited", reason: "usage_limit" })).toMatchObject({ code: "rate_limited", message: expect.stringContaining("limite de uso") });
    expect(await run({ code: "refused" })).toMatchObject({ code: "refused" });
    expect(await run({ code: "invalid_json", text: "{" })).toMatchObject({ code: "truncated" });
    expect(await run({ code: "session_expired" })).toMatchObject({ code: "unauthorized" });
    expect(await run({ code: "upstream_error" })).toMatchObject({ code: "upstream" });
    expect(mapSampleError(new Error("x")).code).toBe("upstream");
  });
});

describe("normalizeToSchema", () => {
  it("preenche recursivamente", () => {
    const out = normalizeToSchema({ proposals: [{ title: "a" }] }, { type: "object", properties: { proposals: { type: "array", items: { type: "object", properties: { title: { type: "string" }, passage: { type: "string" }, list: { type: "array" } } } } } }) as { proposals: Record<string, unknown>[] };
    expect(out.proposals[0]).toEqual({ title: "a", passage: "", list: [] });
  });
});
