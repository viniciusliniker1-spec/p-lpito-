/**
 * Contratos compartilhados entre a PWA (src/) e o Worker (worker/).
 * Fonte única da verdade: qualquer mudança aqui vale para os dois lados.
 *
 * Regras de esquema (compatibilidade com structured outputs da API do Claude):
 * - nada de .min/.max/.length/regex em strings ou arrays nos esquemas de SAÍDA da IA;
 * - campos opcionais da IA são modelados como obrigatórios com valor vazio ("" ou []),
 *   porque structured outputs exige `required` em todas as propriedades;
 * - enums curtos e estáveis (o app depende deles para rótulos e cores).
 */
import { z } from "zod";

/* ───────────────────────── Enums ───────────────────────── */

export const Confidence = z.enum(["consenso", "provavel", "debatido"]);
export type Confidence = z.infer<typeof Confidence>;

export const Audience = z.enum([
  "congregacao",
  "jovens",
  "adolescentes",
  "lideranca",
  "evangelistico",
  "celula",
  "criancas"
]);
export type Audience = z.infer<typeof Audience>;

export const SermonStyle = z.enum([
  "classico",          // proposição + pontos derivados do texto
  "versiculo",         // versículo a versículo (homilia expositiva)
  "narrativo",         // narrativas: cenas e enredo
  "problema-solucao"   // tensão do texto → resolução no texto
]);
export type SermonStyle = z.infer<typeof SermonStyle>;

export const Depth = z.enum(["essencial", "aprofundado"]);
export type Depth = z.infer<typeof Depth>;

export const ThemeMode = z.enum(["livre", "livro", "calendario", "necessidade", "serie"]);
export type ThemeMode = z.infer<typeof ThemeMode>;

export const OriginalLanguage = z.enum(["hebraico", "aramaico", "grego"]);

/* ───────────────────── Blocos reutilizáveis ───────────────────── */

/** Termo do original: o coração dos "significados escondidos", sempre com evidência. */
export const OriginalTerm = z.object({
  verse: z.string(),                 // "Jo 3.16" ou "v. 16"
  term: z.string(),                  // escrita original: ἀγαπάω / חֶסֶד
  transliteration: z.string(),       // agapaō / hesed
  language: OriginalLanguage,
  strong: z.string(),                // "G25" / "H2617" ou "" se incerto
  morphology: z.string(),            // "verbo, aoristo indicativo ativo, 3ª sing." ou ""
  lexicalRange: z.string(),          // campo semântico do termo
  contextualMeaning: z.string(),     // o que significa AQUI
  insight: z.string(),               // o que o leitor de português perde / nuance escondida
  confidence: Confidence
});
export type OriginalTerm = z.infer<typeof OriginalTerm>;

/** Costumes, geografia, história, instituições do mundo bíblico. */
export const CulturalNote = z.object({
  topic: z.string(),
  explanation: z.string(),
  relevance: z.string(),             // como isso ilumina o texto
  sources: z.array(z.string()),      // fontes primárias/secundárias citáveis (sem inventar páginas)
  confidence: Confidence
});
export type CulturalNote = z.infer<typeof CulturalNote>;

export const Observation = z.object({
  verse: z.string(),
  observation: z.string()            // gramática, sintaxe, repetições, conectivos, quiasmos
});

export const CrossReference = z.object({
  reference: z.string(),
  connection: z.string()
});
export type CrossReference = z.infer<typeof CrossReference>;

export const InterpretationView = z.object({
  tradition: z.string(),             // "Patrística — João Crisóstomo", "João Wesley — Notas Explicativas"...
  view: z.string(),
  assessment: z.string()             // avaliação crítica à luz do texto e da teologia wesleyana
});
export type InterpretationView = z.infer<typeof InterpretationView>;

export const DoctrineNote = z.object({
  doctrine: z.string(),              // "Graça preveniente", "Santificação inteira"...
  explanation: z.string()
});
export type DoctrineNote = z.infer<typeof DoctrineNote>;

