/**
 * Dados de exemplo (Lucas 15.11-32 e João 3.16) para testes e verificação visual.
 * Conteúdo escrito com cuidado exegético: as confianças refletem o estado real do debate.
 */
import type { ExegesisResponse, SermonRequest, SermonResponse, StudyRequest, StudyResponse } from "../../../shared/contracts";

export const samplePassageText = [
  "11 E disse: Um homem tinha dois filhos;",
  "12 E o mais moço deles disse a seu pai: Pai, dá-me a parte dos bens que me pertence. E ele repartiu por eles a fazenda.",
  "13 E, poucos dias depois, o filho mais novo, ajuntando tudo, partiu para uma terra longínqua e ali desperdiçou os seus bens, vivendo dissolutamente.",
  "20 E, levantando-se, foi para seu pai. E, estando ainda longe, viu-o seu pai, e se moveu de íntima compaixão, e, correndo, lançou-se-lhe ao pescoço, e beijou-o.",
  "21 E o filho lhe disse: Pai, pequei contra o céu e perante ti, e já não sou digno de ser chamado teu filho.",
  "22 Mas o pai disse aos seus servos: Trazei depressa a melhor roupa, e vesti-lha, e ponde-lhe um anel na mão e alparcas nos pés;",
  "24 Porque este meu filho estava morto e reviveu; tinha-se perdido e achou-se. E começaram a alegrar-se."
].join("\n");

export const sampleSermonRequest: SermonRequest = {
  passage: "Lucas 15.11-32",
  passageText: samplePassageText,
  theme: "A graça que sai ao encontro",
  audience: "congregacao",
  occasion: "Culto de domingo",
  durationMinutes: 35,
  depth: "aprofundado",
  style: "classico",
  notes: "Há pessoas afastadas e também muitos irmãos antigos na igreja."
};

