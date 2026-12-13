import test from "node:test";
import assert from "node:assert/strict";
import * as simulation from "../src/simulation.js";

const { init, command, view } = simulation;
const EPSILON = 0.021;
const rounded = (value) => Math.round(value * 100) / 100;
const copy = (value) => structuredClone(value);

function room({
  seed = "cinema-qa-replay",
  difficulty = "standard",
  players = 1,
  origin = "independent",
} = {}) {
  const state = {
    started: true,
    mode: players === 1 ? "solo" : "multi",
    campaign: { seed, difficulty },
    players: Array.from({ length: players }, (_, index) => ({
      id: `player-${index + 1}`,
      secret: `private-${index + 1}`,
      name: `Pessoa ${index + 1}`,
      studio: `Estúdio ${index + 1}`,
      ready: true,
    })),
  };
  init(state);
  for (const player of state.players)
    simulation.configureStudio(state, player, { origin });
  return state;
}

function act(state, player, op, values = {}) {
  return command(state, player, { op, week: state.week, ...values });
}

function input(state, player, overrides = {}) {
  const catalog = view(state, player).keywords;
  const preferred = [
    "Cidade contemporânea",
    "Família",
    "Redenção",
    "Emocional",
    "Final feliz",
  ];
  return {
    title: "O Último Rolo",
    kind: "Filme",
    genre: "Drama",
    budget: 6,
    tags: Object.values(catalog).map((choices, index) =>
      choices.includes(preferred[index]) ? preferred[index] : choices[0],
    ),
    focus: [55, 20, 25],
    audienceTarget: "Geral",
    franchise: "",
    ...overrides,
  };
}

function project(state, player = state.players[0], overrides = {}) {
  act(state, player, "project", input(state, player, overrides));
  return player.projects.at(-1);
}

function publicFilm(state, player, film) {
  return view(state, player).me.projects.find((item) => item.id === film.id);
}

function tick(state) {
  const before = state.week;
  for (const player of state.players)
    act(state, player, "vote", { value: true });
  assert.equal(
    state.week,
    before + 1,
    "one unanimous vote must close exactly one week",
  );
}

function finish(state, film) {
  let turns = 0;
  while (
    ["Desenvolvimento", "Filmagem", "Pós-produção"].includes(film.stage) &&
    turns++ < 40
  ) {
    const owner = state.players.find((player) =>
      player.projects.includes(film),
    );
    if (!film.stageFocus?.[film.stage])
      act(state, owner, "focus", { id: film.id, focus: [55, 20, 25] });
    tick(state);
  }
  assert.equal(
    film.stage,
    "Pronto",
    "a production must become ready within a bounded number of turns",
  );
}

function talentFor(state, player, role = "Roteiro") {
  const candidates = view(state, player).talent.filter(
    (person) => person.role === role && person.available !== false,
  );
  candidates.sort(
    (a, b) => (a.askingPrice ?? a.cost) - (b.askingPrice ?? b.cost),
  );
  assert.ok(
    candidates.length,
    `there must be an available professional for ${role}`,
  );
  return candidates[0];
}

function hire(state, player, film, person = talentFor(state, player)) {
  const ask = person.askingPrice ?? person.cost;
  act(state, player, "offer", {
    id: film.id,
    talent: person.name,
    offer: rounded(Math.min(50, ask * 1.5 + 0.1)),
    share: 0,
    creativeControl: false,
  });
  const result = film.negotiations[person.name];
  if (result.status === "Contraproposta")
    act(state, player, "offer", {
      id: film.id,
      talent: person.name,
      offer: result.ask,
      share: 0,
      creativeControl: false,
    });
  assert.equal(film.negotiations[person.name].status, "Assinado");
  return person;
}

function assertFiniteTree(value, path = "state") {
  if (typeof value === "number")
    assert.ok(Number.isFinite(value), `${path} must remain finite`);
  else if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value))
      assertFiniteTree(nested, `${path}.${key}`);
  }
}

function assertFinancials(film) {
  const finances = film.financials;
  assert.ok(finances, "a released film needs a financial statement");
  for (const key of [
    "production",
    "talent",
    "marketing",
    "other",
    "revenue",
    "profit",
  ])
    assert.ok(Number.isFinite(finances[key]), `financials.${key}`);
  const expected =
    finances.revenue -
    finances.production -
    finances.talent -
    finances.marketing -
    finances.other;
  assert.ok(
    Math.abs(expected - finances.profit) < EPSILON,
    "profit must reconcile to actual revenue and film expenses",
  );
}

