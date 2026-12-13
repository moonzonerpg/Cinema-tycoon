/** The public content catalogue. All studios, people and publications are fictional. */
export const genres = [
  "Ação",
  "Drama",
  "Comédia",
  "Terror",
  "Animação",
  "Ficção científica",
  "Fantasia",
  "Romance",
  "Suspense",
];
export const keywords = {
  Ambientação: [
    "Cidade contemporânea",
    "Futuro distópico",
    "Espaço sideral",
    "Reino medieval",
    "Interior rural",
    "Escola",
    "Segunda Guerra",
    "Mundo sobrenatural",
    "Submundo criminal",
    "Ilha isolada",
    "Universo paralelo",
    "Metrópole futurista",
    "Estação polar",
    "Bastidores de Hollywood",
    "Cidade submersa",
    "Brasil dos anos 1980",
  ],
  Protagonista: [
    "Detetive",
    "Herói relutante",
    "Anti-herói",
    "Família",
    "Cientista",
    "Sobrevivente",
    "Criminoso",
    "Adolescente",
    "Realeza",
    "Criatura mágica",
    "Jornalista",
    "Equipe de especialistas",
    "Artista em crise",
    "Inteligência artificial",
    "Aposentado",
    "Dupla improvável",
  ],
  Conflito: [
    "Vingança",
    "Sobrevivência",
    "Investigação",
    "Conspiração",
    "Amor proibido",
    "Redenção",
    "Invasão alienígena",
    "Disputa de poder",
    "Amizade",
    "Mistério sobrenatural",
    "Ascensão e queda",
    "Viagem no tempo",
    "Segredo de família",
    "Último trabalho",
    "Identidade perdida",
    "Rebelião",
  ],
  Tom: [
    "Sombrio",
    "Épico",
    "Realista",
    "Irreverente",
    "Emocional",
    "Perturbador",
    "Esperançoso",
    "Satírico",
    "Contemplativo",
    "Surreal",
  ],
  Desfecho: [
    "Final feliz",
    "Trágico",
    "Reviravolta",
    "Ambíguo",
    "Sacrifício",
    "Gancho para sequência",
    "Reconciliação",
    "Ciclo se repete",
  ],
};
export const affinities = {
  Ação: [
    [
      "Submundo criminal",
      "Futuro distópico",
      "Metrópole futurista",
      "Estação polar",
    ],
    [
      "Herói relutante",
      "Anti-herói",
      "Equipe de especialistas",
      "Dupla improvável",
    ],
    ["Vingança", "Sobrevivência", "Conspiração", "Último trabalho", "Rebelião"],
    ["Épico", "Sombrio", "Irreverente"],
    ["Sacrifício", "Reviravolta", "Gancho para sequência"],
  ],
  Drama: [
    [
      "Cidade contemporânea",
      "Interior rural",
      "Segunda Guerra",
      "Brasil dos anos 1980",
      "Bastidores de Hollywood",
    ],
    ["Família", "Jornalista", "Adolescente", "Artista em crise", "Aposentado"],
    [
      "Redenção",
      "Ascensão e queda",
      "Amor proibido",
      "Segredo de família",
      "Identidade perdida",
    ],
    ["Realista", "Emocional", "Contemplativo"],
    ["Trágico", "Ambíguo", "Sacrifício", "Reconciliação"],
  ],
  Comédia: [
    [
      "Cidade contemporânea",
      "Escola",
      "Interior rural",
      "Bastidores de Hollywood",
    ],
    [
      "Família",
      "Adolescente",
      "Herói relutante",
      "Dupla improvável",
      "Aposentado",
    ],
    ["Amizade", "Amor proibido", "Ascensão e queda", "Último trabalho"],
    ["Irreverente", "Satírico", "Surreal"],
    ["Final feliz", "Reviravolta", "Reconciliação"],
  ],
  Terror: [
    [
      "Ilha isolada",
      "Mundo sobrenatural",
      "Interior rural",
      "Estação polar",
      "Cidade submersa",
    ],
    ["Sobrevivente", "Família", "Adolescente", "Inteligência artificial"],
    [
      "Sobrevivência",
      "Mistério sobrenatural",
      "Investigação",
      "Segredo de família",
    ],
    ["Perturbador", "Sombrio", "Surreal"],
    ["Trágico", "Ambíguo", "Reviravolta", "Ciclo se repete"],
  ],
  Animação: [
    ["Reino medieval", "Universo paralelo", "Escola", "Cidade submersa"],
    [
      "Criatura mágica",
      "Família",
      "Adolescente",
      "Dupla improvável",
      "Inteligência artificial",
    ],
    ["Amizade", "Redenção", "Sobrevivência", "Identidade perdida"],
    ["Esperançoso", "Irreverente", "Emocional"],
    ["Final feliz", "Sacrifício", "Reconciliação"],
  ],
  "Ficção científica": [
    [
      "Espaço sideral",
      "Futuro distópico",
      "Metrópole futurista",
      "Universo paralelo",
      "Cidade submersa",
    ],
    [
      "Cientista",
      "Equipe de especialistas",
      "Sobrevivente",
      "Inteligência artificial",
    ],
    [
      "Invasão alienígena",
      "Viagem no tempo",
      "Conspiração",
      "Identidade perdida",
      "Rebelião",
    ],
    ["Épico", "Perturbador", "Sombrio", "Contemplativo", "Surreal"],
    ["Ambíguo", "Reviravolta", "Sacrifício", "Ciclo se repete"],
  ],
  Fantasia: [
    [
      "Reino medieval",
      "Mundo sobrenatural",
      "Universo paralelo",
      "Cidade submersa",
    ],
    ["Realeza", "Criatura mágica", "Herói relutante", "Dupla improvável"],
    ["Disputa de poder", "Redenção", "Amizade", "Rebelião"],
    ["Épico", "Esperançoso", "Surreal"],
    ["Gancho para sequência", "Sacrifício", "Final feliz", "Reconciliação"],
  ],
  Romance: [
    [
      "Cidade contemporânea",
      "Interior rural",
      "Escola",
      "Brasil dos anos 1980",
      "Bastidores de Hollywood",
    ],
    ["Adolescente", "Família", "Jornalista", "Artista em crise", "Aposentado"],
    ["Amor proibido", "Amizade", "Redenção", "Segredo de família"],
    ["Emocional", "Esperançoso", "Realista", "Contemplativo"],
    ["Final feliz", "Trágico", "Reconciliação"],
  ],
  Suspense: [
    [
      "Cidade contemporânea",
      "Ilha isolada",
      "Submundo criminal",
      "Estação polar",
      "Bastidores de Hollywood",
    ],
    ["Detetive", "Jornalista", "Anti-herói", "Artista em crise"],
    [
      "Investigação",
      "Conspiração",
      "Mistério sobrenatural",
      "Último trabalho",
      "Identidade perdida",
    ],
    ["Sombrio", "Perturbador", "Realista", "Contemplativo"],
    ["Reviravolta", "Ambíguo", "Ciclo se repete"],
  ],
};
export const genreTargets = {
  Ação: [20, 50, 30],
  Drama: [55, 20, 25],
  Terror: [25, 30, 45],
  Animação: [30, 45, 25],
  Comédia: [50, 15, 35],
  "Ficção científica": [30, 45, 25],
  Fantasia: [35, 40, 25],
  Romance: [50, 20, 30],
  Suspense: [40, 25, 35],
};
export const phaseTargets = {
  Desenvolvimento: genreTargets,
  Filmagem: {
    Ação: [25, 45, 30],
    Drama: [50, 25, 25],
    Terror: [30, 30, 40],
    Animação: [25, 50, 25],
    Comédia: [45, 20, 35],
    "Ficção científica": [25, 45, 30],
    Fantasia: [30, 45, 25],
    Romance: [50, 25, 25],
    Suspense: [35, 30, 35],
  },
  "Pós-produção": {
    Ação: [40, 30, 30],
    Drama: [50, 30, 20],
    Terror: [40, 40, 20],
    Animação: [30, 25, 45],
    Comédia: [50, 30, 20],
    "Ficção científica": [30, 25, 45],
    Fantasia: [30, 30, 40],
    Romance: [45, 40, 15],
    Suspense: [50, 35, 15],
  },
};
const people = [
  ["Alex Morgan", "Direção", 82, 3, "men", 2, "Ação"],
  ["Sofia Bennett", "Direção", 65, 1, "women", 3, "Drama"],
  ["Maya Brooks", "Elenco", 90, 5, "women", 4, "Romance"],
  ["Daniel Reed", "Elenco", 70, 2, "men", 5, "Comédia"],
  ["Elena Park", "Roteiro", 85, 2, "women", 6, "Suspense"],
  ["Lucas Stone", "Roteiro", 64, 1, "men", 7, "Fantasia"],
  ["Isabel Duarte", "Direção", 89, 6, "women", 44, "Drama"],
  ["Marcus Hale", "Direção", 94, 9, "men", 52, "Ação"],
  ["Noah Kim", "Direção", 77, 2.4, "men", 22, "Terror"],
  ["Clara Moretti", "Direção", 84, 4, "women", 25, "Fantasia"],
  ["Victor Laurent", "Direção", 72, 1.7, "men", 34, "Suspense"],
  ["Aisha Monroe", "Direção", 92, 7, "women", 48, "Ficção científica"],
  ["Liam Foster", "Elenco", 86, 4, "men", 12, "Ação"],
  ["Zoe Sinclair", "Elenco", 91, 7, "women", 32, "Drama"],
  ["Rafael Costa", "Elenco", 74, 1.5, "men", 45, "Comédia"],
  ["Amara Okafor", "Elenco", 83, 3, "women", 49, "Suspense"],
  ["Hugo Miller", "Elenco", 68, 0.8, "men", 64, "Terror"],
  ["Nina Rossi", "Elenco", 96, 12, "women", 68, "Romance"],
  ["Oliver Grant", "Elenco", 92, 9, "men", 75, "Fantasia"],
  ["Jade Wilson", "Elenco", 79, 2, "women", 65, "Animação"],
  ["Leo Tanaka", "Roteiro", 88, 3.5, "men", 51, "Ficção científica"],
  ["Bianca Reyes", "Roteiro", 95, 5, "women", 54, "Drama"],
  ["Samir Khan", "Roteiro", 76, 1.2, "men", 46, "Ação"],
  ["Eva Lind", "Roteiro", 82, 2, "women", 71, "Terror"],
  ["Theo Brooks", "Roteiro", 70, 0.7, "men", 38, "Comédia"],
  ["Camila Reed", "Roteiro", 90, 4, "women", 79, "Romance"],
  ["Luiza Nascimento", "Direção", 62, 0.6, "women", 17, "Comédia"],
  ["Tomas Vidal", "Direção", 68, 0.9, "men", 18, "Animação"],
  ["Yara Santana", "Roteiro", 66, 0.55, "women", 19, "Animação"],
  ["Davi Campos", "Elenco", 61, 0.45, "men", 20, "Drama"],
  ["Manuela Prado", "Elenco", 65, 0.65, "women", 21, "Ficção científica"],
  ["Ravi Torres", "Roteiro", 69, 0.75, "men", 23, "Fantasia"],
  ["Sabrina Valente", "Direção", 75, 1.5, "women", 24, "Romance"],
  ["Enzo Carvalho", "Elenco", 73, 1.2, "men", 27, "Suspense"],
  ["Cecília Ramos", "Roteiro", 78, 1.4, "women", 28, "Drama"],
  ["Mateo Cruz", "Elenco", 80, 2.2, "men", 29, "Ação"],
];
const personalities = ["Parceiro", "Artista", "Estrela", "Pragmático"];
export const talent = people.map(
  ([name, role, skill, cost, sex, pic, specialty], index) => ({
    name,
    role,
    skill,
    cost,
    specialty,
    portrait: `https://randomuser.me/api/portraits/${sex}/${pic}.jpg`,
    personality: personalities[index % personalities.length],
    popularity: Math.max(
      8,
      Math.round((skill - 50) * 1.7 + (role === "Elenco" ? 10 : 0)),
    ),
    bio: [
      "Gosta de reencontrar equipes em que confia. Valoriza relacionamento e estabilidade.",
      "Procura projetos autorais. Liberdade criativa pode valer mais que o maior cachê.",
      "Atrai atenção antes da estreia. Tem exigências altas e cuida da própria imagem.",
      "Prefere propostas objetivas. Aceita dividir o risco quando o projeto tem potencial.",
    ][index % personalities.length],
  }),
);
export const upgrades = [
  {
    name: "Estúdio independente",
    cost: 0,
    xp: 0,
    slots: 2,
    description:
      "Duas produções simultâneas. Encontre sua voz e forme o primeiro público.",
  },
  {
    name: "Complexo de produção",
    cost: 12,
    xp: 60,
    slots: 3,
    description:
      "Três produções, estúdio de som e efeitos. Construa uma equipe recorrente.",
  },
  {
    name: "Campus cinematográfico",
    cost: 32,
    xp: 190,
    slots: 5,
    description:
      "Cinco produções e agência própria. Um calendário de estreias completo.",
  },
  {
    name: "Império internacional",
    cost: 70,
    xp: 430,
    slots: 8,
    description:
      "Oito produções. Franquias, prestígio e alcance internacional.",
  },
];
export const research = [
  {
    id: "writing",
    name: "Sala de roteiristas",
    cost: 20,
    price: 2,
    description:
      "+4 pontos de execução criativa. Desenvolver ideias incomuns fica mais seguro.",
  },
  {
    id: "camera",
    name: "Cinema digital",
    cost: 35,
    price: 4,
    description: "+4 pontos de execução técnica em todas as produções.",
  },
  {
    id: "distribution",
    name: "Rede internacional",
    cost: 50,
    price: 6,
    description:
      "+15% de alcance nos cinemas; não altera a porcentagem da distribuidora.",
  },
  {
    id: "marketing",
    name: "Inteligência de audiência",
    cost: 25,
    price: 3,
    description:
      "+20% de eficiência de divulgação. O retorno continua decrescente.",
  },
  {
    id: "casting",
    name: "Laboratório de casting",
    cost: 30,
    price: 3,
    description:
      "+3 pontos de execução com equipe completa e até 8% de desconto em novas negociações.",
  },
  {
    id: "franchise",
    name: "Bíblia de universos",
    cost: 45,
    price: 4,
    description:
      "Reduz pela metade a perda criativa por repetição em continuações.",
  },
  {
    id: "restoration",
    name: "Catálogo remasterizado",
    cost: 65,
    price: 6,
    description:
      "+15% no valor de novos contratos de streaming; fortalece a vida longa do catálogo.",
  },
  {
    id: "workflow",
    name: "Produção integrada",
    cost: 55,
    price: 5,
    description:
      "Novos projetos acima de quatro semanas levam uma semana a menos.",
  },
];
export const rooms = [
  {
    id: "qa",
    name: "Sala de exibição",
    cost: 3,
    level: 0,
    description:
      "Libera até duas sessões de teste por filme: +3 de execução por sessão, US$ 0,6 mi e uma semana cada.",
  },
  {
    id: "sound",
    name: "Estúdio de som",
    cost: 5,
    level: 1,
    description:
      "+3 de execução. Trilhas e desenho de som com maior consistência.",
  },
  {
    id: "visual",
    name: "Estúdio de efeitos",
    cost: 8,
    level: 1,
    description:
      "+4 de execução em Ação, Ficção científica, Fantasia e Animação; +1 nos demais.",
  },
  {
    id: "publicity",
    name: "Agência de publicidade",
    cost: 10,
    level: 2,
    description:
      "+10% de alcance teatral. Mantém campanhas coordenadas ao calendário.",
  },
  {
    id: "archive",
    name: "Arquivo cinematográfico",
    cost: 6,
    level: 1,
    description:
      "Relatórios de público gratuitos e +2 pontos de pesquisa por semana.",
  },
];
export const originCatalog = [
  {
    id: "independent",
    name: "Independente",
    description: "Cresça com liberdade e contas enxutas.",
    perks: ["Custos operacionais 25% menores", "Capital inicial padrão"],
    cashBonus: 0,
  },
  {
    id: "commercial",
    name: "Produtora comercial",
    description: "Apoio de investidores para conquistar o público.",
    perks: ["US$ 20 mi a mais no início", "Campanhas 15% mais eficientes"],
    cashBonus: 20,
  },
  {
    id: "auteur",
    name: "Coletivo autoral",
    description: "Uma voz criativa forte, com menos dinheiro para arriscar.",
    perks: [
      "+15 pontos de pesquisa e +5 de reputação",
      "+4 de execução criativa",
      "US$ 10 mi a menos no início",
    ],
    cashBonus: -10,
  },
];
export const difficultyCatalog = {
  relaxed: {
    name: "Criativo",
    cash: 100,
    market: 1.18,
    overhead: 0.8,
    description:
      "Mais fôlego financeiro e público receptivo para experimentar.",
  },
  standard: {
    name: "Carreira",
    cash: 65,
    market: 1,
    overhead: 1,
    description: "Equilíbrio entre liberdade criativa e risco financeiro.",
  },
  challenging: {
    name: "Magnata",
    cash: 45,
    market: 0.88,
    overhead: 1.2,
    description: "Capital curto e disputa intensa por atenção.",
  },
};
export const distributorCatalog = [
  {
    id: "indie",
    partner: "Janela Livre",
    share: 0.5,
    reach: 1.02,
    advance: 0,
    description:
      "Sem adiantamento. Você conserva 50% da bilheteria e lança em circuito independente.",
  },
  {
    id: "wide",
    partner: "Orion Distribution",
    share: 0.4,
    reach: 1.3,
    advance: 0,
    description:
      "Grande circuito, mas menor participação. Você recebe 40% da bilheteria.",
  },
  {
    id: "advance",
    partner: "Ponte Filmes",
    share: 0.35,
    reach: 1.13,
    advance: 0.23,
    description:
      "Adiantamento recobrável: a distribuidora recupera o valor antes de repassar sua participação de 35%.",
  },
];
export const streamerCatalog = [
  {
    partner: "Netflix",
    genres: ["Suspense", "Ação", "Ficção científica"],
    multiplier: 1.03,
    description:
      "Licença de catálogo. Busca alcance e títulos de suspense ou espetáculo.",
  },
  {
    partner: "Prime Video",
    genres: ["Drama", "Comédia", "Terror"],
    multiplier: 1,
    description:
      "Licença de catálogo. Valoriza dramas, comédias e produções eficientes.",
  },
  {
    partner: "Disney+",
    genres: ["Animação", "Fantasia", "Romance"],
    multiplier: 0.98,
    description:
      "Licença de catálogo. Prefere fantasia e títulos para famílias.",
  },
  {
    partner: "Max",
    genres: ["Drama", "Suspense", "Ficção científica"],
    multiplier: 1.06,
    description:
      "Licença de catálogo. Procura prestígio crítico e uma voz autoral.",
  },
];
