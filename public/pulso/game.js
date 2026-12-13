export const zones = [
  "Jaraguá",
  "Santana",
  "Guarulhos",
  "Lapa",
  "Sé",
  "Mooca",
  "Pinheiros",
  "Liberdade",
  "Santos",
];
export const crews = [
  [
    "Lua",
    "Motofrete",
    "Ecoa sua primeira ordem, somando 2 de influência no alvo.",
  ],
  [
    "Cromo",
    "Apagão",
    "Reduz em 2 a influência de cada rival no primeiro alvo.",
  ],
  [
    "Iara",
    "Colmeia",
    "Espalha 1 de influência em cada vizinho do primeiro alvo.",
  ],
  ["Zero", "Reserva", "Ganha 3 de energia agora e 1 ponto nesta rodada."],
];
export const cards = [
  ["Incursão", 2, 0, "+3 de influência."],
  ["Firewall", 1, 1, "+1 e protege sua influência contra perdas nesta rodada."],
  ["Linha viva", 3, 2, "+2 e mais 1 em cada vizinho."],
  ["Ruído", 2, 3, "+1 e tira 2 de cada rival."],
  ["Arrancada", 1, 0, "+3 se você não tinha presença aqui. Senão, +1."],
  ["Memória", 2, 1, "Dobra sua influência inicial até +5. Mínimo +1."],
  ["Conexão", 2, 2, "+1 e mais 1 por vizinho que você controla."],
  ["Antena", 1, 3, "+1 e rende 2 pontos se você dominar o alvo."],
  ["Desvio", 1, 0, "+2 e recupera 2 de energia na próxima rodada."],
  [
    "Vírus",
    3,
    1,
    "+2 e corta pela metade o sinal inicial rival, arredondando a perda para cima.",
  ],
  ["Expresso", 3, 2, "+4 na borda do mapa. +2 no centro."],
  ["Frequência", 2, 3, "+4 no distrito em destaque. +2 nos demais."],
];
export const chapters = [
  [
    "Sinal pirata",
    "A prefeitura vendeu o silêncio de São Paulo. Lua ainda tem uma antena e seis noites para devolver a voz às ruas.",
    "Termine em primeiro.",
    6,
    1,
  ],
  [
    "Ponto cego",
    "Uma voz nos trilhos repete seu nome de infância. A última transmissão saiu da Sé.",
    "Vença e controle a Sé no fim.",
    7,
    1,
  ],
  [
    "Linha fantasma",
    "O trem sem maquinista transporta lembranças roubadas. Abra uma rota antes que ele escape.",
    "Vença e complete uma linha ou coluna no fim.",
    7,
    2,
  ],
  [
    "Cidade de vidro",
    "Iara encontrou o arquivo das pessoas apagadas. Os três coletivos querem decidir quem volta.",
    "Vença com pelo menos 30 pontos.",
    8,
    2,
  ],
  [
    "Maré alta",
    "O arquivo precisa sair pelo litoral. A chuva está apagando as ruas, quarteirão por quarteirão.",
    "Vença e controle Santos no fim. O destaque perde o sinal entre rodadas.",
    8,
    2,
  ],
  [
    "Última aurora",
    "Quatro vozes. Uma frequência. A cidade inteira espera que você abra o canal e devolva os nomes ao amanhecer.",
    "Vença contra três rivais. Linhas valem 5 pontos.",
    9,
    3,
  ],
];
export const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
];
export const near = (i) =>
  zones
    .map((_, j) => j)
    .filter(
      (j) =>
        Math.abs((j % 3) - (i % 3)) +
          Math.abs(((j / 3) | 0) - ((i / 3) | 0)) ===
        1,
    );
