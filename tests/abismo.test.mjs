import test from "node:test";
import assert from "node:assert/strict";
import { run, power, mana, submit } from "../public/pulso/abismo.js";
import {
  initProfile,
  unlock,
  missing,
  stock,
  award,
  prepare,
  tasks,
} from "../public/pulso/colecao.js";
import {
  start,
  validate,
  resolve,
  cards,
  crews,
  projection,
} from "../public/pulso/game.js";
const list = Array.from({ length: 4 }, (_, c) => ({ name: "Bot " + c, c }));
test("Every item is unique across direct purchases and random spins", () => {
  let p = initProfile();
  p.balance = 10000;
  p.tickets = 2;
  unlock(p, 12);
  assert.throws(() => unlock(p, 12));
  assert.equal(p.balance, 9840);
  while (missing(p).length) unlock(p);
  assert.equal(p.owned.length, stock.length);
  assert.equal(new Set(p.owned).size, stock.length);
  assert.equal(p.balance, 9840 - (stock.length - 3) * 60);
  assert.throws(() => unlock(p));
});
test("A receipt survives reconnect, campaign rewards only once per objective", () => {
  let p = initProfile(),
    g = start(list.slice(0, 1), 0);
  g.end = [0];
  g.win = true;
  g.story = {};
  g.people[0].towers = [0];
  award(p, g, 0);
  award(p, structuredClone(g), 0);
  assert.equal(p.balance, 125);
  assert.equal(p.tickets, 1);
  assert.equal(p.stars, 2);
  g.id = "replay";
  award(p, g, 0);
  assert.equal(p.stars, 2);
  assert.equal(p.balance, 190);
  p.levels = [1, 1, 1, 1];
  prepare(p, g);
  assert.equal(g.people[0].tape, 1);
});
test("All new cards and crew abilities resolve with finite effects", () => {
  for (let c = 0; c < crews.length; c++)
    for (let k = 24; k < cards.length; k++) {
      let g = start([{ c, name: "A" }, list[0]]);
      g.people[0].hand = [k, 1, 3, 5, 7];
      let pr = projection(g, 0, {
        moves: [
          [k, 4],
          [1, 3],
        ],
        boost: true,
        op: 0,
      });
      assert.ok(Number.isFinite(pr.s.gain));
      assert.ok(pr.rows.flat().every(Number.isFinite));
    }
});
test("Group waits for everyone; order matters and stale submissions fail", () => {
  let g = run(list);
  g.people.forEach((q) => (q.hand = [1, 6, 2, 3, 4]));
  assert.equal(power(g, g.people[0], [0, 1]).atk, 7);
  assert.equal(power(g, g.people[0], [1, 0]).atk, 2);
  assert.throws(() => submit(g, 0, { turn: 1, ids: [2, 2] }));
  assert.throws(() => submit(g, 0, { turn: 1, ids: [0, 1, 2] }));
  g.people.forEach((_, i) => {
    assert.equal(g.turn, 1);
    submit(g, i, { turn: 1, ids: [0, 1] });
  });
  assert.equal(g.turn, 2);
  assert.throws(() => submit(g, 0, { turn: 1, ids: [0] }));
});
test("Rewards are individual, tie votes are safe, party can finish", () => {
  let g = run(list);
  for (let stage = 1; stage <= 5; stage++) {
    assert.equal(g.stage, stage);
    g.life = 1;
    g.people.forEach((q, i) => {
      q.hand[0] = 2;
      submit(g, i, { turn: g.turn, ids: [0] });
    });
    if (stage === 5) break;
    assert.equal(g.phase, "loot");
    const old = g.people[0].pack.length;
    g.people.forEach((p, i) =>
      submit(g, i, { turn: g.turn, pick: p.offers[i], elite: i < 2 }),
    );
    assert.equal(g.elite, false);
    assert.equal(g.people[0].pack.length, old + 1);
    assert.equal(g.people[3].perks.length, stage);
  }
  assert.ok(g.win);
  assert.equal(g.end.length, 4);
});
test("An unsuccessful dive ends without granting a victory ticket", () => {
  const g = run(list.slice(0, 1)),
    p = initProfile();
  g.hp = 1;
  g.people[0].hand[0] = 0;
  submit(g, 0, { turn: 1, ids: [0] });
  assert.equal(g.win, false);
  award(p, g, 0);
  assert.equal(p.tickets, 0);
});
