import { met } from "./cidade.js";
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

crews.push(["Nexo", "Reflexo", "Soma 2 de influência no segundo alvo."]);
cards.push(
  ["Enxame", 2, 2, "+1 aqui e +1 em cada casa na diagonal imediata."],
  ["Pedágio", 1, 0, "+2. Se um rival também mirar aqui, ganhe 2 pontos."],
  ["Âncora", 2, 1, "+2 e protege você aqui e nos vizinhos."],
  ["Repetidor", 2, 3, "+2. Se for a segunda ordem no mesmo alvo, +5 no lugar."],
  ["Contrafluxo", 2, 0, "+4 em domínio rival. Senão, +1."],
  ["Repique", 1, 3, "+1. Se a outra carta for da mesma família, +3 no lugar."],
  ["Catraca", 2, 2, "+2 aqui e +1 em cada outra casa da coluna."],
  ["Viaduto", 2, 2, "+2 aqui e +1 em cada outra casa da linha."],
  ["Arrastão", 3, 3, "+2 aqui. Cada rival perde 1 nos vizinhos."],
  ["Supernova", 3, 0, "+6 aqui. Perca 1 de influência em cada vizinho."],
  ["Arquivista", 1, 1, "+1. Ganhe 1 ponto por vizinho já seu, até 2."],
  [
    "Inversor",
    2,
    1,
    "+2 aqui. Também +2 no distrito oposto pelo centro. Na Sé, só +2.",
  ],
);
crews.push(
  ["Lira", "Dueto", "Protege os dois alvos e soma 1 em cada ordem."],
  ["Dino", "Atalho", "Soma 2 na Sé e 1 no primeiro alvo."],
  ["Uma", "Sintonizar", "Soma 3 no distrito em destaque."],
);
export const origins = [
  "Começa com 2 créditos extras.",
  "Começa com +2 no sinal de origem.",
  "Começa com +1 em cada vizinho da origem.",
  "Começa com energia cheia.",
  "Começa com +1 na Sé e +1 de energia.",
  "Começa com uma fita no nível 1.",
  "Começa com um crédito extra e +1 no sinal de origem.",
  "Começa com +2 no primeiro destaque.",
];
cards.push(
  ["Carona", 1, 0, "+3 onde a equipe iniciou o turno. Fora dali, +1."],
  ["Farol", 2, 2, "+4 em antena própria ou em sua vizinhança. Senão, +2."],
  ["Mosaico", 2, 1, "+2 e protege as suas antenas contra rivais."],
  ["Arquivo", 2, 3, "+2 e mais 1 por nível da fita inicial."],
  ["Lotação", 2, 0, "+1 e mais 1 por rival presente, até +5 no total."],
  ["Interfone", 1, 2, "+1 aqui e +1 onde a equipe iniciou o turno."],
  ["Cofre", 3, 1, "+4 e proteção neste alvo."],
  ["Coral", 2, 3, "+2 e mais 1 por especialista da equipe."],
  ["Virada", 2, 0, "+4 quando atrás do líder em pontos. Senão, +2."],
  ["Linha azul", 2, 2, "+2 no alvo e +1 na Sé."],
  ["Ensaio", 1, 3, "+1 e 1 ponto quando usada como primeira ordem."],
  ["Contraste", 2, 1, "+3 com duas famílias diferentes. Senão, +1 e proteção."],
);
export const families = ["Rua", "Defesa", "Rede", "Pulso"];
export const mods = [
  [
    "Correio",
    "Duas ordens em distritos diferentes dão +1 de influência no segundo.",
  ],
  ["Ressonância", "Duas ordens no mesmo distrito dão +2 de influência nele."],
  ["Oficina", "Ao gastar no máximo 3 de energia, ganhe 2 pontos."],
  ["Coletivo", "Use duas cartas da mesma família para ganhar 2 pontos."],
  ["Cartel", "Ganhe 1 ponto por par de cantos dominados."],
  ["Blindagem", "A primeira ordem protege sua influência no alvo."],
  ["Infiltração", "Primeira ordem em domínio rival dá +2 de influência."],
  ["Amplificador", "Receba mais 2 pontos ao dominar o destaque."],
  ["Espinha dorsal", "Cada linha ou coluna completa vale mais 2 pontos."],
  ["Subsolo", "Se a primeira ordem for na borda, ganhe +1 na Sé."],
  [
    "Vigia",
    "Uma ordem no próximo destaque dá +2 de influência lá, uma vez por rodada.",
  ],
  ["Renovação", "Recupere a habilidade do agente após a rodada 4."],
];
export const presets = [
  ["Original", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 0],
  ["Malha", [1, 2, 4, 6, 8, 12, 14, 17, 18, 19, 22, 23], 8],
  ["Cerco", [0, 3, 5, 7, 9, 11, 13, 15, 16, 17, 20, 21], 1],
  ["Economia", [1, 3, 4, 7, 8, 11, 12, 13, 16, 17, 22, 23], 2],
  ["Muralha", [0, 1, 2, 5, 6, 9, 12, 14, 16, 18, 22, 23], 5],
  ["Rádio", [2, 3, 7, 8, 10, 11, 13, 15, 17, 19, 20, 22], 3],
];
export function kit(value) {
  if (!value) return { pool: presets[0][1].slice(), mod: 0 };
  const { pool, mod } = value;
  if (
    !Array.isArray(pool) ||
    pool.length !== 12 ||
    new Set(pool).size !== 12 ||
    !pool.every((k) => Number.isInteger(k) && cards[k]) ||
    pool.filter((k) => cards[k][1] === 3).length > 4 ||
    !Number.isInteger(mod) ||
    !mods[mod]
  )
    throw Error(
      "Escolha um módulo e 12 cartas distintas, até quatro de custo 3.",
    );
  return { pool: [...pool], mod };
}
export const events = [
  ["Normal", "O destaque vale 2 pontos extras."],
  ["Festival", "O destaque vale 4 pontos extras."],
  ["Greve", "O destaque não dá bônus. Cada canto dominado vale +1 ponto."],
  ["Mutirão", "A primeira ordem de cada pessoa espalha +1 aos vizinhos."],
  ["Temporal", "Depois da pontuação, cada sinal cai em 1 entre rodadas."],
  ["Festival de rua", "Duas ordens em alvos diferentes rendem 2 pontos."],
  ["Convergência", "Cada linha ou coluna completa rende mais 3 pontos."],
  [
    "Noite branca",
    "Todos os alvos de ordens ficam protegidos para quem jogou neles.",
  ],
];
export const eventOf = (g) => g.weather?.[g.turn - 1] || 0;
export const hotValue = (g) => [2, 4, 0][eventOf(g)] ?? 2;
export const styles = ["Estrategista", "Territorial", "Caçador", "Radialista"];
export const modes = ["Domínio", "Rotas", "Circuito", "Tempestade"];
export const modeInfo = [
  "Cada linha ou coluna vale 3 extras.",
  "Linhas e colunas valem 6 extras.",
  "As duas diagonais também contam como linhas.",
  "O destaque perde o sinal entre rodadas.",
];
export const ways = (g) =>
  g.mode === 2 ? [...lines, [0, 4, 8], [2, 4, 6]] : lines;
