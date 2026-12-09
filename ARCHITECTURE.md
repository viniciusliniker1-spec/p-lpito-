# Púlpito — Arquitetura

PWA para pregadores: propõe temas, faz pesquisa exegética profunda (línguas originais, costumes, história da interpretação) e organiza pregações expositivas completas, além de estudos aprofundados de versículos. Identidade teológica arminiano-wesleyana.

## Visão geral

```
PWA (React 19 + Vite + TS, estática)          Cloudflare Worker (pulpito-api)
 ├─ Bíblia Almeida 1819 (Midvash, domínio      ├─ POST /v1/themes    → Claude (effort low)
 │  público), cache offline                    ├─ POST /v1/exegesis  → Claude (effort high) [+ pesquisa web opcional]
 ├─ Fluxo pregação: exegese → sermão           ├─ POST /v1/sermon    → Claude (effort high)
 ├─ Estudo de versículo                        ├─ POST /v1/study     → Claude (effort high) [+ pesquisa web opcional]
 ├─ Biblioteca (IndexedDB), Modo Púlpito       ├─ GET  /health
 └─ SSE: progress / result / error  ◄────────  └─ KV: limites diários; código de acesso; nenhuma conversa armazenada
```

- **Contratos**: `shared/contracts.ts` (Zod) é a fonte única. O Worker valida a entrada, pede structured output JSON ao Claude e valida a saída; a PWA valida o `result` de novo.
- **Prompts**: `worker/src/prompts.ts` — identidade doutrinária e método exegético. `BASE_SYSTEM` é estável (prefixo cacheado).
- **Pipeline da pregação** (orquestrado pela PWA): 1) `/v1/exegesis` produz o dossiê; 2) `/v1/sermon` recebe pedido + dossiê e escreve o sermão. O dossiê fica salvo com o sermão (aba "Pesquisa").
- **Chave da API do Claude** existe só como secret do Worker. Nunca no navegador.

## Propriedade dos arquivos (orquestração por agentes)

| Área | Dono | Arquivos |
|---|---|---|
| Contratos, prompts, tokens, esta doc | orquestração | `shared/`, `worker/src/prompts.ts`, `src/styles/tokens.css`, `ARCHITECTURE.md` |
| Backend | agente **worker** | `worker/**` (exceto prompts.ts), `.github/workflows/deploy-worker.yml` |
| Fundação da PWA | agente **app-core** | `index.html`, `public/**`, `src/main.tsx`, `src/app/**`, `src/services/**`, `src/storage/**`, `src/features/{bible,library,settings}/**`, `src/styles/app.css`, `src/features/home/**`, `.github/workflows/deploy-pages.yml` |
| Conteúdo e geração | agente **app-content** | `src/features/{themes,sermon,study}/**`, `src/components/**` |

Os arquivos em `src/services/api.ts`, `src/services/bible.ts`, `src/storage/library.ts` e os stubs de páginas definem **assinaturas fixas**. Não mudar assinaturas sem a orquestração.

## Rotas

| Rota | Página | Dono |
|---|---|---|
| `/` | Início: ações principais + recentes | app-core |
| `/temas` | Propor temas (modos: livre, livro, calendário, necessidade, série) | app-content |
| `/pregacao/nova?passagem=&tema=` | Assistente de nova pregação (passagem, público, ocasião, duração, estilo, profundidade, notas) | app-content |
| `/pregacao/:id` | Pregação salva: abas Sermão · Pesquisa · Notas | app-content |
| `/pregacao/:id/pulpito` | Modo Púlpito: tela cheia, fonte grande, tema escuro, cronômetro, wake lock | app-content |
| `/estudo/novo?ref=` | Novo estudo de versículo | app-content |
| `/estudo/:id` | Estudo salvo | app-content |
| `/biblia/:livro?/:capitulo?` | Leitor; tocar versículos seleciona → "Estudar" / "Pregar este trecho" | app-core |
| `/biblioteca` | Pregações, estudos e temas salvos; busca, favoritos, excluir, exportar backup | app-core |
| `/ajustes` | URL da API (opcional), código de acesso, tema claro/escuro, tamanho da fonte | app-core |

Use `HashRouter` (hospedagem estática sem rewrite).

## Direção visual

Editorial e sóbrio, como uma boa Bíblia de estudo: papel quente, tinta azul-noite, acentos vinho e ouro. Serifa (Literata) para o texto pregado e bíblico; sans (Inter) para a interface; fonte própria para hebraico/grego (com `dir="rtl"` no hebraico). Sem gradientes chamativos, sem emojis como ícones, sem "cara de IA". Mobile-first (pregadores usam no celular), alvo de toque ≥ 44px, contraste AA, foco visível. Tokens em `src/styles/tokens.css`.

Selos de confiança (`consenso` / `provável` / `debatido`) aparecem em todo achado lexical ou cultural: é a promessa de honestidade do app.

## Custos e proteção

Modelo padrão `claude-sonnet-5-5` (configurável por `MODEL_DEEP` / `MODEL_FAST`). Proteções: código de acesso (`ACCESS_CODES`, secret), limite diário por instalação, teto global diário de tokens, `AI_ENABLED` como chave geral, CORS restrito, entradas limitadas pelo Zod.
