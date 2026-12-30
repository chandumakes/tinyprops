import {
  add,
  group,
  box,
  cyl,
  lathe,
  plate,
  paint,
  metal,
  brass,
  clamp,
  ease,
  squash,
  toss,
  wobble,
} from "../engine.js";
import { arc, slab } from "../parts.js";

const PRESS = [0.2, 0.62];
export const doorbell = {
  name: "doorbell",
  title: "Doorbell",
  use: "Access requested",
  action: "Ding dong. The little door behind it opens a crack.",
  yaw: -0.4,
  length: 2.9,
  hold: 1.5,
  make(root, light) {
    const all = group(root),
      coral = paint("#ff6f61", 0.34),
      cream = paint("#8fc4ff", 0.45),
      frame = paint("#ffffff", 0.4),
      inner = paint("#ffd98a", 0.7),
      step = paint("#c9bdb0", 0.7),
      mat = paint("#6a8f5b", 0.85),
      glowing = paint("#ffd15c", 0.35);
    // A door in its frame, on a step.
    add(all, box(1.86, 0.12, 0.9, 0.05), step, 0, 0.06, 0.06);
    add(all, box(0.72, 0.03, 0.34, 0.012), mat, -0.26, 0.13, 0.3);
    const wall = group(all, 0, 0.1, -0.12);
    add(wall, box(1.7, 1.78, 0.14, 0.07), cream, 0, 0.88, -0.06);
    const arch = [
      [-0.46, 0, 0.01],
      [0.46, 0, 0.01],
      [0.46, 1.5, 0.44],
      [-0.46, 1.5, 0.44],
    ];
    const trim = add(wall, plate(arch, 0.12, { wall: 0.085, bevel: 0.03 }), frame, -0.26, 0, 0.05);
    trim.sz = 1.1;
    const small = arch.map(([x, y, r]) => [
      x * 0.82,
      y ? y - 0.085 : 0.02,
      Math.max(0.01, r - 0.07),
    ]);
    const warm = add(wall, plate(small, 0.02, { bevel: 0.004 }), inner, -0.26, 0, 0.015);
    warm.noShadow = true;
    const door = group(wall, -0.26 - 0.375, 0, 0.055);
    add(door, plate(small, 0.055, { bevel: 0.014 }), coral, 0.375, 0, 0);
    for (const [y, h] of [
      [0.36, 0.42],
      [0.95, 0.5],
    ])
      add(
        door,
        plate(slab(0.46, h, 0.08), 0.03, { bevel: 0.012 }),
        paint("#ff8a7c", 0.36),
        0.375,
        y,
        0.022,
      );
    const knob = group(door, 0.66, 0.68, 0.06);
    add(
      knob,
      lathe([
        [0, -0.03],
        [0.028, -0.03],
        [0.028, 0.02],
        [0.055, 0.045, 0.025],
        [0.05, 0.085, 0.03],
        [0, 0.092],
      ]),
      brass,
    ).rx = Math.PI / 2;
    // The bell, much too big, so nobody can miss it.
    const plateAt = group(wall, 0.53, 0.86, 0.02);
    add(
      plateAt,
      plate(slab(0.42, 0.62, 0.17), 0.09, { bevel: 0.035 }),
      metal("#d7dade", 0.28, 0.8),
      0,
      0,
      0.02,
    );
    const well = add(
      plateAt,
      cyl(0.15, 0.15, 0.04, 0.015),
      metal("#a9adb5", 0.35, 0.8),
      0,
      0,
      0.07,
    );
    well.rx = Math.PI / 2;
    const button = group(plateAt, 0, 0, 0.1);
    add(
      button,
      lathe([
        [0, -0.05],
        [0.115, -0.05, 0.01],
        [0.115, 0.035, 0.035],
        [0.06, 0.06, 0.05],
        [0, 0.064],
      ]),
      glowing,
    ).rx = Math.PI / 2;
    const waves = [0, 1, 2, 3].map((i) => {
      const g = group(plateAt, 0, 0, 0.12);
      const side = i % 2 ? 1 : -1;
      for (const r of [0.33, 0.45]) {
        const a = add(g, arc(r, 0.02, side > 0 ? -0.09 : 0.41, side > 0 ? 0.09 : 0.59), glowing);
        a.noShadow = true;
      }
      return { g, at: PRESS[i >> 1] };
    });
    return (t) => {
      const push = Math.max(
        ...PRESS.map((a) =>
          t < a - 0.08 ? 0 : t < a ? ease(t, a - 0.08, a) : 1 - ease(t, a + 0.04, a + 0.16),
        ),
      );
      button.z = 0.1 - push * 0.055;
      const ring = PRESS.reduce(
        (q, a) => q + Math.exp(-Math.max(0, t - a) * 5) * (t > a ? 1 : 0),
        0,
      );
      glowing.glow = [ring * 0.7, ring * 0.45, ring * 0.08];
      light.at = [0.53, 0.98, 0.5];
      light.power = clamp(ring) * 0.6;
      squash(plateAt, -push * 0.06);
      waves.forEach(({ g, at }) => {
        const k = clamp((t - at) / 0.42);
        g.show = k > 0.01 && k < 0.99;
        g.sx = g.sy = 0.72 + k * 0.42;
        g.sz = Math.max(0.05, toss(k, 0, 1));
      });
      // Someone looks who it is, then shuts it again.
      const open = ease(t, 1.1, 1.36) * (1 - ease(t, 2.14, 2.38));
      door.ry =
        -open * 0.78 + wobble(t, 1.36, 14, 6) * 0.07 + Math.abs(wobble(t, 2.38, 26, 9)) * -0.05;
      knob.rz = -ease(t, 0.98, 1.08) * (1 - ease(t, 1.2, 1.34)) * 0.9;
      wall.rz = wobble(t, 2.38, 26, 10) * 0.006;
    };
  },
  sound(s) {
    for (const [a, f] of [
      [PRESS[0], 988],
      [PRESS[1], 784],
    ]) {
      s.hiss(3000, 0.015, 0.05, a, 2000);
      s.tone(f, f, 0.62, 0.11, a + 0.01, "sine", 0.004);
      s.tone(f * 2, f * 2, 0.4, 0.03, a + 0.01, "sine", 0.004);
      s.tone(f * 3.01, f * 3, 0.16, 0.015, a + 0.01, "sine", 0.004);
    }
    s.tone(420, 300, 0.03, 0.08, 1.04, "triangle");
    s.tone(210, 300, 0.22, 0.02, 1.14, "sawtooth", 0.05);
    s.tone(150, 85, 0.09, 0.2, 2.38, "triangle");
    s.tone(900, 700, 0.025, 0.07, 2.4, "triangle");
  },
};
