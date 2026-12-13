export const spells = [
  ["Pulso", 1, 4, 0, 0, 7],
  ["Barreira", 1, 0, 5, 0, 50],
  ["Reator", 2, 9, 0, 0, 51],
  ["Ponte", 1, 2, 2, 0, 17],
  ["Faísca", 0, 2, 0, 0, 19],
  ["Oficina", 2, 0, 5, 4, 53],
  ["Eco", 1, 2, 0, 0, 45, "+5 de impacto após uma carta de escudo."],
  ["Estática", 1, 0, 3, 0, 54, "+4 de escudo após uma carta de impacto."],
  ["Cascata", 2, 5, 4, 0, 40],
  ["Alvorada", 1, 0, 0, 4, 46],
  [
    "Inversão",
    2,
    4,
    0,
    0,
    57,
    "Soma ao impacto o escudo gerado antes por você.",
  ],
  ["Estouro", 3, 15, 0, 0, 58],
  ["Neon", 0, 0, 3, 0, 16],
  ["Enlace", 1, 3, 0, 2, 49],
  ["Maré", 2, 0, 11, 0, 45],
  ["Ritmo", 1, 2, 0, 0, 8, "+3 de impacto por carta anterior."],
  ["Curto", 1, 6, 0, 0, 6],
  ["Aurora", 2, 7, 0, 3, 54],
  ["Miragem", 1, 0, 6, 1, 28],
  [
    "Apogeu",
    2,
    6,
    0,
    0,
    3,
    "Impacto em dobro se a equipe estiver com metade da vida ou menos.",
  ],
  ["Satélite", 0, 1, 1, 1, 51],
  [
    "Subgrave",
    2,
    5,
    2,
    0,
    26,
    "+6 de impacto quando o inimigo vai atacar com 10 ou mais.",
  ],
  ["Luz fria", 1, 4, 3, 0, 5],
  ["Retorno", 1, 1, 0, 2, 20, "+4 de escudo se for sua última carta."],
];
export const relics = [
  ["Bobina", "+2 de impacto ao causar dano."],
  ["Casco", "+3 de escudo quando gerar proteção."],
  ["Reserva", "+1 de energia em cada turno."],
  ["Sintonia", "+2 de vida ao jogar três cartas ou mais."],
  ["Pioneiro", "+5 de impacto no primeiro turno de cada encontro."],
  ["Apoio", "+2 de escudo automático por turno."],
];
export const foes = [
  [
    "Sentinela",
    52,
    [5, 8, 10],
    "O impacto aumenta a cada ciclo de três turnos.",
  ],
  [
    "Espelho",
    57,
    [8, 4, 12],
    "Absorve 2 de impacto por jogador nos turnos ímpares.",
  ],
  [
    "Dilúvio",
    45,
    [4, 13, 7],
    "Recupera 2 de vida por jogador após sobreviver.",
  ],
  ["Ruído branco", 50, [7, 10, 9], "Anula a cura nos turnos pares."],
  [
    "Órbita",
    51,
    [12, 6, 9],
    "Absorve 3 de impacto por jogador nos turnos pares.",
  ],
  ["Vazio", 54, [5, 8, 14], "Anula metade do escudo a cada três turnos."],
  [
    "Coro de vidro",
    58,
    [10, 14, 9],
    "Absorve 2 de impacto por jogador e ataca com força crescente.",
  ],
];
export const signatures = [15, 2, 3, 4, 6, 7, 9, 10];
function mix(a) {
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function run(list) {
  const n = list.length;
  let g = {
    id: crypto.randomUUID(),
    abyss: true,
    people: list.map(({ name, c }) => ({
      name,
      c,
      pack: [0, 0, 1, 1, 2, 3, 4, 5, signatures[c]],
      perks: [],
      plan: null,
    })),
    stage: 1,
    turn: 1,
    hp: 28 * n,
    cap: 28 * n,
    route: [0, ...mix([1, 2, 3, 4, 5]).slice(0, 3), 6],
    risk: 0,
    history: [],
    phase: "fight",
  };
  encounter(g);
  return g;
}
function encounter(g) {
  g.phase = "fight";
  g.beat = 1;
  g.enemy = g.route[g.stage - 1];
  g.life = g.total =
    ([20, 28, 36, 44, 55][g.stage - 1] + (g.elite ? 6 : 0)) * g.people.length;
  for (const p of g.people) {
    p.deck = mix([...p.pack]);
    p.bin = [];
    deal(p);
  }
}
function deal(p) {
  p.hand = [];
  while (p.hand.length < 5) {
    if (!p.deck.length) p.deck = mix(p.bin.splice(0));
    p.hand.push(p.deck.pop());
  }
}
export function threat(g) {
  const n = g.people.length,
    f = g.enemy,
    b = g.beat;
  return {
    hit:
      foes[f][2][(b - 1) % 3] + Math.floor((b - 1) / 3) * 3 + (g.elite ? 2 : 0),
    armor:
      (f === 6 || (f === 1 && b % 2) ? 2 : f === 4 && !(b % 2) ? 3 : 0) * n,
    muted: f === 3 && !(b % 2),
    half: f === 5 && b % 3 === 0,
  };
}
export const mana = (p) => 3 + Number(p.perks.includes(2));
export function power(g, p, ids) {
  let atk = 0,
    guard = 0,
    heal = 0,
    cost = 0,
    prev = 0,
    shield = 0;
  const t = threat(g);
  ids.forEach((idx, j) => {
    const k = p.hand[idx],
      row = spells[k];
    let [, c, a, b, h] = row;
    if (k === 6 && shield) a += 5;
    if (k === 7 && prev) b += 4;
    if (k === 10) a += guard;
    if (k === 15) a += 3 * j;
    if (k === 19 && g.hp * 2 <= g.cap) a *= 2;
    if (k === 21 && t.hit >= 10) a += 6;
    if (k === 23 && j === ids.length - 1) b += 4;
    cost += c;
    atk += a;
    guard += b;
    heal += h;
    prev = a;
    shield = b;
  });
  if (p.perks.includes(0) && atk) atk += 2;
  if (p.perks.includes(1) && guard) guard += 3;
  if (p.perks.includes(3) && ids.length >= 3) heal += 2;
  if (p.perks.includes(4) && g.beat === 1) atk += 5;
  if (p.perks.includes(5)) guard += 2;
  return {
    atk,
    guard: t.half ? Math.floor(guard / 2) : guard,
    heal: t.muted ? 0 : heal,
    cost,
  };
}
function loot(g) {
  g.phase = "loot";
  for (const p of g.people) {
    const r = mix(
      relics.map((_, i) => i).filter((i) => !p.perks.includes(i)),
    )[0];
    p.offers = [
      ...mix(Array.from({ length: 18 }, (_, i) => i + 6)).slice(0, 3),
      24 + r,
      30,
      31,
    ];
  }
}
export function submit(g, i, d) {
  const p = g.people[i];
  if (!p || g.end || g.turn !== d.turn || p.plan) throw Error("O turno mudou.");
  if (g.phase === "fight") {
    const ids = d.ids;
    if (
      !Array.isArray(ids) ||
      !ids.length ||
      ids.length > 5 ||
      ids.some((k) => !Number.isInteger(k) || k < 0 || k >= 5) ||
      new Set(ids).size !== ids.length ||
      power(g, p, ids).cost > mana(p)
    )
      throw Error("Seleção inválida.");
    p.plan = { ids };
  } else {
    if (
      !p.offers.includes(d.pick) ||
      typeof d.elite !== "boolean" ||
      (d.pick === 31 && p.pack.length <= 6)
    )
      throw Error("Escolha inválida.");
    p.plan = { pick: d.pick, elite: d.elite };
  }
  if (!g.people.every((q) => q.plan)) return;
  const n = g.people.length;
  g.turn++;
  if (g.phase === "loot") {
    g.elite = g.people.filter((q) => q.plan.elite).length > n / 2;
    for (const q of g.people) {
      const k = q.plan.pick;
      if (k < 24) q.pack.push(k);
      else if (k === 30) g.hp += 8;
      else if (k === 31)
        q.pack.splice(
          Math.max(
            0,
            q.pack.findIndex((v) => v === 0 || v === 1),
          ),
          1,
        );
      else q.perks.push(k - 24);
      delete q.offers;
      q.plan = null;
    }
    g.hp = Math.min(g.cap, g.hp + 2 * n);
    g.stage++;
    encounter(g);
    return;
  }
  const t = threat(g),
    results = g.people.map((q) => ({
      ...power(g, q, q.plan.ids),
      cards: q.plan.ids.map((x) => q.hand[x]),
    }));
  const sum = (k) => results.reduce((v, r) => v + r[k], 0);
  const hit = Math.max(0, sum("atk") - t.armor);
  g.life = Math.max(0, g.life - hit);
  const hurt = g.life ? Math.max(0, t.hit * n - sum("guard")) : 0;
  const healed = Math.min(g.cap - g.hp, sum("heal"));
  g.hp = Math.max(0, g.hp + healed - hurt);
  const regen = g.life && g.enemy === 2 ? Math.min(2 * n, g.total - g.life) : 0;
  g.life += regen;
  g.history.unshift({
    stage: g.stage,
    beat: g.beat,
    hit,
    hurt,
    healed,
    results,
    regen,
  });
  g.history.length = Math.min(g.history.length, 12);
  g.people.forEach((q) => {
    q.plan = null;
    q.bin.push(...q.hand);
  });
  if (!g.life && g.elite) g.risk++;
  if (!g.hp || (!g.life && g.stage === 5)) {
    g.win = g.hp > 0;
    g.end = g.win ? g.people.map((_, j) => j) : [];
    g.phase = "done";
  } else if (!g.life) loot(g);
  else {
    g.beat++;
    g.people.forEach(deal);
  }
}
