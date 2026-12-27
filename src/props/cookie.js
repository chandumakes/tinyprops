import {
  add,
  group,
  ball,
  box,
  plate,
  paint,
  matte,
  clamp,
  ease,
  squash,
  wobble,
} from "../engine.js";

// Where each mouthful goes: angle, how deep, and the teeth that make it. They sit side by side, so they join into one edge without a spike.
const BITES = [
  [0.95, 0.88],
  [0.08, 0.84],
  [-0.78, 0.88],
].map(([a, d]) =>
  [-0.42, 0, 0.42].map((o, i) => [
    Math.cos(a + o * 0.8) * (d + (i === 1 ? -0.06 : 0.1)),
    Math.sin(a + o * 0.8) * (d + (i === 1 ? -0.06 : 0.1)),
    0.27,
  ]),
);
/** The outline after some mouthfuls: how far you can go from the middle before you meet a bite. */
const outline = (n) =>
  Array.from({ length: 220 }, (_, i) => {
    const a = (i / 220) * Math.PI * 2,
      x = Math.cos(a),
      y = Math.sin(a);
    let r = 0.86 + Math.sin(a * 5 + 1) * 0.012 + Math.sin(a * 3) * 0.012;
    for (const [u, v, q] of BITES.slice(0, n).flat()) {
      const m = u * x + v * y,
        d = m * m - u * u - v * v + q * q;
      if (m > 0 && d > 0) r = Math.min(r, m - Math.sqrt(d));
    }
    return [x * r, y * r];
  });
const CHIPS = [
  [-0.42, 0.4, 0.1],
  [0.02, 0.5, 0.085],
  [-0.1, 0.08, 0.11],
  [-0.52, -0.12, 0.09],
  [0.36, -0.02, 0.085],
  [-0.22, -0.46, 0.105],
  [0.22, -0.42, 0.09],
  [0.58, -0.34, 0.08],
  [0.42, 0.5, 0.08],
  [-0.18, 0.7, 0.06],
  [-0.6, 0.2, 0.06],
  [0.08, -0.68, 0.06],
];
export const cookie = {
  name: "cookie",
  title: "Cookie",
  use: "Cookies accepted",
  action: "Two soft bites. Nom, nom.",
  yaw: -0.3,
  length: 3,
  hold: 1.35,
  make(root) {
    const all = group(root, 0, 0.92),
      spin = group(all),
      dough = paint("#dc9350", 0.75),
      choc = paint("#5d2f1c", 0.5);
    dough.q[2] = 0.12;
    const looks = [1, 2, 3].map((n) => plate(outline(n), 0.34, { bevel: 0.1, ears: true })),
      body = add(spin, looks[0], dough);
    const chips = CHIPS.map(([x, y, r]) =>
        [1, -1].map((g) => {
          const o = add(spin, ball(r, 0.9), choc, x, y, g * 0.15);
          o.sz = 0.5;
          o.rz = x * 9;
          o.sy = 0.86;
          const n = BITES.findIndex((b) =>
            b.some(([u, v, q]) => Math.hypot(u - x, v - y) < q + r * 0.7),
          );
          o.gone = n < 0 ? 9 : n;
          return o;
        }),
      ).flat(),
      crumbs = Array.from({ length: 8 }, (_, i) => ({
        o: add(root, box(0.09, 0.07, 0.08, 0.03), dough),
        i,
      }));
    // Each bite: a slow lean towards the mouth, a small sway, and a few crumbs that drop.
    const at = [0.38, 0.9];
    return (t) => {
      const n = t < 0 || t > 2.02 ? 0 : t > at[1] ? 2 : t > at[0] ? 1 : 0,
        turn = ease(t, 1.56, 2.4),
        calm = 1 - ease(t, 2.6, 2.95);
      body.shape = looks[n];
      body.z = n * 1e-6;
      for (const c of chips) c.show = c.gone > n;
      const lean = at.reduce((q, a) => q + ease(t, a - 0.24, a) * (1 - ease(t, a, a + 0.26)), 0),
        sway = at.reduce((q, a) => q + wobble(t, a, 10, 5.5), 0);
      all.x = lean * 0.08;
      spin.rz = -lean * 0.08 + sway * 0.04 * (1 - turn) + wobble(t, 2.34, 9, 5) * 0.05 * calm;
      all.y = 0.92 + Math.sin(turn * Math.PI) * 0.2;
      spin.ry = turn * Math.PI * 2;
      squash(spin, -lean * 0.03 - wobble(t, 2.36, 10, 6) * 0.04 * calm);
      crumbs.forEach(({ o, i }) => {
        const b = i % 2,
          s = t - at[b],
          k = clamp(s / 0.75),
          a = i * 1.7 + 0.5;
        o.show = s > 0 && k < 1;
        o.x = (b ? 0.52 : 0.72) + Math.cos(a) * k * 0.2;
        o.y = Math.max(
          0.04,
          (b ? 0.4 : 0.95) + i * 0.03 + (0.15 + (i % 3) * 0.1) * k - k * k * 1.7,
        );
        o.z = 0.15 + Math.sin(a) * k * 0.24;
        o.rx = k * 3 + i;
        o.rz = k * 2;
        o.sx = o.sy = o.sz = 1 - ease(k, 0.7, 1);
      });
    };
  },
  sound(s) {
    [0.38, 0.9].forEach((a, i) => {
      s.hiss(640 - i * 60, 0.09, 0.075, a, 420, 0.018);
      s.hiss(860 - i * 80, 0.1, 0.05, a + 0.085, 460, 0.022);
      s.tone(180 - i * 20, 130, 0.08, 0.04, a, "sine", 0.015);
    });
    s.hiss(500, 0.6, 0.02, 1.64, 900, 0.25);
    s.tone(659, 659, 0.12, 0.05, 2.3, "sine", 0.01);
    s.tone(880, 880, 0.4, 0.05, 2.43, "sine", 0.01);
  },
};
