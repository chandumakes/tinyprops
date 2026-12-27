import {
  add,
  group,
  ball,
  tube,
  paint,
  clamp,
  ease,
  round,
  squash,
  wobble,
} from "../../../src/engine.js";
import { curve, heart, puff, slab, star } from "../../../src/parts.js";

// Every shape is measured the same way: how far its edge is from the middle, all the way round. So any one can turn into any other.
const N = 96,
  reach = (pts) =>
    Array.from({ length: N }, (_, i) => {
      const a = (i / N) * Math.PI * 2,
        x = Math.cos(a),
        y = Math.sin(a);
      let far = 0;
      pts.forEach((p, j) => {
        const q = pts[(j + 1) % pts.length],
          u = q[0] - p[0],
          v = q[1] - p[1],
          d = x * v - y * u;
        if (Math.abs(d) < 1e-9) return;
        const r = (p[0] * v - p[1] * u) / d,
          s = (p[0] * y - p[1] * x) / d;
        if (r > 0 && s >= -1e-6 && s <= 1 + 1e-6) far = Math.max(far, r);
      });
      return far;
    });
const soft = (r) => r.map((_, i) => (r[(i + N - 1) % N] + r[i] * 2 + r[(i + 1) % N]) / 4);
const FORMS = [
    Array.from({ length: N }, (_, i) => {
      const a = (i / N) * Math.PI * 2;
      return 0.78 + Math.sin(a * 2 + 0.6) * 0.035 + Math.sin(a * 3) * 0.025;
    }),
    soft(reach(round(star(1.02, 0.56, 0.2), true))),
    soft(reach(heart(0.95).map(([x, y]) => [x, y + 0.06]))),
    soft(reach(round(slab(1.42, 1.42, 0.3), true))),
  ],
  STEPS = 7;
const shape = (r) =>
  puff(
    r.map((d, i) => {
      const a = (i / N) * Math.PI * 2;
      return [Math.cos(a) * d, Math.sin(a) * d];
    }),
    0.86,
    2.7,
  );

/** Only for "What should I make next?": a lump of clay that could be anything. */
export const clay = {
  name: "clay",
  title: "A lump of clay",
  use: "Next prop",
  action: "Tries on a few shapes.",
  yaw: -0.25,
  length: 3.1,
  hold: 0.75,
  make(root) {
    const all = group(root, 0, 0.88),
      skin = paint("#8f6bff", 0.5),
      tones = ["#8f6bff", "#ffc02e", "#ff5468", "#36a3ff"].map((c) => paint(c).c),
      body = add(all, shape(FORMS[0]), skin),
      cache = {},
      look = (i, k) =>
        (cache[i * 100 + k] ??= k
          ? shape(FORMS[i].map((r, j) => r + ((FORMS[(i + 1) % 4][j] - r) * k) / STEPS))
          : shape(FORMS[i]));
    skin.q[2] = 0.5;
    const ask = group(all, 0, 0.02, 0.43),
      white = paint("#fffdf7", 0.45);
    add(
      ask,
      tube(
        curve(
          [
            [-0.2, 0.2, -0.01],
            [-0.12, 0.36, 0],
            [0.06, 0.4, 0],
            [0.2, 0.27, 0],
            [0.15, 0.1, 0.01],
            [0.01, -0.02, 0.01],
            [0, -0.14, 0.01],
          ],
          7,
        ),
        0.068,
        14,
      ),
      white,
    );
    add(ask, ball(0.082), white, 0, -0.33, 0);
    const at = [0.16, 0.78, 1.4, 2.02];
    return (t) => {
      let i = 0,
        k = 0;
      at.forEach((a, n) => {
        if (t >= a) {
          i = n;
          k = ease(t, a, a + 0.24);
        }
      });
      const s = Math.round(k * STEPS),
        done = s === STEPS,
        form = done ? (i + 1) % 4 : i,
        step = done ? 0 : s;
      body.shape = look(form, step);
      body.z = (form * 20 + step) * 1e-6;
      skin.c = tones[i].map((v, n) => v + (tones[(i + 1) % 4][n] - v) * k);
      const calm = 1 - ease(t, 2.75, 3.05),
        pinch = at.reduce(
          (n, a) => n + ease(t, a - 0.1, a + 0.06) * (1 - ease(t, a + 0.08, a + 0.2)),
          0,
        ),
        pop = at.reduce((n, a) => n + wobble(t, a + 0.18, 15, 6.5), 0) * calm;
      squash(all, -pinch * 0.16 + pop * 0.13);
      all.y = 0.88 + Math.max(0, pop) * 0.16;
      all.rz =
        at.reduce((n, a, j) => n + wobble(t, a + 0.16, 11, 6) * (j % 2 ? -0.12 : 0.12), 0) * calm;
      const q =
        t < 0
          ? 1
          : 1 - ease(t, 0.06, 0.2) + ease(t, 2.22, 2.42) + wobble(t, 2.4, 15, 7) * 0.3 * calm;
      ask.sx = ask.sy = Math.max(0.001, q);
      ask.sz = Math.max(0.001, Math.min(1, q));
      ask.show = q > 0.02;
    };
  },
  sound(s) {
    [392, 523, 659, 784].forEach((n, i) => {
      const a = 0.16 + i * 0.62;
      s.tone(n * 0.5, n * 0.8, 0.1, 0.1, a, "triangle", 0.01);
      s.hiss(600, 0.1, 0.04, a, 1100, 0.03);
      s.tone(n, n, 0.2, 0.07, a + 0.2, "triangle");
    });
  },
};
