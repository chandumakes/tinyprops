import { add, group, box, tube, paint, clamp, ease, wobble } from "../engine.js";
import { stroke } from "../parts.js";

export const keycap = {
  name: "keycap",
  title: "Keyboard keys",
  use: "Shortcut",
  action: "Presses command, then K.",
  yaw: -0.3,
  length: 2.1,
  hold: 0.85,
  make(root) {
    const all = group(root, 0, 0.42),
      white = paint("#fffdf7", 0.42),
      edge = paint("#d8dff0", 0.5),
      blue = paint("#2f7bff", 0.36),
      deep = paint("#1f58d8", 0.45),
      navy = paint("#474c78", 0.42),
      ivory = paint("#ffffff", 0.42);
    all.rx = 0.62;
    const key = (x, a, b) => {
        const g = group(all, x);
        add(g, box(0.98, 0.3, 0.98, 0.14), b, 0, -0.04);
        const top = group(g, 0, 0.2);
        add(top, box(0.86, 0.3, 0.86, 0.13), a);
        return [g, top];
      },
      one = key(-0.53, white, edge),
      two = key(0.53, blue, deep),
      flat = (g) => {
        const o = group(g, 0, 0.155);
        o.rx = -Math.PI / 2;
        return o;
      };
    const c = flat(one[1]),
      q = 0.1,
      r = 0.088;
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        add(
          c,
          tube(
            Array.from({ length: 28 }, (_, i) => {
              const a = (i / 27) * Math.PI * 1.5,
                from = Math.atan2(y, x) - Math.PI * 0.75;
              return [
                x * (q + r) + Math.cos(from + a) * r,
                y * (q + r) + Math.sin(from + a) * r,
                0,
              ];
            }),
            0.03,
            10,
          ),
          navy,
        );
    for (const g of [-1, 1]) {
      add(
        c,
        tube(
          [
            [-q - r, g * q, 0],
            [q + r, g * q, 0],
          ],
          0.03,
          10,
        ),
        navy,
      );
      add(
        c,
        tube(
          [
            [g * q, -q - r, 0],
            [g * q, q + r, 0],
          ],
          0.03,
          10,
        ),
        navy,
      );
    }
    const k = flat(two[1]);
    for (const l of [
      [
        [-0.13, -0.21],
        [-0.13, 0.21],
      ],
      [
        [-0.13, -0.04],
        [0.15, 0.21],
      ],
      [
        [-0.03, 0.05],
        [0.16, -0.21],
      ],
    ])
      add(k, tube(stroke(l), 0.042, 12), ivory);
    return (t) => {
      const calm = 1 - ease(t, 1.5, 2.05),
        down = (a) => ease(t, a, a + 0.08),
        up = ease(t, 0.72, 0.84);
      const p = [down(0.1) * (1 - up), down(0.46) * (1 - up)];
      [one, two].forEach(([g, top], i) => {
        top.y = 0.2 - p[i] * 0.13 + wobble(t, 0.82 + i * 0.02, 20, 7) * 0.06 * calm;
      });
      all.y = 0.42 + Math.max(0, wobble(t, 0.84, 11, 5)) * 0.12 * calm;
    };
  },
  sound(s) {
    for (const [t, f] of [
      [0.15, 330],
      [0.51, 400],
    ]) {
      s.tone(f, f * 0.55, 0.05, 0.19, t, "triangle");
      s.hiss(2600, 0.035, 0.11, t, 1200, 0.002);
    }
    s.hiss(3600, 0.03, 0.07, 0.76, 2400, 0.002);
    s.tone(988, 988, 0.09, 0.07, 0.86);
    s.tone(1480, 1480, 0.3, 0.07, 0.95);
  },
};