const basePool = () => presets[0][1].slice();
const draw = (p) => {
  while (p.hand.length < 5) {
    if (!p.deck.length)
      p.deck = shuffle(
        (p.pool || basePool()).filter((k) => !p.hand.includes(k)),
      );
    p.hand.push(p.deck.pop());
  }
};
export function start(list, level = -1, opts = {}) {
  const sandbox = level === -2,
    people = list.map(({ name, c, build }) => ({ name, c, build }));
  if (sandbox || level >= 0) {
    const count = sandbox ? opts.bots.length : chapters[level][4];
    const rivals = shuffle(crews.map((_, i) => i)).filter(
      (c) => c !== list[0].c,
    );
    for (let j = 0; j < count; j++) {
      let c = rivals[(j + (sandbox ? 0 : level)) % 4],
        style = sandbox ? opts.bots[j] : Math.floor(Math.random() * 4);
      let [, pool, mod] =
        presets[
          style === 0 ? 1 + Math.floor(Math.random() * 5) : [0, 1, 2, 5][style]
        ];
      people.push({
        name: crews[c][0],
        c,
        style,
        diff: sandbox ? opts.diff : Math.min(2, Math.floor((level + 1) / 3)),
        build: { pool, mod },
      });
    }
  }
  const contracts = shuffle([
    [0, 5],
    [1, 6],
    [2, 7],
    [3, 8],
    [0, 7],
    [1, 8],
    [2, 3],
    [5, 6],
  ]);
  const grid = zones.map(() => people.map(() => 0)),
    spots = shuffle([0, 8, 2, 6, 4].slice(0, people.length));
  people.forEach((p, i) => {
    const { pool, mod } = kit(p.build);
    delete p.build;
    Object.assign(p, {
      contract: sandbox && opts.contracts === false ? null : contracts[i],
      pool,
      mods: [mod],
      hand: [],
      deck: [],
      score: 0,
      power: 5,
      used: false,
      plan: null,
    });
    Object.assign(p, {
      pos: spots[i],
      towers: [],
      coins: 3,
      team: [],
      served: 0,
      paid: 0,
      tape: 0,
    });
    grid[spots[i]][i] = 2;
    draw(p);
  });
  const max = sandbox ? opts.rounds : chapters[level]?.[3] || 8;
  const cycle = () => shuffle(zones.map((_, i) => i));
  const board = {
    id: crypto.randomUUID(),
    people,
    grid,
    level,
    turn: 1,
    max,
    mode: sandbox ? opts.mode : 0,
    opts: sandbox ? structuredClone(opts) : null,
    jobs: cycle(),
    gigs: shuffle([0, 1, 2, 3, 4, 5, 0, 1]),
    taken: false,
    order: [...cycle(), ...cycle()].slice(0, max),
    weather:
      sandbox && !opts.events
        ? []
        : [
            0,
            ...shuffle([1, 2, 3, 4, 5, 6, 7]),
            ...shuffle([1, 2, 3, 4, 5, 6, 7]),
          ].slice(0, max),
    logs: [],
  };
  people.forEach((p) => {
    const i = people.indexOf(p);
    if (p.c === 0) p.coins += 2;
    if (p.c === 1) grid[p.pos][i] += 2;
    if (p.c === 2) near(p.pos).forEach((z) => grid[z][i]++);
    if (p.c === 3) p.power = 7;
    if (p.c === 4) {
      grid[4][i]++;
      p.power++;
    }
    if (p.c === 5) p.tape = 1;
    if (p.c === 6) {
      p.coins++;
      grid[p.pos][i]++;
    }
    if (p.c === 7) grid[board.order[0]][i] += 2;
  });
  return board;
}
export function upgrade(g, id) {
  if (!g.offer?.includes(id)) throw Error("Módulo indisponível.");
  g.people[0].mods.push(id);
  delete g.offer;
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
  const op = a.street ?? 0;
  if (p.pos != null) {
    const option = streetOptions(g, i)[op];
    if (!Number.isInteger(op) || !option || option[3] || option[1] > p.coins)
      throw Error("Operação indisponível.");
  }
  p.plan = { moves: a.moves, boost: a.boost, op };
}