export const SourceRef = z.object({
  title: z.string(),
  author: z.string(),
  note: z.string()                   // por que consultar; nunca citação literal inventada
});
export type SourceRef = z.infer<typeof SourceRef>;

/* ───────────────────── 1. Propostas de tema ───────────────────── */

export const ThemesRequest = z.object({
  mode: ThemeMode,
  input: z.string().max(500).default(""),   // livro, ocasião, necessidade, ideia livre
  audience: Audience.default("congregacao"),
  count: z.number().int().min(3).max(8).default(6)
});
export type ThemesRequest = z.infer<typeof ThemesRequest>;

export const ThemeProposal = z.object({
  title: z.string(),
  passage: z.string(),               // "Lucas 15.11-32"
  bigIdea: z.string(),               // ideia central em uma frase
  rationale: z.string(),             // por que este texto/tema agora
  hiddenGem: z.string(),             // um achado do original/cultura que torna o texto vivo
  style: SermonStyle,
  seriesPosition: z.string()         // "Parte 2 de 5" ou ""
});
export type ThemeProposal = z.infer<typeof ThemeProposal>;

export const ThemesResponse = z.object({
  proposals: z.array(ThemeProposal)
});
export type ThemesResponse = z.infer<typeof ThemesResponse>;

/* ───────────────────── 2. Dossiê exegético ───────────────────── */

export const SermonRequest = z.object({
  passage: z.string().min(2).max(120),            // "Romanos 5.1-11"
  passageText: z.string().max(12000).default(""), // texto Almeida 1819 carregado no app
  theme: z.string().max(300).default(""),
  audience: Audience.default("congregacao"),
  occasion: z.string().max(200).default(""),      // "Santa Ceia", "Culto de domingo"...
  durationMinutes: z.number().int().min(10).max(90).default(35),
  depth: Depth.default("aprofundado"),
  style: SermonStyle.default("classico"),
  notes: z.string().max(3000).default("")         // anotações do pregador
});
export type SermonRequest = z.infer<typeof SermonRequest>;

export const ExegesisResponse = z.object({
  reference: z.string(),
  passageSummary: z.string(),
  literaryContext: z.object({
    bookPurpose: z.string(),
    immediateContext: z.string(),
    genre: z.string(),
    structure: z.array(z.object({ range: z.string(), label: z.string() }))
  }),
  originalLanguage: z.array(OriginalTerm),
  observations: z.array(Observation),
  historicalCultural: z.array(CulturalNote),
  intertextuality: z.array(CrossReference),
  interpretationHistory: z.array(InterpretationView),
  wesleyanReading: z.object({
    summary: z.string(),
    doctrines: z.array(DoctrineNote),
    cautions: z.array(z.string())
  }),
  exegeticalIdea: z.object({
    subject: z.string(),             // do que o autor está falando?
    complement: z.string()           // o que ele diz sobre isso?
  }),
  pitfalls: z.array(z.string()),     // eisegeses e usos errados comuns
  uncertainties: z.array(z.string()) // o que é debatido ou não se sabe
});
export type ExegesisResponse = z.infer<typeof ExegesisResponse>;

/* ───────────────────── 3. Pregação ───────────────────── */

export const SermonGenerateRequest = z.object({
  request: SermonRequest,
  exegesis: ExegesisResponse
});
export type SermonGenerateRequest = z.infer<typeof SermonGenerateRequest>;

export const SermonPoint = z.object({
  heading: z.string(),               // frase-ponto derivada do texto
  verses: z.string(),                // "v. 1-3"
  explanation: z.string(),           // exposição (parágrafos separados por \n\n)
  originalInsight: z.string(),       // achado do original usado neste ponto, ou ""
  culturalInsight: z.string(),       // costume/contexto usado neste ponto, ou ""
  illustration: z.string(),
  applications: z.array(z.string()),
  crossReferences: z.array(z.string()),
  transition: z.string()
});
export type SermonPoint = z.infer<typeof SermonPoint>;

