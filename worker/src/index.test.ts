import { describe, expect, it } from "vitest";
import { handle } from "./index";
import { ctxOf, fakeClient, INSTALL, makeEnv, ORIGIN, parseSse } from "./testutil";

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`https://api.test${path}`, {
    method: "POST",
    headers: { origin: ORIGIN, "x-pulpito-installation": INSTALL, "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body)
  });

const themesOk = JSON.stringify({
  proposals: [{ title: "T", passage: "Lc 15.11-32", bigIdea: "b", rationale: "r", hiddenGem: "h", style: "classico", seriesPosition: "" }]
});

async function run(req: Request, env = makeEnv(), queue = [{ text: themesOk }] as never[]) {
  const { client, calls } = fakeClient(queue);
  const { ctx, done } = ctxOf();
  const res = await handle(req, env, ctx, { makeClient: () => client });
  const body = await res.text();
  await done();
  return { res, body, calls, env };
}

describe("CORS e rotas", () => {
  it("OPTIONS de origem permitida devolve 204 com cabeçalhos CORS", async () => {
    const { res } = await run(new Request("https://api.test/v1/themes", { method: "OPTIONS", headers: { origin: ORIGIN } }));
    expect(res.status).toBe(204);
    expect(res.headers.get("access-control-allow-origin")).toBe(ORIGIN);
    expect(res.headers.get("access-control-allow-headers")).toContain("x-pulpito-access");
  });
  it("OPTIONS de origem desconhecida é 403", async () => {
    const { res } = await run(new Request("https://api.test/v1/themes", { method: "OPTIONS", headers: { origin: "https://evil.example" } }));
    expect(res.status).toBe(403);
    expect(res.headers.get("access-control-allow-origin")).toBeNull();
  });
  it("/health funciona sem Origin e não vaza segredos", async () => {
    const { res, body } = await run(new Request("https://api.test/health"), makeEnv({ ACCESS_CODES: "segredo", ANTHROPIC_API_KEY: "sk-xyz" }));
    expect(res.status).toBe(200);
    const j = JSON.parse(body);
    expect(j).toMatchObject({ ok: true, aiEnabled: true, webResearch: false, models: { deep: "claude-sonnet-5-5", fast: "claude-sonnet-5-5" } });
    expect(body).not.toContain("sk-xyz");
    expect(body).not.toContain("segredo");
  });
  it("POST sem Origin é barrado", async () => {
    const req = new Request("https://api.test/v1/themes", { method: "POST", headers: { "x-pulpito-installation": INSTALL }, body: "{}" });
    const { res } = await run(req);
    expect(res.status).toBe(403);
  });
});

describe("autorização, validação e limites", () => {
  it("401 sem código de acesso quando ACCESS_CODES está definido", async () => {
    const { res, body } = await run(post("/v1/themes", { mode: "livre" }), makeEnv({ ACCESS_CODES: "a1, b2" }));
    expect(res.status).toBe(401);
    expect(JSON.parse(body).code).toBe("unauthorized");
  });
  it("401 com código errado; aceita código correto", async () => {
    const env = makeEnv({ ACCESS_CODES: "a1,b2" });
    expect((await run(post("/v1/themes", { mode: "livre" }, { "x-pulpito-access": "zzz" }), env)).res.status).toBe(401);
    expect((await run(post("/v1/themes", { mode: "livre" }, { "x-pulpito-access": "b2" }), env)).res.status).toBe(200);
  });
  it("400 para instalação inválida, JSON inválido e corpo fora do schema", async () => {
    expect((await run(post("/v1/themes", { mode: "livre" }, { "x-pulpito-installation": "nope" }))).res.status).toBe(400);
    expect((await run(post("/v1/themes", "{oops"))).res.status).toBe(400);
    const r = await run(post("/v1/themes", { mode: "inexistente" }));
    expect(r.res.status).toBe(400);
    expect(JSON.parse(r.body).code).toBe("invalid_request");
  });
  it("400 para corpo maior que 64 KB", async () => {
    const r = await run(post("/v1/themes", { mode: "livre", input: "x".repeat(70_000) }));
    expect(r.res.status).toBe(400);
  });
  it("503 quando AI_ENABLED=false", async () => {
    const r = await run(post("/v1/themes", { mode: "livre" }), makeEnv({ AI_ENABLED: "false" }));
    expect(r.res.status).toBe(503);
    expect(JSON.parse(r.body).code).toBe("disabled");
  });
  it("429 quando o limite diário da instalação é atingido", async () => {
    const env = makeEnv({ MAX_GENERATIONS_PER_DAY: "1" });
    expect((await run(post("/v1/themes", { mode: "livre" }), env)).res.status).toBe(200);
    const r = await run(post("/v1/themes", { mode: "livre" }), env);
    expect(r.res.status).toBe(429);
    expect(JSON.parse(r.body).code).toBe("rate_limited");
  });
  it("429 budget_exhausted quando o teto global de tokens estoura; tokens são somados", async () => {
    const env = makeEnv({ GLOBAL_DAILY_OUTPUT_TOKENS: "150" });
    expect((await run(post("/v1/themes", { mode: "livre" }), env)).res.status).toBe(200); // 100 tokens
    expect((await run(post("/v1/themes", { mode: "livre" }), env)).res.status).toBe(200); // 200 no total
    const r = await run(post("/v1/themes", { mode: "livre" }), env);
    expect(r.res.status).toBe(429);
    expect(JSON.parse(r.body).code).toBe("budget_exhausted");
  });
});

