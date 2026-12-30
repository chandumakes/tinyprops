import {
  add,
  group,
  ball,
  box,
  cyl,
  lathe,
  paint,
  wood,
  brass,
  clamp,
  ease,
  squash,
  wobble,
} from "../engine.js";
import { bar, egg, eye, melt, wing } from "../parts.js";

// When it talks [from, to], and how loud.
const SAYS = [
  [0.3, 0.46, 0.8],
  [0.54, 0.68, 0.6],
  [0.76, 1.02, 1],
  [1.44, 1.6, 0.8],
  [1.68, 1.82, 0.6],
  [1.9, 2.2, 1],
];
export const parrot = {
  name: "parrot",
  title: "Parrot",
  use: "Voice note",
  action: "Says what you said, then says it again.",
  yaw: -0.32,
  length: 2.9,
  hold: 0.88,
  make(root) {
    const all = group(root, -0.12),
      red = paint("#f4434f", 0.4),
      yellow = paint("#ffc93c", 0.4),
      blue = paint("#2f86ff", 0.38),
      cream = paint("#fff5e2", 0.45),
      dark = paint("#3a3550", 0.32),
      foot = paint("#8a86a0", 0.5),
      pink = paint("#ff8fa0", 0.45),
      timber = wood("#c08446");
    // The perch.
    add(
      all,
      lathe([
        [0, 0],
        [0.4, 0, 0.03],
        [0.38, 0.08, 0.04],
        [0.12, 0.13, 0.05],
        [0, 0.13],
      ]),
      timber,
    );
    add(all, cyl(0.055, 0.065, 0.42, 0.01), timber, 0, 0.32);
    const rod = add(all, cyl(0.065, 0.065, 1.24, 0.03), timber, 0, 0.54);
    rod.rz = Math.PI / 2;
    for (const g of [-1, 1]) add(all, ball(0.085), brass, g * 0.62, 0.54);
    const bird = group(all, 0, 0.58, 0);
    add(
      bird,
      melt(
        [egg([0, 0.38, 0], [0.31, 0.38, 0.3]), egg([0, 0.86, 0.05], [0.285, 0.28, 0.28])],
        0.2,
        [0, 0.6, 0.02],
        1,
        64,
        84,
      ),
      red,
    );
    const tummy = add(bird, ball(0.22, 1.25), yellow, 0, 0.36, 0.125);
    tummy.sz = 0.92;
    for (const [x, l, m] of [
      [-0.085, 0.72, blue],
      [0.085, 0.72, blue],
      [0, 0.86, red],
    ]) {
      const f = group(bird, x, 0.2, -0.2);
      f.rx = 0.3;
      add(f, box(0.12, l, 0.05, 0.024), m, 0, -l / 2 + 0.06, 0);
    }
    for (const g of [-1, 1])
      for (const x of [-0.05, 0.05]) {
        const c = add(bird, ball(0.05, 1.25), foot, g * 0.12 + x, -0.02, 0.075);
        c.sx = 0.7;
      }
    const wings = [-1, 1].map((g) => {
      const w = wing(bird, g, [
        [blue, 5, 0.68, 0.42, 0.15, 0.0, 0.5, 0.0, 1.5, -0.1],
        [yellow, 4, 0.4, 0.27, 0.15, 0.026, 0.5, -0.04, 1.4, -0.2],
        [red, 4, 0.25, 0.2, 0.15, 0.048, 0.5, -0.1, 1.3, -0.3],
      ]);
      w.x = g * 0.25;
      w.y = 0.64;
      w.z = 0.03;
      return w;
    });
    const head = group(bird, 0, 0.88, 0.05);
    for (const g of [-1, 1]) {
      const p = add(head, ball(0.15, 1), cream, g * 0.152, 0.01, 0.135);
      p.sz = 0.62;
      p.ry = g * 0.75;
    }
    const eyes = [-1, 1].map((g) => eye(head, 0.05, g * 0.178, 0.035, 0.222, g * 0.75));
    // A hooked beak that opens.
    const upper = group(head, 0, 0.0, 0.24),
      lower = group(head, 0, -0.085, 0.235);
    add(
      upper,
      melt(
        [egg([0, 0.5, 0.03], [0.095, 0.1, 0.12]), bar([0, 0.47, 0.11], [0, 0.37, 0.15], 0.036)],
        0.09,
        [0, 0.48, 0.05],
        0.5,
        36,
        48,
      ),
      dark,
      0,
      -0.5,
    );
    add(lower, ball(0.075, 0.62), dark, 0, -0.01, 0.02);
    const tongue = add(lower, ball(0.045, 0.5), pink, 0, 0.022, 0.04);
    const crest = [-0.5, 0, 0.5].map((a, i) => {
      const c = group(head, a * 0.13, 0.225, -0.02);
      c.rz = -a * 1.25;
      // A feather, thin and round at the end.
      const f = add(c, ball(0.15, 1), i === 1 ? yellow : red, 0, 0.1 + (1 - Math.abs(a)) * 0.05);
      f.sx = 0.4;
      f.sz = 0.24;
      return c;
    });
    // What it says, as bars.
    const bars = [0.5, 0.85, 1, 0.7, 0.4].map((h, i) => {
      const o = group(all, 0.7 + i * 0.105, 1.5, 0.3);
      const b = add(o, box(0.066, 0.44, 0.066, 0.032), blue);
      b.noShadow = true;
      return { o, h, i };
    });
    return (t) => {
      let talk = 0,
        loud = 0;
      for (const [a, b, v] of SAYS) {
        const k = ease(t, a, a + 0.05) * (1 - ease(t, b - 0.06, b));
        talk = Math.max(talk, k * v);
        loud = Math.max(loud, ease(t, a, a + 0.04) * (1 - ease(t, b, b + 0.12)) * v);
      }
      const on = ease(t, 0.1, 0.28) * (1 - ease(t, 2.35, 2.7)),
        side = ease(t, 1.12, 1.26) * (1 - ease(t, 2.3, 2.6));
      upper.rx = -talk * 0.34;
      lower.rx = talk * 0.62;
      tongue.show = talk > 0.1;
      // It bobs along, and tilts its head the second time.
      const bob = t < 0 ? 0 : Math.sin((t - 0.3) * 13.6) * on;
      squash(bird, bob * 0.035 + talk * 0.03);
      head.rz = side * -0.26 + bob * 0.05;
      head.rx = -talk * 0.1;
      head.ry = side * 0.12;
      const flap =
        ease(t, 0.78, 0.88) * (1 - ease(t, 1.0, 1.12)) +
        ease(t, 1.92, 2.02) * (1 - ease(t, 2.16, 2.3));
      wings.forEach((w, i) => {
        w.rz = (i ? 1 : -1) * (flap * (0.85 + Math.sin(t * 40) * 0.16) + 0.09);
        w.spread(flap);
      });
      crest.forEach(
        (c, i) => (c.rx = 0.35 - on * 0.35 - talk * 0.3 + wobble(t, 2.45, 18, 12) * 0.1),
      );
      const blink =
        1 -
        0.9 *
          (ease(t, 1.16, 1.2) * (1 - ease(t, 1.23, 1.3)) +
            ease(t, 2.44, 2.48) * (1 - ease(t, 2.51, 2.58)));
      eyes.forEach((e) => (e.sy = blink));
      bars.forEach(({ o, h, i }) => {
        const show = clamp(
          ease(t, 0.26 + i * 0.03, 0.36 + i * 0.03) *
            (1 - ease(t, 2.24 + i * 0.03, 2.42 + i * 0.03)),
        );
        o.show = show > 0.02;
        const wave = 0.55 + 0.45 * Math.sin(t * 24 + i * 1.7);
        o.sx = o.sz = Math.max(0.01, show);
        o.sy = Math.max(0.01, show * (0.24 + loud * h * wave * 0.95));
      });
    };
  },
  sound(s) {
    const notes = [900, 1150, 780];
    SAYS.forEach(([a, b, v], i) => {
      const f = notes[i % 3] * (i > 2 ? 1.06 : 1);
      s.tone(f, f * (i % 3 === 2 ? 1.35 : 0.86), b - a, 0.075 * v, a, "sawtooth", 0.012);
      s.tone(f * 1.51, f * 1.3, (b - a) * 0.8, 0.03 * v, a, "triangle", 0.012);
      s.hiss(f * 2, 0.05, 0.04, a, f * 1.4);
    });
    for (const a of [0.8, 0.92, 1.94, 2.06]) s.hiss(560, 0.08, 0.05, a, 320, 0.02);
  },
};