const adj = zones.map((_, z) => near(z));
function effects(g, i, plan, old) {
  const p = g.people[i],
    { grid, turn } = g,
    hot = g.order[turn - 1],
    next = g.order[turn],
    event = eventOf(g);
  const { moves, boost } = plan,
    [[a, x], [b, y]] = moves,
    mods = p.mods || [],
    has = (id) => mods.includes(id);
  const add = Array(9).fill(0),
    loss = Array(9).fill(0),
    safe = Array(9).fill(false);
  let half = -1,
    sacrifice = -1,
    charge = 0,
    points = 0;
  if (boost) {
    if (p.c === 0) add[x] += 2;
    if (p.c === 1) loss[x] += 2;
    if (p.c === 2) for (const f of adj[x]) add[f]++;
    if (p.c === 3) {
      charge = 3;
      points++;
    }
    if (p.c === 4) add[y] += 2;
    if (p.c === 5) {
      add[x]++;
      add[y]++;
      safe[x] = safe[y] = true;
    }
    if (p.c === 6) {
      add[4] += 2;
      add[x]++;
    }
    if (p.c === 7) add[hot] += 3;
  }
  const cost = cards[a][1] + cards[b][1],
    same = cards[a][2] === cards[b][2];
  if (has(0) && x !== y) add[y]++;
  if (has(1) && x === y) add[x] += 2;
  if (has(2) && cost <= 3) points += 2;
  if (has(3) && same) points += 2;
  if (has(5)) safe[x] = true;
  if (has(6) && old[x] >= 0 && old[x] !== i) add[x] += 2;
  if (has(9) && x !== 4) add[4]++;
  if (has(10) && (x === next || y === next)) add[next] += 2;
  if (event === 3) for (const f of adj[x]) add[f]++;
  if (event === 5 && x !== y) points += 2;
  for (const [k, z] of moves) {
    const n = grid[z][i],
      controlled = adj[z].filter((f) => old[f] === i).length;
    add[z] += [
      3,
      1,
      2,
      1,
      n ? 1 : 3,
      Math.min(5, Math.max(n, 1)),
      1 + controlled,
      1,
      2,
      2,
      z === 4 ? 2 : 4,
      z === hot ? 4 : 2,
      1,
      2,
      2,
      k === b && x === y ? 5 : 2,
      old[z] >= 0 && old[z] !== i ? 4 : 1,
      same ? 3 : 1,
      2,
      2,
      2,
      6,
      1,
      2,
      z === p.pos ? 3 : 1,
      p.towers?.some((t) => t === z || adj[t].includes(z)) ? 4 : 2,
      2,
      2 + (p.tape || 0),
      1 + grid[z].filter((v, j) => j !== i && v > 0).length,
      1,
      4,
      2 + (p.team?.length || 0),
      g.people.some((q) => q.score > p.score) ? 4 : 2,
      2,
      1,
      same ? 1 : 3,
    ][k];
    if (k === 26) p.towers.forEach((t) => (safe[t] = true));
    if (k === 29) add[p.pos]++;
    if (k === 30 || (k === 35 && same)) safe[z] = true;
    if (k === 33) add[4]++;
    if (k === 34 && a === k) points++;
    if (k === 1 || k === 14 || event === 7) safe[z] = true;
    if (k === 2) for (const f of adj[z]) add[f]++;
    if (k === 3) loss[z] += 2;
    if (k === 8) charge += 2;
    if (k === 9) half = z;
    if (k === 12)
      for (let f = 0; f < 9; f++)
        if (
          Math.abs((f % 3) - (z % 3)) === 1 &&
          Math.abs(Math.floor(f / 3) - Math.floor(z / 3)) === 1
        )
          add[f]++;
    if (k === 14) for (const f of adj[z]) safe[f] = true;
    if (k === 18 || k === 19)
      for (const f of lines[k === 18 ? 3 + (z % 3) : Math.floor(z / 3)])
        if (f !== z) add[f]++;
    if (k === 20) for (const f of adj[z]) loss[f]++;
    if (k === 21) sacrifice = z;
    if (k === 22) points += Math.min(2, controlled);
    if (k === 23 && z !== 4) add[8 - z] += 2;
  }
  streetEffects(g, i, plan, add, safe);
  return { add, loss, safe, half, sacrifice, points, charge, cost };
}
function score(g, i, plan, signal, controls) {
  const m = g.people[i].mods || [],
    hot = g.order[g.turn - 1],
    owned = controls.filter((x) => x === i).length,
    bonus = ways(g).filter((l) => l.every((z) => controls[z] === i)).length;
  const corners = [0, 2, 6, 8].filter((z) => controls[z] === i).length;
  const route =
    bonus *
    ((g.level === 5 ? 5 : g.mode === 1 ? 6 : 3) +
      (m.includes(8) ? 2 : 0) +
      (eventOf(g) === 6 ? 3 : 0));
  const spotlight =
    controls[hot] === i ? hotValue(g) + (m.includes(7) ? 2 : 0) : 0;
  const extra =
    signal.points +
    (m.includes(4) ? Math.floor(corners / 2) : 0) +
    (eventOf(g) === 2 ? corners : 0) +
    (plan.moves.some(([k, z]) => k === 7 && controls[z] === i) ? 2 : 0);
  const contract =
    g.turn === g.max && g.people[i].contract?.every((z) => controls[z] === i)
      ? 5
      : 0;
  const act = settlement(g, i, plan, controls);
  return {
    ...act,
    owned,
    bonus,
    route,
    spotlight,
    extra,
    contract,
    gain: act.street + owned + route + spotlight + extra + contract,
  };
}
const clamp = (v) => Math.max(0, Math.min(12, v));
function damage(e, z, n) {
  return e.loss[z] + (e.half === z ? Math.ceil(n / 2) : 0);
}
function sacrifice(e, z) {
  return e.sacrifice >= 0 && adj[e.sacrifice].includes(z) ? 1 : 0;
}
export function resolve(g) {
  const { people, grid, turn, max, level } = g,
    hot = g.order[turn - 1],
    old = grid.map(owner),
    event = eventOf(g);
  if (!people.every((p) => p.plan)) throw Error("Faltam planos.");
  const effectsList = people.map((p, i) => effects(g, i, p.plan, old));
  g.grid = grid.map((row, z) =>
    row.map((n, i) => {
      const e = effectsList[i];
      let lost = sacrifice(e, z);
      if (!e.safe[z])
        effectsList.forEach((other, j) => {
          if (i !== j) lost += damage(other, z, n);
        });
      return clamp(n + e.add[z] - lost);
    }),
  );
  const controls = g.grid.map(owner);
  const finalGrid = g.grid;
  const original = grid;
  const details = people.map((p, i) => {
    const e = effectsList[i],
      s = score(g, i, p.plan, e, controls),
      plan = p.plan;
    for (const [k, z] of plan.moves) {
      if (
        k === 13 &&
        people.some((q, j) => j !== i && q.plan.moves.some(([, f]) => f === z))
      ) {
        s.extra += 2;
        s.gain += 2;
      }
      p.hand.splice(p.hand.indexOf(k), 1);
    }
    commitOp(g, i, p, plan, s);
    p.score += s.gain;
    p.used = (p.used || plan.boost) && !(turn === 4 && p.mods?.includes(11));
    p.power = Math.min(7, 5 + Math.max(0, p.power - e.cost + e.charge));
    if (s.job && gig(g) === 3) p.power = 7;
    if (s.job && gig(g) === 5) p.used = false;
    draw(p);
    return { ...plan, ...s };
  });
  people.forEach((p) => (p.plan = null));
  g.logs.unshift({
    turn,
    details,
    hot,
    controls,
    event,
    before: original,
    after: finalGrid,
    signals: effectsList.map((e) => [
      e.add,
      e.safe.map(Number),
      e.loss,
      e.half,
      e.sacrifice,
    ]),
    target: site(g),
  });
  if (details.some((d) => d.job)) g.taken = true;
  if (turn % 2 === 0) g.taken = false;
  if (turn === max || (g.story && level < 4 && turn >= 4 && storyWin(g))) {
    let best = Math.max(...people.map((p) => p.score));
    g.end = people
      .map((p, i) => (p.score === best ? i : -1))
      .filter((i) => i >= 0);
    g.win =
      g.trip != null
        ? met(g)
        : g.story
          ? storyWin(g)
          : g.end.includes(0) &&
            (level < 0 ||
              [
                true,
                controls[4] === 0,
                !!details[0].bonus,
                people[0].score >= 30,
                controls[8] === 0,
                true,
              ][level]);
    return;
  }
  if (level === 4 || g.mode === 3) g.grid[hot].fill(0);
  if (event === 4) g.grid = g.grid.map((r) => r.map((n) => Math.max(0, n - 1)));
  g.turn++;
  if (level !== -1 && [2, 5, 9].includes(turn) && people[0].mods) {
    people.forEach((p, i) => {
      let choices = shuffle(
        mods
          .map((_, j) => j)
          .filter((j) => !p.mods.includes(j) && (j !== 11 || turn < 4)),
      ).slice(0, 3);
      if (i === 0) g.offer = choices;
      else p.mods.push(choices[0]);
    });
  }
}
export function ai(g, i) {
  const p = g.people[i],
    diff = p.diff ?? 1,
    style = p.style || 0,
    old = g.grid.map(owner),
    hot = g.order[g.turn - 1],
    next = g.order[g.turn];
  const boost =
    !p.used &&
    (g.turn === g.max ||
      Math.random() < 0.18 ||
      (g.turn === 4 && p.mods?.includes(11)));
  let best = -Infinity,
    pick;
  const ops =
    p.pos == null
      ? [0]
      : streetOptions(g, i).flatMap((o, j) =>
          o[3] || o[1] > p.coins ? [] : [j],
        );
  const priority = (op) => {
    const f = position(p, op),
      margin = g.grid[f][i] - Math.max(...g.grid[f].filter((_, j) => j !== i));
    let v = Math.random() * 1.5;
    if (op === 0) v += p.coins < 2 ? 2 : 0;
    if (op >= 1 && op <= 9)
      v +=
        (f === hot ? 1 : 0) +
        (f === site(g) && !g.taken ? 4 : 0) +
        (margin >= -2 && margin <= 0 ? 1 : 0);
    if (op === 10 && g.max - g.turn >= 3) v += 2;
    if (op === 11 && margin > 0) v += 1.8 + p.tape;
    if (op === 12 && p.tape === 2 && margin <= 0) v += 3;
    if (op >= 13 && g.max - g.turn >= 2) v += 2.3;
    return v;
  };
  const ranked = ops
    .map((op) => [op, priority(op)])
    .sort((a, b) => b[1] - a[1]);
  const preferred = ranked[0][0];
  const rivals = g.grid.map((r) => r.filter((_, j) => j !== i));
  for (const a of p.hand)
    for (const b of p.hand) {
      if (
        a === b ||
        cards[a][1] + cards[b][1] > p.power + (boost && p.c === 3 ? 3 : 0)
      )
        continue;
      for (let x = 0; x < 9; x++)
        for (let y = 0; y < 9; y++) {
          if (pick && Math.random() > [0.055, 0.32, 1][diff]) continue;
          const plan = {
              moves: [
                [a, x],
                [b, y],
              ],
              boost,
              op: preferred,
              street: preferred,
              turn: g.turn,
            },
            e = effects(g, i, plan, old);
          let v = Math.random() * [8, 2, 0.28][diff];
          const controls = g.grid.map((r, z) => {
            const n = clamp(r[i] + e.add[z] - sacrifice(e, z));
            let max = 0;
            for (const other of rivals[z])
              max = Math.max(max, other - damage(e, z, other));
            if (n > max) {
              v += style === 1 ? 0.65 : 0.22;
              if (old[z] !== i && old[z] !== -1) v += style === 2 ? 1.8 : 0.35;
              if (z === hot && style === 3) v += 2;
              if (z === next && g.turn < g.max) v += 0.8;
              if (g.max - g.turn <= 2 && p.contract?.includes(z)) v += 1.25;
              if (diff === 2) v += Math.min(3, n - max) * 0.18;
              return i;
            }
            if (n && n === max) v += 0.22;
            return -1;
          });
          v += score(g, i, plan, e, controls).gain;
          if (preferred === 11 && controls[p.pos] === i) v += 2;
          if (
            diff === 2 &&
            p.hand.includes(13) &&
            [a, b].includes(13) &&
            (a === 13 ? x : y) === hot
          )
            v += 0.6;
          if (v > best) {
            best = v;
            pick = plan;
          }
        }
    }
  validate(g, i, pick);
}

