import { add, group, ball, tube, paint, clamp, ease, round, squash } from "../../../src/engine.js";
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
  STEPS = 24,
  START = [0.8, 2, 3.2, 4.4], // When it begins to change, and how long that takes.
  TAKES = 0.5;
const shape = (r) =>
  puff(
    r.map((d, i) => {
      const a = (i / N) * Math.PI * 2;
      return [Math.cos(a) * d, Math.sin(a) * d];
    }),
    0.86,
    2.7,
  );

/** Only for asking for a prop: a lump of clay that could be anything. It never stops changing its mind. */
export const clay = {
  name: "clay",
  title: "A lump of clay",
  use: "Next prop",
  action: "Tries on a few shapes.",
  yaw: -0.25,
  length: 5.4,
  hold: 1.7,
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
    body.noShadow = true; // It floats on a button, there is no floor.
    const ask = group(all, 0, 0.02, 0.43),
      white = paint("#fffdf7", 0.45);
    const hook = add(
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
    hook.noShadow = add(ask, ball(0.082), white, 0, -0.33, 0).noShadow = true;
    return (t) => {
      let i = 0,
        k = 0;
      START.forEach((a, n) => {
        if (t < a) return;
        i = n;
        k = ease(t, a, a + TAKES);
      });
      const s = Math.round(k * STEPS),
        done = s === STEPS,
        form = done ? (i + 1) % 4 : i,
        step = done ? 0 : s,
        // Swaying and bobbing start and end at nothing, so one round runs into the next.
        turn = t < 0 ? 0 : (t / this.length) * Math.PI * 2;
      body.shape = look(form, step);
      body.z = (form * 100 + step) * 1e-6;
      skin.c = tones[i].map((v, n) => v + (tones[(i + 1) % 4][n] - v) * k);
      squash(all, Math.sin(k * Math.PI) * -0.09 + Math.sin(turn * 3) * 0.012);
      all.y = 0.88 + Math.sin(turn * 2) * 0.025;
      all.rz = Math.sin(turn * 2) * 0.07;
      const q =
        1 - ease(t, START[0] - 0.1, START[0] + 0.2) + ease(t, START[3] + 0.35, START[3] + 0.7);
      ask.sx = ask.sy = ask.sz = Math.max(0.001, q);
      ask.show = q > 0.02;
    };
  },
};
