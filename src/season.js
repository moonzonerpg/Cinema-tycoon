import { historyGames, companies, schedule } from "../public/chronicle.js";
import {
  missions,
  goals,
  offers,
  regions,
  models,
  directions,
  strengths,
  extra,
  deal,
  publishers,
  producers,
  lifespan,
} from "../public/strategy.js";
import { unlocked, genres } from "../public/rules.js";
function requireThat(ok, message = "Essa opção não está disponível.") {
  if (!ok) throw Error(message);
}
function valid(v, n) {
  return Number.isInteger(v) && v >= 0 && v < n;
}
function debut(w, entry, week) {
  const { company, title, genre, year } = entry;
  const id = "history" + companies.indexOf(company);
  let studio = w.rivals.find((r) => r.id === id);
  if (!studio) {
    studio = {
      id,
      name: company,
      historical: true,
      special: genre,
      face: companies.indexOf(company) % 12,
      fans: 6000,
      releases: 0,
    };
    w.rivals.push(studio);
  }
  studio.releases++;
  studio.last = title;
  const rank = Array.from(title).reduce(
    (s, x) => (s * 31 + x.charCodeAt(0)) >>> 0,
    year,
  );
  w.games.unshift({
    id: ++w.serial,
    owner: id,
    studio: company,
    genre,
    title,
    year,
    week,
    score: 74 + (rank % 23),
    price: year < 2000 ? 30 : year < 2010 ? 40 : 50,
    size: 2,
    income: 0,
    sold: 0,
    units: 0,
  });
}
export function upgrade(s) {
  const w = s.city;
  if (w.season) return;
  w.season = 1;
  for (const { company: p, founder } of s.players) {
    const games = w.games.filter((g) => p.history.includes(g.id));
    Object.assign(p, {
      identity: founder.identity ?? 0,
      units: games.reduce((a, b) => a + b.sold, 0),
      record: Math.max(0, ...games.map((g) => g.score)),
      addons: 0,
      victories: 0,
      claimed: [],
      results: [],
      log: [],
      territories: [0, 0, 0],
      reputation: [0, 0, 0],
      studioSlot: 0,
    });
  }
  const end = w.week;
  for (const game of historyGames) {
    const week = (game.year - w.year) * 52 + game.slot;
    if (week < end && week >= end - 24) debut(w, game, week);
  }
}
export function arrivals(w, news) {
  const entry = historyGames.find(
    (g) => g.year === unlocked(w) && g.slot === w.week % 52,
  );
  if (!entry) return;
  debut(w, entry, w.week);
  news(
    w,
    entry.company +
      " • " +
      entry.title +
      " chegou ao mercado. A disputa em " +
      genres[entry.genre] +
      " aumentou.",
  );
}
export function prepare(p, d, g, w, roll) {
  const { model = 0, region = 0, direction = 0 } = d;
  requireThat(
    valid(model, models.length) &&
      valid(direction, directions.length) &&
      valid(region, 4),
  );
  requireThat(
    model !== 2 || p.tech.includes(3),
    "Pesquise Rede online para criar um jogo contínuo.",
  );
  const { cost, work } = extra({ model, region, direction, size: g.size }, p);
  const first = roll(w, offers.length);
  Object.assign(g, {
    model,
    region,
    direction,
    cost: g.cost + cost,
    total: g.total + work,
    choices: [first, (first + 1 + roll(w, offers.length - 1)) % offers.length],
    decisions: [],
    parent: d.parent || 0,
  });
  if (p.identity === 3 && g.hype) g.hype = Math.min(100, g.hype + 22);
}
export function production(g) {
  if (!g?.choices || g.decision !== undefined) return;
  const next = g.decisions.length;
  if (next < 2 && g.progress / g.total >= [0.25, 0.7][next])
    g.decision = g.choices[next];
}
export function launch(p, w, g, d) {
  const format = d.format ?? 0;
  requireThat(
    valid(format, 3) &&
      valid(d.publisher, publishers(w, p, g).length) &&
      valid(d.ask ?? 0, 4),
  );
  requireThat(
    format === 0 || d.publisher !== 2,
    "Financiamento exige distribuidora.",
  );
  requireThat(
    format !== 2 || g.targets.length === 1,
    "Exclusividade exige uma única plataforma.",
  );
  delete g.decision;
  const terms = deal(g, d.publisher, format, w, p, d.ask ?? 0);
  requireThat(
    terms.accepted,
    "A distribuidora recusou. Reduza o pedido ou melhore a expectativa do jogo.",
  );
  const style = g.direction
    ? strengths[g.genre].includes(g.direction)
      ? 5
      : -2
    : 0;
  const identity =
    p.identity === 0 && !g.size ? 5 : p.identity === 2 && g.engine >= 2 ? 4 : 0;
  Object.assign(g, {
    format,
    terms,
    style,
    qualityBoost: style + identity,
    regional: [0, 0, 0],
    trail: [],
    launchSales: 0,
    liveIncome: 0,
    advance: terms.advance,
  });
  p.cash += terms.advance;
}
export function regionalDemand(g, p) {
  const weights = regions.map(
    ([, favorites, share], i) =>
      share *
      (favorites.includes(g.genre) ? 1.28 : 1) *
      (g.region === i + 1 ? 1.72 : 1) *
      (g.localized?.includes(i) ? 1.65 : 1) *
      (1 + Math.min(0.22, p.reputation[i] / 100)),
  );
  const sum = weights.reduce((a, b) => a + b, 0);
  g.weights = weights.map((v) => v / sum);
  const collector = g.model === 1 ? (g.score >= 80 ? 1.34 : 0.82) : 1;
  return (
    sum *
    collector *
    (p.identity === 1 && g.publisher === 2 ? 1.15 : 1) *
    (g.sale ? 1.8 : 1) *
    (g.promotion >= 1 ? 1.4 : 1)
  );
}
export function accounts(g, p, w) {
  const age = w.week - g.week;
  g.trail ??= [];
  g.trail.push(g.units);
  g.trail = g.trail.slice(-26);
  if (age <= 4) g.launchSales = (g.launchSales || 0) + g.units;
  g.regional ??= [0, 0, 0];
  let left = g.units;
  for (let i = 0; i < 3; i++) {
    const units = i === 2 ? left : Math.floor(g.weights[i] * g.units);
    left -= units;
    g.regional[i] += units;
    p.territories[i] += units;
    p.reputation[i] += units / 8000;
  }
  p.units += g.units;
  if (g.model === 2) {
    g.active = Math.floor((g.active || 0) * 0.88 + g.units * 0.74);
    const net = Math.round(g.active * 0.65) - 1400;
    g.liveIncome += net;
    p.cash += net;
    p.balance.sales += net;
    g.income += net;
  }
  g.sale = false;
  g.promotion = Math.max(0, (g.promotion || 0) - 1);
}
export function finishWeek(w, player, news) {
  const p = player.company;
  const duel = p.duel;
  if (duel && w.week >= duel.due + 4) {
    const rival = w.games.find((g) => g.year && g.week === duel.due);
    const best = w.games
      .filter((g) => g.owner === player.id && Math.abs(g.week - duel.due) <= 3)
      .sort((a, b) => b.score - a.score)[0];
    const won = !!best && !!rival && best.score >= rival.score;
    if (won) {
      p.cash += 35000;
      p.balance.services += 35000;
      p.victories++;
      p.fans += 1200;
    }
    const message =
      duel.title +
      " • " +
      (best
        ? best.title + " " + best.score + " × " + rival?.score
        : "Sem estreia dentro do prazo") +
      (won ? " • Vitória!" : "");
    p.results.unshift(message);
    p.results = p.results.slice(0, 16);
    news(w, player.name + " • " + message);
    p.duel = null;
  }
}
export function specialAction(s, player, d, pay) {
  const p = player.company,
    w = s.city,
    g = p.project,
    game = w.games.find((t) => t.id === d.id && t.owner === player.id);
  const active = game && w.week - game.week < lifespan(game);
  switch (d.op) {
    case "choice": {
      requireThat(
        g &&
          g.decision !== undefined &&
          valid(d.id, 3) &&
          d.event === g.decision,
        "Essa decisão já expirou.",
      );
      const [name, cost, quality, hype, bugs, work] =
        offers[g.decision][2][d.id];
      if (cost > 0) pay(cost);
      else p.cash -= cost;
      g.cost += cost;
      g.bonus += quality;
      g.hype = Math.min(100, g.hype + hype);
      g.bugs = Math.max(0, g.bugs + bugs);
      g.total = Math.max(g.progress, g.total + work);
      g.done = g.progress >= g.total;
      g.decisions.push(name);
      delete g.decision;
      production(g);
      break;
    }
    case "switchTeam":
      requireThat(
        p.second || p.studioSlot || producers(p) >= 2,
        "Equipe duas salas de desenvolvimento diferentes para abrir a segunda produção.",
      );
      [p.project, p.second] = [p.second, p.project];
      p.studioSlot = 1 - p.studioSlot;
      break;
    case "challenge": {
      const target = schedule(w).find((t) => t.due === d.id);
      requireThat(
        target && !p.duel,
        "Já existe um desafio em curso ou o prazo terminou.",
      );
      p.duel = target;
      break;
    }
    case "claim": {
      requireThat(
        valid(d.id, missions.length) &&
          !p.claimed.includes(d.id) &&
          goals(p)[d.id] >= missions[d.id][2],
      );
      p.cash += missions[d.id][3];
      p.claimed.push(d.id);
      break;
    }
    case "sale":
      requireThat(active && !game.sale);
      game.sale = true;
      break;
    case "dlc": {
      requireThat(
        game && !game.dlc && game.sold > 0,
        "É preciso ter vendas para lançar a expansão.",
      );
      pay(11500);
      const units = Math.floor(
        game.sold * (game.score / 100) * 0.31 * (p.identity === 3 ? 1.3 : 1),
      );
      const revenue = units * 9;
      game.dlc = { units, revenue };
      game.cost += 11500;
      game.income += revenue;
      p.cash += revenue;
      game.promotion = 4;
      p.addons++;
      break;
    }
    case "port":
      requireThat(
        active &&
          game.format !== 2 &&
          valid(d.target, 6) &&
          game.targets.length < 4 &&
          !game.targets.includes(d.target),
      );
      requireThat(d.target !== 4 || unlocked(w) >= 2005);
      requireThat(d.target !== 5 || p.hardware?.progress === 120);
      pay(8500);
      game.cost += 8500;
      game.targets.push(d.target);
      game.promotion = 3;
      break;
    case "localize":
      requireThat(
        active && valid(d.target, 3) && !game.localized?.includes(d.target),
      );
      pay(5000);
      game.cost += 5000;
      game.localized ??= [];
      game.localized.push(d.target);
      p.reputation[d.target] += 6;
      break;
    default:
      return false;
  }
  return true;
}
