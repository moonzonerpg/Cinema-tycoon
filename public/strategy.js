import { unlocked, workplace } from "./rules.js";
export const identities = [
  [
    "Oficina autoral",
    "+5 de crítica nos projetos pequenos. Grandes produções custam 10% a mais.",
  ],
  [
    "Editora comercial",
    "Campanhas rendem mais expectativa. Cada edição física vende com 15% de alcance extra.",
  ],
  [
    "Polo tecnológico",
    "Pesquisa e hardware avançam 30% mais rápido. Engines próprias ganham bônus de qualidade.",
  ],
  [
    "Clube de fãs",
    "Sequências herdam mais expectativa e expansões alcançam 30% mais compradores.",
  ],
];
export const regions = [
  ["Américas", [1, 5, 9, 4], 0.4],
  ["Europa", [2, 3, 5, 4], 0.32],
  ["Ásia-Pacífico", [0, 6, 7, 8], 0.28],
];
export const audiences = ["Global", "Américas", "Europa", "Ásia-Pacífico"];
export const models = [
  ["Venda tradicional", 0, 0, "Uma compra por jogador."],
  [
    "Edição de colecionador",
    9000,
    12,
    "Itens extras para fãs. Preço de referência +25%, demanda mais dependente da nota.",
  ],
  [
    "Jogo contínuo",
    18000,
    24,
    "Requer rede online. Até 52 semanas de vendas, servidores de US$ 1.400 por semana e receita recorrente.",
  ],
];
export const directions = [
  ["Livre", 0, 0],
  ["Narrativa ramificada", 5500, 8],
  ["Mecânicas emergentes", 6000, 10],
  ["Precisão competitiva", 7500, 12],
  ["Atmosfera imersiva", 8000, 14],
  ["Sessões curtas", 3000, 5],
];
export const strengths = [
  [1, 4],
  [3, 4],
  [2, 3],
  [2, 4],
  [1, 4],
  [3, 5],
  [1, 2],
  [3, 5],
  [2, 5],
  [3, 5],
];

export const offers = [
  [
    "A demo virou assunto",
    "Um vídeo da versão de teste começou a circular. A equipe quer aproveitar a atenção antes da estreia.",
    [
      ["Organizar uma prévia", 3500, 0, 20, 2, 0],
      ["Corrigir os erros vistos no vídeo", 2200, 2, 0, -4, 0],
      ["Manter o cronograma", 0, 0, 0, 0, 0],
    ],
  ],
  [
    "Uma ideia no último minuto",
    "O protótipo ganhou um sistema opcional. A equipe acredita que ele pode virar a marca do projeto.",
    [
      ["Integrar o sistema", 4800, 5, 7, 3, 15],
      ["Guardar para a sequência", 0, 0, 0, 0, 0],
      ["Cortar um trecho repetitivo", 0, -2, 0, -2, -10],
    ],
  ],
  [
    "Teste às cegas",
    "Novos jogadores abandonam a primeira fase. Os veteranos adoraram a dificuldade.",
    [
      ["Reescrever o tutorial", 2400, 4, 0, 0, 8],
      ["Divulgar o desafio", 0, -1, 12, 0, 0],
      ["Oferecer dois modos", 4500, 5, 4, 2, 10],
    ],
  ],
  [
    "Um festival abriu inscrições",
    "Há uma vaga para apresentar uma versão jogável no palco principal.",
    [
      ["Montar um estande", 5800, 1, 26, 0, 6],
      ["Enviar uma gravação", 1600, 0, 10, 0, 0],
      ["Focar nos testes", 0, 0, 0, -2, 5],
    ],
  ],
  [
    "Proposta de patrocínio",
    "Uma marca quer aparecer dentro do jogo. O time de arte teme que isso quebre a imersão.",
    [
      ["Aceitar a proposta", -12500, -5, 4, 0, 0],
      ["Só nos créditos", -4200, -1, 0, 0, 0],
      ["Recusar", 0, 1, 0, 0, 0],
    ],
  ],
  [
    "Instabilidade na versão de testes",
    "Uma atualização do motor pode resolver os travamentos, mas mexe em uma parte sensível do código.",
    [
      ["Migrar agora", 4500, 3, 0, -8, 12],
      ["Isolar o problema", 1700, 0, 0, -4, 4],
      ["Reservar mais uma rodada de testes", 0, 0, 0, -3, 9],
    ],
  ],
  [
    "A trilha chamou atenção",
    "Uma banda independente ofereceu gravar o tema principal. O compositor interno também tem uma proposta.",
    [
      ["Gravar com a banda", 5200, 3, 14, 0, 4],
      ["Dar tempo ao compositor", 0, 3, 0, 0, 10],
      ["Seguir a versão atual", 0, 0, 0, 0, 0],
    ],
  ],
  [
    "O teste dividiu a equipe",
    "Parte do estúdio quer um final alternativo. A outra prefere dedicar a última semana ao acabamento.",
    [
      ["Produzir outro final", 3900, 4, 8, 2, 10],
      ["Priorizar acabamento", 2000, 1, 0, -5, 0],
      ["Fechar o escopo", 0, 0, 0, 0, 0],
    ],
  ],
];
export const missions = [
  ["Primeira estreia", "Publique um jogo", 1, 6500],
  ["Além da bolha", "Venda 5.000 cópias ao todo", 5000, 8500],
  ["Oficina", "Tenha 4 profissionais no estúdio", 4, 4500],
  ["Aclamado", "Alcance uma nota de 85", 85, 12000],
  ["Tecnologia local", "Crie uma engine própria", 1, 11000],
  ["Clube", "Conquiste 10 mil fãs", 10000, 20000],
  ["Pesquisa aplicada", "Conclua 6 pesquisas", 6, 15000],
  ["Catálogo vivo", "Publique uma expansão", 1, 9000],
  ["Circuito mundial", "Venda 100 mil cópias", 100000, 30000],
  ["Na vitrine", "Vença uma disputa histórica", 1, 18000],
  ["Fabricante", "Venda 20 mil consoles", 20000, 40000],
  ["Comunidade", "Chegue a 5 mil assinantes", 5000, 25000],
  ["Milionário", "Acumule US$ 1 milhão em caixa", 1000000, 60000],
  ["Legado", "Lance 25 jogos", 25, 95000],
];
export function goals(p) {
  return [
    p.xp.reduce((a, b) => a + b, 0),
    p.units,
    p.staff.length,
    p.record,
    p.engine,
    p.fans,
    p.tech.length,
    p.addons,
    p.units,
    p.victories,
    p.hardware?.sold || 0,
    p.pass?.subs || 0,
    p.cash,
    p.xp.reduce((a, b) => a + b, 0),
  ];
}
export function extra(d, p) {
  const model = models[d.model ?? 0],
    direction = directions[d.direction ?? 0];
  return {
    cost:
      model[1] +
      direction[1] +
      (p.identity === 0 && d.size === 2 ? 12800 : 0) +
      (d.region ? 4500 : 0),
    work: model[2] + direction[2],
  };
}
export function environment(w) {
  const y = unlocked(w);
  return [
    y < 1995
      ? "PC • DOS"
      : y < 2005
        ? "PC • Windows"
        : y < 2015
          ? "PC • Steam"
          : "PC • Steam e lojas digitais",
    "Arcade",
    y < 1989
      ? "NES"
      : y < 1991
        ? "Mega Drive / NES"
        : y < 1995
          ? "SNES / Mega Drive"
          : y < 2000
            ? "PlayStation / Saturn"
            : y < 2006
              ? "PS2 / Dreamcast"
              : y < 2013
                ? "Xbox 360 / Wii"
                : y < 2020
                  ? "PS4 / Xbox One"
                  : "PS5 / Xbox Series",
    y < 1989
      ? "LCD portátil"
      : y < 2001
        ? "Game Boy"
        : y < 2005
          ? "Game Boy Advance"
          : y < 2011
            ? "Nintendo DS / PSP"
            : y < 2017
              ? "3DS / PS Vita"
              : y < 2025
                ? "Nintendo Switch"
                : "Switch / Switch 2",
    y < 2008 ? "Celular • Java" : "iOS / Android",
    "Console próprio",
  ];
}
export const lifespan = (g) => (g.model === 2 ? 52 : 26);
export function producers(p) {
  return new Set(
    p.staff.map((a) => workplace(p, a.id)).filter((r) => r?.type === 0),
  ).size;
}
export const formats = [
  ["Venda direta", 0, 1],
  ["Pré-venda", 8000, 0.84],
  ["Exclusividade", 17500, 0.7],
];

