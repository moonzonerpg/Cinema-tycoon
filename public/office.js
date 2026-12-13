import { roomAt, rooms } from "./rules.js";
const canvas = document.querySelector("#map"),
  c = canvas.getContext("2d");
export const colors = [
  "#207a80",
  "#db6249",
  "#5355ad",
  "#dd9b24",
  "#387951",
  "#c44d81",
];
const skin = ["#ffdbb2", "#e9ae80", "#c08157", "#955635", "#603624", "#38211b"],
  hair = ["#342735", "#784538", "#efb648", "#e1e2e7", "#914686"];
export function avatar(ctx, a, x, y, s = 1, front = true, phase = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const rect = (x, y, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  const shirt = colors[a.shirt],
    face = skin[a.skin],
    cut = hair[a.hair];
  rect(-7, -10, 6, 11, "#34415a");
  rect(2, -10, 6, 11, "#34415a");
  rect(-8, -2, 7, 3, "#263145");
  rect(2, -2, 7, 3, "#263145");
  rect(-9, -22, 18, 15, shirt);
  rect(-11, -21, 4, 10, shirt);
  rect(8, -21, 4, 10, shirt);
  rect(-11, -13 + phase, 4, 5, face);
  rect(8, -13 - phase, 4, 5, face);
  rect(-8, -20, 2, 12, "#ffffff33");
  rect(-3, -22, 6, 3, face);
  if (a.style === 1) rect(-12, -39, 24, 21, cut);
  rect(-10, -39, 20, 17, face);
  rect(-11, -34, 22, 8, face);
  if (a.style !== 3) {
    rect(-11, -41, 22, 6, cut);
    rect(-11, -38, 4, 9, cut);
    if (a.style === 2) {
      rect(-5, -46, 12, 9, cut);
      rect(-8, -43, 13, 5, cut);
    }
    if (a.style === 4) {
      rect(-11, -42, 22, 6, shirt);
      rect(-4, -38, 18, 3, shirt);
    }
    if (a.style === 0) rect(-8, -43, 14, 4, cut);
  }
  if (front) {
    rect(-4, -32, 2, 3, "#263045");
    rect(5, -32, 2, 3, "#263045");
    rect(0, -26, 4, 1, "#934948");
    if (a.style === 1) rect(8, -37, 3, 14, cut);
  } else rect(-10, -37, 20, 12, cut);
  ctx.restore();
}
const base = {
  width: 12,
  height: 9,
  rooms: [
    [0, 0, 0, 6, 5],
    [1, 6, 0, 3, 5],
    [3, 9, 0, 3, 3],
    [2, 0, 5, 4, 4],
    [4, 4, 5, 5, 4],
  ].map(([type, x, y, w, h]) => ({ type, x, y, w, h })),
  staff: colors.map((_, i) => ({
    id: i,
    skin: i % 4,
    hair: i % 3,
    style: i % 5,
    shirt: i,
  })),
  furniture: [
    [0, 1, 1, 0],
    [0, 3, 1, 1],
    [0, 1, 3, 2],
    [0, 4, 3],
    [0, 7, 1, 3],
    [7, 7, 3],
    [2, 10, 1],
    [2, 11, 1],
    [1, 1, 6],
    [1, 2, 6],
    [4, 3, 7],
    [5, 0, 1],
    [3, 0, 4],
    [3, 5, 0],
    [3, 5, 4],
    [3, 0, 8],
    [3, 8, 8],
    [4, 6, 0],
    [0, 5, 6, 4],
    [0, 7, 6, 5],
    [3, 9, 1],
    [5, 4, 0],
    [5, 5, 5],
  ].map(([item, x, y, staff]) => ({ item, x, y, staff })),
};
let p = base,
  zoom = 1,
  dx = 0,
  dy = 0,
  originX,
  originY,
  scale,
  hover,
  start,
  mode,
  frame = 0,
  labels = true;
const point = (x, y, z = 0) => [(x - y) * 32, (x + y) * 16 - z];
function polygon(pts, fill, stroke) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 0.8;
    c.stroke();
  }
}
function tile(x, y, w, d, z, col, stroke) {
  polygon(
    [
      point(x, y, z),
      point(x + w, y, z),
      point(x + w, y + d, z),
      point(x, y + d, z),
    ],
    col,
    stroke,
  );
}
function box(x, y, w, d, z, h, top, left, right) {
  const a = point(x, y + d, z),
    b = point(x + w, y + d, z),
    e = point(x + w, y, z);
  const up = ([x, y]) => [x, y - h];
  polygon([a, b, up(b), up(a)], left || top);
  polygon([b, e, up(e), up(b)], right || left || top);
  tile(x, y, w, d, z + h, top);
}
function oval(x, y, w, h, col) {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}
function tree(x, y, n) {
  const [u, v] = point(x, y);
  oval(u + 6, v, 24, 11, "#2b714555");
  box(x - 0.08, y - 0.08, 0.16, 0.16, 0, 27, "#996b48", "#824f3d", "#654038");
  for (let i = 0; i < 3; i++) {
    const a = 20 - i * 3,
      b = v - 28 - i * 13 - n;
    oval(u, b, a, a * 0.87, "#317753");
    oval(
      u - 2,
      b - 4,
      a * 0.92,
      a * 0.8,
      week % 52 >= 39
        ? "#7cad9e"
        : week % 52 >= 26
          ? i === 2
            ? "#ffbc52"
            : "#d07636"
          : i === 2
            ? "#80bc57"
            : "#55a455",
    );
    oval(
      u - 6,
      b - 9,
      a * 0.55,
      a * 0.42,
      week % 52 >= 39
        ? "#e1f4fe"
        : week % 52 >= 26
          ? "#ffc66b"
          : i === 2
            ? "#b1d96a"
            : "#79bd56",
    );
  }
}
function object(f) {
  const { x, y, item } = f;
  const b = (u, v, ...rest) => box(x + u, y + v, ...rest);
  tile(x + 0.07, y + 0.12, 0.88, 0.83, 1, "#49352728");
  if (item === 0 || item === 7) {
    b(0.1, 0.12, 0.82, 0.44, 0, 18, "#e1a260", "#aa714a", "#875340");
    b(0.04, 0.06, 0.92, 0.59, 17, 4, "#fff0ca", "#e9b881", "#ce915f");
    b(0.22, 0.16, 0.49, 0.13, 21, 17, "#56697c", "#2c4359", "#192f46");
    b(0.25, 0.293, 0.42, 0.01, 24, 11, item === 7 ? "#9ee5ff" : "#72d9d1");
    b(0.32, 0.43, 0.38, 0.13, 21, 1, "#6f8494");
    b(0.78, 0.15, 0.1, 0.12, 21, 5, "#f87851");
    b(0.44, 0.74, 0.1, 0.1, 0, 10, "#424957");
    b(0.29, 0.62, 0.45, 0.34, 9, 5, "#485a70");
    const a = p.staff.find((t) => t.id === f.staff);
    if (a && !walking.has(a.id)) {
      const [u, v] = point(x + 0.5, y + 0.74, 10);
      avatar(c, a, u, v, 0.85, frame % 210 < 55, Math.sin(frame / 3 + x) * 2);
    }
    b(0.29, 0.91, 0.43, 0.08, 11, 11, "#57677b", "#34455c");
  } else if (item === 1) {
    b(0.04, 0.12, 0.92, 0.78, 0, 12, "#ffad65", "#d96642", "#b5583e");
    b(0.04, 0.06, 0.92, 0.22, 10, 16, "#ffc27d", "#f29053", "#cf7145");
    b(0.04, 0.25, 0.12, 0.65, 10, 8, "#ffc27d", "#ed8749");
  } else if (item === 2) {
    b(0.25, 0.18, 0.49, 0.62, 0, 13, "#ffffff", "#d1e3ed", "#adbfcb");
    b(0.25, 0.1, 0.49, 0.17, 10, 13, "white", "#deebf1");
    oval(...point(x + 0.5, y + 0.54, 14), 7, 3, "#799fac");
  } else if (item === 3) {
    b(0.33, 0.33, 0.34, 0.34, 0, 12, "#7b5342", "#fff2ca", "#db9265");
    const [u, v] = point(x + 0.5, y + 0.5, 13);
    for (let i = -2; i <= 2; i++) {
      c.save();
      c.translate(u, v);
      c.rotate(i * 0.51);
      oval(0, -10, 4, 13, i % 2 ? "#318258" : "#65ad58");
      c.restore();
    }
  } else if (item === 4 || item === 6) {
    b(0.16, 0.15, 0.69, 0.6, 0, 24, "#e0edf3", "#bacbd2", "#78929f");
    b(0.17, 0.16, 0.67, 0.58, 24, 12, "#56667c", "#374860", "#263b51");
    b(0.25, 0.73, 0.38, 0.02, 28, 5, "#74f8dc");
    b(0.26, 0.72, 0.34, 0.18, 22, 2, "white");
  } else {
    b(0.05, 0.08, 0.9, 0.34, 0, 35, "#fbe0b2", "#a96c49", "#845232");
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 2; j++)
        b(
          0.11 + i * 0.11,
          0.42,
          0.085,
          0.01,
          4 + 16 * j,
          9 + (i % 4),
          colors[(i + j) % 6],
        );
  }
}
// Walkable breaks use the same one-tile doors as the floor plan.
let walks = [],
  walking = new Map(),
  week = 0;