export const SermonResponse = z.object({
  title: z.string(),
  subtitle: z.string(),
  reference: z.string(),
  bigIdea: z.string(),               // ideia homilética memorável
  proposition: z.string(),
  purpose: z.string(),               // o que o ouvinte deve crer/fazer
  estimatedMinutes: z.number(),
  introduction: z.object({
    hook: z.string(),
    context: z.string(),
    transitionToText: z.string()
  }),
  readingNote: z.string(),           // como ler o texto em voz alta / o que destacar
  points: z.array(SermonPoint),
  conclusion: z.object({
    summary: z.string(),
    appeal: z.string(),              // apelo: resposta à graça (conversão, consagração, santidade)
    closingPrayer: z.string()
  }),
  doctrinalNotes: z.array(DoctrineNote),
  discussionQuestions: z.array(z.string()),
  sources: z.array(SourceRef)
});
export type SermonResponse = z.infer<typeof SermonResponse>;

/* ───────────────────── 4. Estudo de versículo ───────────────────── */

export const StudyRequest = z.object({
  reference: z.string().min(2).max(80),      // "João 3.16"
  verseText: z.string().max(4000).default(""),
  contextText: z.string().max(8000).default(""), // versículos ao redor, para contexto
  focus: z.string().max(300).default("")     // pergunta específica do usuário
});
export type StudyRequest = z.infer<typeof StudyRequest>;

export const StudyResponse = z.object({
  reference: z.string(),
  summary: z.string(),
  wordStudy: z.array(OriginalTerm),
  grammarSyntax: z.array(z.string()),
  literaryContext: z.string(),
  historicalCultural: z.array(CulturalNote),
  crossReferences: z.array(CrossReference),
  interpretations: z.array(InterpretationView),
  wesleyanPerspective: z.object({
    summary: z.string(),
    doctrines: z.array(DoctrineNote)
  }),
  theologicalThemes: z.array(z.string()),
  application: z.object({
    personal: z.array(z.string()),
    church: z.array(z.string())
  }),
  discussionQuestions: z.array(z.string()),
  sermonSeeds: z.array(z.object({ title: z.string(), bigIdea: z.string() })),
  uncertainties: z.array(z.string()),
  sources: z.array(SourceRef)
});
export type StudyResponse = z.infer<typeof StudyResponse>;

/* ───────────────────── Transporte (SSE) ───────────────────── */

/**
 * Todos os endpoints de geração respondem text/event-stream:
 *   event: progress  data: {"stage":"pensando"|"escrevendo","chars":1234}
 *   event: result    data: <JSON validado do endpoint>
 *   event: error     data: {"code":"...","message":"..."}
 * O stream termina após `result` ou `error`.
 */
export const ProgressEvent = z.object({
  stage: z.enum(["pesquisando", "pensando", "escrevendo"]),
  chars: z.number()
});
export type ProgressEvent = z.infer<typeof ProgressEvent>;

export const ApiErrorCode = z.enum([
  "unauthorized",      // código de acesso ausente/inválido
  "rate_limited",      // limite diário da instalação
  "budget_exhausted",  // teto global diário
  "invalid_request",
  "refused",           // stop_reason refusal
  "truncated",         // max_tokens
  "invalid_output",    // JSON não validou
  "upstream",          // erro da API
  "disabled"           // AI_ENABLED=false
]);
export type ApiErrorCode = z.infer<typeof ApiErrorCode>;

export const ApiError = z.object({ code: ApiErrorCode, message: z.string() });
export type ApiError = z.infer<typeof ApiError>;

export const ENDPOINTS = {
  health: "/health",
  themes: "/v1/themes",
  exegesis: "/v1/exegesis",
  sermon: "/v1/sermon",
  study: "/v1/study"
} as const;

/** Cabeçalhos enviados pela PWA. */
export const HEADERS = {
  accessCode: "x-pulpito-access",
  installation: "x-pulpito-installation"
} as const;
