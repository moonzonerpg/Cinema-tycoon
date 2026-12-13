import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import {
  book,
  ending,
  finale,
  pairs,
  interludes,
  streets,
  tapes,
  reactions,
  echoes,
} from "../public/pulso/vozes.js";
test("Os quatro desfechos são alcançáveis e a última escolha importa", () => {
  const all = Array(12).fill(0),
    half = Array(6).fill(1).concat(Array(6).fill(0));
  const trips = [4, 2, 1, 3, 0, 5];
  assert.equal(pairs(trips.slice(0, -1)), 2);
  assert.equal(pairs(trips), 3);
  const names = [
    finale(all),
    finale(half),
    finale(Array(12).fill(1)),
    finale(all, pairs(trips)),
  ].map((x) => x[0]);
  assert.equal(new Set(names).size, 4);
  assert.equal(ending(5, all, trips)[1][1], names[3]);
  all[11] = 1;
  assert.notEqual(ending(5, all, trips)[1][1], names[3]);
});
test("Cenas e exploração possuem fotografias e diálogos", () => {
  const image = (id) =>
    assert.ok(
      existsSync(
        new URL("../public/pulso/img/" + id + ".webp", import.meta.url),
      ),
      String(id),
    );
  assert.equal(streets.length, 9);
  assert.equal(tapes.length, 9);
  for (const [i, t] of tapes.entries()) {
    image(t[0]);
    image(streets[i][2]);
  }
  for (const [i, ch] of book.entries()) {
    assert.equal(reactions[i].length, 2);
    if (i < 5) assert.equal(echoes[i].length, 2);
    for (const [img, name, line] of [
      ...ch[0],
      ...ch[2],
      ...interludes[i],
      ...ending(i, [0, 1]),
    ]) {
      image(img);
      assert.ok(name && line);
    }
  }
});