function routes() {
  const key = (x, y) => y * p.width + x;
  const obstacles = new Set(p.furniture.map((f) => key(f.x, f.y)));
  const destinations = p.furniture.filter((f) => f.item === 4 || f.item === 1);
  const crossing = (x, y, nx, ny) => {
    const from = roomAt(p, x, y),
      to = roomAt(p, nx, ny);
    if (from === to) return true;
    return [from, to].every(
      (r) => !r || (nx === x ? x === r.x + 1 : y === r.y + 1),
    );
  };
  walks = [];
  for (const f of p.furniture) {
    if (f.staff == null || !destinations.length) continue;
    const queue = [{ x: f.x, y: f.y, path: [f] }],
      visited = new Set([key(f.x, f.y)]);
    for (const { x, y, path } of queue) {
      if (
        path.length > 1 &&
        destinations.some(
          (d) =>
            Math.abs(d.x - x) + Math.abs(d.y - y) === 1 &&
            roomAt(p, d.x, d.y) === roomAt(p, x, y),
        )
      ) {
        walks.push({ staff: f.staff, path });
        break;
      }
      for (const [nx, ny] of [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ]) {
        const id = key(nx, ny);
        if (
          nx < 0 ||
          ny < 0 ||
          nx >= p.width ||
          ny >= p.height ||
          obstacles.has(id) ||
          visited.has(id) ||
          !crossing(x, y, nx, ny)
        )
          continue;
        visited.add(id);
        queue.push({ x: nx, y: ny, path: [...path, { x: nx, y: ny }] });
      }
    }
  }
}
function updateWalks() {
  walking.clear();
  if (mode || !walks.length) return;
  const i = Math.floor(frame / 220) % walks.length;
  const { staff, path } = walks[i];
  const time = frame % 220;
  const duration = Math.min(76, (path.length - 1) * 6);
  if (time < 40 || time > 40 + duration * 2 + 16) return;
  const t =
    Math.min(
      1,
      (time - 40) / duration,
      (40 + duration * 2 + 16 - time) / duration,
    ) *
    (path.length - 1);
  const a = path[Math.floor(t)],
    b = path[Math.ceil(t)],
    k = t % 1;
  walking.set(staff, { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
}
function street(Y) {
  for (let i = 0; i < 8; i++) {
    const dir = i % 2 ? -1 : 1;
    const x = (((frame * 0.19 + i * 11) % 64) - 26) * dir + 5,
      y = Y + (dir === 1 ? 2.55 : 4.55);
    const palette = [
      ["#ffd082", "#e47e42"],
      ["#faf6e7", "#93aaba"],
      ["#90d9df", "#3a938e"],
      ["#f18b78", "#b34747"],
    ][i % 4];
    box(x, y, 1.92, 0.91, -12, 12, palette[0], palette[1], "#384659");
    box(x + 0.4, y + 0.08, 1.02, 0.75, 0, 11, palette[0], "#427385", "#285171");
    for (const i of [0.38, 1.56]) {
      oval(...point(x + i, y + 0.92, -9), 5, 6, "#243746");
      oval(...point(x + i, y + 0.92, -9), 2, 3, "#a4b7c1");
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = base.staff[i];
    const x = (((frame * 0.046 + i * 9) % 42) - 16) * (i % 2 ? -1 : 1) + 6;
    const [u, v] = point(x, Y + 1.4, -11);
    oval(u, v, 8, 4, "#162b3c33");
    avatar(
      c,
      a,
      u,
      v - Math.abs(Math.sin(frame * 0.5 + i)) * 1.8,
      0.75,
      i % 2 === 0,
      Math.sin(frame * 0.5 + i) * 3,
    );
  }
}

function paint() {
  updateWalks();
  const W = innerWidth,
    H = innerHeight,
    dpr = Math.min(devicePixelRatio, 2);
  if (
    canvas.width !== Math.round(W * dpr) ||
    canvas.height !== Math.round(H * dpr)
  ) {
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  }
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = ["#91c978", "#a7cd70", "#d7b96e", "#c5dace"][
    Math.floor((week % 52) / 13)
  ];
  c.fillRect(0, 0, W, H);
  const intro = p === base,
    small = W < 720;
  scale =
    Math.min(
      W / (32 * (p.width + p.height)),
      (H - (intro ? 0 : 145)) / (16 * (p.width + p.height) + 55),
    ) *
    (intro ? (small ? 1.2 : 0.89) : small ? 0.94 : 0.88) *
    zoom;
  originX =
    W * (intro && !small ? 0.695 : 0.5) +
    dx -
    (p.width - p.height) * 16 * scale;
  originY =
    (intro && small ? H * 0.23 : H * 0.52) +
    dy -
    (p.width + p.height) * 8 * scale;
  c.translate(originX, originY);
  c.scale(scale, scale);
  const X = p.width,
    Y = p.height;
  for (let x = -18; x < X + 19; x++)
    for (let y = -18; y < Y + 19; y++) {
      if ((x * 13 + y * 71) % 5 === 0)
        tile(x + 0.3, y + 0.3, 0.15, 0.14, -12, "#add884");
      if ((x * 23 + y * 7) % 13 === 0) tile(x, y, 0.38, 0.23, -12, "#7fb96e");
    }
  tile(-65, Y + 2, 130, 4, -12, "#637787");
  tile(-65, Y + 2, 130, 0.16, -12, "#ffffff");
  tile(-65, Y + 5.84, 130, 0.16, -12, "#ffffff");
  for (let x = -40; x < 45; x += 2) tile(x, Y + 3.96, 1, 0.08, -12, "#ffeeb7");
  for (let i = -2; i <= X + 1; i++)
    for (let j = -2; j <= Y + 1; j++)
      if (i < 0 || j < 0 || i >= X || j >= Y)
        tile(i, j, 1, 1, -12, "#ddd9c7", "#bfbfae");
  for (let i = -9; i < X + 10; i += 2) {
    tree(i, -3, i % 4);
    if (i % 4) tree(i, -6, 4);
  }
  for (let j = 0; j < Y + 5; j += 2) {
    tree(-3, j, j % 4);
    tree(X + 3, j, j % 4);
  }
  street(Y);
  tile(0.4, 0.45, X + 0.2, Y + 0.15, -11, "#21343e32");
  box(0, 0, X, Y, -12, 12, "#f4e9d3", "#a28a78", "#846f66");
  for (let x = 0; x < X; x++)
    for (let y = 0; y < Y; y++) {
      const r = roomAt(p, x, y);
      tile(x, y, 1, 1, 0, r ? rooms[r.type][1] : "#f0e4cf", "#59473428");
      if (r && (x + y) % 2) tile(x, y, 1, 1, 0.1, "#fff6db26");
    }
  for (let n = 0; n < X + Y; n++)
    for (let x = 0; x < X; x++) {
      const y = n - x;
      if (y < 0 || y >= Y) continue;
      const r = roomAt(p, x, y);
      const wall = (w, h, high) =>
        box(x, y, w, h, 0, high, "#fff9df", "#e5d8be", "#bfae9a");
      if (!y || r?.y === y) wall(1, 0.08, y ? 17 : 42);
      if (!x || r?.x === x) wall(0.08, 1, x ? 17 : 42);
      if (!y && x % 3 !== 0) {
        box(x + 0.08, y + 0.09, 0.85, 0.02, 13, 23, "#f4fff8", "#71bdce");
        box(x + 0.13, y + 0.11, 0.73, 0.02, 16, 17, "#c2ebea");
        box(x + 0.04, y, 0.9, 0.19, 11, 3, "#fffef4", "#bd9567");
      }
      const f = p.furniture.find((t) => t.x === x && t.y === y);
      if (f) object(f);
      if (r && y === r.y + r.h - 1 && x !== r.x + 1)
        box(x, y + 0.92, 1, 0.08, 0, 6, "#fff8de", "#b5987a");
      if (r && x === r.x + r.w - 1)
        box(x + 0.92, y, 0.08, 1, 0, 6, "#fff8de", "#b5987a");
    }
  for (const [id, pos] of walking) {
    const [u, v] = point(pos.x + 0.5, pos.y + 0.5);
    oval(u, v, 9, 4, "#20293a33");
    avatar(
      c,
      p.staff.find((a) => a.id === id),
      u,
      v - Math.abs(Math.sin(frame * 0.55)) * 2,
      0.86,
      true,
      3 * Math.sin(frame * 0.55),
    );
  }
  if (hover && mode) {
    const x = start ? Math.min(start.x, hover.x) : hover.x,
      y = start ? Math.min(start.y, hover.y) : hover.y;
    if (mode.op === "build" && start) {
      const w = Math.abs(start.x - hover.x) + 1,
        h = Math.abs(start.y - hover.y) + 1;
      const [u, v] = point(x + w / 2, y + h / 2, 46);
      c.fillStyle = "#153948";
      c.fillRect(u - 75, v - 17, 150, 26);
      c.font = "bold 13px Arial";
      c.textAlign = "center";
      c.fillStyle = "white";
      c.fillText(
        w +
          " × " +
          h +
          " • US$ " +
          (rooms[mode.id][2] * w * h).toLocaleString("pt-BR"),
        u,
        v,
      );
    }
    if (
      mode.op === "furnish" &&
      !p.furniture.some((f) => f.x === x && f.y === y)
    ) {
      c.globalAlpha = 0.65;
      object({ x, y, item: mode.id });
      c.globalAlpha = 1;
    }
    tile(
      x,
      y,
      start ? Math.abs(start.x - hover.x) + 1 : 1,
      start ? Math.abs(start.y - hover.y) + 1 : 1,
      2,
      mode.op === "remove" ? "#ff563978" : "#12bfa788",
      "#006457",
    );
  }
  if (!intro && labels && !mode)
    for (const r of p.rooms) {
      const [u, v] = point(r.x + r.w * 0.5, r.y + 0.45, r.y ? 20 : 40);
      c.save();
      c.translate(u, v);
      const k = Math.min(1.6, 1 / scale);
      c.scale(k, k);
      c.font = "bold 12px Arial";
      c.textAlign = "center";
      const text = rooms[r.type][0],
        len = c.measureText(text).width + 20;
      c.fillStyle = "#173444ed";
      c.beginPath();
      c.roundRect(-len / 2, -13, len, 23, 9);
      c.fill();
      c.fillStyle = "white";
      c.fillText(text, 0, 3);
      c.restore();
    }
}
function locate(e) {
  const u = (e.clientX - originX) / scale / 64,
    v = (e.clientY - originY) / scale / 32;
  const x = Math.floor(v + u),
    y = Math.floor(v - u);
  return x >= 0 && y >= 0 && x < p.width && y < p.height ? { x, y } : null;
}
export function show(company, now = 0) {
  week = now;
  p = company || base;
  routes();
  paint();
}
export function tool(t) {
  mode = t;
  start = hover = null;
  paint();
}
export function camera(amount) {
  if (amount === "labels") labels = !labels;
  else if (!amount) {
    zoom = 1;
    dx = dy = 0;
  } else zoom = Math.max(0.55, Math.min(2.6, zoom * amount));
  paint();
}
let drag;
export function bind(action) {
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    const pos = locate(e);
    if (!mode) {
      drag = { x: e.clientX, y: e.clientY, dx, dy };
      return;
    }
    if (!pos) return;
    if (mode.op === "build" && !start) {
      start = hover = pos;
      paint();
      return;
    }
    const payload = { ...pos };
    if (start) {
      payload.x = Math.min(start.x, pos.x);
      payload.y = Math.min(start.y, pos.y);
      payload.w = Math.abs(start.x - pos.x) + 1;
      payload.h = Math.abs(start.y - pos.y) + 1;
      start = null;
    }
    action(mode, payload);
  };
  canvas.onpointermove = (e) => {
    if (drag) {
      dx = drag.dx + e.clientX - drag.x;
      dy = drag.dy + e.clientY - drag.y;
    }
    hover = locate(e);
    if (mode || drag) paint();
  };
  canvas.onpointerup = (e) => {
    if (
      drag &&
      Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6 &&
      locate(e)
    )
      action(null, locate(e));
    drag = null;
  };
  canvas.onpointercancel = () => (drag = null);
  canvas.onwheel = (e) => {
    e.preventDefault();
    camera(e.deltaY < 0 ? 1.12 : 1 / 1.12);
  };
}
window.addEventListener("resize", paint);
setInterval(() => {
  if (
    !document.hidden &&
    !drag &&
    !document.querySelector("dialog").open &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    frame++;
    paint();
  }
}, 80);