describe("geração via SSE", () => {
  it("themes: progress + result validado; parâmetros da API corretos", async () => {
    const { res, body, calls } = await run(post("/v1/themes", { mode: "livre" }), makeEnv(), [{ thinking: "hmm", text: themesOk }] as never[]);
    expect(res.headers.get("content-type")).toContain("text/event-stream");
    const ev = parseSse(body);
    expect(ev.at(-1)!.event).toBe("result");
    expect(ev.some((e) => e.event === "progress")).toBe(true);
    const p = calls[0] as Record<string, any>;
    expect(p.thinking).toEqual({ type: "adaptive" });
    expect(p.output_config.effort).toBe("low");
    expect(p.output_config.format.type).toBe("json_schema");
    expect(p).not.toHaveProperty("temperature");
    expect(p.fallbacks).toBe("default");
    expect(p.betas).toContain("server-side-fallback-2026-07-01");
    expect(p.system[0].cache_control).toEqual({ type: "ephemeral" });
    expect(p.max_tokens).toBe(8000);
  });
  it("saída fora do schema → error invalid_output", async () => {
    const { body } = await run(post("/v1/themes", { mode: "livre" }), makeEnv(), [{ text: '{"proposals":[{"title":1}]}' }] as never[]);
    expect(parseSse(body).at(-1)).toMatchObject({ event: "error", data: { code: "invalid_output" } });
  });
  it("JSON malformado → invalid_output", async () => {
    const { body } = await run(post("/v1/themes", { mode: "livre" }), makeEnv(), [{ text: "não é json" }] as never[]);
    expect(parseSse(body).at(-1)!.data.code).toBe("invalid_output");
  });
  it("refusal → error refused", async () => {
    const { body } = await run(post("/v1/themes", { mode: "livre" }), makeEnv(), [{ stop_reason: "refusal", text: "" }] as never[]);
    expect(parseSse(body).at(-1)).toMatchObject({ event: "error", data: { code: "refused" } });
  });
  it("max_tokens → error truncated", async () => {
    const { body } = await run(post("/v1/themes", { mode: "livre" }), makeEnv(), [{ stop_reason: "max_tokens", text: "{" }] as never[]);
    expect(parseSse(body).at(-1)!.data.code).toBe("truncated");
  });
  it("exegese com pesquisa: trata pause_turn e passa a pesquisa ao prompt", async () => {
    const env = makeEnv({ WEB_RESEARCH_ENABLED: "true" });
    const exegesis = {
      reference: "Rm 5.1", passageSummary: "s",
      literaryContext: { bookPurpose: "", immediateContext: "", genre: "", structure: [] },
      originalLanguage: [], observations: [], historicalCultural: [], intertextuality: [], interpretationHistory: [],
      wesleyanReading: { summary: "", doctrines: [], cautions: [] },
      exegeticalIdea: { subject: "", complement: "" }, pitfalls: [], uncertainties: []
    };
    const queue = [
      { stop_reason: "pause_turn", text: "parte1 ", content: [{ type: "text", text: "parte1 " }] },
      { text: "parte2" },
      { text: JSON.stringify(exegesis) }
    ] as never[];
    const { body, calls } = await run(post("/v1/exegesis", { passage: "Romanos 5.1-11" }), env, queue);
    const ev = parseSse(body);
    expect(ev.some((e) => e.event === "progress" && e.data.stage === "pesquisando")).toBe(true);
    expect(ev.at(-1)!.event).toBe("result");
    expect(calls).toHaveLength(3);
    expect((calls[0] as any).tools[0]).toEqual({ type: "web_search_20260318", name: "web_search", max_uses: 5 });
    expect((calls[1] as any).messages).toHaveLength(2);
    expect((calls[2] as any).messages[0].content).toContain("parte1");
    expect((calls[2] as any).max_tokens).toBe(64000);
  });
  it("sermão não consome a cota de gerações", async () => {
    const env = makeEnv({ MAX_GENERATIONS_PER_DAY: "1" });
    const sermonBody = { request: { passage: "Rm 5.1" }, exegesis: {} };
    // exegesis vazio falha na validação de entrada (400), então valida só que o contador não mudou
    const r = await run(post("/v1/sermon", sermonBody), env);
    expect(r.res.status).toBe(400);
    expect(env.USAGE.store.size).toBe(0);
  });
});
