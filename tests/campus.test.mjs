import test from "node:test";
import assert from "node:assert/strict";
import { founder, init, command, view } from "../src/campus.js";

function setup(n, empty) {
  const players = Array.from({ length: n }, (_, i) => ({
    id: String(i),
    name: "Studio " + i,
    founder: founder({ name: "CEO", empty }),
  }));
  const state = {
    year: 2025,
    players,
    campaign: { seed: "test", difficulty: "relaxed" },
  };
  init(state);
  function act(op, args = {}, i = 0) {
    command(state, players[i], { op, week: state.city.week, ...args });
  }
  return { state, act, p: players[0].company };
}
test("A new office requires a furnished workplace. Overlap never charges twice.", () => {
  const { act, p } = setup(1, true);
  const room = { x: 0, y: 0, w: 4, h: 3, id: 0 };
  act("build", room);
  const cash = p.cash;
  assert.throws(() => act("build", room));
  assert.equal(p.cash, cash);
  assert.throws(() => act("contract", { id: 0 }));
  act("furnish", { x: 1, y: 1, id: 0 });
  act("assign", { x: 1, y: 1, id: 0 });
  act("contract", { id: 0 });
  for (let i = 0; i < 4; i++) act("step");
  assert.equal(p.project, null);
  assert.ok(p.cash > cash);
});
test("Calendar advances on consensus, with private company data", () => {
  const { state, act } = setup(4, false);
  for (let i = 0; i < 55; i++) {
    for (let j = 0; j < 4; j++) {
      assert.equal(state.city.week, i);
      act("step", {}, j);
    }
  }
  assert.equal(state.city.week, 55);
  assert.equal(state.city.awards.length, 1);
  assert.ok(view(state, state.players[0]).players.every((a) => !a.company));
});
test("Research and manufacturing lead to retail and subscription income", () => {
  const { state, act, p } = setup(1, false);
  act("hire", { id: 12 });
  act("assign", { id: 12, x: 6, y: 1 });
  act("study", { id: 7 });
  act("build", { id: 8, x: 5, y: 5, w: 3, h: 3 });
  act("furnish", { x: 6, y: 6, id: 6 });
  act("new", {
    title: "Mirante",
    genre: 0,
    theme: 0,
    targets: [0, 2],
    audience: 1,
    size: 0,
    features: [],
    engine: 0,
    focus: [9, 8, 7, 6, 4, 4],
  });
  for (let i = 0; i < 24; i++) act("step");
  act("ship", { price: 30, publisher: 2 });
  const game = state.city.games[0];
  act("step");
  assert.equal(game.sold, 0);
  act("print", { id: game.id });
  act("pass", { title: "Mirante+", price: 10 });
  act("license", { id: game.id });
  act("step");
  assert.ok(p.pass.subs > 0 && game.sold > 0);
  assert.equal(game.sold + game.stock, 1000);
});
import { historyGames, schedule } from "../public/chronicle.js";
test("Calendar has distinct launches and resolves an expired challenge", () => {
  assert.equal(
    new Set(historyGames.map((g) => g.year * 52 + g.slot)).size,
    historyGames.length,
  );
  const { act, p, state } = setup(1, false);
  const target = schedule(state.city)[0];
  act("challenge", { id: target.due });
  for (let i = 0; i < target.due + 5; i++) act("step");
  assert.equal(p.results.length, 1);
  assert.ok(
    state.city.games.some((g) => g.title === target.title && g.year === 2025),
  );
});
test("Two staffed rooms develop concurrently and regional sales reconcile", () => {
  const { act, p, state } = setup(1, false);
  assert.throws(() => act("switchTeam"));
  act("build", { id: 0, x: 5, y: 5, w: 3, h: 3 });
  act("furnish", { id: 0, x: 6, y: 6 });
  act("hire", { id: 12 });
  act("assign", { id: 12, x: 6, y: 6 });
  const data = {
    title: "Aurora",
    genre: 0,
    theme: 0,
    targets: [0],
    audience: 1,
    size: 0,
    features: [],
    engine: 0,
    focus: [9, 8, 7, 6, 4, 4],
  };
  act("new", data);
  act("switchTeam");
  act("new", { ...data, title: "Boreal" });
  act("step");
  assert.ok(p.project.progress > 0 && p.second.progress > 0);
  for (let i = 0; i < 24; i++) act("step");
  act("ship", { price: 30, publisher: 0, format: 1, ask: 0 });
  act("step");
  const game = state.city.games.find((g) => g.title === "Boreal");
  assert.ok(game.sold > 0);
  assert.equal(
    game.regional.reduce((a, b) => a + b),
    game.sold,
  );
  assert.equal(p.second.title, "Aurora");
});