export const sampleExegesis: ExegesisResponse = {
  reference: "Lucas 15.11-32",
  passageSummary:
    "Jesus conta a história de um pai com dois filhos. O mais novo exige a herança, parte para longe e perde tudo; levado pela fome a cuidar de porcos, “cai em si” e decide voltar. O pai o vê de longe, corre, o abraça e o restaura publicamente como filho, com veste, anel e sandálias, e faz uma festa.\n\nA cena muda quando o filho mais velho, que voltava do campo, se recusa a entrar. O pai sai também a ele e o convida. A parábola termina sem dizer se o irmão mais velho entrou, e esse final aberto é dirigido a quem murmurava contra Jesus (v. 1-2).",
  literaryContext: {
    bookPurpose:
      "Lucas escreve para que Teófilo tenha certeza das coisas em que foi instruído (Lc 1.1-4), e apresenta Jesus como o Salvador que busca e acolhe os perdidos, em especial os marginalizados.",
    immediateContext:
      "O capítulo 15 abre com publicanos e pecadores se aproximando de Jesus e fariseus e escribas murmurando: “Este recebe pecadores e come com eles”. As três parábolas (ovelha, moeda, dois filhos) respondem a essa murmuração. As duas primeiras terminam com a busca e a alegria diante de Deus; a terceira acrescenta a resposta dos que ficaram.",
    genre: "Parábola narrativa (Evangelho de Lucas), com final aberto e função retórica de defesa do ministério de Jesus.",
    structure: [
      { range: "v. 11-16", label: "A partida e a ruína do filho mais novo" },
      { range: "v. 17-19", label: "“Caiu em si”: decisão de voltar" },
      { range: "v. 20-24", label: "O pai corre, restaura e celebra" },
      { range: "v. 25-32", label: "O filho mais velho e o pai que sai à porta" }
    ]
  },
  originalLanguage: [
    {
      verse: "Lc 15.20",
      term: "ἐσπλαγχνίσθη",
      transliteration: "esplanchnisthē",
      language: "grego",
      strong: "G4697",
      morphology: "verbo σπλαγχνίζομαι, aoristo indicativo passivo, 3ª sing.",
      lexicalRange: "compadecer-se profundamente; ser movido nas entranhas (σπλάγχνα: as vísceras, sede das emoções fortes).",
      contextualMeaning: "O pai foi tomado por compaixão visceral ao ver o filho, ainda de longe.",
      insight:
        "A palavra é rara e forte: nos Evangelhos aparece quase sempre para Jesus (Lc 7.13) ou para figuras que espelham Deus, como o bom samaritano (Lc 10.33). O português “moveu-se de compaixão” soa quase racional; o grego descreve um impulso que vem das entranhas e precede qualquer decisão sobre o que o filho merece.",
      confidence: "consenso"
    },
    {
      verse: "Lc 15.20",
      term: "κατεφίλησεν",
      transliteration: "katephilēsen",
      language: "grego",
      strong: "G2705",
      morphology: "verbo καταφιλέω, aoristo indicativo ativo, 3ª sing.",
      lexicalRange: "beijar afetuosamente, beijar repetidamente (o prefixo κατα- pode intensificar).",
      contextualMeaning: "O pai beijou o filho com efusão, antes de qualquer palavra do rapaz.",
      insight:
        "A ordem importa: abraço e beijo vêm antes do discurso de arrependimento ensaiado (v. 21). O texto mostra a acolhida do pai anterior à confissão do filho, sem condicioná-la.",
      confidence: "provavel"
    },
    {
      verse: "Lc 15.13",
      term: "ἀσώτως",
      transliteration: "asōtōs",
      language: "grego",
      strong: "G811",
      morphology: "advérbio (de ἄσωτος)",
      lexicalRange: "dissolutamente, de modo perdulário; sem freio, sem preservar nada.",
      contextualMeaning: "Descreve o modo de vida com que o filho dissipou a herança.",
      insight:
        "O sentido básico é “sem poupar, sem conter”: o filho gasta tudo. O texto não detalha a natureza dos pecados; a acusação de prostituição vem do irmão mais velho (v. 30), numa fala marcada por ressentimento.",
      confidence: "consenso"
    },
    {
      verse: "Lc 15.17",
      term: "εἰς ἑαυτὸν ἐλθών",
      transliteration: "eis heauton elthōn",
      language: "grego",
      strong: "",
      morphology: "locução idiomática: particípio aoristo + εἰς ἑαυτόν",
      lexicalRange: "voltar a si, recobrar o juízo, tomar consciência da realidade.",
      contextualMeaning: "O filho reconhece sua condição: “quantos empregados de meu pai têm pão com fartura, e eu aqui morro de fome”.",
      insight:
        "A expressão sugere que algo o despertou de dentro de um estado de ilusão. O texto não diz o que causou o despertar; a tradição wesleyana vê aqui o trabalho da graça preveniente, mas a parábola em si apenas narra o fato.",
      confidence: "provavel"
    }
  ],
  observations: [
    { verse: "v. 12", observation: "O pedido “dá-me a parte dos bens” usa οὐσία (patrimônio) e o pai “repartiu o βίος” (a vida, os meios de subsistência): o filho recebe o sustento do pai, não só dinheiro." },
    { verse: "v. 19 e 21", observation: "No plano ensaiado o filho prevê dizer “faze-me como um dos teus empregados”; ao falar com o pai (v. 21), ele não chega a dizer essa última frase. O pai o interrompe com ordens de restauração." },
    { verse: "v. 29-32", observation: "O filho mais velho diz “tantos anos te sirvo” (δουλεύω, verbo de escravo) e “este teu filho”; o pai responde “este teu irmão” e o chama de τέκνον, “filho querido”." },
    { verse: "v. 24 e 32", observation: "Há um refrão: “estava morto e reviveu, estava perdido e foi achado”, repetido pelo pai como razão necessária da festa (ἔδει, “era preciso”, v. 32)." }
  ],
  historicalCultural: [
    {
      topic: "Pedir a herança com o pai vivo",
      explanation:
        "Pela lei (Dt 21.17), o primogênito recebia porção dobrada, de modo que ao mais novo caberia cerca de um terço. A herança normalmente passava aos filhos na morte do pai. Pedir a divisão em vida era possível juridicamente, mas literatura sapiencial desaconselhava (Sirácida 33).",
      relevance:
        "O pedido expõe uma ruptura relacional: o filho quer os bens sem o pai. Muitos intérpretes (como K. Bailey) leem o pedido como equivalente a desejar a morte do pai; essa leitura é influente, mas apoia-se em testemunhos de aldeias do Oriente Médio moderno.",
      sources: ["Dt 21.17", "Sirácida 33", "K. Bailey, Poet and Peasant (1976)"],
      confidence: "provavel"
    },
    {
      topic: "Porcos e a terra distante",
      explanation:
        "Para um judeu, o porco era animal impuro (Lv 11.7). Cuidar de porcos e desejar a comida deles representa o ponto mais baixo possível para um filho de Israel, em terra gentia.",
      relevance: "A ruína do rapaz é material, moral e religiosa: ele chega à situação oposta à de membro do povo da aliança.",
      sources: ["Lv 11.7", "Dt 14.8"],
      confidence: "consenso"
    },
    {
      topic: "O pai que corre",
      explanation:
        "Um patriarca idoso não costumava correr em público, pois isso exigia levantar a túnica e expor as pernas. Bailey sugere também que, ao correr, o pai se coloca entre o filho e a possível hostilidade da aldeia, assumindo para si a vergonha.",
      relevance:
        "A corrida é um gesto deliberadamente chocante para ouvintes antigos: o pai abre mão de sua dignidade para chegar primeiro ao filho.",
      sources: ["K. Bailey, Through Peasant Eyes (1980)", "J. Green, The Gospel of Luke (NICNT)"],
      confidence: "provavel"
    },
    {
      topic: "Veste, anel e sandálias",
      explanation:
        "A “melhor veste” é a de honra, a que se reserva a um hóspede de destaque; o anel (provavelmente de sinete) comunica autoridade na casa; as sandálias distinguem o filho do servo, que frequentemente andava descalço.",
      relevance: "Os três sinais declaram a todos, em público, que o rapaz foi restituído à condição de filho, e não readmitido como empregado.",
      sources: ["Gn 41.42 (anel e vestes)", "J. Jeremias, As Parábolas de Jesus"],
      confidence: "provavel"
    }
  ],
  intertextuality: [
    { reference: "Lc 15.4-10", connection: "As parábolas da ovelha e da moeda perdidas: o mesmo movimento de busca e a mesma alegria diante de Deus." },
    { reference: "Os 11.1-9", connection: "Deus como pai de um filho rebelde cujo coração se comove e recusa abandoná-lo." },
    { reference: "Ez 18.23", connection: "“Acaso tenho eu prazer na morte do ímpio? Não desejo antes que se converta?”" },
    { reference: "Rm 8.15-16", connection: "O Espírito de adoção e o testemunho de que somos filhos, ecoado na veste, no anel e nas sandálias." },
    { reference: "Ef 2.1-5", connection: "“Estando nós mortos em ofensas”: o refrão “estava morto e reviveu” em linguagem paulina." }
  ],
  interpretationHistory: [
    {
      tradition: "Patrística: Agostinho (Questões sobre os Evangelhos)",
      view: "Leitura alegórica: o filho mais novo representa os gentios e o mais velho, Israel; a veste é a graça e o bezerro, Cristo.",
      assessment: "O contraste entre os irmãos tem apoio no contexto, mas a alegoria detalhada vai além do texto. Evite fixar significados para cada objeto."
    },
    {
      tradition: "Moderna: Joachim Jeremias",
      view: "A parábola é uma defesa do ministério de Jesus aos pecadores e o clímax está no filho mais velho, que representa os fariseus que murmuram.",
      assessment: "Corretamente destaca o contexto de Lc 15.1-2 e a segunda metade da parábola, muitas vezes ignorada; é prudente não reduzir o filho mais velho a um tipo apenas histórico."
    },
    {
      tradition: "João Wesley (Notas Explicativas e sermões sobre o retorno do desviado)",
      view: "O texto mostra o pecador, ou o crente desviado, despertado pela graça, que volta ao Pai e encontra misericórdia sem demora; a acolhida é livre, e não comprada.",
      assessment: "Harmoniza com a ênfase wesleyana em graça preveniente e arrependimento. É preciso não usar a parábola como tratado completo sobre a perda ou a segurança da salvação."
    }
  ],
  wesleyanReading: {
    summary:
      "A parábola exibe a harmonia entre a iniciativa divina e a resposta humana, tão cara à tradição wesleyana. O pai respeita a liberdade do filho (v. 12), uma graça que desperta o filho (“caiu em si”) e o encontra a caminho; o filho, por sua vez, de fato levanta-se e volta (v. 20). A acolhida é pura graça, sem mérito, e o alvo é a restauração plena da filiação.",
    doctrines: [
      { doctrine: "Graça preveniente", explanation: "O despertar do filho (v. 17) e o pai que o vê “ainda longe” ilustram a graça que precede e capacita a resposta, sem anulá-la." },
      { doctrine: "Livre resposta à graça", explanation: "O filho decide sair, e decide voltar. O pai não o força em nenhuma das duas direções." },
      { doctrine: "Arrependimento e adoção", explanation: "A confissão (v. 18, 21) é real, mas a restauração de filho (v. 22-24) é dom do pai, em eco de Rm 8.15." },
      { doctrine: "Restauração do desviado", explanation: "Wesley pregava que o crente pode se afastar e deve ser chamado de volta com firmeza e ternura (cf. “Um chamado aos desviados”)." }
    ],
    cautions: [
      "Não construir, apenas desta parábola, uma doutrina completa da perda ou da segurança da salvação: Jesus conta a história para responder à murmuração dos fariseus.",
      "Não alegorizar cada detalhe (o bezerro, o anel) como se o texto os decodificasse; o foco está na acolhida do pai."
    ]
  },
  exegeticalIdea: {
    subject: "A reação de um pai a dois filhos perdidos, o que partiu e o que ficou.",
    complement: "É sair ao encontro com compaixão e alegria, restaurar como filhos e convidar para a festa quem se acha com direitos; o final aberto cobra uma resposta."
  },
  pitfalls: [
    "Chamar a parábola de “do filho pródigo” e ler só a primeira metade; o texto tem dois filhos e um pai.",
    "Transformar o pai em “permissivo” ou a graça em ausência de arrependimento; o filho de fato volta e confessa.",
    "Reduzir o irmão mais velho a vilão; o pai o chama de “filho” e lhe diz que tudo o que é dele lhe pertence.",
    "Importar detalhes culturais como certezas (ex.: “pedir a herança é desejar a morte do pai”) sem sinalizar o grau de segurança."
  ],
  uncertainties: [
    "Se o filho mais velho entrou na festa: o texto deliberadamente não conta.",
    "A extensão exata da carga ofensiva do pedido da herança nos ouvintes de Jesus: Bailey a afirma, mas o texto de Lucas não a explicita.",
    "Se há um paralelo intencional com Jacó e Esaú (ou outros pares de irmãos do AT): sugerido por alguns, não demonstrado."
  ]
};