export const staff = [
  ["Bia", "Ciclista", 31, "+1 de influência em cada chegada por deslocamento."],
  ["Davi", "Produtor", 34, "Cada serviço bem-sucedido vale mais 2 pontos."],
  [
    "Jana",
    "Técnica",
    33,
    "Antenas próprias também protegem contra perdas rivais.",
  ],
  ["Noé", "Locutor", 37, "+1 ponto por rodada se controlar o local da equipe."],
  [
    "Eco",
    "Operadora",
    5,
    "Usar uma carta na posição da equipe soma +1 ali, uma vez por rodada.",
  ],
];
export const jobs = [
  "Rádio de bairro",
  "Entrega urgente",
  "Sessão clandestina",
  "Correio da madrugada",
  "Sinal ao vivo",
  "Ponto de encontro",
];
export const gig = (g) => g.gigs?.[Math.floor((g.turn - 1) / 2)] ?? 0;
export const fee = (g) =>
  [
    [3, 2],
    [2, 5],
    [4, 0],
    [2, 2],
    [3, 1],
    [2, 3],
  ][gig(g)];
export const gigDesc = (g) =>
  fee(g)[0] +
  " pontos e " +
  fee(g)[1] +
  " ¢" +
  [
    "",
    "",
    "",
    " e energia cheia",
    " e +1 nível de fita",
    " e recarga da habilidade",
  ][gig(g)];