function legacyRoom() {
  return {
    started: true,
    mode: "solo",
    week: 19,
    created: 1750000000000,
    news: [{ week: 18, text: "Estreia preservada." }],
    rivals: [{ name: "Atlas Pictures", cash: 88, total: 12, films: [] }],
    players: [
      {
        id: "legacy-person",
        secret: "legacy-private-secret",
        name: "Pessoa antiga",
        studio: "Estúdio antigo",
        ready: true,
        cash: 39.45,
        rep: 22,
        debt: 4,
        fans: 3200,
        xp: 52,
        rp: 31,
        level: 1,
        tech: ["writing"],
        staff: 1,
        rooms: ["qa"],
        voted: false,
        history: [{ week: 18, cash: 40.1, gross: 22 }],
        ledger: [
          {
            week: 18,
            label: "Bilheteria líquida: Memória de Prata",
            value: 1.2,
          },
        ],
        posts: [
          {
            week: 18,
            message: "Obrigado pelo apoio!",
            views: 1000,
            likes: 80,
            comments: 11,
            shares: 4,
          },
        ],
        awards: [],
        reports: [],
        goals: [],
        event: null,
        projects: [
          {
            id: "legacy-film",
            title: "Memória de Prata",
            kind: "Filme",
            genre: "Drama",
            budget: 8,
            script: "Um roteiro antigo preservado.",
            franchise: "Prata",
            stage: "Encerrado",
            focus: [55, 20, 25],
            duration: 4,
            remaining: 0,
            risk: 0,
            polish: 0,
            stageFocus: {},
            team: [{ name: "Elena Park", role: "Roteiro", skill: 85, cost: 2 }],
            marketing: 1,
            hype: 12,
            gross: 22,
            domestic: 9.46,
            international: 12.54,
            age: 8,
            quality: 74,
            critic: 72,
            audience: 78,
            stream: false,
            merch: false,
          },
        ],
      },
    ],
  };
}

test("migrating a 0.7 save preserves the campaign, money, identities, films and session tokens", () => {
  const state = legacyRoom();
  const before = copy(state);
  init(state);
  const player = state.players[0];
  assert.equal(state.week, before.week);
  for (const key of [
    "id",
    "secret",
    "studio",
    "cash",
    "debt",
    "fans",
    "xp",
    "rp",
    "level",
  ])
    assert.equal(player[key], before.players[0][key], key);
  for (const key of [
    "id",
    "title",
    "script",
    "budget",
    "gross",
    "quality",
    "stage",
  ])
    assert.equal(
      player.projects[0][key],
      before.players[0].projects[0][key],
      key,
    );
  assert.equal(player.ledger[0].value, 1.2);
  assert.ok(view(state, player).campaign.seed);
  const cash = player.cash;
  init(state);
  try {
    simulation.configureStudio(state, player, { origin: "commercial" });
  } catch (error) {
    assert.ok(error instanceof Error);
  }
  assert.equal(
    player.cash,
    cash,
    "migration and later origin configuration cannot grant free starting money",
  );
  assertFiniteTree(view(state, player));
});

test("migration preserves an existing zero balance instead of treating it as missing", () => {
  const state = legacyRoom();
  state.players[0].cash = 0;
  state.players[0].fans = 0;
  state.players[0].rep = 0;
  init(state);
  assert.equal(state.players[0].cash, 0);
  assert.equal(state.players[0].fans, 0);
  assert.equal(state.players[0].rep, 0);
});

test("origins apply once and offer materially different campaign starting conditions", () => {
  const independent = room({ origin: "independent" });
  const commercial = room({ origin: "commercial" });
  const auteur = room({ origin: "auteur" });
  assert.ok(commercial.players[0].cash > independent.players[0].cash);
  assert.ok(auteur.players[0].rp > independent.players[0].rp);
  const player = commercial.players[0];
  const before = {
    cash: player.cash,
    rp: player.rp,
    rep: player.rep,
    fans: player.fans,
  };
  for (const attemptedOrigin of [
    "commercial",
    "auteur",
    "independent",
    "commercial",
  ]) {
    init(commercial);
    try {
      simulation.configureStudio(commercial, player, {
        origin: attemptedOrigin,
      });
    } catch (error) {
      assert.ok(error instanceof Error);
    }
  }
  assert.deepEqual(
    { cash: player.cash, rp: player.rp, rep: player.rep, fans: player.fans },
    before,
  );
  assert.equal(
    player.origin,
    "commercial",
    "the starting identity cannot be switched to collect every advantage",
  );
});