export const sampleSermon: SermonResponse = {
  title: "O Pai que corre",
  subtitle: "A graça sai ao encontro dos que partem e dos que ficam",
  reference: "Lucas 15.11-32",
  bigIdea: "Antes de sabermos pedir perdão, o Pai já está correndo na nossa direção.",
  proposition: "Jesus mostra, na imagem de um pai com dois filhos perdidos, que a graça de Deus respeita, desperta, restaura e insiste.",
  purpose: "Que os afastados voltem confiando na acolhida do Pai e que os que ficaram abandonem o ressentimento e entrem na festa.",
  estimatedMinutes: 36,
  introduction: {
    hook: "Imagine um homem idoso, respeitado na aldeia, levantando a barra da túnica e correndo pela estrada diante de todos. Quem o visse acharia a cena constrangedora. Jesus a conta de propósito.",
    context:
      "Em Lucas 15, os que o ouviam estavam divididos: publicanos e pecadores se aproximavam, enquanto fariseus murmuravam que Jesus os recebia. É a esses dois grupos que ele conta três histórias sobre coisas perdidas e achadas. A terceira tem um pai, dois filhos e uma festa.",
    transitionToText: "Vamos ler a história inteira e depois caminhar por ela em quatro movimentos."
  },
  readingNote: "Leia devagar e em voz alta, sem comentar. Faça uma pausa antes do v. 20 e outra antes do v. 25, onde a cena muda. No v. 32 deixe a última frase pairar.",
  points: [
    {
      heading: "A graça respeita a liberdade que a fere",
      verses: "v. 11-16",
      explanation:
        "O filho mais novo pede a parte da herança, e o pai, sem sermão, a reparte. Isso nos ensina algo desconfortável sobre Deus: ele não nos prende. Há um amor que sabe dar espaço, mesmo sabendo o que custará. A liberdade que o pai concede é real, e as consequências também.\n\nO texto não suaviza a descida. Em poucas linhas o rapaz vai de “terra longínqua” a “apascentar porcos”, e a fome chega justamente quando ele já não tem nada. A Escritura sabe falar do pecado sem romantizá-lo: ele promete liberdade e entrega servidão.",
      originalInsight: "O advérbio ἀσώτως (v. 13), “dissolutamente”, descreve uma vida sem freio, gasta de forma desregrada. O pecado, aqui, é desperdício de vida, antes de ser lista de faltas.",
      culturalInsight: "Para um judeu, cuidar de porcos e desejar a ração deles é o fundo do poço: a terra gentia, o animal impuro (Lv 11.7). Provavelmente a plateia de Jesus ouviu isso como uma queda completa.",
      illustration: "(Sugestão) Pense em alguém que sai de casa jurando que não precisa de ninguém. O mais doloroso, para quem fica, não é a porta batida: é abrir mão de controlar.",
      applications: [
        "Se você se afastou, reconheça que o que prometia liberdade cobrou caro; a fome é um sinal, e não só castigo.",
        "Se você é pai, mãe ou pastor de alguém que partiu, aprenda com o pai da parábola: amar às vezes é soltar sem deixar de esperar."
      ],
      crossReferences: ["Is 53.6", "Rm 6.21", "Jr 2.13"],
      transition: "Mas a história não termina no chiqueiro. Algo acontece lá dentro do rapaz."
    },
    {
      heading: "A graça nos desperta antes de nos receber",
      verses: "v. 17-19",
      explanation:
        "“Caindo em si.” Algo o desperta. O texto não diz o quê, e talvez seja o ponto: a graça trabalha antes de percebermos. A tradição wesleyana chama isso de graça preveniente, a mão de Deus que vem antes, acorda a consciência, desfaz a ilusão e torna possível a volta, sem forçar ninguém.\n\nO plano do rapaz ainda é imperfeito: ele ensaia um discurso e pretende voltar como empregado. Ainda não entendeu o pai. Mas dá o passo certo: “levantando-me, irei”. Deus não espera teologia completa para receber quem volta.",
      originalInsight: "A expressão εἰς ἑαυτὸν ἐλθών (“tendo voltado a si”) sugere que o estado anterior era de ilusão ou alienação, e que o despertar é um retorno à realidade, e não uma invenção de sentimentos.",
      culturalInsight: "",
      illustration: "(Sugestão) Todo mundo conhece o momento em que “cai a ficha”. Quase nunca fomos nós que a derrubamos.",
      applications: [
        "Agradeça pelos momentos incômodos em que você “caiu em si”: foram visitas da graça.",
        "Não adie o levantar-se por causa de uma volta mal ensaiada; vá como está."
      ],
      crossReferences: ["Tt 2.11", "Jo 6.44", "Jl 2.12-13"],
      transition: "E o que o rapaz encontra no caminho de casa?"
    },
    {
      heading: "A graça corre e restaura filhos, não contrata empregados",
      verses: "v. 20-24",
      explanation:
        "“Estando ainda longe, viu-o seu pai.” Quem vê de longe é quem estava olhando. E o pai corre. Isso, para quem ouvia, era escandaloso; para nós, é o retrato de Deus. O pai se compadece nas entranhas, abraça e beija antes de ouvir uma palavra.\n\nO filho começa o discurso ensaiado, mas repare: ele não chega a dizer “faze-me como um dos teus empregados”. O pai o interrompe com ordens: a melhor veste, o anel, as sandálias, o bezerro cevado. Cada coisa diz em público que ele é filho. A festa não é prêmio por merecimento; é celebração de que “estava morto e reviveu”.\n\nÉ o evangelho em miniatura: arrependimento verdadeiro, mas recebido com adoção, e não com contrato. É o que Paulo chama de “Espírito de adoção” (Rm 8.15).",
      originalInsight: "O verbo ἐσπλαγχνίσθη (v. 20) é de “entranhas”: a compaixão do pai é visceral, antes de ser racional. E κατεφίλησεν indica beijos efusivos, antes que o filho abra a boca.",
      culturalInsight: "O patriarca que corre abre mão da própria dignidade; a veste, o anel e as sandálias são sinais públicos de que o filho foi reintegrado à casa. (Interpretação comum, mas apoiada em fontes posteriores ao texto.)",
      illustration: "(Sugestão) Pense num aeroporto: o que mais emociona não é o discurso de quem volta, é o abraço de quem espera.",
      applications: [
        "Venha ao Pai como filho, e não como candidato a empregado: pare de tentar “pagar” o perdão.",
        "Se você é igreja, repita o gesto: haja quem corra até o que volta, em vez de esperar sentado na varanda."
      ],
      crossReferences: ["Rm 8.15-16", "Ef 2.4-5", "Os 11.8", "1Jo 3.1"],
      transition: "Poderíamos terminar aqui, mas Jesus não termina. Ele tinha ouvintes que murmuravam."
    },
    {
      heading: "A graça também sai à porta pelos que ficaram",
      verses: "v. 25-32",
      explanation:
        "O filho mais velho volta do campo, ouve a música e não entra. Seu protesto é revelador: “tantos anos te sirvo”, “este teu filho”. Ele estava em casa, mas se via como escravo; estava perto, mas longe do coração do pai.\n\nE o pai sai de novo: do banquete para a porta. Duas vezes ele sai de casa por um filho. “Filho, tu sempre estás comigo, e tudo o que é meu é teu”, e “este teu irmão”. Entre as duas expressões está o convite: reconhecer o irmão e entrar na festa.\n\nA parábola termina sem dizer se ele entrou. Jesus devolve a pergunta aos fariseus que murmuravam, e a nós.",
      originalInsight: "O filho mais velho diz δουλεύω (“sirvo como escravo”): ele fala como empregado; o pai o corrige com τέκνον, “filho querido”.",
      culturalInsight: "Recusar-se a entrar numa festa oferecida pelo pai era uma ofensa pública grave; o pai sair para persuadi-lo é uma segunda quebra de protocolo.",
      illustration: "(Sugestão) Alguns dos que passaram a vida inteira na igreja carregam, sem perceber, um boletim de serviços prestados.",
      applications: [
        "Examine se o seu serviço nasce da gratidão de filho ou da contabilidade de escravo.",
        "Pare de chamar de “esse seu filho” quem o Pai chama de “este teu irmão”."
      ],
      crossReferences: ["Lc 15.1-2", "Mt 20.11-15", "Jo 1.12"],
      transition: ""
    }
  ],
  conclusion: {
    summary: "Um pai que dá espaço, desperta, corre e sai à porta: é assim que Jesus nos mostra o coração de Deus. Para quem partiu e para quem ficou, o convite é o mesmo: entrar na festa como filho.",
    appeal:
      "Se você está longe, levante-se e vá: ele já está olhando a estrada. Se você está perto, mas com o coração do lado de fora, deponha as contas e aceite a mesa. Venha à frente, ou permaneça em oração onde está, e responda à graça que já o alcançou.",
    closingPrayer: "Pai, que corres ao nosso encontro, desperta-nos onde estivermos adormecidos, recebe-nos como filhos e ensina-nos a alegrar-nos com os que voltam. Em nome de Jesus. Amém."
  },
  doctrinalNotes: [
    { doctrine: "Graça preveniente", explanation: "A iniciativa de Deus precede e capacita a resposta humana; o despertar do filho (v. 17) e o pai que o vê de longe ilustram esse movimento." },
    { doctrine: "Livre resposta", explanation: "A graça não anula a liberdade: o filho sai e volta por escolha, e o filho mais velho permanece, no fim, diante de uma escolha que o texto não resolve." },
    { doctrine: "Restauração do desviado", explanation: "A parábola anima o retorno, mas não deve ser usada para afirmar nem para negar teses sobre perda da salvação; esse debate se faz com outros textos." }
  ],
  discussionQuestions: [
    "Com qual dos dois filhos você mais se parece hoje? Por quê?",
    "O que o gesto de correr diz sobre o caráter de Deus?",
    "Como a nossa igreja pode ser mais parecida com o pai da parábola?",
    "Por que Jesus deixou o final em aberto?"
  ],
  sources: [
    { title: "Poet and Peasant e Through Peasant Eyes", author: "Kenneth E. Bailey", note: "Leitura cultural influente; vale distinguir o que é dado do texto e o que é inferência de costumes do Oriente Médio moderno." },
    { title: "The Gospel of Luke (NICNT)", author: "Joel B. Green", note: "Comentário acadêmico equilibrado sobre contexto e função da parábola em Lucas." },
    { title: "As Parábolas de Jesus", author: "Joachim Jeremias", note: "Clássico sobre o contexto de Lc 15 e o clímax no filho mais velho." },
    { title: "Sermões de Wesley sobre o retorno do desviado", author: "John Wesley", note: "Para a perspectiva wesleyana sobre desvio e restauração." }
  ]
};

