import {
  add,
  group,
  ball,
  lathe,
  tube,
  paint,
  card,
  clamp,
  ease,
  spring,
  squash,
  wobble,
} from "../engine.js";
import { curve, puff } from "../parts.js";

const N = 7;
export const bouquet = {
  name: "bouquet",
  title: "Bouquet",
  use: "Thank you",
  action: "Ducks into its paper, then bursts into bloom.",
  yaw: -0.3,
  length: 2.9,
  hold: 1.5,
  make(root) {
    const all = group(root, 0, 0),
      wrap = card("#ffb3c7"),
      inside = card("#ff97b2"),
      ribbon = paint("#f0415c", 0.35),
      stem = paint("#58b368", 0.5),
      leaf = paint("#7fce77", 0.42),
      yellow = paint("#ffc531", 0.45),
      tones = ["#ff6b81", "#ffd15a", "#ffffff", "#ff9f5a", "#c48bff", "#ff8fc0", "#6fb4ff"].map(
        (c) => paint(c, 0.42),
      );
    const hold = group(all),
      cone = group(hold);
    // The paper, open at the top with a wavy edge.
    const M = 64;
    const sheet = (k, turn, mat, grow) => {
      const s = lathe(
        [
          [0.17, 0.02],
          [0.13, 0.36],
          [0.3, 0.72],
          [0.53, 1.06],
          [0.505, 1.07],
          [0.27, 0.72],
          [0.1, 0.36],
          [0.14, 0.03],
          [0.17, 0.02],
        ].map(([r, y]) => [r * k, y]),
        M,
      );
      for (let i = 0; i < s.p.length; i += 3) {
        const x = s.p[i],
          z = s.p[i + 2],
          a = Math.atan2(z, x),
          h = clamp((s.p[i + 1] - 0.4) / 0.66);
        const w = 1 + Math.sin(a * 6 + turn) * 0.06 * h;
        s.p[i] = x * w;
        s.p[i + 2] = z * w;
        s.p[i + 1] += Math.cos(a * 3 + turn) * 0.07 * h * grow;
      }
      return add(cone, s, mat);
    };
    sheet(1, 0.4, wrap, 1);
    sheet(0.86, 2.4, inside, 1.3);
    add(
      cone,
      lathe([
        [0.1, 0.32],
        [0.155, 0.31, 0.02],
        [0.155, 0.42, 0.02],
        [0.1, 0.41],
      ]),
      ribbon,
    );
    const bow = group(cone, 0, 0.37, 0.16);
    for (const g of [-1, 1]) {
      const b = add(
        bow,
        puff(
          [
            [0, 0, 0.03],
            [0.2, 0.12, 0.07],
            [0.24, -0.06, 0.07],
          ].map(([x, y, r]) => [(x - 0.14) * g, y - 0.02, r]),
          0.09,
          3,
        ),
        ribbon,
        g * 0.14,
        0.02,
      );
      b.ry = -g * 0.3;
      add(
        bow,
        tube(
          curve(
            [
              [g * 0.02, -0.02, 0.01],
              [g * 0.07, -0.14, 0.06],
              [g * 0.12, -0.27, 0.05],
            ],
            6,
          ),
          0.028,
          10,
        ),
        ribbon,
      );
    }
    add(bow, ball(0.055, 0.9), ribbon, 0, 0, 0.03);
    // Flowers: a middle, and petals that fold in and out.
    const blooms = Array.from({ length: N }, (_, i) => {
      const ring = i ? 1 : 0,
        a = ((i - 1) / (N - 1)) * Math.PI * 2 + 0.5,
        x = Math.cos(a) * 0.36 * ring,
        z = Math.sin(a) * 0.32 * ring,
        y = ring ? 1.2 + (i % 2) * 0.09 : 1.44;
      const g = group(hold);
      add(
        g,
        tube(
          curve(
            [
              [-x * 0.82, -0.72, -z * 0.82],
              [-x * 0.3, -0.34, -z * 0.3],
              [0, 0, 0],
            ],
            6,
          ),
          0.028,
          10,
        ),
        stem,
      );
      const f = group(g);
      f.rx = 0.5 + z * 0.9;
      f.rz = -x * 1.25;
      const size = ring ? 1 : 1.2;
      f.sx = f.sy = f.sz = size;
      add(f, ball(0.09, 0.72), i === 1 ? ribbon : yellow, 0, 0.055);
      const petals = Array.from({ length: 6 }, (_, j) => {
        const p = group(f);
        p.ry = (j / 6) * Math.PI * 2;
        const q = group(p, 0.05, 0.02);
        const o = add(q, ball(0.12, 0.34), tones[i], 0.115, 0.01);
        o.sx = 1.12;
        o.sz = 0.82;
        return q;
      });
      return { g, petals, x, y, z, i, ring };
    });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.2,
        l = group(cone, Math.cos(a) * 0.4, 1.06, Math.sin(a) * 0.36);
      l.ry = -a;
      l.rz = 0.75;
      const o = add(l, ball(0.17, 0.2), leaf, 0.06);
      o.sz = 0.56;
    }
    const drift = Array.from({ length: 8 }, (_, i) => {
      const o = group(all);
      const p = add(o, ball(0.06, 0.3), tones[(i * 3) % 7]);
      p.sz = 0.7;
      return { o, a: (i / 8) * Math.PI * 2 + 0.3, i };
    });
    return (t) => {
      const duck = ease(t, 0.1, 0.34),
        pop = (i) =>
          t < 0.62 + i * 0.035
            ? 0
            : t > 2.6
              ? 1
              : clamp(spring(t, 0.62 + i * 0.035, 12, 4.6), 0, 1.35),
        shiver =
          t < 0 ? 0 : Math.sin(t * 62) * 0.02 * ease(t, 0.36, 0.44) * (1 - ease(t, 0.58, 0.64));
      squash(cone, -duck * (1 - ease(t, 0.6, 0.66)) * 0.09 + wobble(t, 0.64, 17, 5) * 0.09);
      hold.rz = shiver + wobble(t, 0.68, 9, 3) * 0.05;
      blooms.forEach(({ g, petals, x, y, z, i, ring }) => {
        const k = 1 - duck + duck * pop(i),
          calm = 1 - ease(t, 2.3, 2.8);
        g.x = x * (0.25 + 0.75 * k);
        g.z = z * (0.25 + 0.75 * k);
        g.y = y - (1 - k) * 0.52;
        g.sx = g.sy = g.sz = 0.46 + 0.54 * Math.min(1.1, k);
        // Shut like a bud in the paper, wide open at the top.
        const open = clamp(k, 0, 1.2),
          sway = t < 0 ? 0 : Math.sin(t * 5 + i) * 0.05 * ease(t, 1, 1.3) * calm;
        petals.forEach((q) => (q.rz = 0.22 + (1 - open) * 1.15));
        g.rz = sway;
        g.rx = sway * 0.6 * ring;
      });
      const k = clamp((t - 0.7) / 1.5);
      drift.forEach(({ o, a, i }) => {
        o.show = k > 0 && k < 1;
        const r = (1 - (1 - k) ** 2.4) * (0.82 + (i % 3) * 0.14);
        o.x = Math.cos(a) * r + Math.sin(k * 9 + i) * 0.05;
        o.z = Math.sin(a) * r * 0.6 + 0.1;
        o.y = 1.35 + Math.sin(Math.min(1, k * 2.2) * 1.57) * 0.5 - k * k * 1.35;
        o.rz = k * 7 + i;
        o.rx = k * 5;
        o.sx = o.sy = o.sz = Math.max(0.01, clamp(k * 9) * (1 - ease(k, 0.75, 1)));
      });
    };
  },
  sound(s) {
    s.hiss(1700, 0.2, 0.08, 0.1, 900, 0.03);
    for (const a of [0.38, 0.44, 0.5, 0.56]) s.hiss(2700, 0.03, 0.05, a, 1800);
    s.hiss(1100, 0.16, 0.11, 0.62, 2900, 0.01);
    [523, 659, 784, 880, 1047, 1319, 1568].forEach((f, i) =>
      s.tone(f, f, 0.36, 0.042, 0.66 + i * 0.06, "sine", 0.008),
    );
  },
};
