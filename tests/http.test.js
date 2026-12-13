import test from "node:test";
import assert from "node:assert/strict";

const base = process.env.TEST_BASE_URL;
const integration = base ? test : test.skip;
async function request(path, data, expected = 200) {
  const response = await fetch(base + path, {
    method: data === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    body: data === undefined ? undefined : JSON.stringify(data),
  });
  const body = await response.json();
  assert.equal(response.status, expected, `${path}: ${JSON.stringify(body)}`);
  return body;
}
const endpoint = (session, action) => `/api/room/${session.code}/${action}`;
const own = (session, fields = {}) => ({ secret: session.secret, ...fields });
async function room(name, solo = true) {
  return request("/api/create", {
    name,
    solo,
    seed: "HTTP-TEST",
    difficulty: "standard",
  });
}

integration(
  "HTTP: version, input validation, static security and authentication",
  async () => {
    assert.equal((await request("/api/version")).version, "0.8.0");
    const html = await fetch(base + "/");
    assert.equal(html.status, 200);
    assert.match(html.headers.get("content-type"), /text\/html/);
    assert.match(
      html.headers.get("content-security-policy"),
      /script-src 'self'/,
    );
    assert.ok((await html.text()).includes("Cinema Tycoon"));
    await request("/api/create", null, 400);
    await request("/api/create", [], 400);
    await request("/api/create", { name: "   " }, 400);
    await request("/api/create", { name: "QA", difficulty: "invalid" }, 400);
    const session = await room("Auth QA");
    assert.equal(session.started, true);
    assert.equal(session.players.length, 1);
    assert.ok(!JSON.stringify(session.players).includes(session.secret));
    await request(endpoint(session, "state"), { secret: "invalid" }, 403);
    await request(endpoint(session, "state"), {}, 403);
    const wrongOrigin = await fetch(base + endpoint(session, "state"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Origin: "https://evil.example",
      },
      body: JSON.stringify(own(session)),
    });
    assert.equal(wrongOrigin.status, 403);
    const huge = await fetch(base + "/api/create", {
      method: "POST",
      body: "x".repeat(20_000),
    });
    assert.equal(huge.status, 413);
    const body = await request(endpoint(session, "state"), own(session));
    assert.equal(body.id, session.id);
    assert.ok(body.sim && Number.isFinite(body.sim.me.cash));
    await request(
      endpoint(session, "play"),
      own(session, { op: "vote", week: 0, value: true }),
      400,
    );
  },
);

integration(
  "HTTP: founding and commands are idempotent, refresh persists state",
  async () => {
    const session = await room("Idempotency QA");
    const studioPayload = own(session, {
      studio: "Estúdio QA",
      origin: "independent",
      requestId: "founding-0001",
    });
    let state = await request(endpoint(session, "studio"), studioPayload);
    const cash = state.sim.me.cash;
    const repeated = await request(endpoint(session, "studio"), studioPayload);
    assert.equal(repeated.sim.me.cash, cash);
    assert.equal(repeated.revision, state.revision);
    await request(
      endpoint(session, "studio"),
      { ...studioPayload, studio: "changed" },
      409,
    );
    const loan = own(session, {
      op: "loan",
      week: 0,
      amount: 2,
      requestId: "loan-once-0001",
    });
    state = await request(endpoint(session, "play"), loan);
    const once = state.sim.me.cash;
    const twice = await request(endpoint(session, "play"), loan);
    assert.equal(twice.sim.me.cash, once);
    assert.equal(twice.sim.me.debt, state.sim.me.debt);
    const beforeRefresh = state.revision;
    state = await request(endpoint(session, "state"), own(session));
    assert.equal(state.sim.me.cash, once);
    assert.equal(state.revision, beforeRefresh);
    state = await request(
      endpoint(session, "play"),
      own(session, {
        op: "vote",
        week: 0,
        value: true,
        requestId: "vote-once-0001",
      }),
    );
    assert.equal(state.sim.week, 1);
    state = await request(
      endpoint(session, "play"),
      own(session, {
        op: "vote",
        week: 0,
        value: true,
        requestId: "vote-once-0001",
      }),
    );
    assert.equal(state.sim.week, 1);
    await request(
      endpoint(session, "play"),
      own(session, { op: "loan", week: 0, amount: 2 }),
      400,
    );
  },
);