test("invalid project amounts, focus and keywords are rejected before spending", () => {
  const state = room();
  const player = state.players[0];
  const cash = player.cash;
  for (const budget of [NaN, Infinity, -Infinity, -1, 0, 301, "6", null]) {
    assert.throws(
      () => act(state, player, "project", input(state, player, { budget })),
      String(budget),
    );
    assert.equal(player.cash, cash);
    assert.equal(player.projects.length, 0);
  }
  for (const focus of [
    [50, 50, 50],
    [-1, 50, 51],
    [33.5, 33.5, 33],
    [100],
    [100, 0, NaN],
  ]) {
    assert.throws(() =>
      act(state, player, "project", input(state, player, { focus })),
    );
    assert.equal(player.cash, cash);
  }
  assert.throws(() =>
    act(state, player, "project", input(state, player, { tags: ["invented"] })),
  );
  assert.equal(player.cash, cash);
});

test("commands require a studio, the current week, an unconfirmed turn and ownership of the film", () => {
  const state = room({ players: 2 });
  const [one, two] = state.players;
  const film = project(state, one);
  assert.throws(() =>
    command(state, one, {
      op: "post",
      week: state.week - 1,
      message: "antigo",
    }),
  );
  assert.throws(() =>
    act(state, two, "campaign", { id: film.id, cost: 1, format: "Trailer" }),
  );
  assert.throws(() => act(state, one, "unknown-command"));
  act(state, one, "vote", { value: true });
  assert.equal(
    state.week,
    0,
    "a single player cannot close a multiplayer week",
  );
  assert.throws(() =>
    act(state, one, "post", { message: "depois de confirmar" }),
  );
  act(state, one, "vote", { value: false });
  act(state, one, "post", { message: "Turno reaberto." });
  two.studio = "";
  assert.throws(() => act(state, two, "loan", { amount: 1 }));
  two.studio = "Estúdio 2";
  state.started = false;
  assert.throws(() => act(state, one, "loan", { amount: 1 }));
});

test("unanimous multiplayer votes advance once and reset every player for the new week", () => {
  const state = room({ players: 4 });
  for (const player of state.players.slice(0, 3))
    act(state, player, "vote", { value: true });
  assert.equal(state.week, 0);
  act(state, state.players[3], "vote", { value: true });
  assert.equal(state.week, 1);
  assert.ok(state.players.every((player) => player.voted === false));
  assert.throws(() =>
    command(state, state.players[3], { op: "vote", week: 0, value: true }),
  );
  assert.equal(state.week, 1);
});

test("a saved world deterministically replays identical decisions and produces a different world for another seed", () => {
  const original = room({ seed: "persisted-world" });
  project(original);
  const replay = copy(original);
  init(replay);
  for (let i = 0; i < 16; i++) {
    tick(original);
    tick(replay);
  }
  assert.deepEqual(
    view(original, original.players[0]),
    view(replay, replay.players[0]),
  );
  const other = room({ seed: "another-world" });
  for (let i = 0; i < 16; i++) tick(other);
  const firstWorld = view(original, original.players[0]);
  const otherWorld = view(other, other.players[0]);
  assert.notDeepEqual(
    { market: firstWorld.market, rivals: firstWorld.rivals },
    { market: otherWorld.market, rivals: otherWorld.rivals },
  );
  assertFiniteTree(firstWorld);
});