export const site = (g) => g.jobs?.[Math.floor((g.turn - 1) / 2)];
export const position = (p, op) => (op >= 1 && op <= 9 ? op - 1 : p.pos);
const walking = (p, z) => near(p.pos).includes(z);
export const payout = [0, 2, 5, 9];
export function streetOptions(g, i) {
  const p = g.people[i];
  if (p.pos == null) return [];
  const z = p.pos;
  let opts = [["Fazer caixa", 0, "Receba 2 créditos extras."]];
  for (let t = 0; t < 9; t++)
    opts.push([
      zones[t],
      walking(p, t) ? 0 : 2,
      "Mova a equipe e some 2 de influência no destino.",
      t === z,
    ]);
  opts.push(
    [
      "Instalar antena",
      3,
      "+1 de influência aqui a cada rodada, já nesta. Máximo de duas.",
      p.towers.includes(z) || p.towers.length >= 2,
    ],
    [
      "Gravar sinal",
      0,
      "Se dominar o local da equipe, suba um nível. Se falhar, perca a gravação. No nível 3 ou no fim, receba os pontos automaticamente.",
    ],
    [
      "Transmitir fita",
      0,
      "Converta a gravação em " + payout[p.tape] + " pontos e zere a fita.",
      !p.tape,
    ],
  );
  staff.forEach(([name, role, , text], id) =>
    opts.push([
      name + " • " + role,
      4,
      text,
      p.team.includes(id) || p.team.length >= 2,
    ]),
  );
  return opts;
}
export function opName(g, i, op) {
  if (op >= 1 && op <= 9) return "Ir a " + zones[op - 1];
  return streetOptions(g, i)[op]?.[0] || "";
}
function streetEffects(g, i, plan, add, safe) {
  const p = g.people[i],
    op = plan.op ?? 0;
  if (p.pos == null) return;
  const pos = position(p, op),
    has = (n) => p.team.includes(n) || op === 13 + n;
  if (pos !== p.pos) add[pos] += has(0) ? 3 : 2;
  if (has(4) && plan.moves.some(([, z]) => z === pos)) add[pos]++;
  for (const z of op === 10 ? [...p.towers, pos] : p.towers) {
    add[z]++;
    if (has(2)) safe[z] = true;
  }
}
function settlement(g, i, plan, controls) {
  const p = g.people[i],
    op = plan.op ?? 0;
  if (p.pos == null) return { street: 0 };
  const pos = position(p, op),
    holds = controls[pos] === i,
    has = (n) => p.team.includes(n) || op === 13 + n;
  const job = site(g) === pos && holds && !g.taken;
  let tape = p.tape,
    cash = 0;
  if (op === 11) tape = holds ? tape + 1 : 0;
  if (op === 12 || tape === 3 || g.turn === g.max) {
    cash = payout[tape];
    tape = 0;
  }
  if (job && gig(g) === 4) {
    if (++tape === 3 || g.turn === g.max) {
      cash += payout[tape];
      tape = 0;
    }
  }
  let service = job ? fee(g)[0] + (has(1) ? 2 : 0) : 0,
    radio = has(3) && holds ? 1 : 0;
  return {
    pos,
    job,
    tape,
    cash,
    service,
    radio,
    street: service + radio + cash,
  };
}
function commitOp(g, i, p, plan, s) {
  if (p.pos == null) return;
  const op = plan.op ?? 0;
  s.action = opName(g, i, op);
  s.earned = 1 + (op === 0 ? 2 : 0) + (s.job ? fee(g)[1] : 0);
  s.price = streetOptions(g, i)[op][1];
  p.coins += s.earned - s.price;
  p.pos = s.pos;
  p.tape = s.tape;
  if (op === 10) p.towers.push(p.pos);
  if (op >= 13) p.team.push(op - 13);
  if (s.job) p.served++;
  p.paid += s.cash;
}
export function projection(g, i, plan) {
  const old = g.grid.map(owner),
    e = effects(g, i, plan, old);
  const rows = g.grid.map((r, z) =>
    r.map((n, j) =>
      clamp(n + (i === j ? e.add[z] - sacrifice(e, z) : -damage(e, z, n))),
    ),
  );
  return { rows, s: score(g, i, plan, e, rows.map(owner)), e };
}
export function objective(g) {
  if (!g.story) return chapters[g.level]?.[2];
  const p = g.people[0];
  return [
    "Controle 3 distritos no fim de qualquer rodada. Recorde • " +
      Math.max(0, ...g.logs.map((l) => l.details[0].owned)) +
      "/3",
    "Controle a Sé ao fim de duas rodadas. Progresso • " +
      g.logs.filter((l) => l.controls[4] === 0).length +
      "/2",
    "Complete uma linha ou coluna em qualquer rodada. " +
      (g.logs.some((l) => l.details[0].bonus) ? "Concluído!" : ""),
    "Receba pelo menos 5 pontos em fitas. Gravados e pagos • " + p.paid + "/5",
    "Conclua um serviço e controle Santos na última rodada. Serviços • " +
      p.served +
      "/1",
    "Termine em primeiro contra os três coletivos.",
  ][g.level];
}
function storyWin(g) {
  const p = g.people[0];
  return [
    g.logs.some((l) => l.details[0].owned >= 3),
    g.logs.filter((l) => l.controls[4] === 0).length >= 2,
    g.logs.some((l) => l.details[0].bonus > 0),
    p.paid >= 5,
    p.served > 0 && g.logs[0].controls[8] === 0,
    g.end?.includes(0),
  ][g.level];
}
