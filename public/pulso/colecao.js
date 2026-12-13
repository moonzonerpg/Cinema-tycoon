import { cards, crews } from "./game.js";
export const looks = [
  ["Pôr do sol", "#ffaf66", 46],
  ["Mar elétrico", "#4dfff3", 45],
  ["Órbita", "#e6a0ff", 54],
];
export const gadgets = [
  ["Cofrinho", "+2 créditos no início de cada missão.", 19],
  ["Passe de trem", "+1 de influência na Sé ao iniciar a missão.", 17],
  ["Ampliador", "+1 de energia inicial até o máximo de 7.", 8],
];
export const stock = [
  ...cards.slice(24).map(([name, , , text], i) => ({
    name,
    text,
    type: "Carta",
    cost: 100,
    img: [23, 51, 57, 53, 17, 50, 28, 49, 46, 40, 8, 54][i],
  })),
  ...[6, 7].map((i, j) => ({
    name: crews[i][0],
    text: crews[i][2],
    type: "Agente",
    cost: 160,
    img: [42, 44][j],
  })),
  ...looks.map(([name, , img]) => ({
    name,
    text: "Cores e fundo do menu.",
    type: "Tema",
    cost: 80,
    img,
  })),
  ...gadgets.map(([name, text, img]) => ({
    name,
    text,
    type: "Item de campanha",
    cost: 100,
    img,
  })),
];
export function initProfile(passes = 0) {
  return {
    balance: passes * 45,
    tickets: passes,
    owned: [],
    stars: passes,
    levels: [0, 0, 0, 0],
    tasks: [],
    cleared: Array.from({ length: 6 }, () => false),
    receipts: {},
    theme: -1,
    gadget: -1,
  };
}
export const missing = (p) =>
  stock.map((_, i) => i).filter((i) => !p.owned.includes(i));
