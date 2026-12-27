import {
  add,
  group,
  box,
  cyl,
  ball,
  lathe,
  tube,
  wood,
  paint,
  steel,
  clamp,
  ease,
  squash,
  wobble,
} from "../engine.js";

export const hammer = {
  name: "hammer",
  title: "Hammer",
  use: "Under construction",
  action: "Three taps and the nail is in.",
  yaw: 0.3,
  length: 2.7,
  hold: 1.3,
  make(root) {
    const block = add(root, box(1.7, 0.44, 0.95, 0.08), wood("#e2a86b"), -0.12, 0.22),
      nail = group(root, -0.55, 0.44);
    add(nail, cyl(0.045, 0.045, 0.6, 0.01), steel, 0, -0.24);
    add(nail, cyl(0.12, 0.12, 0.05, 0.018), steel, 0, 0.06);
    const arm = group(root, 1.02, 0.44),
      g = group(arm, -1.02 - 0.55);
    add(
      arm,
      tube(
        [
          [0.12, 0.28, 0],
          [-1.3, 0.28, 0],
        ],
        0.095,
        20,
      ),
      paint("#2f7fe0"),
    );
    add(
      arm,
      tube(
        [
          [0.14, 0.28, 0],
          [-0.42, 0.28, 0],
        ],
        0.12,
        22,
      ),
      paint("#f0692a"),
    );
    add(g, cyl(0.16, 0.16, 0.34, 0.04), steel, 0, 0.17);
    add(g, cyl(0.19, 0.19, 0.12, 0.03), steel, 0, 0.06);
    add(g, box(0.34, 0.3, 0.32, 0.06), steel, 0, 0.33);
    for (const z of [-0.08, 0.08])
      add(
        g,
        tube(
          [
            [0, 0.44, z],
            [0.02, 0.6, z * 1.2],
            [0.12, 0.74, z * 1.5],
          ],
          0.055,
          12,
        ),
        steel,
      );
    const hits = [0.36, 0.8, 1.24],
      sink = (t) => hits.reduce((q, a) => q + ease(t, a - 0.015, a + 0.02), 0) / 3;
    return (t) => {
      const back = ease(t, 1.95, 2.4),
        s = sink(t) * (1 - back);
      nail.y = 0.44 + 0.3 * (1 - s);
      const rest = 0.37 - s * 0.3;
      let up = 0;
      hits.forEach((a, i) => {
        const from = i ? hits[i - 1] : 0;
        if (t > from && t < a) {
          const k = (t - from) / (a - from);
          up = k < 0.62 ? Math.sin(((k / 0.62) * Math.PI) / 2) : 1 - ((k - 0.62) / 0.38) ** 2;
        }
      });
      up +=
        Math.sin(clamp((t - 1.9) / 0.6) * Math.PI) * 0.45 +
        (t > 1.24 ? Math.max(0, wobble(t, 1.24, 14, 8)) * 0.15 : 0);
      arm.y = 0.44;
      arm.rz = -Math.asin(rest / 1.57) - up * 0.62;
      const shock = hits.reduce((q, a) => q + wobble(t, a, 30, 10), 0);
      squash(block, -shock * 0.06);
      block.y = 0.22 - shock * 0.006;
    };
  },
  sound(s) {
    [0.36, 0.8, 1.24].forEach((a, i) => {
      s.tone(1500 + i * 220, 1400 + i * 200, 0.09, 0.1, a);
      s.tone(210 + i * 25, 100, 0.08, 0.22, a, "triangle");
    });
    s.tone(300, 520, 0.12, 0.07, 2.05, "triangle");
  },
};