export function owner(row) {
  let m = Math.max(...row);
  return m && row.indexOf(m) === row.lastIndexOf(m) ? row.indexOf(m) : -1;
}
const shuffle = (a) => {
  for (let i = a.length - 1; i; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const draw = (p) => {
  while (p.hand.length < 5) {
    if (!p.deck.length)
      p.deck = shuffle(
        cards.map((_, i) => i).filter((i) => !p.hand.includes(i)),
      );
    p.hand.push(p.deck.pop());
  }
};
export function start(list, level = -1) {
  let people = list.map(({ name, c }) => ({
    name,
    c,
    hand: [],
    deck: [],
    score: 0,
    power: 5,
    used: false,
    plan: null,
  }));
  if (level >= 0)
    for (let j = 1; j <= chapters[level][4]; j++) {
      let c = (people[0].c + 1 + ((level + j - 1) % 3)) % 4;
      people.push({
        c,
        name: crews[c][0],
        hand: [],
        deck: [],
        score: 0,
        power: 5,
        used: false,
        plan: null,
      });
    }
  let grid = zones.map(() => people.map(() => 0)),
    spots = shuffle([0, 8, 2, 6].slice(0, people.length));
  people.forEach((p, i) => {
    grid[spots[i]][i] = 2;
    draw(p);
  });
  return {
    people,
    grid,
    level,
    turn: 1,
    max: chapters[level]?.[3] || 8,
    order: shuffle(zones.map((_, i) => i)),
    logs: [],
  };
}
export function validate(g, i, a) {
  const p = g.people[i];
  if (
    g.end ||
    g.turn !== a.turn ||
    p.plan ||
    !Array.isArray(a.moves) ||
    a.moves.length !== 2 ||
    typeof a.boost !== "boolean" ||
    (a.boost && p.used)
  )
    throw Error("Plano indisponível.");
  let cost = 0;
  for (const m of a.moves) {
    if (
      !Array.isArray(m) ||
      m.length !== 2 ||
      !p.hand.includes(m[0]) ||
      !Number.isInteger(m[1]) ||
      !zones[m[1]]
    )
      throw Error("Ordem inválida.");
    cost += cards[m[0]][1];
  }
  if (
    a.moves[0][0] === a.moves[1][0] ||
    cost > p.power + (a.boost && p.c === 3 ? 3 : 0)
  )
    throw Error("Verifique as cartas e a energia.");
  p.plan = { moves: a.moves, boost: a.boost };
}
export function resolve(g) {
  const { people, grid, turn, level } = g,
    hot = g.order[turn - 1],
    old = grid.map(owner),
    add = grid.map((r) => r.map(() => 0)),
    loss = structuredClone(add),
    safe = structuredClone(add),
    details = [];
  if (!people.every((p) => p.plan)) throw Error("Faltam planos.");
  people.forEach((p, i) => {
    const { moves, boost } = p.plan,
      first = moves[0][1];
    let charge = 0,
      spent = 0;
    if (boost) {
      p.used = true;
      if (p.c === 0) add[first][i] += 2;
      if (p.c === 1)
        people.forEach((_, j) => {
          if (i !== j) loss[first][j] += 2;
        });
      if (p.c === 2) near(first).forEach((z) => add[z][i]++);
      if (p.c === 3) charge += 3;
    }
    for (const [k, z] of moves) {
      spent += cards[k][1];
      const n = grid[z][i];
      add[z][i] += [
        3,
        1,
        2,
        1,
        n ? 1 : 3,
        Math.min(5, Math.max(n, 1)),
        1 + near(z).filter((f) => old[f] === i).length,
        1,
        2,
        2,
        z === 4 ? 2 : 4,
        z === hot ? 4 : 2,
      ][k];
      if (k === 1) safe[z][i] = 1;
      if (k === 2) near(z).forEach((f) => add[f][i]++);
      if (k === 8) charge += 2;
      if (k === 3 || k === 9)
        people.forEach((_, j) => {
          if (i !== j) loss[z][j] += k === 3 ? 2 : Math.ceil(grid[z][j] / 2);
        });
      p.hand.splice(p.hand.indexOf(k), 1);
    }
    p.power = Math.min(7, 5 + Math.max(0, p.power - spent + charge));
    draw(p);
  });
  g.grid = grid.map((r, z) =>
    r.map((n, i) =>
      Math.min(12, Math.max(0, n + add[z][i] - (safe[z][i] ? 0 : loss[z][i]))),
    ),
  );
  const controls = g.grid.map(owner);
  people.forEach((p, i) => {
    let owned = controls.filter((x) => x === i).length,
      bonus = lines.filter((l) => l.every((z) => controls[z] === i)).length;
    let gain =
      owned +
      bonus * (level === 5 ? 5 : 3) +
      (controls[hot] === i ? 2 : 0) +
      (p.plan.moves.some(([k, z]) => k === 7 && controls[z] === i) ? 2 : 0) +
      Number(p.plan.boost && p.c === 3);
    p.score += gain;
    details.push({ ...p.plan, gain, owned, bonus });
    p.plan = null;
  });
  g.logs.unshift({ turn, details, hot, controls });
  if (level === 4 && turn < g.max) g.grid[hot].fill(0);
  if (turn === g.max) {
    let best = Math.max(...people.map((p) => p.score));
    g.end = people
      .map((p, i) => (p.score === best ? i : -1))
      .filter((i) => i >= 0);
    g.win =
      g.end.includes(0) &&
      [
        true,
        controls[4] === 0,
        !!details[0].bonus,
        people[0].score >= 30,
        g.grid[8] && owner(g.grid[8]) === 0,
        true,
      ][level];
  } else g.turn++;
}
export function ai(g, i) {
  let best = -Infinity,
    plan;
  const p = g.people[i],
    boost = !p.used && (g.turn === g.max || Math.random() < 0.19),
    hot = g.order[g.turn - 1];
  for (const a of p.hand)
    for (const b of p.hand) {
      if (a === b || cards[a][1] + cards[b][1] > p.power) continue;
      for (let z = 0; z < 9; z++)
        for (let t = 0; t < 9; t++) {
          let val = Math.random() * (g.level === 0 ? 12 : 3);
          for (const [k, f] of [
            [a, z],
            [b, t],
          ]) {
            let row = g.grid[f],
              diff = Math.max(...row.filter((_, j) => j !== i)) - row[i],
              adj = near(f).filter((v) => owner(g.grid[v]) === i).length;
            val +=
              (f === hot ? 3 : 0) +
              lines.filter(
                (l) =>
                  l.includes(f) &&
                  l.filter((v) => owner(g.grid[v]) === i).length === 2,
              ).length *
                3 +
              4 -
              Math.abs(diff - 1) +
              (k === 2
                ? near(f).length
                : k === 5
                  ? Math.min(4, row[i]) - 2
                  : k === 6
                    ? adj
                    : k === 4 && row[i]
                      ? -1
                      : k === 11 && f === hot
                        ? 2
                        : k === 7
                          ? 1
                          : 0);
          }
          if (z === t) val -= 3;
          if (val > best) {
            best = val;
            plan = {
              turn: g.turn,
              boost,
              moves: [
                [a, z],
                [b, t],
              ],
            };
          }
        }
    }
  validate(g, i, plan);
}
