import test from "node:test";
import assert from "node:assert/strict";
import { start, resolve, ai, upgrade } from "../public/pulso/game.js";
import { configure, jobsMap, progress, met } from "../public/pulso/cidade.js";
import { initProfile, award } from "../public/pulso/colecao.js";
test("Serviços independentes em todos os bairros", () => {
  assert.equal(jobsMap.length, 18);
  for (let k = 0; k < 18; k++) {
    const g = configure(start([{ name: "A", c: 0 }], k % 2 ? 2 : 0), k);
    assert.equal(g.people[0].pos, Math.floor(k / 2));
    while (!g.end) {
      if (g.offer) upgrade(g, g.offer[0]);
      g.people.forEach((p, i) => ai(g, i));
      resolve(g);
      assert.ok(progress(g).every(Number.isFinite), jobsMap[k][0]);
      assert.ok(g.logs.length <= 5);
    }
    assert.equal(g.win, met(g));
    assert.equal(g.logs.length, k % 2 ? 5 : 4);
  }
});
test("Bônus único por bairro sem avançar a história", () => {
  const p = initProfile();
  for (const [id, trip] of [0, 0, 1, 1].entries()) {
    const g = { id: "trip" + id, level: -3, trip, end: [1], win: true };
    award(p, g, 0);
    award(p, g, 0);
  }
  assert.deepEqual([p.balance, p.stars, p.tickets], [80, 2, 1]);
  assert.ok(!p.cleared.some(Boolean));
});