export const sampleStudyRequest: StudyRequest = {
  reference: "João 3.16",
  verseText: "16 Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.",
  contextText: "",
  focus: ""
};

export const sampleStudy: StudyResponse = {
  reference: "João 3.16",
  summary:
    "Em conversa noturna com Nicodemo, Jesus apresenta o motivo e o alcance da obra de salvação: o amor de Deus pelo mundo, que se expressa no dom do Filho, e a resposta de fé que recebe a vida eterna.\n\nO versículo une iniciativa divina (“amou… deu”) e resposta humana (“todo aquele que crê”), e contrapõe dois destinos: perecer ou ter vida eterna.",
  wordStudy: [
    {
      verse: "Jo 3.16",
      term: "οὕτως",
      transliteration: "houtōs",
      language: "grego",
      strong: "G3779",
      morphology: "advérbio",
      lexicalRange: "assim, desta maneira; (em alguns contextos) tanto, a tal ponto.",
      contextualMeaning: "Aponta para a maneira como Deus amou: dando o seu Filho.",
      insight:
        "A leitura comum é “Deus amou tanto” (intensidade). Mas οὕτως… ὥστε costuma indicar modo e resultado: “Deus amou de tal maneira que deu”. O foco, portanto, é o gesto concreto do amor, mais do que o seu tamanho.",
      confidence: "provavel"
    },
    {
      verse: "Jo 3.16",
      term: "ἠγάπησεν",
      transliteration: "ēgapēsen",
      language: "grego",
      strong: "G25",
      morphology: "verbo ἀγαπάω, aoristo indicativo ativo, 3ª sing.",
      lexicalRange: "amar, estimar, escolher o bem de alguém; no NT, frequentemente o amor de Deus em ação.",
      contextualMeaning: "O amor de Deus, demonstrado em um ato definido: o dom do Filho.",
      insight:
        "Cuidado com a ideia popular de que agapaō é “amor divino” e phileō é “amor humano”: em João os dois verbos se sobrepõem (Jo 3.35 e 5.20 usam ambos para o amor do Pai pelo Filho). O que distingue o amor aqui é o contexto e o objeto: o mundo.",
      confidence: "consenso"
    },
    {
      verse: "Jo 3.16",
      term: "κόσμον",
      transliteration: "kosmon",
      language: "grego",
      strong: "G2889",
      morphology: "substantivo masculino, acusativo singular",
      lexicalRange: "ordem, universo, a humanidade, o mundo humano em oposição a Deus.",
      contextualMeaning: "A humanidade em sua condição de rebeldia e necessidade, objeto do amor de Deus.",
      insight:
        "Em João, kosmos costuma ter tom sombrio: é o mundo que não conheceu o Verbo (Jo 1.10) e que odeia os discípulos (Jo 15.18). O versículo surpreende por afirmar que Deus ama justamente esse mundo, e não o escolhe por ser digno.",
      confidence: "consenso"
    },
    {
      verse: "Jo 3.16",
      term: "μονογενῆ",
      transliteration: "monogenē",
      language: "grego",
      strong: "G3439",
      morphology: "adjetivo, acusativo masculino singular",
      lexicalRange: "único, singular, sem igual; (tradicionalmente) unigênito.",
      contextualMeaning: "Jesus como o Filho único e insubstituível do Pai.",
      insight:
        "Estudos lexicais modernos (BDAG) enfatizam “único, sem igual”, e não “gerado”, já que o termo vem de μόνος + γένος (tipo, espécie). A tradução “unigênito” é antiga e legítima, mas a doutrina da geração eterna não depende só deste adjetivo. O peso do versículo está na singularidade: Deus deu o que não tinha igual.",
      confidence: "provavel"
    },
    {
      verse: "Jo 3.16",
      term: "ὁ πιστεύων εἰς αὐτόν",
      transliteration: "ho pisteuōn eis auton",
      language: "grego",
      strong: "G4100",
      morphology: "particípio presente ativo + preposição εἰς",
      lexicalRange: "crer, confiar, entregar-se em confiança; εἰς: “para dentro de”, “em direção a”.",
      contextualMeaning: "A fé que se dirige a Jesus e nele repousa; um confiar contínuo.",
      insight:
        "O particípio presente sugere uma fé que continua, mais que um ato único passado (embora o aspecto verbal sozinho não prove tudo). E o “eis” (em direção a) sugere confiança pessoal: não só concordar com fatos, mas lançar-se em Cristo. Em tradição wesleyana, isso apoia a ideia de uma fé viva e perseverante.",
      confidence: "provavel"
    },
    {
      verse: "Jo 3.16",
      term: "ζωὴν αἰώνιον",
      transliteration: "zōēn aiōnion",
      language: "grego",
      strong: "G2222",
      morphology: "substantivo + adjetivo, acusativo",
      lexicalRange: "vida da era vindoura; vida em qualidade e duração (αἰώνιος, “do século/era”).",
      contextualMeaning: "A vida de Deus, recebida agora e plenamente consumada na era vindoura.",
      insight:
        "No português, “eterna” soa como duração sem fim. Em João, o adjetivo aponta também para a qualidade da vida da nova era, que já começa agora: “esta é a vida eterna: que te conheçam a ti” (Jo 17.3).",
      confidence: "consenso"
    },
    {
      verse: "Jo 3.16",
      term: "ἀπόληται",
      transliteration: "apolētai",
      language: "grego",
      strong: "G622",
      morphology: "verbo ἀπόλλυμι, aoristo subjuntivo médio, 3ª sing.",
      lexicalRange: "destruir, perder, arruinar; no médio, perecer, ser perdido.",
      contextualMeaning: "O destino oposto à vida: perecer, ficar perdido.",
      insight:
        "A palavra, por si só, não define a natureza do “perecer”. Debates sobre aniquilação ou castigo eterno consciente usam este termo e muitos outros textos; convém não ler mais do que o versículo afirma: há dois destinos, e Deus quer que ninguém perca a vida.",
      confidence: "debatido"
    }
  ],
  grammarSyntax: [
    "οὕτως… ὥστε: construção de modo e resultado. O dom do Filho é a maneira pela qual o amor se manifestou.",
    "ἠγάπησεν e ἔδωκεν estão no aoristo: o amor de Deus é visto como um ato completo, culminante, na história.",
    "ἵνα (“para que”) introduz o propósito do dom: ninguém perecer, mas ter vida.",
    "πᾶς ὁ πιστεύων: “todo aquele que crê” é uma fórmula universal; o alcance é definido pela fé, e não por etnia ou classe.",
    "ἀπόληται (aoristo) e ἔχῃ (presente): perecer é um evento; ter vida é uma posse que continua."
  ],
  literaryContext:
    "O versículo está na conversa de Jesus com Nicodemo (Jo 3.1-21), a respeito do novo nascimento. Jesus acaba de aludir à serpente levantada no deserto (v. 14-15, cf. Nm 21.4-9) e agora explica o motivo do “ser levantado”: o amor de Deus. Os versículos 17-21 desenvolvem o tema: o Filho veio para salvar, e não para condenar, e a luz expõe as obras.",
  historicalCultural: [
    {
      topic: "Nicodemo: um mestre de Israel de noite",
      explanation: "Fariseu e membro do Sinédrio, Nicodemo procura Jesus de noite. Para ele, o interesse de Deus era, em primeiro lugar, Israel.",
      relevance: "Ouvir que Deus amou “o mundo” era ampliar, de modo surpreendente, os limites esperados da salvação.",
      sources: ["D. A. Carson, O Evangelho segundo João (PNTC)"],
      confidence: "provavel"
    },
    {
      topic: "A serpente de bronze (Nm 21)",
      explanation: "Em Números 21, quem olhava para a serpente levantada no poste vivia. Jesus usa a imagem para falar de si (Jo 3.14-15).",
      relevance: "O olhar de fé para o que foi levantado antecipa o “crer” do v. 16 e a cruz.",
      sources: ["Nm 21.4-9"],
      confidence: "consenso"
    },
    {
      topic: "Possível eco de Abraão e Isaque (Gn 22)",
      explanation: "Alguns veem em “deu o seu Filho… amado” um eco de Abraão, que não poupou o filho amado (Gn 22.2,16).",
      relevance: "Se o eco é intencional, o dom do Filho é mostrado como sacrifício real. O vocabulário grego, porém, difere (ἀγαπητός na LXX).",
      sources: ["Gn 22.2,16", "Rm 8.32"],
      confidence: "debatido"
    }
  ],
  crossReferences: [
    { reference: "1Jo 4.9-10", connection: "O amor de Deus se manifestou no envio do Filho unigênito; o amor começa em Deus." },
    { reference: "Rm 5.8", connection: "Deus prova o seu amor por nós em que, sendo ainda pecadores, Cristo morreu por nós." },
    { reference: "Jo 12.32", connection: "“Quando eu for levantado da terra, atrairei todos a mim”: o alcance universal da cruz." },
    { reference: "1Tm 2.4", connection: "Deus quer que todos os homens sejam salvos e cheguem ao conhecimento da verdade." },
    { reference: "Tt 2.11", connection: "A graça salvadora de Deus se manifestou a todos os homens." },
    { reference: "Jo 17.3", connection: "A definição de vida eterna como conhecer o Deus verdadeiro e a Jesus Cristo." }
  ],
  interpretations: [
    {
      tradition: "Patrística: João Crisóstomo (Homilias sobre João)",
      view: "Destaca o tamanho da condescendência de Deus: ele entregou o Filho por inimigos, e o amor, e não a necessidade, é a origem da salvação.",
      assessment: "Fiel ao texto: o motivo é o amor, que vem de Deus antes de qualquer mérito humano."
    },
    {
      tradition: "Reformada: leituras de “mundo” como povo eleito de todas as nações",
      view: "Alguns intérpretes reformados entendem que “mundo” enfatiza a abrangência étnica (de todas as nações), e que a expiação visa de modo eficaz os eleitos.",
      assessment: "Reconhece corretamente o aspecto universal da missão; mas o v. 16 define o alcance pela fé (“todo aquele que crê”) e o v. 17 fala de o mundo ser salvo por ele, o que favorece uma expiação ilimitada em suficiência e oferta."
    },
    {
      tradition: "João Wesley (Notas Explicativas; sermão “Free Grace”)",
      view: "O amor de Deus é dirigido a todos, sem exceção; ninguém é excluído por decreto, e quem perece o faz por rejeitar a graça oferecida.",
      assessment: "É a leitura que melhor respeita o termo “mundo”, “todo aquele que crê” e o v. 17, e é compatível com a graça preveniente e a livre resposta."
    }
  ],
  wesleyanPerspective: {
    summary:
      "O versículo é um dos textos centrais da tradição wesleyana: o amor de Deus alcança todos, Cristo morreu por todos, e a graça capacita todos a responder. A fé, descrita como ato de confiança contínua, é resposta livre à iniciativa divina; e a vida eterna é vida nova que começa aqui.",
    doctrines: [
      { doctrine: "Expiação universal", explanation: "O amor de Deus “pelo mundo” e o “todo aquele que” indicam que a obra de Cristo é oferecida a toda a humanidade." },
      { doctrine: "Graça preveniente", explanation: "O Deus que ama primeiro habilita o pecador a ouvir e responder; ninguém crê sem a graça que o precede." },
      { doctrine: "Fé como resposta livre e contínua", explanation: "O particípio presente aponta para uma confiança que persevera, sem transformar a fé em mérito." },
      { doctrine: "Vida eterna como vida presente", explanation: "A salvação não é só destino futuro, mas comunhão com Deus já experimentada, caminho que desemboca em santidade." }
    ]
  },
  theologicalThemes: ["O amor de Deus como origem da salvação", "Expiação universal e fé", "O dom do Filho e a cruz", "Vida eterna e juízo", "Missão ao mundo"],
  application: {
    personal: [
      "Descanse no fato de que o amor de Deus por você não depende do seu desempenho: veio antes, quando você era parte do “mundo”.",
      "Examine se a sua fé é um confiar contínuo no Filho ou uma lembrança antiga."
    ],
    church: [
      "Pregue o evangelho sem restringir de antemão a quem ele é dirigido.",
      "Assuma a missão: se Deus ama o mundo, a igreja não pode amar só o seu círculo."
    ]
  },
  discussionQuestions: [
    "O que muda na leitura do versículo se entendermos “de tal maneira” como modo e não só intensidade?",
    "Por que João usa “mundo” de forma tão negativa e, ainda assim, diz que Deus o ama?",
    "Como falar de juízo (“não pereça”) sem perder o centro do versículo, que é o amor?"
  ],
  sermonSeeds: [
    { title: "Deus amou assim", bigIdea: "O amor de Deus se define pelo que ele fez, não pelo que sentiu: deu o Filho." },
    { title: "O mundo que Deus ama", bigIdea: "O Deus santo ama o mundo rebelde e nos envia a ele." },
    { title: "Crer é entregar-se", bigIdea: "A fé que salva é confiança contínua em uma Pessoa, mais do que concordância com uma ideia." }
  ],
  uncertainties: [
    "Onde termina a fala de Jesus e começa o comentário de João (v. 15, 16 ou 21): as versões divergem, e a questão não muda o sentido essencial.",
    "Se “unigênito” deve ser traduzido como “único” ou “unigênito”: debate lexical e teológico.",
    "A extensão do eco de Gn 22 no vocabulário do versículo."
  ],
  sources: [
    { title: "O Evangelho segundo João (PNTC)", author: "D. A. Carson", note: "Comentário detalhado sobre contexto e gramática." },
    { title: "Exegetical Fallacies", author: "D. A. Carson", note: "Alerta sobre usos populares de agapaō/phileō e outros erros de estudo de palavras." },
    { title: "A Greek-English Lexicon of the New Testament (BDAG)", author: "Bauer, Danker, Arndt, Gingrich", note: "Para μονογενής, κόσμος, οὕτως e ἀπόλλυμι." },
    { title: "Notas Explicativas ao Novo Testamento", author: "John Wesley", note: "Comentário de Wesley sobre Jo 3." }
  ]
};
