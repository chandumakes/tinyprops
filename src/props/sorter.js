import {
  add,
  group,
  box,
  cyl,
  plate,
  pit,
  hollow,
  matte,
  paint,
  wood,
  clamp,
  ease,
  squash,
  toss,
  wobble,
} from "../engine.js";
import { puff, slab, star } from "../parts.js";

const HITS = [0.52, 0.86, 1.3];
export const sorter = {
  name: "sorter",
  title: "Shape sorter",
  use: "Wrong file type",
  action: "A star tries the round hole. And tries. And gives up.",
  yaw: -0.48,
  length: 2.9,
  hold: 0.28,
  make(root) {
    const all = group(root, -0.2),
      timber = wood("#f0b469"),
      lidC = paint("#4d8dff", 0.35),
      red = paint("#ff5a5f", 0.36),
      green = paint("#36c281", 0.36),
      yellow = paint("#ffc531", 0.32),
      dark = "#3b2a22";
    const chest = group(all, -0.1);
    add(chest, box(1.24, 0.96, 1.0, 0.08), timber, 0, 0.48);
    // Shapes on the front show what does go in.
    for (const [x, s, m] of [
      [-0.36, plate(slab(0.24, 0.24, 0.04), 0.05, { bevel: 0.015 }), red],
      [
        0.36,
        plate(
          [
            [-0.15, -0.13, 0.03],
            [0.15, -0.13, 0.03],
            [0, 0.14, 0.03],
          ],
          0.05,
          { bevel: 0.015 },
        ),
        green,
      ],
    ])
      add(chest, s, m, x, 0.48, 0.505);
    const dot = add(chest, cyl(0.135, 0.135, 0.05, 0.015), lidC, 0, 0.48, 0.505);
    dot.rx = Math.PI / 2;
    const lid = group(chest, 0, 0.96);
    add(lid, box(1.36, 0.15, 1.12, 0.065), lidC, 0, 0.05);
    const Y = 0.1262;
    const rim = paint("#2f6be0", 0.4);
    // Round, square and triangle. The holes are drawn dark, the round one is in the middle.
    const ring = add(lid, cyl(0.245, 0.245, 0.012, 0.004), rim, 0, Y, 0.06);
    ring.noShadow = true;
    const round = add(lid, pit(0.215), hollow(dark, 0.215, 0, 0.55), 0, Y + 0.008, 0.06);
    round.noShadow = true;
    const sq = add(lid, pit(0.13, 0.13), hollow(dark, 0.13, 0.13, 0.4), -0.45, Y + 0.002, 0);
    sq.noShadow = true;
    const tri = add(
      lid,
      plate(
        [
          [-0.15, -0.12, 0.02],
          [0.15, -0.12, 0.02],
          [0, 0.15, 0.02],
        ],
        0.006,
        { bevel: 0.002 },
      ),
      matte("#1d1410"),
      0.45,
      Y,
      0,
    );
    tri.rx = -Math.PI / 2;
    tri.noShadow = true;
    // The star that wants in.
    const toy = group(all),
      lean = group(toy);
    add(lean, puff(star(0.33, 0.56, 0.17), 0.2, 5), yellow);
    const HOME = [0.88, 0.27, 0.42],
      OVER = [-0.1, 1.16, 0.06];
    return (t) => {
      const go = ease(t, 0.08, 0.4),
        away = clamp((t - 1.62) / 0.42);
      const dips = HITS.map((a, i) => {
        const w = i === 2 ? 0.26 : 0.16;
        return t < a - w || t > a + w ? 0 : t < a ? 1 - ((a - t) / w) ** 2 : 1 - ease(t, a, a + w);
      });
      const push = Math.max(...dips),
        grind = ease(t, 1.3, 1.34) * (1 - ease(t, 1.56, 1.62)),
        flat = ease(t, 0.2, 0.44) * (1 - ease(t, 1.62, 1.95));
      const up = OVER[1] + 0.42 - Math.max(push, grind) * 0.34;
      if (t < 1.62) {
        toy.x = HOME[0] + (OVER[0] - HOME[0]) * go;
        toy.y = HOME[1] + (up - HOME[1]) * go + toss(t, 0.08, 0.4) * 0.35;
        toy.z = HOME[2] + (OVER[2] - HOME[2]) * go;
      } else {
        toy.x = OVER[0] + (HOME[0] - OVER[0]) * away;
        toy.y =
          OVER[1] +
          0.08 +
          (HOME[1] - OVER[1] - 0.08) * away * away +
          toss(away, 0, 1) * 0.42 +
          Math.abs(wobble(t, 2.04, 17, 6)) * 0.12;
        toy.z = OVER[2] + (HOME[2] - OVER[2]) * away;
      }
      // Lies flat to go in, turns a bit each time, then rolls off.
      toy.rx = -flat * (Math.PI / 2);
      const twist = ease(t, 0.62, 0.76) * 0.42 + ease(t, 0.98, 1.12) * 0.42;
      lean.rz =
        (t < 1.62 ? twist + (t < 0 ? 0 : Math.sin(t * 52)) * grind * 0.16 : twist * (1 - away)) -
        (t < 1.62 ? 0 : ease(t, 1.62, 2.1) * ((Math.PI * 4) / 5) * 2) +
        wobble(t, 2.1, 12, 4) * 0.16;
      const bump = HITS.reduce((q, a, i) => q + wobble(t, a, 30, 10) * (i === 2 ? 1.4 : 1), 0);
      squash(chest, -bump * 0.035 - grind * 0.03);
      chest.rz = t < 0 ? 0 : Math.sin(t * 52) * grind * 0.012;
      toy.sy = 1 - wobble(t, 2.04, 20, 8) * 0.1;
    };
  },
  sound(s) {
    s.hiss(900, 0.14, 0.05, 0.12, 1700, 0.03);
    HITS.forEach((a, i) => {
      s.tone(260 + i * 20, 170, 0.05, 0.17 + i * 0.03, a, "triangle");
      s.tone(840, 640, 0.025, 0.07, a, "triangle");
    });
    for (let a = 1.35; a < 1.58; a += 0.055) s.hiss(1300, 0.03, 0.06, a, 800);
    s.tone(340, 620, 0.1, 0.06, 1.62, "sine", 0.01);
    for (const [a, v] of [
      [2.04, 0.15],
      [2.22, 0.07],
      [2.38, 0.035],
    ])
      s.tone(300, 200, 0.05, v, a, "triangle");
  },
};
