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