integration(
  "HTTP: two players start when ready and share one synchronized week",
  async () => {
    const first = await room("Player A", false);
    assert.equal(first.started, false);
    const joined = await request(endpoint(first, "join"), { name: "Player B" });
    const second = { ...joined, code: first.code };
    let state = await request(
      endpoint(first, "ready"),
      own(first, { ready: true }),
    );
    assert.equal(state.started, false);
    state = await request(
      endpoint(second, "ready"),
      own(second, { ready: true }),
    );
    assert.equal(state.started, true);
    assert.equal(state.sim.week, 0);
    await request(endpoint(first, "join"), { name: "Late Player" }, 409);
    await request(
      endpoint(first, "studio"),
      own(first, { studio: "Studio A", origin: "commercial" }),
    );
    await request(
      endpoint(second, "studio"),
      own(second, { studio: "Studio B", origin: "auteur" }),
    );
    state = await request(
      endpoint(first, "play"),
      own(first, { op: "vote", week: 0, value: true }),
    );
    assert.equal(state.sim.week, 0);
    assert.equal(state.sim.me.voted, true);
    await request(
      endpoint(first, "play"),
      own(first, { op: "loan", week: 0, amount: 1 }),
      400,
    );
    state = await request(
      endpoint(second, "play"),
      own(second, { op: "vote", week: 0, value: true }),
    );
    assert.equal(state.sim.week, 1);
    state = await request(endpoint(first, "state"), own(first));
    assert.equal(state.sim.week, 1);
    assert.equal(state.sim.me.voted, false);
    assert.equal(state.sim.standings.length, 2);
    assert.ok(!JSON.stringify(state).includes(second.secret));
    await request(endpoint(first, "leave"), own(first), 409);
  },
);

integration(
  "HTTP: four player limit and lobby departure resets readiness",
  async () => {
    const first = await room("One", false);
    const sessions = [first];
    for (const name of ["Two", "Three", "Four"])
      sessions.push({
        ...(await request(endpoint(first, "join"), { name })),
        code: first.code,
      });
    await request(endpoint(first, "join"), { name: "Five" }, 409);
    await request(endpoint(first, "ready"), own(first, { ready: true }));
    await request(endpoint(sessions[3], "leave"), own(sessions[3]));
    let state = await request(endpoint(first, "state"), own(first));
    assert.equal(state.players.length, 3);
    assert.ok(state.players.every((player) => !player.ready));
    for (const session of sessions.slice(0, 3))
      state = await request(
        endpoint(session, "ready"),
        own(session, { ready: true }),
      );
    assert.equal(state.started, true);
  },
);