export function unlock(p, id) {
  const left = missing(p);
  if (!left.length) throw Error("Coleção completa.");
  if (id === undefined) {
    if (p.tickets > 0) p.tickets--;
    else if (p.balance >= 60) p.balance -= 60;
    else throw Error("Faltam pontos para girar.");
    id = left[Math.floor(Math.random() * left.length)];
  } else {
    if (!left.includes(id) || p.balance < stock[id].cost)
      throw Error("Compra indisponível.");
    p.balance -= stock[id].cost;
  }
  p.owned.push(id);
  if (p.owned.length === stock.length) {
    p.balance += p.tickets * 60;
    p.tickets = 0;
  }
  return id;
}
export const upgrades = [
  ["Caixa coletivo", "+1 crédito inicial por nível."],
  ["Transmissor", "+1 de influência no distrito de origem por nível."],
  ["Bateria", "+1 de energia inicial por nível, até 7."],
  ["Arquivo vivo", "+1 de fita inicial por nível, até 2."],
];
export function prepare(p, g) {
  let q = g.people[0];
  q.coins += p.levels[0] + (p.gadget === 0 ? 2 : 0);
  g.grid[q.pos][0] += p.levels[1];
  q.power = Math.min(7, q.power + p.levels[2] + Number(p.gadget === 2));
  q.tape = Math.min(2, q.tape + p.levels[3]);
  if (p.gadget === 1) g.grid[4][0]++;
}
export const objectives2 = [
  [
    "Construir uma antena",
    "Dominar o destaque em duas rodadas",
    "Recrutar alguém na rua",
  ],
  [
    "Completar um serviço",
    "Fechar uma linha",
    "Ter presença em seis distritos ao final",
  ],
  [
    "Usar a habilidade do agente",
    "Instalar duas antenas",
    "Fechar duas linhas no mesmo turno",
  ],
  [
    "Ter dois especialistas",
    "Receber 9 pontos de uma fita",
    "Controlar a Sé em três rodadas",
  ],
  ["Encerrar com 6 créditos", "Fazer dois serviços", "Somar 25 pontos"],
  ["Fechar uma rota", "Cumprir o contrato secreto", "Chegar a 40 pontos"],
];
export function tasks(g) {
  let q = g.people[0],
    d = g.logs.map((l) => l.details[0]);
  return [
    [
      q.towers.length >= 1,
      d.filter((t) => t.spotlight > 0).length >= 2,
      d.some((t) => t.op >= 13),
    ],
    [
      q.served >= 1,
      d.some((t) => t.bonus),
      g.end && g.grid.filter((r) => r[0] > 0).length >= 6,
    ],
    [
      q.used || d.some((t) => t.boost),
      q.towers.length >= 2,
      d.some((t) => t.bonus >= 2),
    ],
    [
      q.team.length >= 2,
      d.some((t) => t.cash >= 9),
      g.logs.filter((l) => l.controls[4] === 0).length >= 3,
    ],
    [g.end && q.coins >= 6, q.served >= 2, q.score >= 25],
    [d.some((t) => t.bonus), d.some((t) => t.contract), q.score >= 40],
  ][g.level];
}
export function award(p, g, me) {
  if (!g.end || !g.id) return;
  const key = g.id;
  if (p.receipts[key]) return p.receipts[key];
  const won = g.level >= 0 ? g.win : g.end.includes(me);
  let points = won ? 65 : 0,
    tickets = won ? 1 : 0,
    stars = 0;
  if (g.trip != null) {
    p.trips ??= [];
    const fresh = g.win && !p.trips.includes(g.trip);
    points = fresh ? 40 : 0;
    stars = fresh ? 1 : 0;
    tickets = fresh && p.trips.includes(g.trip ^ 1) ? 1 : 0;
    if (fresh) p.trips.push(g.trip);
  }
  if (g.abyss) {
    points = (g.stage - 1) * 12 + g.risk * 15 + (won ? 80 : 0);
    tickets = won ? 2 : 0;
  }
  if (g.story) {
    if (won && !p.cleared[g.level]) {
      p.cleared[g.level] = true;
      stars++;
      points += 30;
      if (g.level === 5) tickets += 2;
    }
    tasks(g).forEach((done, i) => {
      let k = 3 * g.level + i;
      if (done && !p.tasks.includes(k)) {
        stars++;
        points += 30;
        p.tasks.push(k);
      }
    });
  }
  if (!missing(p).length) {
    points += tickets * 60;
    tickets = 0;
  }
  p.balance += points;
  p.tickets += tickets;
  p.stars += stars;
  return (p.receipts[key] = { points, tickets, stars });
}
export const episodes = [
  [
    [
      46,
      "Bia • Ontem",
      "Caio prometeu guardar uma música de cada ouvinte. Hoje, a primeira fita voltou sem refrão.",
    ],
    [
      53,
      "Caderno de pedidos",
      "A letra desenha uma lista de endereços. Na margem, um recado para a irmã.",
    ],
    [
      31,
      "Bia",
      "Ele escreveu nosso endereço antigo. A gente nunca contou esse lugar pra ninguém.",
    ],
  ],
  [
    [
      17,
      "Praça da Sé",
      "A banca tem uma gaveta falsa. Duas certidões mostram a mesma digital e nomes diferentes.",
    ],
    [
      34,
      "Davi",
      "Uma é a minha. A outra é do homem que eu aceitei esquecer por dinheiro.",
    ],
    [6, "Registro 08", "O recibo leva a assinatura de Caio. A data é amanhã."],
  ],
  [
    [
      50,
      "Depósito",
      "No último vagão, um armário pulsa ao ritmo de um coração.",
    ],
    [
      37,
      "Noé",
      "Esse coração é meu. Eu reconheço o intervalo. Tenho uma arritmia desde menino.",
    ],
    [
      51,
      "Planta da rede",
      "Os trilhos carregam memórias para render juros. Cada lembrança esquecida vira uma licença de uso.",
    ],
  ],
  [
    [
      33,
      "Jana",
      "Fui eu quem convenceu Caio a licenciar o arquivo. Só íamos pagar as dívidas do estúdio.",
    ],
    [
      8,
      "Fita 44",
      "Uma voz pede para apagar uma tarde. O contrato autoriza apagar a vida inteira.",
    ],
    [
      31,
      "Bia",
      "Quando meu irmão voltar, ele vai ter de explicar isso ao vivo.",
    ],
  ],
  [
    [
      45,
      "Cais abandonado",
      "Os passageiros desceram do trem sem nome. Uma voluntária distribui etiquetas em branco.",
    ],
    [
      42,
      "Voluntário",
      "Na primeira noite, ninguém escreveu nada. Na segunda, começaram a inventar os próprios nomes.",
    ],
    [
      40,
      "Aviso da maré",
      "O rádio anuncia que o próximo apagão vai incluir todo o litoral.",
    ],
  ],
  [
    [
      36,
      "Caio",
      "Eu deixei uma cópia de segurança em cada música que a Bia guardou. Se vocês cantarem, a cidade vai se ouvir.",
    ],
    [
      49,
      "Milhares de ouvintes",
      "A primeira voz falha. A segunda erra a letra. A terceira é de uma criança que nunca nasceu nos registros.",
    ],
    [
      38,
      "Amanhecer",
      "A rede oferece duas assinaturas. A sua e a de cada pessoa que voltou a existir.",
    ],
  ],
];
