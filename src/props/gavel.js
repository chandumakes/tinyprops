import {
  add,
  group,
  cyl,
  lathe,
  paint,
  wood,
  brass,
  clamp,
  ease,
  spring,
  squash,
  wobble,
} from "../engine.js";
import { TICK, beams, pen } from "../parts.js";

const HITS = [0.46, 0.78];
export const gavel = {
  name: "gavel",
  title: "Gavel",
  use: "Approved",
  action: "Bangs twice, and it’s settled.",
  yaw: -0.42,
  length: 2.8,
  hold: 1.6,
  make(root) {
    const all = group(root, 0.06),
      brown = wood("#b5682f"),
      deep = wood("#8a4a22"),
      green = paint("#2fc274", 0.32),
      white = paint("#ffffff", 0.35),
      line = paint("#ffb52e", 0.4);
    // The block it lands on.
    const block = group(all, -0.42, 0, 0.1);
    add(
      block,
      lathe([
        [0, 0],
        [0.56, 0, 0.03],
        [0.56, 0.1, 0.03],
        [0.48, 0.13, 0.03],
        [0.45, 0.24, 0.04],
        [0, 0.24],
      ]),
      deep,
    );
    add(
      block,
      lathe([
        [0.44, 0.13],
        [0.488, 0.13, 0.01],
        [0.476, 0.17, 0.01],
        [0.44, 0.17],
      ]),
      brass,
    );
    // The hammer turns around the end of its handle.
    const arm = group(all, 0.98, 0.42, 0.1);
    const tool = group(arm, -1.4, 0);
    const stick = add(
      tool,
      lathe([
        [0, -0.02],
        [0.05, 0, 0.02],
        [0.055, 0.9],
        [0.085, 1.06, 0.05],
        [0.085, 1.28, 0.06],
        [0.05, 1.38, 0.04],
        [0, 1.39],
      ]),
      brown,
      0.06,
      0.09,
    );
    stick.rz = -Math.PI / 2;
    const head = group(tool, 0, 0.09);
    add(
      head,
      lathe([
        [0, -0.36],
        [0.22, -0.36, 0.05],
        [0.235, -0.24, 0.02],
        [0.2, -0.21, 0.01],
        [0.2, -0.17, 0.01],
        [0.215, 0],
        [0.2, 0.17, 0.01],
        [0.2, 0.21, 0.01],
        [0.235, 0.24, 0.02],
        [0.22, 0.36, 0.05],
        [0, 0.36],
      ]),
      brown,
    );
    for (const y of [-0.19, 0.19]) add(head, cyl(0.213, 0.213, 0.045, 0.012), brass, 0, y);
    head.y = 0.09;
    // It's settled: a green tick jumps up where it hit.
    const badge = group(all, -0.42, 1.1, 0.22);
    const disc = add(badge, cyl(0.36, 0.36, 0.13, 0.055), green);
    disc.rx = Math.PI / 2;
    const mark = group(badge, 0, 0, 0.08);
    mark.sx = mark.sy = 0.58;
    const draw = pen(mark, TICK, 0.09, white);
    const rays = beams(all, -0.42, 0.42, 0.1, 0.52, 0.2, line, -0.08, 0.58, 7);
    return (t) => {
      const lift = (a, from) => ease(t, from, a - 0.1) * (t < a ? 1 : 0),
        swing = (a, high, from) => {
          if (t < from || t >= a) return 0;
          const k = clamp((t - (a - 0.1)) / 0.1);
          return high * lift(a, from) * (1 - k * k);
        };
      const A = swing(HITS[0], 0.92, 0.06),
        B = swing(HITS[1], 0.6, HITS[0] + 0.03),
        up = ease(t, 1.0, 1.24) * (1 - ease(t, 2.36, 2.6)),
        hop = Math.abs(wobble(t, HITS[1], 24, 9)) * 0.07 + Math.abs(wobble(t, 2.6, 26, 11)) * 0.05;
      // Turning clockwise lifts the head, which is on the left.
      arm.rz = -(A + B + up * 0.95 + hop);
      const bang = HITS.reduce((q, a) => q + wobble(t, a, 30, 9), 0);
      squash(block, -bang * 0.1);
      const flash = Math.max(
        ...HITS.map((a) => (t < a ? 0 : ease(t, a, a + 0.05) * (1 - ease(t, a + 0.1, a + 0.24)))),
      );
      rays(flash);
      const pop = t < 1.06 ? 0 : clamp(spring(t, 1.06, 13, 6), 0, 1.25) * (1 - ease(t, 2.2, 2.42));
      badge.show = pop > 0.02;
      badge.sx = badge.sy = badge.sz = Math.max(0.01, pop);
      badge.y = 0.4 + 0.52 * Math.min(1.1, pop);
      badge.ry = 0.36 + (1 - ease(t, 1.06, 1.5)) * -2.6;
      draw(ease(t, 1.22, 1.46));
    };
  },
  sound(s) {
    s.hiss(700, 0.1, 0.05, 0.34, 1400, 0.03);
    HITS.forEach((a, i) => {
      s.tone(330, 150, 0.09, 0.27 - i * 0.03, a, "triangle");
      s.tone(1100, 760, 0.03, 0.13, a, "triangle");
      s.hiss(1700, 0.03, 0.12, a, 900);
    });
    [784, 1175].forEach((f, i) => s.tone(f, f, 0.32, 0.055, 1.1 + i * 0.1, "sine", 0.006));
    s.tone(240, 160, 0.05, 0.1, 2.6, "triangle");
  },
};