test("a counteroffer costs nothing; accepting a talent contract pays exactly once", () => {
  const state = room();
  const player = state.players[0];
  const film = project(state);
  const person = talentFor(state, player);
  const cash = player.cash;
  const offer = rounded(
    Math.max(0.1, (person.askingPrice ?? person.cost) * 0.8),
  );
  act(state, player, "offer", {
    id: film.id,
    talent: person.name,
    offer,
    share: 0,
    creativeControl: false,
  });
  const negotiation = film.negotiations[person.name];
  assert.equal(negotiation.status, "Contraproposta");
  assert.equal(player.cash, cash);
  assert.equal(film.team.length, 0);
  const price = negotiation.ask;
  act(state, player, "offer", {
    id: film.id,
    talent: person.name,
    offer: price,
    share: 0,
    creativeControl: false,
  });
  assert.equal(film.negotiations[person.name].status, "Assinado");
  assert.equal(
    film.team.filter((member) => member.name === person.name).length,
    1,
  );
  assert.ok(Math.abs(player.cash - rounded(cash - price)) < EPSILON);
  const paidCash = player.cash;
  assert.throws(() =>
    act(state, player, "offer", {
      id: film.id,
      talent: person.name,
      offer: price,
    }),
  );
  assert.equal(player.cash, paidCash);
  assertFiniteTree(view(state, player));
});

test("an occupied professional cannot be sold to another player during the same production", () => {
  const state = room({ players: 2 });
  const [one, two] = state.players;
  const first = project(state, one);
  const second = project(state, two, { title: "Outro Estúdio" });
  const person = hire(state, one, first);
  const before = two.cash;
  assert.equal(
    view(state, two).talent.find((member) => member.name === person.name)
      .available,
    false,
  );
  assert.throws(() =>
    act(state, two, "offer", { id: second.id, talent: person.name, offer: 50 }),
  );
  assert.equal(two.cash, before);
  assert.equal(second.team.length, 0);
});

test("loan and contract payloads reject non-finite numbers and cannot corrupt the balance", () => {
  const state = room();
  const player = state.players[0];
  const film = project(state);
  const person = talentFor(state, player);
  const before = player.cash;
  for (const amount of [NaN, Infinity, -1, "5"]) {
    assert.throws(() => act(state, player, "loan", { amount }));
    assert.throws(() =>
      act(state, player, "offer", {
        id: film.id,
        talent: person.name,
        offer: amount,
      }),
    );
    assert.throws(() =>
      act(state, player, "campaign", {
        id: film.id,
        cost: amount,
        format: "Trailer",
      }),
    );
    assert.equal(player.cash, before);
  }
  assert.throws(() =>
    act(state, player, "offer", {
      id: film.id,
      talent: person.name,
      offer: 3,
      share: 99,
    }),
  );
  assert.equal(player.cash, before);
  assertFiniteTree(view(state, player));
});

test("a stale creative-stage decision is rejected even when the request has the current week", () => {
  const state = room();
  const player = state.players[0];
  const film = project(state);
  const previous = film.stage;
  while (film.stage === previous) tick(state);
  const before = copy(film.stageFocus);
  assert.throws(() =>
    act(state, player, "focus", {
      id: film.id,
      stage: previous,
      focus: [55, 20, 25],
    }),
  );
  assert.deepEqual(film.stageFocus, before);
});

test("creative control transfers a real production decision to the contracted professional", () => {
  const state = room();
  const player = state.players[0];
  const film = project(state);
  const writer = view(state, player).talent.find(
    (person) =>
      person.role === "Roteiro" &&
      person.personality === "Artista" &&
      person.available,
  );
  assert.ok(writer);
  act(state, player, "offer", {
    id: film.id,
    talent: writer.name,
    offer: rounded(writer.askingPrice * 1.5),
    creativeControl: true,
    share: 0,
  });
  assert.equal(film.negotiations[writer.name].status, "Assinado");
  const visible = publicFilm(state, player, film);
  assert.equal(visible.stageControl.Desenvolvimento.name, writer.name);
  assert.ok(visible.stageFocus.Desenvolvimento);
  const priorities = copy(visible.stageFocus.Desenvolvimento);
  assert.throws(() =>
    act(state, player, "focus", {
      id: film.id,
      stage: "Desenvolvimento",
      focus: [55, 20, 25],
    }),
  );
  assert.deepEqual(
    publicFilm(state, player, film).stageFocus.Desenvolvimento,
    priorities,
  );
});

