# Púlpito

PWA para pregadores e estudiosos da Bíblia. Propõe temas, faz pesquisa exegética (línguas originais, costumes, história da interpretação) e organiza pregações expositivas completas, além de estudos aprofundados de versículos. Identidade teológica arminiano-wesleyana. Pensado para uso no celular.

> **Aviso pastoral:** o Púlpito é uma ferramenta de preparo. Confira o texto, ore e pregue com sua própria voz. A IA pode errar; todo achado lexical ou cultural vem com um selo de confiança (consenso, provável, debatido) para você avaliar.

## Recursos

- **Nova pregação**: passagem, público, ocasião, duração, estilo e profundidade → dossiê exegético → sermão completo.
- **Propor temas**: por livro, calendário, necessidade, série ou ideia livre.
- **Estudo de versículo**: palavras originais, gramática, contexto, leituras ao longo da história, perspectiva wesleyana, aplicações.
- **Bíblia** Almeida 1819 (domínio público, Midvash Bible Data), com cache offline; toque nos versículos para estudar ou pregar.
- **Biblioteca** no próprio aparelho (IndexedDB), com busca, favoritos e backup em JSON.
- **Modo Púlpito**: tela cheia, fonte grande, tema escuro, cronômetro.
- Instalável (PWA), tema claro/escuro, tamanho de leitura ajustável.

## Como rodar localmente

```bash
npm install
cp .env.example .env        # ajuste VITE_PULPITO_API_URL (ou configure em Ajustes, dentro do app)
npm run dev                 # http://localhost:5173
npm test                    # testes (vitest)
npm run build               # gera dist/
```

O backend (Cloudflare Worker) é opcional para ler a Bíblia e navegar; a geração com IA exige o Worker no ar.

## Como publicar

1. **Worker (API)**: siga [`worker/README.md`](worker/README.md) (secrets, KV, deploy).
2. **PWA (GitHub Pages)**: em *Settings → Pages*, escolha **GitHub Actions** como fonte. Em *Settings → Secrets and variables → Actions → Variables*, crie `PULPITO_API_URL` com a URL pública do Worker (sem barra final). Todo push na `main` roda testes, build e publicação (`.github/workflows/deploy-pages.yml`). O app usa `HashRouter` e `base: "./"`, então funciona em subcaminhos do Pages sem configuração extra.
3. No app, em **Ajustes**, informe o código de acesso (se o Worker exigir um) e use *Testar conexão*.

## Estrutura

```
shared/            contratos Zod compartilhados (PWA e Worker)
worker/            Cloudflare Worker (prompts, validação, SSE, limites)
src/app/           shell, rotas, navegação, preferências (tema, tamanho do texto)
src/services/      api.ts (SSE + erros), bible.ts (Almeida, referências), sse.ts
src/storage/       library.ts (IndexedDB, backup)
src/features/      home, bible, library, settings, themes, sermon, study
src/components/    componentes compartilhados de conteúdo
src/styles/        tokens.css (design tokens) e app.css (base e componentes)
public/            manifest, ícones, service worker (sw.js)
```

Detalhes de arquitetura, rotas e propriedade dos arquivos: [`ARCHITECTURE.md`](ARCHITECTURE.md).

## Privacidade

Sermões e estudos ficam somente no aparelho. A chave do Claude existe apenas como secret do Worker; nenhuma conversa é armazenada no servidor.