integration(
  "HTTP: a film can be financed, negotiated, produced, released, studied and licensed through the real worker",
  async () => {
    const session = await room("Full Production QA");
    let state = await request(
      endpoint(session, "studio"),
      own(session, { studio: "Cinema do Teste", origin: "independent" }),
    );
    const play = async (fields) => {
      state = await request(
        endpoint(session, "play"),
        own(session, { week: state.sim.week, ...fields }),
      );
      return state;
    };
    const wanted = [
      "Cidade contemporânea",
      "Família",
      "Redenção",
      "Emocional",
      "Final feliz",
    ];
    const tags = Object.values(state.sim.keywords).map((values, index) =>
      values.includes(wanted[index]) ? wanted[index] : values[0],
    );
    await play({
      op: "project",
      title: "A Última Sessão",
      kind: "Filme",
      genre: "Drama",
      budget: 6,
      tags,
      focus: [55, 20, 25],
      audienceTarget: "Geral",
      franchise: "",
    });
    const id = state.sim.me.projects.at(-1).id;
    const film = () =>
      state.sim.me.projects.find((project) => project.id === id);
    const candidate = state.sim.talent
      .filter((person) => person.role === "Roteiro" && person.available)
      .sort((a, b) => a.askingPrice - b.askingPrice)[0];
    const beforeNegotiation = state.sim.me.cash;
    await play({
      op: "offer",
      id,
      talent: candidate.name,
      offer: Math.round(candidate.askingPrice * 80) / 100,
      share: 0,
      creativeControl: false,
    });
    assert.equal(film().negotiations[candidate.name].status, "Contraproposta");
    assert.equal(state.sim.me.cash, beforeNegotiation);
    await play({
      op: "offer",
      id,
      talent: candidate.name,
      offer: film().negotiations[candidate.name].ask,
      share: 0,
      creativeControl: false,
    });
    assert.equal(film().team.length, 1);
    await play({ op: "campaign", id, format: "Trailer", cost: 1 });
    assert.ok(state.sim.me.posts[0].reactions.length > 0);
    let turns = 0;
    while (film().remaining > 0 && turns++ < 30) {
      if (!film().stageFocus[film().stage])
        await play({
          op: "focus",
          id,
          stage: film().stage,
          focus: [55, 20, 25],
        });
      await play({ op: "vote", value: true });
    }
    assert.equal(film().stage, "Pronto");
    const distributor = film().distributionOffers.find(
      (deal) => deal.advance > 0,
    );
    await play({ op: "distribute", id, dealId: distributor.id });
    await play({ op: "release", id });
    assert.ok(film().reviews.length >= 2);
    await play({ op: "vote", value: true });
    assert.ok(film().gross > 0);
    assert.ok(state.sim.charts.some((entry) => entry.id === id));
    const reportRequest = own(session, {
      op: "report",
      id,
      week: state.sim.week,
      requestId: "report-production-once",
    });
    state = await request(endpoint(session, "play"), reportRequest);
    const reportCash = state.sim.me.cash;
    state = await request(endpoint(session, "play"), reportRequest);
    assert.equal(state.sim.me.cash, reportCash);
    assert.equal(
      state.sim.me.reports.filter((report) => report.id === id).length,
      1,
    );
    await play({ op: "festival", id });
    await play({ op: "merch", id });
    turns = 0;
    while (film().stage === "Em cartaz" && turns++ < 20)
      await play({ op: "vote", value: true });
    assert.equal(film().stage, "Encerrado");
    const streaming = film().streamingOffers[0];
    await play({ op: "stream", id, partner: streaming.partner });
    assert.equal(film().stage, "Streaming");
    const completed = film();
    assert.ok(Number.isFinite(completed.financials.profit));
    const expected =
      completed.financials.revenue -
      completed.financials.production -
      completed.financials.talent -
      completed.financials.marketing -
      completed.financials.other;
    assert.ok(Math.abs(completed.financials.profit - expected) < 0.021);
    state = await request(endpoint(session, "state"), own(session));
    assert.equal(film().stage, "Streaming");
    assert.equal(film().gross, completed.gross);
    assert.equal(film().stream, streaming.partner);
  },
);

integration(
  "HTTP: simultaneous retries cannot duplicate a financial command",
  async () => {
    const session = await room("Concurrent Retry QA");
    let state = await request(
      endpoint(session, "studio"),
      own(session, { studio: "Estúdio Concorrência", origin: "independent" }),
    );
    const before = state.sim.me.cash;
    const payload = own(session, {
      op: "loan",
      week: 0,
      amount: 3,
      requestId: "simultaneous-loan-001",
    });
    const responses = await Promise.all([
      request(endpoint(session, "play"), payload),
      request(endpoint(session, "play"), payload),
    ]);
    assert.equal(responses[0].sim.me.cash, responses[1].sim.me.cash);
    state = await request(endpoint(session, "state"), own(session));
    assert.equal(state.sim.me.cash, before + 3);
    assert.equal(state.sim.me.debt, 3);
    await request(endpoint(session, "play"), { ...payload, amount: 4 }, 409);
  },
);
