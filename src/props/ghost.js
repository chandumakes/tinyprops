import { add, group, ball, mesh, paint, ink, ease, spring, wobble } from "../engine.js";

/** One sheet over a round head. Its folds get deeper towards the hem, which hangs in soft waves and turns under. */
const sheet = () => {
  const R = 64,
    C = 144,
    FOLDS = 7,
    p = [],
    n = [],
    t = [],
    at = (u, a) => {
      const wave = Math.cos(a * FOLDS),
        hem = 0.13 - wave * 0.075;
      let r, y;
      if (u < 0.4) {
        const e = ((u / 0.4) * Math.PI) / 2;
        r = Math.sin(e) * 0.58;
        y = 1.1 + Math.cos(e) * 0.62;
      } else if (u < 0.82) {
        const k = (u - 0.4) / 0.42;
        r = 0.58 + 0.1 * k * k;
        y = 1.1 + (hem + 0.05 - 1.1) * k;
      } else if (u < 0.92) {
        const e = ((u - 0.82) / 0.1) * Math.PI;
        r = 0.68 - 0.05 + Math.cos(e) * 0.05;
        y = hem + 0.05 - Math.sin(e) * 0.05;
      } else {
        const k = (u - 0.92) / 0.08;
        r = 0.58 * (1 - k);
        y = hem + 0.05 + k * 0.5;
      }
      const deep =
        Math.max(0, Math.min(1, (u - 0.42) / 0.4)) ** 1.6 * (u > 0.92 ? 1 - (u - 0.92) / 0.08 : 1);
      r *= 1 + wave * 0.085 * deep;
      return [r * Math.cos(a), y, r * Math.sin(a)];
    };
  for (let i = 0; i <= R; i++)
    for (let j = 0; j <= C; j++) {
      const u = i / R,
        a = (j / C) * Math.PI * 2,
        v = Math.min(0.992, Math.max(0.008, u)),
        d = (q, w) => q.map((x, z) => x - w[z]),
        x = d(at(v + 0.006, a), at(v - 0.006, a)),
        y = d(at(v, a + 0.015), at(v, a - 0.015)),
        m = [y[1] * x[2] - y[2] * x[1], y[2] * x[0] - y[0] * x[2], y[0] * x[1] - y[1] * x[0]],
        l = -(Math.hypot(...m) || 1);
      p.push(...at(u, a));
      n.push(...m.map((q) => q / l));
      if (i < R && j < C) t.push(...[0, C + 1, C + 2, 0, C + 2, 1].map((q) => i * (C + 1) + j + q));
    }
  return mesh(p, n, t);
};

export const ghost = {
  name: "ghost",
  title: "Ghost",
  use: "Page not found",
  action: "Vanishes, then pops back. Boo.",
  yaw: 0.3,
  length: 2.6,
  hold: 1.35,
  make(root) {
    const all = group(root, 0, 0.2),
      cloth = paint("#c9bdf7", 0.4),
      blush = paint("#ff9fc0", 0.5);
    add(all, sheet(), cloth);
    const arms = [-1, 1].map((g) => {
        const a = group(all, g * 0.54, 0.92, 0.12);
        const b = add(a, ball(0.17, 1.25), cloth, g * 0.13, -0.02);
        b.rz = g * 0.9;
        return a;
      }),
      eyes = [-1, 1].map((g) => add(all, ball(0.085, 1.4), ink, g * 0.2, 1.24, 0.53)),
      mouth = add(all, ball(0.1, 1.2), ink, 0, 0.96, 0.565);
    mouth.sz = 0.5;
    for (const g of [-1, 1]) {
      const c = add(all, ball(0.08, 0.6), blush, g * 0.36, 1.06, 0.45);
      c.sz = 0.5;
    }
    return (t) => {
      const away = ease(t, 0.1, 0.55),
        boo = t < 1.05 ? 0 : spring(t, 1.05, 15, 6),
        s = t < 0 ? 1 : Math.max(0.001, 1 - away + boo),
        up = t < 1.05 ? 0 : (1 - ease(t, 1.95, 2.4)) * ease(t, 1.05, 1.2);
      all.show = s > 0.01;
      all.sx = all.sz = s;
      all.sy = s * (1 + (t < 1.05 ? 0 : wobble(t, 1.08, 17, 5) * 0.16));
      all.ry = away * Math.PI * 2;
      all.y =
        0.2 +
        (t < 0
          ? 0
          : 0.12 * Math.sin((t / 2.6) * Math.PI * 2) * 0 +
            (1 - boo * (t >= 1.05 ? 1 : 0)) * away * 0.5) +
        up * 0.16;
      arms.forEach((a, i) => {
        a.rz = (i ? 1 : -1) * up * 1.15 + (t < 0 ? 0 : Math.sin(t * 22) * 0.06 * up);
      });
      mouth.sx = 1 + up * 0.5;
      mouth.sy = 1 + up * 0.75;
      eyes.forEach((e) => {
        e.sy = 1 + up * 0.2;
      });
    };
  },
  sound(s) {
    s.tone(620, 240, 0.42, 0.07, 0.1);
    s.hiss(1800, 0.35, 0.03, 0.2, 500);
    s.tone(300, 640, 0.1, 0.12, 1.05, "triangle");
    s.tone(640, 420, 0.4, 0.1, 1.15, "triangle");
  },
};
