import test from "node:test";
import assert from "node:assert/strict";
import { start, owner, validate, resolve, ai } from "../public/pulso/game.js";
const list = Array.from({ length: 4 }, (_, c) => ({ c, name: String(c) }));
test("Ties are neutral", () => {
  assert.equal(owner([2, 2, 0]), -1);
  assert.equal(owner([0, 0]), -1);
});
test("No duplicate moves, double submission or stale round", () => {
  const g = start(list);
  const [a, b] = g.people[0].hand.sort(
    (a, b) =>
      [2, 1, 3, 2, 1, 2, 2, 1, 1, 3, 3, 2][a] -
      [2, 1, 3, 2, 1, 2, 2, 1, 1, 3, 3, 2][b],
  );
  const move = {
    turn: 1,
    moves: [
      [a, 0],
      [b, 0],
    ],
    boost: true,
  };
  assert.throws(() => validate(g, 0, { ...move, turn: 0 }));
  assert.throws(() =>
    validate(g, 0, {
      ...move,
      moves: [
        [a, 0],
        [a, 0],
      ],
    }),
  );
  validate(g, 0, move);
  assert.throws(() => validate(g, 0, move));
  assert.throws(() => resolve(g));
});
test("All campaign levels and 2–4 player matches complete with legal hands", () => {
  for (let k = -3; k < 6; k++) {
    const g = k < 0 ? start(list.slice(0, 1 - k)) : start(list.slice(0, 1), k);
    while (!g.end) {
      g.people.forEach((p, i) => {
        assert.equal(new Set(p.hand).size, 5);
        ai(g, i);
      });
      resolve(g);
    }
    assert.equal(g.logs.length, g.max);
    assert.ok(g.end.length);
  }
});
test("Last storm leaves the port available for the objective", () => {
  let g = start(list.slice(0, 1), 4);
  g.turn = g.max;
  g.order[g.max - 1] = 8;
  g.grid[8] = [12, 0, 0];
  g.people[0].score = 100;
  for (let p of g.people) {
    p.hand = [0, 1, 2, 3, 4];
    p.deck = [5, 6];
    p.plan = {
      moves: [
        [1, 0],
        [0, 1],
      ],
      boost: false,
    };
  }
  resolve(g);
  assert.equal(g.win, true);
});
import { cards, kit, presets, upgrade } from "../public/pulso/game.js";
test("All templates draw playable hands; illegal decks fail", () => {
  for (const [, pool, mod] of presets)
    assert.equal(kit({ pool, mod }).pool.length, 12);
  assert.throws(() => kit({ pool: Array(12).fill(1), mod: 1 }));
  assert.throws(() => kit({ pool: presets[0][1], mod: 12 }));
  assert.throws(() =>
    kit({ pool: [2, 9, 10, 20, 21, 1, 3, 5, 6, 7, 8, 11], mod: 0 }),
  );
});
test("Sandbox scales to five seats and sixteen rounds with module drafts", () => {
  for (let n = 1; n <= 4; n++) {
    let g = start(list.slice(0, 1), -2, {
      bots: [0, 1, 2, 3].slice(0, n),
      rounds: 16,
      mode: n - 1,
      events: true,
      diff: 1,
    });
    assert.equal(new Set(g.people.map((p) => p.c)).size, n + 1);
    while (!g.end) {
      if (g.offer) {
        assert.throws(() => upgrade(g, -1));
        upgrade(g, g.offer[0]);
      }
      g.people.forEach((p, i) => {
        assert.ok(p.hand.every((k) => p.pool.includes(k)));
        ai(g, i);
      });
      resolve(g);
      assert.ok(
        g.grid.flat().every((n) => Number.isInteger(n) && n >= 0 && n <= 12),
      );
    }
    assert.equal(g.people[0].mods.length, 4);
    assert.equal(g.logs.length, 16);
    for (let i = 0; i <= n; i++)
      assert.equal(
        g.people[i].score,
        g.logs.reduce((a, l) => a + l.details[i].gain, 0),
      );
  }
});
test("Repetidor and Ressonância stack. Contract scores only on last turn", () => {
  let g = start(list.slice(0, 2));
  g.grid.forEach((r) => r.fill(0));
  g.weather = [];
  g.people[0].contract = [0, 5];
  g.grid[5][0] = 8;
  for (let t = 0; t < 2; t++) {
    g.people.forEach((p, i) => {
      p.hand = [0, 15, 3, 8, 2];
      p.deck = [5, 6];
      p.mods = [1];
      let z = i ? 4 : 0;
      validate(g, i, {
        moves: [
          [0, z],
          [15, z],
        ],
        boost: false,
        turn: g.turn,
      });
    });
    resolve(g);
    assert.equal(g.logs[0].details[0].contract, t ? 5 : 0);
    if (!t) assert.equal(g.grid[0][0], 10);
    g.turn = g.max;
  }
});
import { projection, streetOptions } from "../public/pulso/game.js";
import { decision, book, finale } from "../public/pulso/vozes.js";
function stage() {
  const g = start(list.slice(0, 2));
  g.grid.forEach((r) => r.fill(0));
  g.people[0].pos = 0;
  g.people[0].coins = 3;
  g.people[1].pos = 8;
  g.jobs = [4, 3, 6, 0];
  g.gigs = [0, 0, 0, 0];
  g.weather = [];
  return g;
}
function round(g, street, z = 0, other = 8) {
  g.people.forEach((p, i) => {
    p.hand = [0, 1, 2, 3, 4];
    p.deck = [5, 6];
    const target = i ? other : z;
    validate(g, i, {
      turn: g.turn,
      boost: false,
      moves: [
        [0, target],
        [1, target],
      ],
      street: i ? 0 : street,
    });
  });
  resolve(g);
}
test("Movement, fee, service and no duplicate payout", () => {
  const g = stage(),
    p = g.people[0];
  const plan = {
    moves: [
      [0, 4],
      [1, 4],
    ],
    boost: false,
    op: 5,
  };
  const preview = projection(g, 0, plan);
  assert.equal(p.coins, 3);
  assert.equal(preview.s.service, 3);
  round(g, 5, 4);
  assert.equal(p.pos, 4);
  assert.equal(p.coins, 4);
  assert.equal(p.served, 1);
  assert.equal(g.grid[4][0], preview.rows[4][0]);
  round(g, 0, 4);
  assert.equal(p.served, 1);
  assert.equal(g.taken, false);
});
test("Recruitment, tower persistence, cooldown and recording risk", () => {
  let g = stage(),
    p = g.people[0];
  p.hand = [0, 1, 2, 3, 4];
  const tryAction = (street) =>
    validate(g, 0, {
      turn: 1,
      moves: [
        [0, 0],
        [1, 0],
      ],
      boost: false,
      street,
    });
  for (const invalid of [0.5, 19, 13, 1, -1, "2"])
    assert.throws(() => tryAction(invalid));
  round(g, 0);
  round(g, 13);
  assert.ok(streetOptions(g, 0)[13][3]);
  round(g, 10, 3);
  assert.equal(g.grid[0][0], 9);
  round(g, 11);
  assert.equal(p.tape, 1);
  g.grid[0] = [0, 12];
  round(g, 11, 1, 0);
  assert.equal(p.tape, 0);
  g.grid[0] = [12, 0];
  round(g, 11);
  round(g, 11);
  round(g, 12);
  assert.equal(p.paid, 5);
});
test("All episodes have two interactive pages. Outcomes follow prior decisions", () => {
  assert.equal(book.length, 6);
  for (let i = 0; i < 6; i++) {
    const g = start(list.slice(0, 1), i);
    g.story = { path: [], pending: true };
    for (const side of [0, 1]) {
      assert.equal(book[i][2 * side].length, 3);
      decision(g, side);
      assert.equal(g.story.pending, false);
      g.turn = 4;
    }
    assert.deepEqual(g.story.path, [0, 1]);
  }
  assert.equal(
    new Set([0, 6, 12].map((n) => finale(Array(n).fill(0))[0])).size,
    3,
  );
});
test("Campaign can finish on mission success even behind on points", () => {
  const g = stage();
  g.level = 0;
  g.turn = 4;
  g.story = { path: [0, 1] };
  g.people[1].score = 100;
  g.grid[1][0] = 5;
  g.grid[3][0] = 5;
  round(g, 0);
  assert.deepEqual(g.end, [1]);
  assert.equal(g.win, true);
});
