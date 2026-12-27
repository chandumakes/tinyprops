import { add, group, plate, paint, ease, spring, wobble } from "../engine.js";
import { pen, puff, stroke } from "../parts.js";

export const burst = {
  name: "burst",
  title: "New sticker",
  use: "What’s new",
  action: "Spins round and pops.",
  yaw: -0.25,
  length: 2.2,
  hold: 1,
  make(root) {
    const all = group(root, 0, 0.98),
      pink = paint("#ff5fa2", 0.36),
      light = paint("#ff9cc6", 0.42),
      white = paint("#ffffff", 0.42),
      rim = Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2,
          r = i % 2 ? 0.82 : 0.98;
        return [Math.cos(a) * r, Math.sin(a) * r, i % 2 ? 0.05 : 0.08];
      }),
      back = add(all, plate(rim, 0.24, { bevel: 0.06 }), pink),
      disc = add(
        all,
        plate(
          Array.from({ length: 40 }, (_, i) => {
            const a = (i / 40) * Math.PI * 2;
            return [Math.cos(a) * 0.7, Math.sin(a) * 0.7];
          }),
          0.06,
          { bevel: 0.02 },
        ),
        light,
        0,
        0,
        0.12,
      ),
      text = group(all, 0, 0, 0.19);
    text.rz = 0.16;
    disc.show = true;
    for (const [x, l] of [
      [
        -0.4,
        [
          [
            [-0.13, -0.2],
            [-0.13, 0.2],
            [0.13, -0.2],
            [0.13, 0.2],
          ],
        ],
      ],
      [
        -0.0,
        [
          [
            [0.1, 0.2],
            [-0.09, 0.2],
            [-0.09, -0.2],
            [0.1, -0.2],
          ],
          [
            [-0.09, 0],
            [0.07, 0],
          ],
        ],
      ],
      [
        0.38,
        [
          [
            [-0.18, 0.2],
            [-0.09, -0.2],
            [0, 0.1],
            [0.09, -0.2],
            [0.18, 0.2],
          ],
        ],
      ],
    ])
      for (const p of l) pen(group(text, x), stroke(p, 0.05), 0.052, white)(1);
    return (t) => {
      const wind = ease(t, 0, 0.2) * (1 - ease(t, 0.2, 0.3)),
        k = ease(t, 0.2, 0.9),
        calm = 1 - ease(t, 1.5, 2.15),
        p = wobble(t, 0.82, 14, 5) * calm;
      back.rz = wind * 0.3 - ((k * Math.PI * 2) / 14) * 9;
      const s = 1 - ease(t, 0.02, 0.22) * (1 - ease(t, 0.3, 0.84)) * 0.16 + p * 0.15;
      all.sx = all.sy = s;
      text.rz =
        0.16 + wind * 0.2 - Math.sin(k * Math.PI) * 0.25 + wobble(t, 0.84, 11, 4.5) * 0.12 * calm;
    };
  },
  sound(s) {
    s.hiss(800, 0.6, 0.06, 0.2, 2600, 0.12);
    s.tone(420, 1050, 0.1, 0.14, 0.82, "triangle");
    [1047, 1319, 1568].forEach((n, i) => s.tone(n, n, i > 1 ? 0.38 : 0.09, 0.06, 0.96 + i * 0.08));
  },
};