test("a film completes production, earns net revenue, enters the shared charts and produces useful reports", () => {
  const state = room();
  const player = state.players[0];
  const film = project(state);
  hire(state, player, film);
  act(state, player, "campaign", { id: film.id, cost: 1, format: "Trailer" });
  finish(state, film);
  assert.equal(
    film.quality,
    0,
    "the final review must not be disclosed before release",
  );
  assert.ok(
    publicFilm(state, player, film).distributionOffers?.length,
    "ready films should receive visible commercial choices",
  );
  act(state, player, "release", { id: film.id });
  assert.equal(film.stage, "Em cartaz");
  assert.ok(film.reviews?.length >= 2);
  assert.ok(film.reactions?.length >= 3);
  assert.ok(
    film.reviews.every(
      (review) => Number.isFinite(review.score) && review.text.length > 10,
    ),
  );
  tick(state);
  assert.ok(film.gross > 0);
  assertFinancials(film);
  assert.ok(
    film.financials.revenue < film.gross,
    "gross box office cannot be credited in full to the studio",
  );
  const presentation = view(state, player);
  assert.ok(
    presentation.charts.some((entry) => entry.title === film.title),
    "human films belong in the same chart as rival films",
  );
  assert.ok(
    presentation.calendar.some((entry) => !entry.isPlayer),
    "rivals must announce films ahead of release",
  );
  assert.ok(presentation.me.weeklyReport.items.length > 0);
  const beforeReport = player.cash;
  act(state, player, "report", { id: film.id });
  assert.ok(player.cash < beforeReport);
  const report = player.reports.find(
    (entry) =>
      entry.id === film.id ||
      entry.projectId === film.id ||
      entry.title === film.title,
  );
  assert.ok(
    report?.insights?.length,
    "reports must teach something about this screenplay",
  );
  assert.ok(
    report.insights.some((insight) => film.tags.includes(insight.keyword)),
  );
  const paidCash = player.cash;
  assert.throws(() => act(state, player, "report", { id: film.id }));
  assert.equal(player.cash, paidCash);
  let turns = 0;
  while (film.stage === "Em cartaz" && turns++ < 24) tick(state);
  assert.equal(film.stage, "Encerrado");
  assertFinancials(film);
  assertFiniteTree(view(state, player));
});

test("series get a streaming premiere with reviews, progress and a single license payment", () => {
  const state = room();
  const player = state.players[0];
  const series = project(state, player, {
    kind: "Série",
    title: "A Cidade Invisível",
  });
  finish(state, series);
  assert.throws(() => act(state, player, "release", { id: series.id }));
  const offers = publicFilm(state, player, series).streamingOffers;
  assert.ok(offers?.length, "streaming prices must be visible before signing");
  const before = { cash: player.cash, xp: player.xp };
  act(state, player, "stream", { id: series.id, partner: offers[0].partner });
  assert.equal(series.stage, "Streaming");
  assert.ok(player.cash > before.cash);
  assert.ok(
    player.xp > before.xp,
    "a series premiere should advance studio progression",
  );
  assert.ok(series.reviews?.length);
  assertFinancials(series);
  const paidCash = player.cash;
  assert.throws(() =>
    act(state, player, "stream", { id: series.id, partner: offers[0].partner }),
  );
  assert.equal(player.cash, paidCash);
});

test("streaming buyers value execution and audience fit without exposing unreleased review scores", () => {
  for (const seed of [
    "contract-quality-a",
    "contract-quality-b",
    "contract-quality-c",
  ]) {
    const coherent = room({ seed });
    const incompatible = room({ seed });
    const good = project(coherent, coherent.players[0], {
      kind: "Série",
      genre: "Terror",
      budget: 20,
      audienceTarget: "Adulto",
      focus: [25, 30, 45],
      tags: [
        "Ilha isolada",
        "Sobrevivente",
        "Mistério sobrenatural",
        "Sombrio",
        "Ambíguo",
      ],
    });
    const bad = project(incompatible, incompatible.players[0], {
      kind: "Série",
      genre: "Terror",
      budget: 20,
      audienceTarget: "Família",
      focus: [100, 0, 0],
      tags: ["Espaço sideral", "Realeza", "Amizade", "Perturbador", "Trágico"],
    });
    for (const [state, film, focus] of [
      [coherent, good, [25, 30, 45]],
      [incompatible, bad, [100, 0, 0]],
    ]) {
      let turns = 0;
      while (film.remaining > 0 && turns++ < 30) {
        if (!film.stageFocus[film.stage])
          act(state, state.players[0], "focus", {
            id: film.id,
            stage: film.stage,
            focus,
          });
        tick(state);
      }
      assert.equal(film.stage, "Pronto");
    }
    const goodView = publicFilm(coherent, coherent.players[0], good);
    const badView = publicFilm(incompatible, incompatible.players[0], bad);
    for (const visible of [goodView, badView]) {
      assert.equal(visible.quality, 0);
      assert.equal(visible.critic, 0);
      assert.equal(visible.audience, 0);
      assert.equal(visible.story, undefined);
      assert.equal(visible.execution, undefined);
      assert.equal(visible.reviews.length, 0);
    }
    const bestGood = Math.max(
      ...goodView.streamingOffers.map((offer) => offer.fee),
    );
    const bestBad = Math.max(
      ...badView.streamingOffers.map((offer) => offer.fee),
    );
    assert.ok(
      bestGood > bestBad,
      `quality and fit must change offers for ${seed}`,
    );
    assert.ok(
      bestBad < bad.budget,
      `a poorly matched series cannot guarantee profit just by spending (${seed})`,
    );
  }
});

