import type { Audience, Confidence, Depth, SermonStyle, ThemeMode } from "../../shared/contracts";

export const audienceLabels: Record<Audience, string> = {
  congregacao: "Congregação (culto geral)",
  jovens: "Jovens",
  adolescentes: "Adolescentes",
  lideranca: "Liderança e obreiros",
  evangelistico: "Evangelístico (visitantes)",
  celula: "Célula / pequeno grupo",
  criancas: "Crianças"
};

export const sermonStyleLabels: Record<SermonStyle, string> = {
  classico: "Clássico",
  versiculo: "Versículo a versículo",
  narrativo: "Narrativo",
  "problema-solucao": "Problema e solução"
};

export const sermonStyleDescriptions: Record<SermonStyle, string> = {
  classico: "Uma proposição central e pontos derivados diretamente do texto. O formato mais versátil.",
  versiculo: "Caminha pelo texto na ordem em que o autor escreveu, comentando cada trecho (homilia expositiva).",
  narrativo: "Para narrativas: acompanha cenas, personagens e enredo, deixando a história conduzir.",
  "problema-solucao": "Parte da tensão que o texto levanta e segue até a resolução que o próprio texto oferece."
};

export const depthLabels: Record<Depth, string> = {
  essencial: "Essencial",
  aprofundado: "Aprofundado"
};

export const depthDescriptions: Record<Depth, string> = {
  essencial: "Menos detalhe técnico; o foco vai para a mensagem e a aplicação.",
  aprofundado: "Mais língua original, contexto e história da interpretação no corpo da pregação."
};

export const themeModeLabels: Record<ThemeMode, string> = {
  livre: "Ideia livre",
  livro: "Livro bíblico",
  calendario: "Calendário / ocasião",
  necessidade: "Necessidade pastoral",
  serie: "Série expositiva"
};

export const themeModeHints: Record<ThemeMode, { label: string; placeholder: string; examples: string[] }> = {
  livre: {
    label: "Qual é a sua ideia?",
    placeholder: "Ex.: a graça que alcança quem se afastou",
    examples: ["a graça que alcança quem se afastou", "perseverança na provação", "o perdão que liberta"]
  },
  livro: {
    label: "Qual livro ou trecho?",
    placeholder: "Ex.: Filipenses",
    examples: ["Filipenses", "Rute", "Salmos de subida", "Sermão do Monte"]
  },
  calendario: {
    label: "Qual data ou ocasião?",
    placeholder: "Ex.: Páscoa",
    examples: ["Páscoa", "Santa Ceia", "Dia das Mães", "Pentecostes", "Ano Novo"]
  },
  necessidade: {
    label: "Qual necessidade da igreja?",
    placeholder: "Ex.: luto na igreja",
    examples: ["luto na igreja", "ansiedade dos jovens", "famílias em crise", "desânimo no serviço"]
  },
  serie: {
    label: "Sobre o que será a série?",
    placeholder: "Ex.: Evangelho de Marcos em 6 semanas",
    examples: ["Evangelho de Marcos em 6 semanas", "Parábolas de Jesus", "Carta de Tiago"]
  }
};

export const confidenceLabels: Record<Confidence, string> = {
  consenso: "Consenso",
  provavel: "Provável",
  debatido: "Debatido"
};

export const confidenceDescriptions: Record<Confidence, string> = {
  consenso: "Consenso: amplamente aceito entre estudiosos",
  provavel: "Provável: a melhor leitura disponível, mas com margem de dúvida",
  debatido: "Debatido: estudiosos sérios divergem; apresente com cautela"
};

export const languageLabels = { hebraico: "Hebraico", aramaico: "Aramaico", grego: "Grego" } as const;
