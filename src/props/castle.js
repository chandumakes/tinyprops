import {
  add,
  group,
  ball,
  box,
  cyl,
  lathe,
  plate,
  paint,
  sand,
  wood,
  clamp,
  ease,
  spring,
  wobble,
} from "../engine.js";
import { puff } from "../parts.js";

const HIT = 0.66;
export const castle = {
  name: "castle",
  title: "Sandcastle",
  use: "Session expired",
  action: "A wave comes in and washes it away.",
  yaw: -0.38,
  length: 3.4,
  hold: 0.72,
  make(root) {
    const all = group(root, -0.04),
      dry = sand("#f3c679"),
      wet = sand("#d9a65c"),
      sea = paint("#3aa6f5", 0.14),
      deep = paint("#2f8fe6", 0.2),
      foam = paint("#ffffff", 0.5),
      red = paint("#f4485a", 0.4),
      dark = paint("#8a5a30", 0.9);
    // A slice of beach, with the sea at one end.
    add(all, box(2.1, 0.16, 1.3, 0.07), wet, 0, 0.08);
    const water = group(all, 0.78, 0.17);
    add(water, box(0.56, 0.1, 1.24, 0.045), sea);
    const edge = [-0.5, -0.25, 0, 0.25, 0.5].map((z, i) => {
      const f = add(water, ball(0.085, 0.62), foam, -0.27, 0.02, z);
      f.sz = 1.55;
      f.sx = i % 2 ? 1.2 : 0.9;
      return f;
    });
    const fort = group(all, -0.34, 0.15);
    const tower = (x, z, r, h, top) => {
      const g = group(fort, x, 0, z);
      add(
        g,
        lathe([
          [0, 0],
          [r * 1.16, 0, 0.03],
          [r, h - 0.1],
          [r * 1.2, h - 0.04, 0.02],
          [r * 1.2, h + 0.03, 0.02],
          [0, h + 0.03],
        ]),
        dry,
      );
      const n = top;
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * Math.PI * 2;
        const b = add(
          g,
          box(r * 0.5, 0.13, r * 0.42, 0.025),
          dry,
          Math.cos(a) * r * 0.94,
          h + 0.07,
          Math.sin(a) * r * 0.94,
        );
        b.ry = -a;
      }
      return g;
    };
    const towers = [
      tower(-0.02, -0.12, 0.3, 0.86, 7),
      tower(-0.36, 0.26, 0.2, 0.52, 6),
      tower(0.36, 0.26, 0.2, 0.52, 6),
    ];
    const wall = group(fort, 0, 0, 0.3);
    add(wall, box(0.56, 0.42, 0.2, 0.04), dry, 0, 0.2);
    for (const x of [-0.12, 0.05, 0.2]) add(wall, box(0.1, 0.1, 0.18, 0.025), dry, x - 0.04, 0.44);
    add(
      wall,
      plate(
        [
          [-0.09, 0, 0.01],
          [0.09, 0, 0.01],
          [0.09, 0.25, 0.085],
          [-0.09, 0.25, 0.085],
        ],
        0.03,
        { bevel: 0.008 },
      ),
      dark,
      0,
      0,
      0.095,
    );
    const flag = group(fort, -0.02, 0.86, -0.12);
    add(flag, cyl(0.022, 0.022, 0.56, 0.01), wood("#c98a4b"), 0, 0.26);
    const cloth = group(flag, 0.01, 0.43);
    add(
      cloth,
      puff(
        [
          [-0.16, 0.12, 0.02],
          [0.18, 0, 0.03],
          [-0.16, -0.12, 0.02],
        ],
        0.05,
        3,
      ),
      red,
      0.17,
    );
    const mound = add(fort, ball(0.6, 0.3), dry);
    mound.sz = 0.8;
    // The wave: a rolling front with foam along the top.
    const wave = group(all, 1, 0.12);
    add(
      wave,
      plate(
        [
          [-0.42, 0.52, 0.05],
          [-0.18, 0.8, 0.22],
          [0.22, 0.66, 0.3],
          [0.62, 0, 0.05],
          [-0.1, 0, 0.05],
          [-0.16, 0.34, 0.2],
        ],
        1.22,
        { bevel: 0.05, ears: true },
      ),
      deep,
    );
    const crest = [-0.5, -0.3, -0.1, 0.12, 0.32, 0.5].map((z, i) => {
      const f = add(
        wave,
        ball(0.13 + (i % 2) * 0.03, 0.85),
        foam,
        -0.34 + (i % 3) * 0.05,
        0.62 + (i % 2) * 0.05,
        z,
      );
      return f;
    });
    const spray = Array.from({ length: 7 }, (_, i) => ({
      o: add(all, ball(0.045 + (i % 3) * 0.012), i % 2 ? foam : sea),
      a: (i - 3) * 0.3,
      z: ((i * 5) % 7) / 7 - 0.4,
    }));
    return (t) => {
      const rise = ease(t, 0.12, 0.46),
        fall = ease(t, 0.86, 1.4),
        over = ease(t, 0.3, 1.02),
        size = Math.max(0.001, rise * (1 - fall));
      wave.show = t > 0.12 && t < 1.4;
      // It swells out of the sea, so its back stays at the edge of the beach.
      wave.sx = 0.5 + over * 1.2 - ease(t, 1, 1.4) * 0.9;
      wave.x = 1.02 - wave.sx * 0.6;
      wave.sy = Math.max(0.05, size * (1 - ease(t, 0.74, 1.1) * 0.45));
      crest.forEach((f, i) => (f.y = 0.62 + (i % 2) * 0.05 + Math.sin(t * 22 + i * 2) * 0.03));
      // The sea draws back first, then follows the wave in, then settles.
      const pull = ease(t, 0.02, 0.2) * (1 - ease(t, 0.3, 0.5)),
        flood = ease(t, 0.5, 1) * (1 - ease(t, 1.2, 1.8));
      water.x = 0.78 - flood * 0.72;
      water.sx = 1 - pull * 0.25 + flood * 2.55;
      water.x += pull * 0.07;
      edge.forEach((f, i) => {
        f.sx = (i % 2 ? 1.2 : 0.9) / Math.max(0.2, water.sx);
        f.z =
          (i - 2) * 0.25 +
          (t < 0 ? 0 : Math.sin(t * 5 + i) * 0.02 * (1 - ease(t, 2.9, 3.3)) * ease(t, 0, 0.2));
      });
      // Down it goes. Later it's built again, tower by tower.
      const gone = ease(t, HIT, HIT + 0.42);
      const build = (a) => (t < a ? 0 : t > a + 0.7 ? 1 : clamp(spring(t, a, 15, 8), 0, 1.2));
      towers.forEach((g, i) => {
        const k = gone * (1 - build(2.2 + [0.24, 0, 0.12][i]));
        g.sy = Math.max(0.04, 1 - k * 0.97);
        g.sx = g.sz = 1 + Math.max(0, k) * 0.35;
        g.rz = Math.max(0, k) * (1 - k) * 0.5;
      });
      const w = gone * (1 - build(2.12));
      wall.sy = Math.max(0.04, 1 - w * 0.97);
      const heap = gone * (1 - ease(t, 2.1, 2.4));
      mound.sy = Math.max(0.01, heap);
      mound.show = heap > 0.02;
      const f = gone * (1 - build(2.52));
      flag.y = 0.86 - f * 0.8;
      flag.rz = f * 0.95 + wobble(t, 2.6, 18, 6) * 0.1;
      flag.x = -0.02 - f * 0.05;
      cloth.ry = t < 0 ? 0 : Math.sin(t * 12) * 0.25 * ease(t, 0, 0.2) * (1 - ease(t, 3, 3.35));
      const k = clamp((t - HIT) / 0.62);
      spray.forEach(({ o, a, z }) => {
        o.show = k > 0 && k < 1;
        o.x = -0.3 + Math.sin(a) * 1.1 * k;
        o.y = 0.55 + Math.cos(a) * 1.5 * k - 2.1 * k * k;
        o.z = z;
        o.sx = o.sy = o.sz = Math.max(0.01, 1 - k * 0.6);
      });
    };
  },
  sound(s) {
    s.hiss(420, 0.6, 0.12, 0.14, 1500, 0.3);
    s.hiss(1500, 0.9, 0.17, HIT, 380, 0.02);
    s.tone(130, 60, 0.2, 0.16, HIT, "sine");
    s.hiss(2800, 0.8, 0.045, 1.2, 1300, 0.2);
    for (const a of [2.14, 2.22, 2.34, 2.46]) {
      s.hiss(1700, 0.05, 0.07, a, 800);
      s.tone(230, 150, 0.05, 0.09, a, "triangle");
    }
    s.tone(740, 980, 0.06, 0.05, 2.56, "sine");
  },
};
