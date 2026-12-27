import {
  add,
  group,
  box,
  ball,
  cyl,
  tube,
  paint,
  metal,
  ink,
  clamp,
  ease,
  squash,
  wobble,
} from "../engine.js";
import { arc, bar, egg, melt } from "../parts.js";

export const piggy = {
  name: "piggy",
  title: "Piggy bank",
  use: "Savings",
  action: "Gulps down a coin and does a happy hop.",
  yaw: -0.78,
  length: 2.7,
  hold: 0.72,
  make(root) {
    const all = group(root, -0.06),
      pink = paint("#ff8fa8", 0.26),
      deep = paint("#f0688a", 0.3),
      dark = paint("#9c3350");
    // Body, legs and the bump behind the snout are one piece.
    const legs = [-0.4, 0.33].flatMap((x) =>
      [-0.32, 0.32].map((z) => bar([x, 0.55, z], [x * 1.12, 0.14, z * 1.14], 0.165)),
    );
    add(
      all,
      melt(
        [
          egg([-0.05, 0.86, 0], [0.83, 0.666, 0.74]),
          egg([0.62, 0.88, 0], [0.3, 0.3, 0.36]),
          ...legs,
        ],
        0.24,
        [-0.05, 0.8, 0],
      ),
      pink,
    );
    const slot = add(all, box(0.38, 0.05, 0.13, 0.022), dark, -0.08, 1.497);
    slot.noShadow = true;
    const head = group(all, 0.5, 0.9),
      nose = add(head, cyl(0.27, 0.3, 0.28, 0.09), deep, 0.36, -0.04);
    nose.rz = -Math.PI / 2;
    for (const z of [-0.1, 0.1]) {
      const h = add(head, ball(0.05, 1.45), dark, 0.487, -0.03, z);
      h.sx = 0.5;
    }
    const eyes = [],
      smiles = [];
    for (const g of [-1, 1]) {
      const e = group(head, 0.128, 0.27, g * 0.28);
      e.ry = g * -0.5;
      const o = group(e);
      add(o, ball(0.085, 1.15), ink);
      if (g > 0) add(o, ball(0.028), paint("#ffffff"), 0.06, 0.035, 0.03);
      eyes.push(o);
      const s = add(e, arc(0.075, 0.024, 0.04, 0.46), ink, 0.034, -0.02);
      s.ry = Math.PI / 2;
      smiles.push(s);
      const c = add(head, ball(0.1, 0.7), deep, 0.085, 0.04, g * 0.46);
      c.sx = c.sz = 0.75;
    }
    const ears = [-1, 1].map((g) => {
      const e = group(all, 0.3, 1.42, g * 0.34);
      e.rx = g * 0.45;
      e.rz = -0.5;
      add(e, ball(0.2, 1.15), pink, 0, 0.1).sz = 0.42;
      add(e, ball(0.125, 1.15), deep, 0.06, 0.1).sz = 0.42;
      return e;
    });
    const curl = [];
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * Math.PI * 3.4;
      curl.push([-i * 0.011, Math.sin(a) * 0.1, Math.cos(a) * 0.1 - 0.1]);
    }
    const tail = group(all, -0.84, 0.95);
    add(tail, tube(curl, 0.042, 10), deep);
    const coin = group(root),
      gold = metal("#ffbe3d", 0.24, 0.6);
    add(coin, cyl(0.32, 0.32, 0.09, 0.025), gold).rx = Math.PI / 2;
    for (const z of [-1, 1]) {
      const o = add(coin, arc(0.235, 0.02), metal("#ffd875", 0.3, 0.5));
      o.z = z * 0.045;
      add(coin, box(0.07, 0.24, 0.02, 0.008), metal("#ffd875", 0.3, 0.5), 0, 0, z * 0.045);
    }
    return (t) => {
      const f = clamp((t - 0.04) / 0.5),
        down = ease(t, 0.54, 0.74),
        hop = (a, b, h) => (t > a && t < b ? Math.sin(((t - a) / (b - a)) * Math.PI) * h : 0),
        joy = ease(t, 0.78, 0.86) * (1 - ease(t, 2.05, 2.15)),
        look = ease(t, 0.02, 0.2) * (1 - ease(t, 0.56, 0.7));
      coin.show = t > 0.04 && down < 1;
      coin.x = -0.16 + (1 - f) * 0.1;
      coin.y = 1.72 + (1 - f) * 0.95 + Math.sin(f * Math.PI) * 0.32 - down * 0.62;
      coin.rz = (1 - f) * -0.5;
      coin.ry = (1 - f) * 9;
      coin.sx = coin.sy = coin.sz = Math.max(0.001, ease(f, 0, 0.22));
      // It looks up at the coin, gulps, then hops twice with its eyes shut.
      head.rz = look * 0.2 - wobble(t, 0.74, 20, 6) * 0.1;
      all.y = hop(0.92, 1.2, 0.24) + hop(1.28, 1.52, 0.15);
      all.rz = hop(0.92, 1.2, 0.1) - hop(1.28, 1.52, 0.09);
      all.ry = hop(1.62, 1.98, 0.16) * Math.sin(t * 30);
      squash(
        all,
        look * 0.045 -
          wobble(t, 0.74, 21, 6) * 0.13 -
          wobble(t, 1.2, 28, 9) * 0.09 -
          wobble(t, 1.52, 28, 9) * 0.07 -
          hop(0.82, 0.94, 0.09),
      );
      eyes.forEach((e) => {
        e.show = joy < 0.5;
        e.sy = Math.max(0.1, 1 - joy * 1.8);
      });
      smiles.forEach((e) => (e.show = joy >= 0.5));
      ears.forEach(
        (e, i) =>
          (e.rz = -0.5 + (wobble(t, 0.76, 22, 4) + wobble(t, 1.2, 24, 5)) * (i ? 0.3 : 0.24)),
      );
      tail.rx = t < 0 ? 0 : joy * Math.sin(t * 26) * 0.4 * (1 - ease(t, 1.9, 2.1));
      tail.sx = 1 + wobble(t, 0.8, 18, 4) * 0.3;
    };
  },
  sound(s) {
    s.tone(1900, 2300, 0.05, 0.025, 0.06, "sine", 0.02);
    [
      [2637, 0.42, 0.07],
      [3951, 0.3, 0.045],
      [5274, 0.2, 0.02],
    ].forEach(([n, l, v]) => s.tone(n, n * 0.998, l, v, 0.55));
    [
      [2093, 0.72],
      [2489, 0.78],
    ].forEach(([n, a]) => s.tone(n, n * 0.99, 0.12, 0.035, a));
    s.tone(170, 95, 0.1, 0.14, 0.74, "triangle");
    for (const [a, k] of [
      [0.94, 1],
      [1.3, 1.15],
    ]) {
      s.hiss(430 * k, 0.11, 0.13, a, 300 * k, 0.025);
      s.tone(210 * k, 150 * k, 0.11, 0.05, a, "triangle", 0.02);
      s.hiss(520 * k, 0.1, 0.1, a + 0.14, 380 * k, 0.02);
      s.tone(240 * k, 185 * k, 0.09, 0.045, a + 0.14, "triangle", 0.02);
    }
  },
};
