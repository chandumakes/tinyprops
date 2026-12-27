import { add, group, box, lathe, rubber, paint, ease, tip, squash, wobble } from "../engine.js";

export const cone = {
  name: "cone",
  title: "Traffic cone",
  use: "Error",
  action: "Gets knocked, nearly falls, stands back up.",
  yaw: 0.4,
  length: 2.4,
  hold: 0.3,
  make(root) {
    const all = group(root),
      orange = rubber("#f0692a"),
      white = paint("#f6f2ea", 0.3),
      black = rubber("#35363b"),
      r = (y) => 0.56 - (y - 0.16) * 0.275;
    add(all, box(1.64, 0.1, 1.64, 0.045), black, 0, 0.05);
    add(all, box(1.5, 0.1, 1.5, 0.045), orange, 0, 0.12);
    add(
      all,
      lathe([
        [0.66, 0.14, 0.02],
        [0.62, 0.2, 0.03],
        [r(0.26), 0.26, 0.05],
        [r(1.86), 1.86, 0.02],
        [r(1.86) + 0.025, 1.88, 0.012],
        [r(1.86) + 0.025, 1.92, 0.012],
        [0.062, 1.92, 0.012],
        [0.05, 1.6],
        [0.2, 1],
      ]),
      orange,
    );
    for (const [a, b] of [
      [0.62, 0.92],
      [1.2, 1.44],
    ])
      add(
        all,
        lathe([
          [r(a) - 0.02, a],
          [r(a) + 0.014, a, 0.01],
          [r(b) + 0.014, b, 0.01],
          [r(b) - 0.02, b],
        ]),
        white,
      );
    return (t) => {
      const a =
        t < 0
          ? 0
          : -0.62 * Math.sin((Math.min(1, t / 0.32) * Math.PI) / 2) * (t < 0.32 ? 1 : 0) +
            (t >= 0.32 ? -0.62 * Math.exp(-(t - 0.32) * 2.6) * Math.cos((t - 0.32) * 8.2) : 0);
      tip(all, a * (1 - ease(t, 1.9, 2.3)), 0.76);
      squash(all, -wobble(t, 0.5, 24, 9) * 0.03);
    };
  },
  sound(s) {
    s.tone(240, 90, 0.12, 0.22, 0, "triangle");
    [0.52, 0.9, 1.28, 1.66].forEach((at, i) =>
      s.tone(150, 80, 0.08, 0.16 / (i + 1), at, "triangle"),
    );
  },
};