// Fictional offers. The first year is the start of participation in the simulation.
const partners = [
  ["Nintendo", 1985, [7, 6, 5], 0.36, 1.52],
  ["Sega", 1985, [5, 7, 1], 0.45, 1.2],
  ["Capcom", 1985, [4, 1, 7], 0.43, 1.26],
  ["Konami", 1985, [1, 9, 4], 0.49, 1.09],
  ["Electronic Arts", 1985, [9, 3, 5], 0.38, 1.43],
  ["Ubisoft", 1986, [1, 6, 2], 0.42, 1.35],
  ["Square", 1987, [0, 6], 0.47, 1.19, 2002],
  ["Sony", 1994, [1, 6, 5], 0.37, 1.49],
  ["Rockstar Games", 1999, [1, 6, 5], 0.35, 1.57],
  ["Microsoft", 2001, [1, 2, 3], 0.4, 1.4],
  ["Square Enix", 2003, [0, 6], 0.46, 1.23],
  ["Devolver Digital", 2009, [7, 8, 1], 0.6, 0.94],
  ["Annapurna Interactive", 2016, [8, 6, 7], 0.56, 1.02],
];
export function publishers(w, p, g) {
  const year = unlocked(w);
  const list = partners
    .filter(([, start, , , , end]) => year >= start && (!end || year <= end))
    .map(([name, , genres, share, reach]) => {
      const fit = genres.includes(g.genre);
      const trust = p.relations?.[name] || 0;
      const appeal =
        (fit ? 18 : 0) +
        Math.floor(g.hype / 5) +
        Math.min(18, Math.floor(Math.sqrt(p.fans) / 8)) +
        trust +
        Math.min(8, p.xp[g.genre]);
      return {
        name,
        fit,
        trust,
        appeal,
        share: share + trust * 0.004,
        reach: reach * (fit ? 1.12 : 1),
      };
    })
    .sort((a, b) => b.appeal - a.appeal);
  list.splice(2, 0, {
    name: "Distribuição própria",
    share: 0.92,
    reach: 0.86,
    appeal: 0,
  });
  return list;
}
export function deal(g, channel, format, w, p, ask = 0) {
  const partner = publishers(w, p, g)[channel];
  const factor = 1 + g.size;
  const accepted = ask === 0 || (channel !== 2 && partner.appeal >= ask * 12);
  const share = partner.share * formats[format][2] + ask * 0.04;
  const reach = partner.reach * (format === 2 ? 1.15 : 1) * (1 - ask * 0.055);
  return {
    name: partner.name,
    advance: formats[format][1] * factor,
    share,
    reach,
    accepted,
    fit: partner.fit,
    trust: partner.trust,
  };
}
