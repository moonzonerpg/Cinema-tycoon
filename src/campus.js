import * as season from "./season.js";
import { lifespan, producers } from "../public/strategy.js";
import * as R from "../public/rules.js";
const fits = [
  [0, 1, 7],
  [1, 2, 7],
  [2, 3, 4],
  [4, 8, 6],
  [5, 3],
  [6, 1],
  [7, 0, 5],
  [0, 8],
  [3, 8],
  [9, 6],
];

const targets = [
  [9, 8, 7, 6, 4, 4, 1],
  [3, 4, 4, 6, 10, 5, 1],
  [3, 7, 10, 8, 2, 7, 2],
  [2, 6, 8, 4, 1, 10, 3],
  [8, 6, 3, 6, 5, 9, 2],
  [1, 4, 4, 6, 8, 9, 3],
  [10, 9, 3, 4, 4, 5, 1],
  [2, 6, 2, 5, 7, 1, 0],
  [1, 2, 7, 7, 1, 2, 3],
  [1, 2, 4, 5, 7, 9, 3],
];
const brands = [
  "Brisa",
  "Álamo",
  "Delta",
  "Nebula",
  "Jambu",
  "Orion",
  "Pampa",
  "Cacto",
  "Néon",
  "Tigre",
  "Aster",
  "Ciranda",
];
const series = [
  "Fábula",
  "Impacto",
  "Domínios",
  "Estação",
  "O Porão",
  "Asfalto",
  "Desvios",
  "Saltos",
  "Prisma",
  "Arena",
];
function assert(ok, msg = "Escolha inválida.") {
  if (!ok) throw Error(msg);
}
const index = (i, n) => Number.isInteger(i) && i >= 0 && i < n;
function title(v) {
  const name = typeof v === "string" ? v.trim().slice(0, 36) : "";
  assert(name, "Informe um nome.");
  return name;
}
function roll(w, n) {
  w.seed = (Math.imul(w.seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((n * w.seed) / 4294967296);
}
function news(w, msg) {
  w.news.unshift({ week: w.week, msg });
  w.news = w.news.slice(0, 40);
}
export function founder(d) {
  const a = {
    name: String(d.person || d.name).slice(0, 24),
    id: 0,
    skill: 7,
    salary: 0,
    mood: 95,
    energy: 100,
  };
  for (const [key, max] of Object.entries({
    hair: 5,
    skin: 6,
    shirt: 6,
    job: 8,
    trait: 4,
    emblem: 6,
    color: 6,
    style: 5,
    identity: 4,
  }))
    a[key] = index(d[key], max) ? d[key] : 0;
  a.empty = d.empty === true;
  return a;
}
function office(a, difficulty) {
  const p = {
    cash: { standard: 165000, relaxed: 350000, challenging: 85000 }[difficulty],
    staff: [a],
    rooms: [],
    furniture: [],
    fans: 0,
    level: 0,
    width: 12,
    height: 9,
    debt: 0,
    tech: [],
    reports: [],
    xp: Array(10).fill(0),
    engine: 0,
    vote: false,
    ledger: [],
    history: [],
    pace: 1,
  };
  if (!a.empty) {
    p.rooms = [
      [0, 0, 0, 5, 4],
      [1, 5, 0, 4, 4],
      [3, 9, 0, 3, 3],
      [2, 0, 4, 4, 4],
    ].map(([type, x, y, w, h]) => ({ type, x, y, w, h }));
    p.furniture = [
      [0, 1, 1, 0],
      [0, 3, 1],
      [0, 1, 3],
      [3, 4, 0],
      [5, 0, 0],
      [4, 4, 3],
      [0, 6, 1],
      [0, 8, 2],
      [5, 7, 0],
      [2, 10, 1],
      [2, 11, 1],
      [1, 1, 5],
      [1, 2, 5],
      [3, 0, 7],
      [4, 3, 6],
    ].map(([item, x, y, staff]) => ({ item, x, y, staff }));
    p.cash -=
      p.rooms.reduce((v, r) => v + r.w * r.h * R.rooms[r.type][2], 0) +
      p.furniture.reduce((v, f) => v + R.items[f.item][1], 0);
  }
  return p;
}
function rivalGame(w, r) {
  const genre = r.genre;
  w.games.unshift({
    id: ++w.serial,
    title: r.next,
    owner: r.id,
    studio: r.name,
    genre,
    score: 52 + roll(w, 40),
    sold: 0,
    week: w.week,
    price: 20 + roll(w, 26),
    size: 1,
    income: 0,
    units: 0,
  });
  news(w, r.name + " lançou " + r.next);
  r.genre = roll(w, 4) ? r.special : roll(w, 10);
  r.next = series[r.genre] + " " + r.name + " " + ++r.volume;
  r.due = w.week + 8 + roll(w, 14);
}
export function init(s) {
  if (s.city) return season.upgrade(s);
  const w = (s.city = {
    year: s.year,
    week: 0,
    seed: 89,
    serial: 0,
    games: [],
    news: [],
    awards: [],
    candidates: [],
  });
  for (const c of s.campaign.seed)
    w.seed = Math.imul(w.seed, 31) + c.charCodeAt(0);
  w.hot = roll(w, 10);
  w.rivals = brands.slice(0, 5).map((name, i) => {
    const special = roll(w, 10);
    const r = {
      name,
      face: i,
      id: "npc" + i,
      genre: special,
      special,
      volume: 1,
      next: series[special] + " " + name,
      fans: 1000 + roll(w, 8000),
    };
    rivalGame(w, r);
    r.due = i * 3 + 1;
    return r;
  });
  w.news = [];
  for (const player of s.players) {
    player.studio = player.name;
    player.company = office(player.founder, s.campaign.difficulty);
  }
  season.upgrade(s);
  applicants(s);
  news(w, "Tendência do trimestre • " + R.genres[w.hot]);
}
function applicants(s) {
  const w = s.city;
  for (let i = 12; i < 32; i++) {
    if (w.candidates.length >= 12) break;
    if (
      w.candidates.some((a) => a.id === i) ||
      s.players.some((a) => a.company.staff.some((t) => t.id === i))
    )
      continue;
    const skill = 3 + roll(w, 6);
    w.candidates.push({
      id: i,
      name: R.names[i],
      salary: 350 + skill * 95,
      skill,
      job: i % 8,
      energy: 100,
      mood: 88,
      skin: roll(w, 6),
      shirt: roll(w, 6),
      hair: roll(w, 5),
      style: roll(w, 5),
    });
  }
}
export function view(s, member) {
  return {
    ...s.city,
    me: {
      ...member.company,
      insights: member.company.reports.map((i) => ({
        genre: i,
        goal: targets[i],
        themes: fits[i],
      })),
    },
    players: s.players.map((a) => ({
      id: a.id,
      name: a.name,
      founder: a.founder,
      fans: a.company.fans,
      vote: a.company.vote,
      subs: a.company.pass?.subs || 0,
    })),
  };
}
function work(p) {
  const power = Array(10).fill(0);
  const count = (i) => p.furniture.filter((f) => f.item === i).length;
  const rest = count(1) > 0,
    toilet = count(2) > 0;
  for (const a of p.staff) {
    const r = R.workplace(p, a.id);
    a.energy = Math.max(
      20,
      Math.min(
        100,
        a.energy +
          (r ? (rest ? 6 : -5) + Math.min(3, count(4)) - (p.pace - 1) * 9 : 14),
      ),
    );
    a.mood = Math.max(
      20,
      Math.min(
        100,
        a.mood +
          (toilet ? 2 : -4) +
          (rest ? 1 : -2) +
          Math.min(3, count(3) + count(5)) -
          (p.pace - 1) * 6,
      ),
    );
    if (!r) continue;
    const specialist = [[0, 1], [2], [], [], [3], [4], [5], [6], [], [7]][
      r.type
    ].includes(a.job);
    const quality = R.desk(p, a.id).item === 7 ? 1.45 : 1;
    power[r.type] +=
      (((4 + a.skill) *
        (specialist ? 1 : 0.64) *
        quality *
        (a.energy + a.mood)) /
        200) *
      (0.65 + 0.35 * p.pace);
    a.skill = Math.min(10, a.skill + (p.staff[0].trait === 0 ? 0.08 : 0.04));
  }
  if (p.staff[0].trait === 1) power[0] *= 1.2;
  return power;
}
function tick(s, player) {
  const p = player.company,
    w = s.city,
    power = work(p);
  if (p.identity === 2) {
    power[1] *= 1.3;
    power[9] *= 1.3;
  }
  p.balance = {
    cost: R.expenses(p),
    sales: 0,
    services: 0,
    pass: 0,
    hardware: 0,
  };
  p.cash -= p.balance.cost;
  p.vote = false;
  const running = ["project", "second"].filter((k) => p[k]);
  const lanes = producers(p);
  for (const key of running) {
    const g = p[key];
    const fraction =
      running.length === 1 ? 1 : lanes >= 2 ? 0.5 : key === "project" ? 1 : 0;
    const effort = power[0] * fraction;
    if (!g.done) {
      g.progress = Math.min(g.total, g.progress + effort);
      if (g.kind === "game" && effort)
        g.bugs += roll(w, 3) + (p.pace === 2 ? 2 : 0);
      if (g.progress >= g.total) {
        g.done = true;
        if (g.kind === "contract") {
          p.cash += g.reward;
          p.balance.services += g.reward;
          p[key] = null;
        }
        if (g.kind === "engine") {
          p.engine++;
          p.engineName = g.title;
          p[key] = null;
        }
        news(w, player.name + " concluiu " + g.title);
      } else if (g.kind === "contract" && g.due <= w.week) {
        p[key] = null;
        news(w, player.name + " perdeu o prazo do contrato.");
      }
    }
    if (g.kind === "game") {
      season.production(g);
      g.bugs = Math.max(0, g.bugs - Math.floor((power[4] * fraction) / 2));
      g.art = Math.min(8, g.art + (power[5] * fraction) / 8);
      g.sound = Math.min(6, g.sound + (power[6] * fraction) / 8);
      g.hype = Math.min(100, g.hype + (power[7] * fraction) / 2);
    }
  }
  if (p.study) {
    p.study.progress += power[1];
    if (p.study.progress >= p.study.total) {
      p.tech.push(p.study.id);
      news(w, player.name + " pesquisou " + R.tech[p.study.id][0]);
      p.study = null;
    }
  }
  if (p.analysis && power[4]) {
    p.analysis.progress += power[4];
    if (p.analysis.progress >= 25) {
      p.reports.push(p.analysis.genre);
      p.analysis = null;
    }
  }
  if (p.hardware) {
    const h = p.hardware;
    if (h.progress < 120) h.progress = Math.min(120, h.progress + power[9]);
    else {
      const games = w.games.filter(
        (g) => g.owner === player.id && g.targets?.includes(5),
      ).length;
      const units = Math.floor(
        (200 + p.fans * 0.05 + games * 300) * Math.min(2, 230 / h.price),
      );
      h.sold += units;
      p.balance.hardware = units * (h.price - 145);
      p.cash += p.balance.hardware;
    }
  }
  if (p.pass) {
    const a = p.pass;
    const weight = w.games
      .filter((g) => a.ids.includes(g.id))
      .reduce(
        (n, g) => n + g.score * Math.max(0.1, 1 - (w.week - g.week) / 52),
        0,
      );
    a.delta = Math.round(
      ((weight * (12 + Math.sqrt(p.fans) / 6) * 12) / a.price - a.subs) * 0.22,
    );
    a.subs += a.delta;
    p.balance.pass = Math.floor((a.subs * (a.price - 2)) / 4) - 850;
    p.cash += p.balance.pass;
  }
}
function advance(s) {
  const w = s.city;
  w.week++;
  if (w.week % 13 === 0) {
    w.hot = (w.hot + 1 + roll(w, 9)) % 10;
    news(w, "Em alta • " + R.genres[w.hot]);
    w.candidates = [];
    applicants(s);
  }
  for (const r of w.rivals)
    if (!r.historical && r.due <= w.week) rivalGame(w, r);
  season.arrivals(w, news);
  for (const player of s.players) tick(s, player);
  const recent = w.games.filter((g) => w.week - g.week <= 6);
  for (const g of w.games) {
    g.units = 0;
    const age = w.week - g.week;
    if (age > lifespan(g) || age === 0) continue;
    const p = s.players.find((a) => a.id === g.owner)?.company;
    const owner = p || w.rivals.find((r) => r.id === g.owner);
    const historical = recent.filter(
      (t) => t.year && t.genre === g.genre && t !== g,
    ).length;
    const rivalry = recent.filter((t) => t !== g && t.genre === g.genre).length;
    const demand =
      (w.hot === g.genre ? 1.6 : 1) / (1 + 0.22 * rivalry + 0.25 * historical);
    const subscription = s.players.some((a) =>
      a.company.pass?.ids.includes(g.id),
    );
    const reach = p
      ? (g.terms?.reach ?? R.publishers[g.publisher][2]) *
        R.platformDemand(w, p, g) *
        season.regionalDemand(g, p)
      : Math.min(2.4, (32 / g.price) ** 1.45);
    const units = Math.round(
      (800 * (1 + g.size) + Math.sqrt(owner.fans) * 6) *
        (g.score / 70) ** 3 *
        demand *
        reach *
        (1 + (g.hype || 0) / 100) *
        0.84 ** Math.max(0, age - 1) *
        (subscription ? 0.7 : 1),
    );
    g.units = g.publisher === 2 ? Math.min(g.stock, units) : units;
    if (g.publisher === 2) g.stock -= g.units;
    const sale = Math.round(
      g.units *
        g.price *
        (g.sale ? 0.65 : 1) *
        (p ? (g.terms?.share ?? R.publishers[g.publisher][1]) : 0.6),
    );
    g.sold += g.units;
    g.income += sale;
    owner.fans += Math.floor(
      ((g.units * g.score) / 1300) * (p?.staff[0].trait === 3 ? 1.3 : 1),
    );
    if (p) {
      p.cash += sale;
      p.balance.sales += sale;
      season.accounts(g, p, w);
    }
  }
  for (const player of s.players) season.finishWeek(w, player, news);
  for (const { company: p } of s.players) {
    p.ledger.unshift({ ...p.balance, cash: p.cash });
    p.ledger = p.ledger.slice(0, 12);
  }
  if (w.week % 52 === 0) {
    const winner = w.games
      .filter((g) => g.week < w.week && w.week - g.week <= 52)
      .sort((a, b) => b.score - a.score || b.sold - a.sold)[0];
    const award =
      R.unlocked(w) - 1 + " • " + winner.title + " · " + winner.studio;
    w.awards.unshift(award);
    w.awards = w.awards.slice(0, 25);
    news(w, "Jogo do ano " + award);
    const p = s.players.find((a) => a.id === winner.owner)?.company;
    if (p) {
      p.cash += 75000;
      p.ledger[0].cash = p.cash;
      p.ledger[0].award = 75000;
    }
  }
  w.games = w.games.filter(
    (g) =>
      w.week - g.week < 54 ||
      s.players.some(
        (a) =>
          a.company.history.includes(g.id) ||
          a.company.pass?.ids.includes(g.id),
      ),
  );
}
function design(p, d, w) {
  const list = (v, n, max) =>
    Array.isArray(v) &&
    v.length <= max &&
    new Set(v).size === v.length &&
    v.every((i) => index(i, n));
  assert(
    index(d.genre, 10) &&
      index(d.theme, 10) &&
      index(d.audience, 4) &&
      index(d.size, 3) &&
      index(d.engine, 3),
  );
  assert(
    list(d.targets, 6, 4) &&
      d.targets.length &&
      list(d.features, 10, 8) &&
      d.features.every((i) => p.tech.includes(i) && ![6, 7].includes(i)),
    "Escolha de uma a quatro plataformas válidas.",
  );
  assert(!d.targets.includes(5) || p.hardware?.progress === 120);
  assert(!d.targets.includes(4) || R.unlocked(w) >= 2005);
  assert(d.engine !== 2 || p.engine);
  assert(
    Array.isArray(d.focus) &&
      d.focus.length === 6 &&
      d.focus.every((i) => index(i, 11)),
  );
  const prior = w.games.find(
    (g) => g.id === d.parent && g.owner === p.owner && g.genre === d.genre,
  );
  return {
    kind: "game",
    title: title(d.title),
    genre: d.genre,
    theme: d.theme,
    audience: d.audience,
    targets: d.targets,
    features: d.features,
    focus: d.focus,
    size: d.size,
    engine: d.engine === 2 ? p.engine + 1 : d.engine,
    cost: R.budget(d),
    progress: 0,
    total:
      [65, 165, 340][d.size] + d.features.length * 9 + d.targets.length * 8,
    bugs: 0,
    hype: prior ? Math.floor(prior.score / 4) : 0,
    art: 0,
    sound: 0,
    bonus: 0,
  };
}
function publish(p, w, g, d, player) {
  assert(
    g?.done &&
      g.kind === "game" &&
      Number.isInteger(d.publisher) &&
      index(d.price, 101) &&
      d.price >= 5,
  );
  const self = d.publisher === 2;
  assert(
    !self || p.furniture.some((f) => f.item === 6),
    "Instale uma impressora na fábrica.",
  );
  season.launch(p, w, g, d);
  const goal = targets[g.genre];
  const distance = g.focus.reduce((v, x, i) => v + Math.abs(x - goal[i]), 0);
  const fit = fits[g.genre].includes(g.theme);
  const score = Math.round(
    Math.max(
      8,
      Math.min(
        100,
        75 +
          g.qualityBoost +
          roll(w, 10) -
          distance * 1.1 +
          (fit ? 8 : -6) +
          (goal[6] === g.audience ? 5 : -3) +
          g.art +
          g.sound +
          g.engine * 2 +
          g.features.length * 1.7 +
          g.bonus +
          Math.min(7, p.xp[g.genre]) -
          g.bugs * 2,
      ),
    ),
  );
  const miss = g.focus
    .map((x, i) => x - goal[i])
    .sort((a, b) => Math.abs(b) - Math.abs(a))[0];
  const axis = g.focus.findIndex((x, i) => x - goal[i] === miss);
  const review =
    (fit ? "Tema bem recebido" : "Tema divisivo") +
    " · " +
    (Math.abs(miss) < 2
      ? "Direção consistente"
      : R.sliders[axis] + (miss > 0 ? " em excesso" : " insuficiente")) +
    " · " +
    g.bugs +
    " bugs";
  if (!self) {
    p.relations ??= {};
    const partner = g.terms.name;
    p.relations[partner] = Math.min(
      10,
      Math.max(
        -5,
        (p.relations[partner] || 0) + (score >= 80 ? 3 : score >= 60 ? 1 : -2),
      ),
    );
  }
  const id = ++w.serial;
  w.games.unshift({
    ...g,
    owner: player.id,
    studio: player.name,
    price: d.price,
    week: w.week,
    publisher: d.publisher,
    score,
    review,
    id,
    stock: 0,
    income: 0,
    sold: 0,
    units: 0,
  });
  p.record = Math.max(p.record, score);
  p.xp[g.genre]++;
  p.history.unshift(id);
  p.history = p.history.slice(0, 35);
  p.project = null;
  news(w, g.title + " estreou com nota " + score + " • " + player.name);
}

export function command(s, player, d) {
  const p = player.company,
    w = s.city;
  p.owner = player.id;
  assert(w.week === d.week, "A semana mudou. Tente novamente.");
  if (d.op === "step") {
    p.vote = !p.vote;
    if (s.players.every((a) => a.company.vote)) advance(s);
    return;
  }
  assert(!p.vote, "Cancele a confirmação para editar.");
  function pay(n) {
    assert(n === 0 || p.cash >= n, "Saldo insuficiente. Consulte o banco.");
    p.cash -= n;
  }
  if (season.specialAction(s, player, d, pay)) return;
  const { x, y, id } = d;
  const valid = index(x, p.width) && index(y, p.height);
  const room = R.roomAt(p, x, y);
  const f = p.furniture.find((a) => a.x === x && a.y === y);
  const a = p.staff.find((t) => t.id === id);
  const game = w.games.find((g) => g.id === id);
  const own = game && game.owner === player.id;
  const staffed = (t) => p.staff.some((a) => R.workplace(p, a.id)?.type === t);
  const g = p.project;
  switch (d.op) {
    case "build": {
      assert(
        valid &&
          index(id, R.rooms.length) &&
          index(d.w, p.width + 1) &&
          index(d.h, p.height + 1) &&
          d.w >= 2 &&
          d.h >= 2 &&
          x + d.w <= p.width &&
          y + d.h <= p.height,
        "A sala precisa de pelo menos 2 × 2 quadrados dentro do terreno.",
      );
      assert(
        !p.rooms.some(
          (r) =>
            x < r.x + r.w && x + d.w > r.x && y < r.y + r.h && y + d.h > r.y,
        ),
        "Esse espaço já está ocupado.",
      );
      pay(R.rooms[id][2] * d.w * d.h);
      p.rooms.push({ type: id, x, y, w: d.w, h: d.h });
      break;
    }
    case "furnish":
      assert(
        valid &&
          room &&
          !f &&
          index(id, R.items.length) &&
          R.fits(room.type, id),
        "Escolha uma posição livre em uma sala compatível.",
      );
      pay(R.items[id][1]);
      p.furniture.push({ x, y, item: id });
      break;
    case "remove":
      assert(valid && room);
      if (f) {
        p.furniture.splice(p.furniture.indexOf(f), 1);
        p.cash += Math.floor(R.items[f.item][1] / 2);
      } else {
        assert(
          !p.furniture.some((t) => R.contains(room, t.x, t.y)),
          "Retire primeiro os móveis da sala.",
        );
        p.rooms.splice(p.rooms.indexOf(room), 1);
        p.cash += Math.floor((room.w * room.h * R.rooms[room.type][2]) / 2);
      }
      break;
    case "assign": {
      assert(
        a && f && [0, 7].includes(f.item),
        "Escolha uma estação de trabalho.",
      );
      const prev = R.desk(p, id);
      if (prev) prev.staff = f.staff;
      f.staff = id;
      break;
    }
    case "hire": {
      const t = w.candidates.find((v) => v.id === id);
      assert(
        t && p.staff.length < 16,
        "Candidato indisponível ou equipe completa.",
      );
      pay(t.salary * 2);
      p.staff.push(t);
      w.candidates.splice(w.candidates.indexOf(t), 1);
      const target = p.furniture.find(
        (b) => [0, 7].includes(b.item) && b.staff == null,
      );
      if (target) target.staff = id;
      applicants(s);
      break;
    }
    case "fire":
      assert(a && id !== 0);
      p.staff.splice(p.staff.indexOf(a), 1);
      if (R.desk(p, id)) delete R.desk(p, id).staff;
      break;
    case "train":
      assert(a && a.skill < 10);
      pay(4000);
      a.skill = Math.min(10, a.skill + 1);
      break;
    case "pace":
      assert(index(id, 3));
      p.pace = id;
      break;
    case "expand":
      assert(p.level < 3);
      pay(55000 * (p.level + 1));
      p.level++;
      p.width += 2;
      p.height++;
      break;
    case "loan":
      if (p.debt) {
        pay(p.debt);
        p.debt = 0;
      } else {
        p.debt = 80000;
        p.cash += p.debt;
      }
      break;
    case "new":
    case "contract":
    case "engine": {
      assert(
        !g && staffed(0),
        "Coloque alguém em uma estação de desenvolvimento livre.",
      );
      if (d.op === "new") {
        p.project = design(p, d, w);
        season.prepare(p, d, p.project, w, roll);
        pay(p.project.cost);
      }
      if (d.op === "contract") {
        assert(index(id, 3));
        p.project = {
          title: ["Interface", "Protótipo", "Conversão"][id],
          kind: "contract",
          progress: 0,
          total: [30, 64, 110][id],
          reward: [18000, 35000, 68000][id],
          due: w.week + [5, 7, 8][id],
        };
      }
      if (d.op === "engine") {
        assert(
          p.engine < 5 && p.tech.length >= p.engine,
          "Pesquise mais tecnologias antes de evoluir.",
        );
        pay(18000 * (p.engine + 1));
        p.project = {
          kind: "engine",
          title: title(d.title),
          progress: 0,
          total: 65 + 30 * p.engine,
        };
      }
      break;
    }
    case "cancel":
      assert(g);
      p.project = null;
      break;
    case "qa":
      assert(g?.kind === "game");
      pay(3800);
      g.bugs = Math.max(0, g.bugs - 6);
      g.polishes ??= 0;
      if (g.polishes < 5) {
        g.polishes++;
        g.bonus++;
      }
      g.cost += 3800;
      break;
    case "ad":
      assert(g?.kind === "game" && g.hype < 100);
      pay(8500);
      g.hype = Math.min(
        100,
        g.hype + (staffed(7) ? 35 : 18) + (p.identity === 1 ? 10 : 0),
      );
      g.cost += 8500;
      break;
    case "ship":
      publish(p, w, g, d, player);
      break;
    case "study":
      assert(
        !p.study &&
          index(id, R.tech.length) &&
          !p.tech.includes(id) &&
          R.tech[id][1] <= R.unlocked(w) &&
          staffed(1),
        "A pesquisa exige um laboratório com funcionário disponível.",
      );
      pay(R.tech[id][2]);
      p.study = { id, progress: 0, total: 35 + R.tech[id][2] / 600 };
      break;
    case "analyze":
      assert(
        own && !p.analysis && staffed(4) && !p.reports.includes(game.genre),
        "Atribua um funcionário a Testes para preparar o relatório.",
      );
      p.analysis = { genre: game.genre, progress: 0 };
      break;
    case "patch":
      assert(own && !game.patched);
      pay(6500);
      game.cost += 6500;
      game.patched = true;
      game.score = Math.min(100, game.score + 5);
      break;
    case "print":
      assert(
        own && game.publisher === 2 && p.furniture.some((f) => f.item === 6),
      );
      pay(5000);
      game.stock += 1000;
      game.cost += 5000;
      break;
    case "console":
      assert(
        !p.hardware && p.tech.includes(6) && staffed(9),
        "Pesquise hardware próprio e equipe a sala de hardware.",
      );
      pay(95000);
      p.hardware = { title: title(d.title), price: 220, progress: 0, sold: 0 };
      break;
    case "price":
      assert(p.hardware && index(d.price, 601) && d.price >= 145);
      p.hardware.price = d.price;
      break;
    case "pass":
      assert(
        p.tech.includes(7) && index(d.price, 41) && d.price >= 4,
        "Pesquise Assinaturas a partir de 2005.",
      );
      if (!p.pass) {
        pay(30000);
        p.pass = { subs: 0, ids: [], delta: 0 };
      }
      p.pass.name = title(d.title);
      p.pass.price = d.price;
      break;
    case "license": {
      assert(game && p.pass);
      const ids = p.pass.ids;
      if (ids.includes(id)) ids.splice(ids.indexOf(id), 1);
      else {
        assert(ids.length < 12, "Catálogo cheio.");
        const fee = own ? 0 : game.score * 300;
        pay(fee);
        ids.push(id);
        const seller = s.players.find((a) => a.id === game.owner);
        if (seller) seller.company.cash += fee;
      }
      break;
    }
    default:
      throw Error("Ação inválida.");
  }
}
