let ctx,
  bus,
  beat = 0,
  last = 0;
export let music = localStorage.beats !== "off",
  fx = localStorage.effects !== "off";
export function audio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return;
  }
  if (!window.AudioContext) return;
  ctx = new AudioContext();
  bus = ctx.createDynamicsCompressor();
  bus.connect(ctx.destination);
  setInterval(() => {
    if (!music || document.hidden || ctx.state !== "running") return;
    if (last < ctx.currentTime) last = ctx.currentTime + 0.04;
    while (last < ctx.currentTime + 0.15) {
      const n = beat++ % 64,
        r = [55, 43.65, 65.41, 49][Math.floor(n / 16)],
        k = n % 16;
      if (k % 4 === 0) tone(118, 0.25, 0.18, "sine", last, 34);
      if (k % 4 === 2) tone(8200, 0.035, 0.012, "triangle", last, 3800);
      if ([0, 3, 6, 8, 11, 14].includes(k))
        tone(r, 0.32, 0.085, "triangle", last);
      if (!(k % 8))
        for (let v of [2, 2.997, 4.756])
          tone(r * v, 1.9, 0.024, "sine", last, null, 0.45);
      if (k % 2 && k !== 7) {
        let f = r * [4, 6, 7.13, 9.51, 6, 4, 8, 6][k >> 1];
        tone(f, 0.28, 0.024, "sine", last);
        tone(f, 0.31, 0.01, "sine", last + 0.31);
      }
      last += 0.157;
    }
  }, 55);
}
function tone(
  f,
  d,
  v,
  type = "sine",
  t = ctx.currentTime,
  end,
  attack = 0.008,
) {
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (end) o.frequency.exponentialRampToValueAtTime(end, t + d * 0.85);
  g.gain.setValueAtTime(0.00001, t);
  g.gain.exponentialRampToValueAtTime(v, t + attack);
  g.gain.exponentialRampToValueAtTime(0.00001, t + d);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + d + 0.02);
}
export function sound(mode) {
  if (!ctx || !fx) return;
  if (mode === "knock") {
    [0, 0.19, 0.55].forEach((d, i) =>
      tone(
        240,
        i === 2 ? 0.51 : 0.1,
        0.19,
        "triangle",
        ctx.currentTime + d,
        75,
      ),
    );
    return;
  }
  if (mode === "hit") {
    tone(160, 0.45, 0.3, "triangle", ctx.currentTime, 32);
    tone(690, 0.32, 0.07, "sine", ctx.currentTime, 150);
  } else if (mode === "win" || mode === "ready")
    [330, 494, 660, 880].forEach((f, i) =>
      tone(f, 0.52, 0.09, "sine", ctx.currentTime + i * 0.09),
    );
  else
    tone(
      mode === "bad" ? 110 : 670,
      0.12,
      0.055,
      "triangle",
      ctx.currentTime,
      mode === "bad" ? 50 : 980,
    );
}
export function toggle(t) {
  if (t === "music") {
    music = !music;
    localStorage.beats = music ? "on" : "off";
  } else {
    fx = !fx;
    localStorage.effects = fx ? "on" : "off";
  }
}
