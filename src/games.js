const genres = [
  "RPG",
  "Ação",
  "Estratégia",
  "Simulação",
  "Terror",
  "Corrida",
  "Aventura",
  "Plataforma",
  "Puzzle",
  "Esporte",
];
const themes = [
  "Fantasia",
  "Cyberpunk",
  "Guerra",
  "Espaço",
  "Cidade",
  "Sobrenatural",
  "Automobilismo",
  "Piratas",
  "Natureza",
  "Futebol",
];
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
const ideals = [
  [5, 3, 2],
  [2, 5, 3],
  [2, 2, 6],
  [1, 3, 6],
  [4, 4, 2],
  [1, 5, 4],
  [6, 3, 1],
  [2, 4, 4],
  [1, 2, 7],
  [1, 4, 5],
];
const roles = ["Roteiro", "Arte", "Código", "QA"];
const faces = [
  "women-3",
  "men-2",
  "women-4",
  "men-5",
  "women-6",
  "men-7",
  "women-44",
  "men-52",
  "men-22",
  "women-25",
  "men-34",
  "women-48",
  "men-12",
  "women-32",
  "men-45",
  "women-49",
  "men-64",
  "women-68",
  "men-75",
  "women-65",
  "men-51",
  "women-54",
  "men-46",
  "women-71",
  "men-38",
  "women-79",
  "women-17",
  "men-18",
  "women-19",
  "men-20",
  "women-21",
  "men-23",
];
const names = [
  "Lia",
  "Davi",
  "Luna",
  "Leo",
  "Hana",
  "Caio",
  "Mia",
  "Ivo",
  "Nico",
  "Bia",
  "Tom",
  "Zoe",
  "Max",
  "Ana",
  "Ben",
  "Liz",
  "Hugo",
  "Nina",
  "Otto",
  "Jade",
  "Téo",
  "Isa",
  "Sam",
  "Eva",
  "Gui",
  "Camila",
  "Lu",
  "Toni",
  "Yara",
  "Dan",
  "Manu",
  "Ravi",
];
const tech = [
  "Física",
  "Áudio 3D",
  "Cooperativo",
  "Mundo aberto",
  "IA adaptativa",
  "Realidade virtual",
];
const platforms = ["PC", "Console", "Portátil", "Mobile"];
const studios = [
  "Nova Byte",
  "Onda Soft",
  "Mint Labs",
  "Red Fox",
  "Atlas",
  "Aurora",
  "Cometa",
  "Kite Games",
];
const titles = [
  "Crown",
  "Orbit",
  "Ash",
  "Zero",
  "Sky",
  "Iron",
  "After",
  "Midnight",
  "Solar",
  "Wild",
  "Echo",
  "Lost",
  "Hyper",
  "Violet",
  "Dark",
  "Paper",
];
const endings = [
  "Vale",
  "Protocol",
  "Squad",
  "Frontier",
  "City",
  "Hollow",
  "Rally",
  "Seas",
  "Garden",
  "League",
];
const facilities = [
  ["Laboratório", 35000, "+4 pontos de pesquisa por semana"],
  ["Sala de testes", 42000, "Corrige até 3 bugs por semana"],
  ["Servidores", 55000, "Produção 25% mais rápida"],
  ["Comunicação", 60000, "15% mais vendas avulsas"],
  ["Streaming", 75000, "25% mais procura pelo Pass"],
  ["Academia", 85000, "Treinamento por metade do preço"],
];
const events = [
  [
    "Convite para uma feira",
    "Apresentar uma demo",
    "US$ 10 mil por 850 fãs",
    10000,
    850,
    0,
  ],
  [
    "Universidade parceira",
    "Financiar pesquisa",
    "US$ 12 mil por 18 pontos",
    12000,
    0,
    18,
  ],
  [
    "Campanha de uma marca",
    "Aceitar patrocínio",
    "Receba US$ 25 mil e perca até 500 fãs",
    -25000,
    -500,
    0,
  ],
  [
    "Festival independente",
    "Organizar oficinas",
    "US$ 8 mil por 250 fãs e 6 pontos",
    8000,
    250,
    6,
  ],
];
function random(w) {
  w.seed = (Math.imul(w.seed, 1664525) + 1013904223) >>> 0;
  return w.seed / 4294967296;
}
function int(w, n) {
  return Math.floor(random(w) * n);
}
function check(ok, msg = "Opção inválida.") {
  if (!ok) throw Error(msg);
}
function log(w, msg) {
  w.news.unshift([w.week, msg]);
  w.news.length = Math.min(35, w.news.length);
}
function plan(w, r) {
  const genre = int(w, 3) ? r.special : int(w, 10),
    theme = fits[genre][0];
  r.next = {
    title: titles[int(w, 16)] + " " + endings[theme] + " " + ++r.series,
    genre,
    week: w.week + 5 + int(w, 10),
  };
}
function recruit(w, i) {
  return {
    i,
    role: i % 4,
    skill: 2 + int(w, 6),
    salary: 900 + int(w, 10) * 140,
  };
}
export function init(s) {
  if (s.world) return;
  const w = (s.world = {
    week: 1,
    seed: 123,
    news: [],
    rivals: [],
    games: [],
    awards: [],
    serial: 0,
  });
  for (const c of s.campaign.seed)
    w.seed = Math.imul(w.seed, 31) + c.charCodeAt(0);
  w.hot = int(w, 10);
  w.market = Array.from({ length: 12 }, (_, i) => recruit(w, i + 12));
  studios.forEach((name, i) => {
    const r = {
      name,
      id: "r" + i,
      face: i,
      special: int(w, 10),
      series: 0,
      fans: 2000 + int(w, 15000),
    };
    w.rivals.push(r);
    plan(w, r);
    r.next.week = i + 2;
    release(w, r, {
      ...r.next,
      price: 30,
      score: 58 + int(w, 35),
      scale: 2,
      ageStart: i,
      platform: i % 4,
    });
    plan(w, r);
    r.next.week = i + 2;
  });
  for (const p of s.players) {
    p.studio = p.name;
    p.biz = {
      cash: { standard: 350000, relaxed: 700000, challenging: 180000 }[
        s.campaign.difficulty
      ],
      fans: 0,
      team: [
        {
          ...recruit(w, 8 + s.players.indexOf(p)),
          skill: 4,
          role: 2,
          salary: 1200,
        },
      ],
      xp: 12,
      level: 0,
      tech: [],
      engine: 0,
      pass: null,
      projects: [],
      history: [],
      rooms: [],
      event: null,
      loan: 0,
      contract: 0,
      vote: false,
    };
  }
  sales(w, s);
  w.news = [];
  log(w, "Mercado aberto. " + genres[w.hot] + " está em alta por 8 semanas.");
}
export function view(s, p) {
  return {
    ...s.world,
    facilities,
    events,
    me: p.biz,
    players: s.players.map(({ id, studio, biz }) => ({
      id,
      name: studio,
      fans: biz.fans,
      vote: biz.vote,
      subs: biz.pass?.subs || 0,
    })),
    genres,
    themes,
    platforms,
    faces,
    names,
    roles,
    tech,
  };
}
function release(w, r, g) {
  w.games.unshift({
    ...g,
    id: ++w.serial,
    owner: r.id,
    studio: r.name,
    week: w.week - (g.ageStart || 0),
    sold: 0,
    income: 0,
  });
  log(w, r.name + " lançou " + g.title + " • " + g.score + "/100");
}
function sales(w, s) {
  const active = w.games.filter((g) => w.week - g.week < 26);
  for (const g of w.games) {
    const age = w.week - g.week;
    g.units = 0;
    if (age >= 26) continue;
    const p = s.players.find((p) => p.id === g.owner)?.biz;
    const fans = p?.fans ?? w.rivals.find((r) => r.id === g.owner).fans;
    const competition = active.filter(
      (a) => a.genre === g.genre && a !== g && w.week - a.week < 5,
    ).length;
    const demand = (g.genre === w.hot ? 1.48 : 1) / (1 + competition * 0.24);
    const inPass = s.players.some((a) => a.biz.pass?.ids.includes(g.id));
    const retail = [30, 45, 25, 12][g.platform];
    const price = Math.pow(Math.min(2, retail / g.price), 1.25);
    g.units = Math.round(
      (1050 * g.scale + Math.sqrt(fans) * 7) *
        (g.score / 70) ** 3 *
        price *
        (p?.rooms.includes(3) ? 1.15 : 1) *
        demand *
        0.82 ** age *
        (inPass ? 0.68 : 1) *
        (1 + (g.hype || 0) * 0.22) *
        (g.port ? 1.5 : 1) *
        (g.discount ? 1.65 : 1),
    );
    const revenue = Math.round(
      g.units * g.price * (g.discount ? 0.7 : 1) * 0.7,
    );
    g.discount = false;
    g.sold += g.units;
    g.income += revenue;
    const owner = p || w.rivals.find((r) => r.id === g.owner);
    owner.fans += Math.floor((g.units * g.score) / 1500);
    if (p) {
      p.cash += revenue;
      p.report.sales += revenue;
    }
  }
}
function weekly(s) {
  const w = s.world;
  w.week++;
  if (w.week % 8 === 1) {
    w.hot = (w.hot + 1 + int(w, 9)) % 10;
    log(w, "Nova tendência por 8 semanas • " + genres[w.hot]);
  }
  for (const r of w.rivals)
    if (r.next.week <= w.week) {
      release(w, r, {
        ...r.next,
        score: 50 + int(w, 44) + Math.min(5, Math.floor(r.fans / 20000)),
        scale: 1 + int(w, 3),
        platform: int(w, 4),
        price: 20 + int(w, 4) * 10,
      });
      plan(w, r);
    }
  for (const player of s.players) {
    const p = player.biz;
    p.vote = false;
    const cost =
      1500 +
      p.level * 1200 +
      p.team.reduce((a, b) => a + b.salary, 0) +
      Math.ceil(p.loan * 0.004);
    p.report = { sales: 0, cost, pass: 0, work: 0 };
    p.cash -= cost;
    p.xp += 1 + p.team.length + (p.rooms.includes(0) ? 4 : 0);
    if (w.week % 6 === 3)
      p.event = { id: int(w, events.length), deadline: w.week + 2 };
    if (p.event?.deadline < w.week) p.event = null;
    const outsourced = p.contract > 0;
    if (p.contract && !--p.contract) {
      p.cash += 55000;
      p.report.work = 55000;
    }
    const tasks = p.projects.filter((g) => !g.done);
    for (const g of tasks) {
      const skill = [0, 0, 0, 0];
      for (const t of p.team) skill[t.role] += t.skill;
      const effort =
        ((10 + skill.reduce((a, b) => a + b, 0) * 0.85) / tasks.length) *
        (outsourced ? 0.6 : 1) *
        (p.rooms.includes(2) ? 1.25 : 1);
      g.progress = Math.min(g.total, g.progress + effort);
      g.bugs = Math.max(
        0,
        g.bugs + int(w, 4) - skill[3] - (p.rooms.includes(1) ? 3 : 0),
      );
      g.done = g.progress >= g.total;
      if (g.done)
        log(
          w,
          player.name + " terminou " + g.title + ". Aguardando lançamento.",
        );
    }
    if (p.pass) {
      const a = p.pass;
      const appeal = w.games
        .filter((g) => a.ids.includes(g.id))
        .reduce(
          (sum, g) =>
            sum + g.score * Math.max(0.12, 1 - (w.week - g.week) / 38),
          0,
        );
      const target =
        ((p.rooms.includes(4) ? 1.25 : 1) *
          (appeal * (17 + Math.sqrt(p.fans) / 6) * 12)) /
        a.price;
      a.change = Math.round(
        (target - a.subs) * (target > a.subs ? 0.28 : 0.17),
      );
      a.subs += a.change;
      a.net = Math.round((a.subs * (a.price - 2)) / 4) - 1200;
      p.cash += a.net;
      p.report.pass = a.net;
    }
  }
  sales(w, s);
  if (w.week % 52 === 1) {
    const winner = w.games
      .filter((g) => w.week - g.week <= 52)
      .sort((a, b) => b.score - a.score || b.sold - a.sold)[0];
    if (winner) {
      const msg = "Jogo do ano • " + winner.title + " de " + winner.studio;
      log(w, msg);
      w.awards.unshift(msg);
      w.awards = w.awards.slice(0, 10);
      const p = s.players.find((a) => a.id === winner.owner)?.biz;
      if (p) {
        p.cash += 100000;
        p.fans += 5000;
      }
    }
  }
  w.games = w.games.filter(
    (g) =>
      w.week - g.week < 54 ||
      s.players.some(
        (a) =>
          a.biz.pass?.ids.includes(g.id) ||
          (a.id === g.owner && a.biz.history.includes(g.id)),
      ),
  );
}
export function command(s, player, d) {
  const p = player.biz,
    w = s.world;
  check(d.week === w.week, "A semana mudou. Atualize a partida.");
  if (d.op === "turn") {
    p.vote = !p.vote;
    if (s.players.every((a) => a.biz.vote)) weekly(s);
    return;
  }
  check(!p.vote, "Retire a confirmação da semana primeiro.");
  const pay = (n) => {
    check(
      p.cash >= n || !n,
      "Caixa insuficiente. Contratos rendem US$ 55 mil.",
    );
    p.cash -= n;
  };
  const index = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  const g = p.projects.find((a) => a.id === d.id);
  const game = w.games.find((a) => a.id === d.id);
  const own = game && game.owner === player.id;
  switch (d.op) {
    case "build": {
      check(
        index(d.id, facilities.length) &&
          !p.rooms.includes(d.id) &&
          p.rooms.length < p.level + 1,
        "Expanda sua sede para liberar espaço.",
      );
      pay(facilities[d.id][1]);
      p.rooms.push(d.id);
      break;
    }
    case "decision": {
      check(p.event && p.event.id === d.id);
      const [title, , , cost, fans, xp] = events[d.id];
      pay(cost);
      p.fans = Math.max(0, p.fans + fans);
      p.xp += xp;
      p.event = null;
      log(w, player.name + " • " + title);
      break;
    }
    case "new": {
      check(
        p.projects.length < 1 + Math.floor(p.level / 2),
        "Sem equipe livre.",
      );
      const title = String(d.title || "")
        .trim()
        .slice(0, 35);
      check(
        title &&
          index(d.genre, 10) &&
          index(d.theme, 10) &&
          index(d.platform, 4) &&
          [1, 2, 3].includes(d.scale) &&
          d.scale <= p.level + 1,
      );
      check(
        Array.isArray(d.focus) &&
          d.focus.length === 3 &&
          d.focus.every((v) => index(v, 11)) &&
          d.focus.reduce((a, b) => a + b) === 10,
        "Distribua exatamente 10 pontos.",
      );
      check(
        Array.isArray(d.features) &&
          d.features.every((i) => p.tech.includes(i)) &&
          new Set(d.features).size === d.features.length,
      );
      const cost =
        [0, 30000, 110000, 280000][d.scale] +
        d.features.length * 12000 +
        d.platform * 4500;
      pay(cost);
      p.projects.push({
        id: ++w.serial,
        title,
        genre: d.genre,
        theme: d.theme,
        platform: d.platform,
        scale: d.scale,
        focus: d.focus,
        features: d.features,
        cost,
        progress: 0,
        total: 55 * d.scale + 10 * d.features.length,
        bugs: int(w, 5),
        hype: 0,
        polish: 0,
        engine: p.engine,
        sequel: own && game.genre === d.genre ? Math.floor(game.score / 15) : 0,
      });
      break;
    }
    case "promo":
      check(g && g.hype < 4);
      pay(15000);
      g.hype++;
      g.cost += 15000;
      break;
    case "qa":
      check(g && (g.bugs || g.polish < 3));
      pay(6000);
      g.bugs = Math.max(0, g.bugs - 6);
      g.polish = Math.min(3, g.polish + 1);
      g.cost += 6000;
      break;
    case "ship": {
      check(g?.done && index(d.price, 81) && d.price >= 5);
      const match = fits[g.genre].includes(g.theme);
      const distance = g.focus.reduce(
        (n, x, i) => n + Math.abs(x - ideals[g.genre][i]),
        0,
      );
      const team = p.team.reduce(
        (n, t) => n + t.skill * (t.role === 3 ? 0.2 : g.focus[t.role] / 5),
        0,
      );
      const score = Math.max(
        10,
        Math.min(
          100,
          65 +
            int(w, 13) +
            (match ? 9 : -9) -
            distance * 2 -
            g.bugs * 2 +
            g.polish * 2 +
            Math.min(10, team) +
            g.engine * 3 +
            g.features.length * 2 +
            g.sequel,
        ),
      );
      p.projects.splice(p.projects.indexOf(g), 1);
      release(w, player, {
        ...g,
        price: d.price,
        score,
        review:
          (match ? "Tema certeiro" : "Tema divisivo") +
          " · " +
          (distance <= 2
            ? "Ótimo equilíbrio"
            : "Faltou investir em " +
              roles[ideals[g.genre].findIndex((x, i) => x > g.focus[i])]) +
          " · " +
          g.bugs +
          " bugs",
      });
      p.history.unshift(w.serial);
      p.history = p.history.slice(0, 40);
      p.xp += 15;
      break;
    }
    case "hire": {
      const t = w.market.find((a) => a.i === d.id);
      check(
        t && p.team.length < 3 + p.level * 2,
        "Vaga ou candidato indisponível.",
      );
      pay(t.salary * 3);
      p.team.push(t);
      w.market.splice(w.market.indexOf(t), 1);
      const next = names.findIndex(
        (_, i) =>
          i >= 8 &&
          !w.market.some((t) => t.i === i) &&
          !s.players.some((a) => a.biz.team.some((t) => t.i === i)),
      );
      if (next >= 0) w.market.push(recruit(w, next));
      break;
    }
    case "fire": {
      const t = p.team.find((a) => a.i === d.id);
      check(t && p.team.length > 1);
      p.team.splice(p.team.indexOf(t), 1);
      w.market.push(t);
      break;
    }
    case "train": {
      const t = p.team.find((a) => a.i === d.id);
      check(t && t.skill < 10);
      pay(p.rooms.includes(5) ? 3750 : 7500);
      t.skill++;
      break;
    }
    case "expand":
      check(p.level < 4);
      pay(65000 * (p.level + 1));
      p.level++;
      break;
    case "tech":
      check(index(d.id, 6) && !p.tech.includes(d.id) && p.xp >= 20);
      pay(10000);
      p.xp -= 20;
      p.tech.push(d.id);
      break;
    case "engine":
      check(p.engine < 4 && p.xp >= 30);
      pay(35000);
      p.xp -= 30;
      p.engine++;
      break;
    case "contract":
      check(!p.contract);
      p.contract = 4;
      break;
    case "loan":
      if (p.loan) {
        pay(p.loan);
        p.loan = 0;
      } else {
        p.loan = 100000;
        p.cash += p.loan;
      }
      break;
    case "pass": {
      const name = String(d.name || "")
        .trim()
        .slice(0, 25);
      check(name && index(d.price, 41) && d.price >= 5);
      if (!p.pass) {
        pay(45000);
        p.pass = { subs: 0, ids: [], net: 0, change: 0 };
      }
      Object.assign(p.pass, { name, price: d.price });
      break;
    }
    case "license": {
      check(game && p.pass);
      const ids = p.pass.ids;
      if (ids.includes(d.id)) ids.splice(ids.indexOf(d.id), 1);
      else {
        check(ids.length < 12, "Catálogo cheio.");
        const fee = own ? 0 : game.score * 500;
        pay(fee);
        ids.push(d.id);
        const seller = s.players.find((a) => a.id === game.owner);
        if (seller && !own) seller.biz.cash += fee;
      }
      break;
    }
    case "port":
      check(own && !game.port);
      pay(22000);
      game.cost += 22000;
      game.port = true;
      break;
    case "sale":
      check(own && !game.discount);
      game.discount = true;
      break;
    case "patch":
      check(own && !game.patch);
      pay(9000);
      game.cost += 9000;
      game.patch = true;
      game.score = Math.min(100, game.score + 5);
      break;
    default:
      throw Error("Ação inválida.");
  }
}
