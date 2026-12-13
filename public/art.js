const canvas = document.querySelector("#scene"),
  ctx = canvas.getContext("2d");
const glyphs = {
  P: [30, 17, 17, 30, 16, 16, 16],
  I: [31, 4, 4, 4, 4, 4, 31],
  X: [17, 17, 10, 4, 10, 17, 17],
  E: [31, 16, 16, 30, 16, 16, 31],
  L: [16, 16, 16, 16, 16, 16, 31],
  M: [17, 27, 31, 21, 17, 17, 17],
  R: [30, 17, 17, 30, 20, 18, 17],
};
export function logo(el) {
  const c = el.getContext("2d");
  for (let [j, word] of ["PIXEL", "EMPIRE"].entries()) {
    for (let h = 4; h >= 0; h--) {
      Array.from(word).forEach((letter, i) =>
        glyphs[letter].forEach((row, y) => {
          for (let x = 0; x < 5; x++)
            if (row & (16 >> x)) {
              c.fillStyle =
                h > 2
                  ? "#160f2e"
                  : h
                    ? "#95364f"
                    : j
                      ? y < 4
                        ? "#ffb245"
                        : "#ff843d"
                      : y < 4
                        ? "#fffae6"
                        : "#ffdfb0";
              c.fillRect(
                (j ? 2 : 11) + i * 18 + x * 3,
                j * 26 + y * 3 + h,
                4,
                3,
              );
            }
        }),
      );
    }
  }
}
export function draw(team = 1, level = 0) {
  const W = 480,
    H = 270;
  canvas.width = W;
  canvas.height = H;
  let seed = 100;
  const rand = (n) => {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed / 2147483647) * n);
  };
  function box(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), w, h);
  }
  const ink = "#160f2b",
    purple = "#392455",
    light = "#ffbb72",
    rose = "#e26874",
    cream = "#fff3c2";
  const sky = ctx.createLinearGradient(0, 0, 0, 173);
  ["#352558", "#87509c", "#e46988", "#ff9566", "#ffd080"].forEach((v, i) =>
    sky.addColorStop(i / 4, v),
  );
  box(0, 0, W, H, sky);
  for (let i = 0; i < 90; i++) box(rand(W), rand(72), 1, 1, "#ffe4ce99");
  for (let y = -31; y <= 31; y++) {
    const dx = Math.round(Math.sqrt(961 - y * y));
    if (y < 6 || y % 5) box(346 - dx, 87 + y, dx * 2, 1, cream);
  }
  for (let i = 0; i < 29; i++) {
    let x = rand(W),
      y = 35 + rand(87);
    for (let j = 0; j < 7; j++)
      box(
        x + rand(46),
        y - rand(6),
        rand(45) + 6,
        rand(4) + 1,
        y < 61 ? "#b2659d" : "#ffaa78",
      );
  }
  for (let layer = 0; layer < 4; layer++) {
    for (let x = -10; x < W;) {
      let w = 10 + rand(12 + layer * 7),
        y = 109 + layer * 18 + rand(40) - rand(33);
      let col = ["#cb5776", "#934669", "#5d3665", "#332452"][layer];
      box(x, y, w, 230 - y, col);
      box(x + 3, y - 4, w - 8, 5, col);
      if (rand(3) === 1) {
        box(x + 5, y - 18, 1, 19, col);
        box(x + 5, y - 19, 1, 1, cream);
      }
      box(x, y, 2, 200 - y, rose);
      for (let a = x + 4; a < x + w - 2; a += 4)
        for (let b = y + 4; b < 200; b += 5)
          if (rand(4) === 0) box(a, b, 2, 2, rand(2) ? "#ffa469" : "#f47b78");
      x += w + rand(3);
    }
  }
  // Window frame and slatted blind
  for (let x of [22, 220, 409, 470]) {
    box(x, 0, 6, 205, ink);
    box(x + 6, 0, 1, 205, "#91435e");
  }
  for (let i = 0; i < 5; i++) {
    box(0, i * 6 - 4, W, 4, ink);
    box(0, i * 6, W, 1, purple);
  }
  box(444, 0, 1, 68, ink);
  box(443, 68, 3, 6, ink);
  box(0, 195, W, 75, ink);
  box(0, 195, W, 2, rose);
  box(0, 212, W, 37, "#844055");
  for (let i = 0; i < 90; i++)
    box(rand(W), 213 + rand(36), rand(61), 1, rand(2) ? "#9b4b59" : "#693451");
  box(0, 249, W, 3, "#ce625a");
  // Books and a leafy plant
  for (let i = 0; i < 6; i++) {
    let h = 22 + rand(22);
    box(226 + i * 7, 213 - h, 6, h, [purple, rose, "#764075"][i % 3]);
    box(226 + i * 7, 217 - h, 6, 2, light);
  }
  box(245, 190, 25, 28, ink);
  box(243, 188, 29, 6, "#674063");
  for (let i = 0; i < 16; i++) {
    let x = rand(49) - 24,
      y = rand(22) + 6;
    for (let j = 0; j < 16; j++)
      box(
        256 + (x * j) / 16,
        188 - (y * j) / 16 - Math.sin(j / 7) * 9,
        2 + (j % 4),
        4,
        ["#203453", "#346068", "#538879"][i % 3],
      );
  }
  // CRT and code editor
  box(285, 211, 90, 10, ink);
  box(293, 200, 72, 17, "#452a54");
  box(274, 134, 111, 72, ink);
  box(277, 131, 105, 76, ink);
  box(276, 134, 101, 68, "#ba626a");
  box(278, 132, 98, 3, light);
  box(279, 136, 96, 66, "#754260");
  box(282, 139, 88, 56, ink);
  box(285, 141, 82, 51, "#172445");
  box(285, 141, 82, 5, "#44436e");
  for (let i = 0; i < 3; i++)
    box(287 + i * 4, 142, 2, 2, [rose, light, "#6deac4"][i]);
  for (let i = 0; i < 10; i++) {
    let x = 290 + rand(4) * 3;
    for (let j = 0; j < 3; j++) {
      let n = rand(10) + 2;
      box(x, 150 + i * 4, n, 2, ["#f48694", "#ffd49c", "#7cd6cf"][j]);
      x += n + 2;
    }
  }
  // Pixel alien
  const sprite = [
    "00100000100",
    "00010001000",
    "00111111100",
    "01111111110",
    "11101110111",
    "11111111111",
    "10111111101",
    "10100000101",
    "00011011000",
  ];
  sprite.forEach((row, y) =>
    Array.from(row).forEach((v, x) => {
      if (+v) box(340 + x * 2, 158 + y * 2, 2, 2, "#7dfce1");
    }),
  );
  box(361, 198, 5, 2, "#89ffb4");
  for (let i = 0; i < 4; i++) {
    box(288 - i * 2, 222 + i * 4, 78 + i * 4, 5, ink);
    for (let j = 0; j < 13; j++)
      box(290 - i * 2 + j * 6, 222 + i * 4, 5, 3, "#b47887");
  }
  box(379, 228, 12, 8, ink);
  box(381, 226, 8, 4, "#cf737a");
  // Sleeping black cat
  for (let j = -14; j <= 14; j++) {
    let n = Math.round(Math.sqrt(196 - j * j) * 1.9);
    box(431 - n, 208 + j, 2 * n, 1, ink);
  }
  box(400, 197, 29, 24, ink);
  for (let i = 0; i < 10; i++) {
    box(400, 188 + i, i + 1, 1, ink);
    box(428 - i, 188 + i, i + 1, 1, ink);
  }
  box(404, 208, 6, 1, light);
  box(417, 208, 6, 1, light);
  box(412, 211, 2, 1, rose);
  box(434, 219, 29, 6, ink);
  box(459, 223, 6, 33, ink);
  box(455, 252, 7, 5, ink);
  for (let i = 0; i < Math.min(team, 11); i++)
    box(287 + i * 4, 198, 2, 2, "#6dfbc3");
  for (let i = 0; i < level; i++) box(389, 189 + i * 7, 9, 6, light);
}