test("distribution advances are paid once, recouped before more receipts, and respect artist royalties", () => {
  const state = room();
  const player = state.players[0];
  const film = project(state, player, { budget: 8 });
  const person = talentFor(state, player);
  act(state, player, "offer", {
    id: film.id,
    talent: person.name,
    offer: rounded((person.askingPrice ?? person.cost) * 1.5),
    share: 10,
  });
  if (film.negotiations[person.name].status === "Contraproposta") {
    act(state, player, "offer", {
      id: film.id,
      talent: person.name,
      offer: film.negotiations[person.name].ask,
      share: 10,
    });
  }
  assert.equal(film.negotiations[person.name].status, "Assinado");
  finish(state, film);
  const deal = publicFilm(state, player, film).distributionOffers.find(
    (offer) => offer.advance > 0,
  );
  assert.ok(deal, "at least one distributor offers a repayable advance");
  const before = player.cash;
  act(state, player, "distribute", { id: film.id, dealId: deal.id });
  assert.ok(
    Math.abs(player.cash - before - rounded(deal.advance * 0.9)) < EPSILON,
    "artist participation applies to studio receipts, including the advance",
  );
  assert.equal(film.distribution.recoupRemaining, deal.advance);
  const paidCash = player.cash;
  assert.throws(() =>
    act(state, player, "distribute", { id: film.id, dealId: deal.id }),
  );
  assert.equal(player.cash, paidCash);
  act(state, player, "release", { id: film.id });
  let turns = 0;
  while (film.stage === "Em cartaz" && turns++ < 24) {
    const priorGross = film.gross;
    const priorRecoup = film.distribution.recoupRemaining;
    const priorRevenue = film.financials.revenue;
    tick(state);
    const entitlement = rounded((film.gross - priorGross) * deal.share);
    if (entitlement <= priorRecoup - EPSILON)
      assert.equal(
        film.financials.revenue,
        priorRevenue,
        "recouped money cannot be paid a second time",
      );
    assert.ok(film.distribution.recoupRemaining >= 0);
    assertFinancials(film);
  }
  const expectedRevenue =
    (deal.advance + Math.max(0, film.gross * deal.share - deal.advance)) * 0.9;
  assert.ok(
    Math.abs(film.financials.revenue - expectedRevenue) < 0.12,
    "cumulative receipts reconcile with recoupment and 10% talent participation",
  );
});

test("scheduling a ready film preserves its release date and premieres it only once", () => {
  const state = room();
  const player = state.players[0];
  const film = project(state);
  finish(state, film);
  const date = state.week + 2;
  assert.throws(() =>
    act(state, player, "schedule", { id: film.id, releaseWeek: state.week }),
  );
  act(state, player, "schedule", { id: film.id, releaseWeek: date });
  assert.ok(
    view(state, player).calendar.some(
      (entry) => entry.title === film.title && entry.week === date,
    ),
  );
  tick(state);
  assert.equal(film.stage, "Pronto");
  tick(state);
  assert.equal(film.stage, "Em cartaz");
  const week = state.week;
  assert.throws(() => act(state, player, "release", { id: film.id }));
  assert.equal(state.week, week);
});

