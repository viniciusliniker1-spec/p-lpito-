# pulpito-api (Cloudflare Worker)

Backend do Púlpito: recebe os pedidos da PWA, chama a API do Claude (SDK oficial `@anthropic-ai/sdk`) e devolve o resultado por SSE. A chave da API existe **só aqui**, como secret.

| Rota | Função |
|---|---|
| `GET /health` | Estado do serviço (sem segredos) |
| `POST /v1/themes` | Propostas de tema (esforço baixo) |
| `POST /v1/exegesis` | Dossiê exegético (esforço alto; pesquisa web opcional) |
| `POST /v1/sermon` | Pregação a partir do dossiê |
| `POST /v1/study` | Estudo de versículo (pesquisa web opcional) |

Respostas de geração são `text/event-stream`: `progress` → `result` ou `error` (ver `shared/contracts.ts`). Erros de entrada, autorização e limite respondem JSON `{code, message}` com status 400/401/403/429/503 antes de abrir o stream.

## Configuração passo a passo

1. **Dependências**: `cd worker && npm install`.
2. **KV de uso**: `npx wrangler kv namespace create USAGE` e copie o `id` impresso.
   - Local/manual: troque `__KV_ID__` em `wrangler.toml` pelo id (não commite o id real se preferir mantê-lo privado).
   - Via GitHub Actions: guarde o id no secret `CLOUDFLARE_KV_NAMESPACE_ID` (o workflow o injeta num arquivo efêmero).
3. **Origens (CORS)**: em `wrangler.toml`, ajuste `ALLOWED_ORIGINS` com o endereço da PWA (ex.: `https://seuusuario.github.io`, sem barra final e sem caminho). `http://localhost:5173` e `http://localhost:4173` já vêm incluídos.
4. **Secrets**:
   ```
   npx wrangler secret put ANTHROPIC_API_KEY
   npx wrangler secret put ACCESS_CODES        # ex.: codigo1,codigo2
   ```
   > **Atenção:** se `ACCESS_CODES` não estiver definido, o endpoint fica **aberto** a qualquer um que chegue de uma origem permitida (e a conta paga o uso). Isso é inseguro em produção; sempre defina códigos de acesso. O limite diário por instalação e o teto global de tokens reduzem, mas não eliminam, o risco.
5. **Deploy**: `npx wrangler deploy`. Teste: `curl https://pulpito-api.<seu-subdominio>.workers.dev/health`.
6. **PWA**: configure a URL do Worker e o código de acesso no app (cabeçalho `x-pulpito-access`).

### Deploy automático (GitHub Actions)

`.github/workflows/deploy-worker.yml` roda a cada push em `main` que mexa em `worker/**` ou `shared/**` (e manualmente). Cadastre em *Settings → Secrets and variables → Actions*:

`CLOUDFLARE_API_TOKEN` (permissões: Workers Scripts:Edit, Workers KV Storage:Edit, Account Settings:Read), `CLOUDFLARE_ACCOUNT_ID`, `CLOUDFLARE_KV_NAMESPACE_ID`, `ANTHROPIC_API_KEY`, `ACCESS_CODES`.

O workflow instala, testa, faz o deploy, publica os secrets (sem imprimir valores) e faz um smoke test em `/health`.

## Variáveis (`wrangler.toml`, `[vars]`)

| Variável | Padrão | Significado |
|---|---|---|
| `AI_ENABLED` | `true` | `false` desliga a geração (503 `disabled`) |
| `WEB_RESEARCH_ENABLED` | `false` | Liga a pesquisa web (ferramenta server-side) em exegese e estudo; custa mais tokens e tempo |
| `MODEL_DEEP` / `MODEL_FAST` | `claude-sonnet-5-5` | Modelos. Troque por `claude-opus-5-5` para mais profundidade (cerca do dobro do custo) |
| `MAX_GENERATIONS_PER_DAY` | `20` | Gerações por instalação por dia UTC (temas = 1, exegese = 1, sermão = 0, estudo = 1; uma pregação completa conta 1) |
| `GLOBAL_DAILY_OUTPUT_TOKENS` | `2000000` | Teto global diário de tokens de saída (429 `budget_exhausted`) |
| `ALLOWED_ORIGINS` | localhost | Origens CORS, separadas por vírgula |

Secrets: `ANTHROPIC_API_KEY`, `ACCESS_CODES` (lista separada por vírgula). Cada pedido exige também `x-pulpito-installation` (UUID gerado pela PWA). Corpo máximo: 64 KB. Requisições sem `Origin` só são aceitas em `/health`.

## Custos aproximados

Preços por milhão de tokens (entrada / saída):

- `claude-opus-5-5`: US$ 4 / US$ 20.
- `claude-sonnet-5-5`: US$ 2 / US$ 10 (cerca de metade).

Uma pregação completa (exegese + sermão) gera em torno de **15 a 30 mil tokens de saída**, o que dá aproximadamente **US$ 0,30 a 0,60** com Opus 5.5 (mais a entrada, pequena graças ao prompt caching do prompt-base) e a metade com Sonnet 5.5. Temas e estudos custam bem menos. O teto padrão de 2 milhões de tokens de saída por dia equivale a no máximo ~US$ 40/dia com Opus 5.5 (US$ 20/dia com Sonnet); reduza `GLOBAL_DAILY_OUTPUT_TOKENS` para um orçamento menor.

## Desenvolvimento

```
npm test            # vitest (SDK mockado; nenhuma chamada real)
npm run typecheck   # tsc --noEmit
npx wrangler dev    # local; defina ANTHROPIC_API_KEY em .dev.vars
npx wrangler deploy --dry-run --outdir /tmp/dry   # só compila
```

Notas técnicas:
- O Worker usa `client.beta.messages.stream` com `fallbacks: "default"` (fallback de servidor quando o modelo recusa) e `thinking: {type: "adaptive"}`, `output_config` com `effort` e `format` JSON Schema gerado do Zod (`z.toJSONSchema`, draft-7, pós-processado: `additionalProperties:false`, `required` completo, sem palavras-chave não suportadas).
- `wrangler.toml` tem `[alias] zod = "./node_modules/zod"` e o `tsconfig.json` um `paths` equivalente, para que `shared/contracts.ts` (na raiz) use a mesma instância do Zod do Worker e o bundle não leve duas cópias.
- Os contadores em KV não são atômicos: sob concorrência pode haver pequeno excesso sobre o limite. Nenhuma pregação é armazenada; só contadores com TTL de 2 dias.
