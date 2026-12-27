import { add, group, ball, lathe, mesh, paint, ink, ease, spring, wobble } from "../engine.js";

// Half an eggshell with a jagged edge. `g` is 1 for the cup, -1 for the lid.
const shell = (g) => {
  const p = [],
    n = [],
    t = [],
    C = 96,
    R = 22,
    H = g > 0 ? 0.62 : 0.74,
    W = 0.66,
    zig = (a) => {
      const k = ((a / Math.PI / 2) * 9) % 1;
      return Math.abs(k * 2 - 1) * 0.2 - 0.1;
    };
  for (const [off, s] of [
    [0, 1],
    [0.045, -1],
  ]) {
    const base = p.length / 3;
    for (let i = 0; i <= R; i++)
      for (let j = 0; j <= C; j++) {
        const a = (j / C) * Math.PI * 2,
          u = i / R,
          end = Math.PI / 2 + g * zig(a) * 1.25 * 0.9,
          b = u * end,
          r = Math.sin(b) * (W - off),
          y = -Math.cos(b) * (H - off) * g;
        p.push(Math.cos(a) * r, y, Math.sin(a) * r);
        const m = [
            (Math.cos(a) * Math.sin(b)) / W,
            (-Math.cos(b) * g) / H,
            (Math.sin(a) * Math.sin(b)) / W,
          ],
          l = Math.hypot(...m) || 1;
        n.push(...m.map((v) => (v / l) * s));
        if (i < R && j < C)
          t.push(...[0, C + 1, C + 2, 0, C + 2, 1].map((v) => base + i * (C + 1) + j + v));
      }
  }
  return mesh(p, n, t);
};
export const chick = {
  name: "chick",
  title: "Chick",
  use: "Signed up",
  action: "Ducks into the egg and hatches again.",
  yaw: -0.25,
  length: 3,
  hold: 1.55,
  make(root) {
    const all = group(root, 0, 0.6),
      cream = paint("#fff0d8", 0.42),
      sun = paint("#ffd334", 0.5),
      beak = paint("#ff8c2b", 0.4),
      blush = paint("#ff9f7a", 0.5),
      white = paint("#ffffff", 0.3);
    add(all, shell(1), cream);
    const bird = group(all, 0, 0.42);
    add(bird, ball(0.53, 1), sun);
    const face = group(bird, 0, 0.03, 0.5);
    add(
      face,
      lathe([
        [0, 0.17],
        [0.05, 0.12, 0.03],
        [0.12, 0],
        [0, 0],
      ]),
      beak,
      0,
      -0.05,
      -0.05,
    ).rx = Math.PI / 2;
    const eyes = [-1, 1].map((g) => {
      const e = group(bird, g * 0.22, 0.1, 0.455);
      const b = add(e, ball(0.072), ink);
      b.sz = 0.6;
      add(e, ball(0.022, 1, 10), white, 0.02, 0.03, 0.045);
      const c = add(bird, ball(0.075, 0.7, 12), blush, g * 0.33, -0.06, 0.4);
      c.sz = 0.4;
      return e;
    });
    const wings = [-1, 1].map((g) => {
      const w = group(bird, g * 0.5, -0.12, 0.05);
      const o = add(w, ball(0.17, 1.2), sun, g * 0.05, -0.04);
      o.sx = 0.5;
      return w;
    });
    const lid = group(all, 0, 0.84);
    add(lid, shell(-1), cream);
    const HAT = -0.16;
    return (t) => {
      const down = ease(t, 0, 0.3),
        pop = spring(t, 1.12, 13, 5.5),
        calm = 1 - ease(t, 2.3, 2.95),
        k = t < 0 ? 1 : t < 1.12 ? 1 - down : 1 + (pop - 1) * calm,
        s = Math.max(0, k);
      bird.y = -0.02 + k * 0.44;
      lid.y = 0.02 + k * 0.82 + Math.max(0, wobble(t, 1.12, 8, 3)) * 0.22 * calm;
      lid.rz = HAT * s;
      bird.sx = bird.sz = 0.96 + 0.04 * Math.min(1, s);
      const shake =
        (ease(t, 0.4, 0.46) * (1 - ease(t, 0.58, 0.66)) +
          ease(t, 0.76, 0.82) * (1 - ease(t, 0.96, 1.06))) *
        (t < 0 ? 0 : 1);
      all.rz = shake * Math.sin(Math.max(0, t) * 44) * 0.11 + wobble(t, 1.12, 10, 4) * 0.05 * calm;
      wings.forEach(
        (w, i) =>
          (w.rz = (i ? 1 : -1) * (0.25 + Math.max(0, wobble(t, 1.2, 24, 2.6)) * 1.1 * calm)),
      );
      const blink = 1 - 0.9 * ease(t, 1.75, 1.81) * (1 - ease(t, 1.84, 1.92));
      eyes.forEach((e) => (e.sy = blink));
      wings.forEach((w) => (w.show = k > 0.45));
    };
  },
  sound(s) {
    s.tone(700, 360, 0.16, 0.06, 0.04, "sine");
    for (const a of [0.42, 0.52, 0.8, 0.9]) s.tone(1500, 900, 0.025, 0.08, a, "triangle");
    s.hiss(2600, 0.07, 0.11, 1.1, 1400, 0.003);
    s.tone(400, 900, 0.1, 0.08, 1.13, "triangle");
    for (const [a, f] of [
      [1.34, 2300],
      [1.52, 2500],
      [1.94, 2400],
    ])
      s.tone(f, f * 1.35, 0.075, 0.075, a, "sine");
  },
};