test("a competing human premiere shares the audience with both the player and rival studios", () => {
  const crowded = room({ players: 2, seed: "shared-audience" });
  const [one, two] = crowded.players;
  const first = project(crowded, one, {
    title: "Janela de Estreia",
    budget: 8,
  });
  const second = project(crowded, two, {
    title: "Concorrente Direto",
    budget: 8,
  });
  finish(crowded, first);
  if (second.stage !== "Pronto") finish(crowded, second);
  const quiet = copy(crowded);
  act(quiet, quiet.players[0], "release", { id: first.id });
  act(crowded, one, "release", { id: first.id });
  act(crowded, two, "release", { id: second.id });
  tick(quiet);
  tick(crowded);
  assert.ok(
    first.last < quiet.players[0].projects[0].last,
    "two comparable human premieres should compete for opening-week demand",
  );
  const quietRivals = quiet.rivals.flatMap((rival) => rival.films);
  const crowdedRivals = crowded.rivals.flatMap((rival) => rival.films);
  assert.ok(
    quietRivals.some((film) => {
      const comparison = crowdedRivals.find((other) => other.id === film.id);
      return comparison && film.last > comparison.last;
    }),
    "AI releases must also lose audience to additional competition",
  );
});

test("splitting a marketing budget into repeated purchases does not multiply its benefit", () => {
  const state = room();
  project(state);
  const lump = copy(state);
  const split = copy(state);
  const lumpPlayer = lump.players[0];
  const splitPlayer = split.players[0];
  const lumpFilm = lumpPlayer.projects[0];
  const splitFilm = splitPlayer.projects[0];
  act(lump, lumpPlayer, "campaign", {
    id: lumpFilm.id,
    cost: 2,
    format: "Trailer",
  });
  let successful = 0;
  for (let i = 0; i < 5; i++) {
    try {
      act(split, splitPlayer, "campaign", {
        id: splitFilm.id,
        cost: 0.4,
        format: "Trailer",
      });
      successful++;
    } catch (error) {
      assert.ok(
        error.message,
        "a cadence cap must explain why another campaign is unavailable",
      );
      break;
    }
  }
  assert.ok(successful > 0);
  assert.ok(
    splitFilm.hype <= lumpFilm.hype + 0.1,
    "five small purchases cannot exploit square-root returns",
  );
  assert.ok(splitFilm.marketing <= lumpFilm.marketing + EPSILON);
  assertFiniteTree(view(split, splitPlayer));
});

test("sequels retain their parent and build one persistent franchise rather than unrelated titles", () => {
  const state = room();
  const player = state.players[0];
  const original = project(state, player, {
    title: "Arquivo Aurora",
    franchise: "Arquivo Aurora",
  });
  finish(state, original);
  act(state, player, "release", { id: original.id });
  tick(state);
  const sequel = project(state, player, {
    title: "Arquivo Aurora II",
    parentId: original.id,
    franchise: "Arquivo Aurora",
  });
  assert.equal(sequel.parentId, original.id);
  assert.equal(sequel.franchise, original.franchise);
  assert.throws(() =>
    project(state, player, {
      title: "Falsa continuação",
      parentId: "unknown-film",
    }),
  );
  finish(state, sequel);
  act(state, player, "release", { id: sequel.id });
  tick(state);
  const franchise = view(state, player).me.franchises.find(
    (entry) => entry.name === "Arquivo Aurora",
  );
  assert.ok(franchise);
  assert.ok(Number.isFinite(franchise.reputation));
  assert.ok(Number.isFinite(franchise.fatigue));
  assert.ok(
    Array.isArray(franchise.films)
      ? franchise.films.length >= 2
      : franchise.films >= 2,
  );
  assertFiniteTree(view(state, player));
});

test("weekly simulation remains numerically valid across several seeded campaigns", () => {
  for (const seed of [
    "film-festival",
    "summer-blockbusters",
    "independent-voices",
    "family-season",
  ]) {
    const state = room({ seed, difficulty: "relaxed" });
    const player = state.players[0];
    const film = project(state, player, {
      budget: 4,
      title: `Campanha ${seed}`,
    });
    finish(state, film);
    act(state, player, "release", { id: film.id });
    const duration = seed === "film-festival" ? 110 : 52;
    for (let i = 0; i < duration; i++) tick(state);
    const result = view(state, player);
    assertFiniteTree(result);
    assert.equal(result.week, state.week);
    assert.ok(result.rivals.length >= 8);
    assert.ok(result.market.trends.length > 0);
    assert.ok(result.me.objectives.length > 0);
    if (duration > 104)
      assert.ok(
        result.week > 104,
        "the career checkpoint must still allow sandbox play",
      );
    assertFinancials(film);
  }
});
