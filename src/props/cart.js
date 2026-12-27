import { add, group, ball, box, cyl, plate, tube, paint, ease, wobble } from "../engine.js";
import { curve } from "../parts.js";

export const cart = {
  name: "cart",
  title: "Shopping cart",
  use: "Checkout",
  action: "Rolls off, then rolls back.",
  yaw: -0.3,
  length: 2.6,
  hold: 0.9,
  make(root) {
    const all = group(root, 0.1),
      car = group(all),
      blue = paint("#2f8bff", 0.38),
      pale = paint("#cfe5ff", 0.5),
      navy = paint("#474c78", 0.45),
      white = paint("#fffdf6", 0.45),
      P = Math.PI / 2;
    const side = plate(
      [
        [-0.62, 0.62, 0.1],
        [0.5, 0.62, 0.1],
        [0.84, 1.34, 0.08],
        [-0.84, 1.34, 0.08],
      ],
      0.78,
      { bevel: 0.07 },
    );
    add(car, side, blue);
    for (const z of [-1, 1]) {
      for (let i = 0; i < 4; i++)
        add(
          car,
          tube(
            [
              [-0.5 + i * 0.31, 0.78, z * 0.385],
              [-0.6 + i * 0.4, 1.2, z * 0.385],
            ],
            0.035,
            10,
          ),
          pale,
        );
    }
    for (const z of [-0.3, 0.3])
      add(
        car,
        tube(
          curve(
            [
              [-1.12, 1.62, z],
              [-0.94, 1.6, z],
              [-0.84, 1.34, z],
              [-0.66, 0.62, z],
              [-0.56, 0.36, z],
              [0.56, 0.36, z],
            ],
            7,
          ),
          0.05,
          12,
        ),
        navy,
      );
    add(
      car,
      tube(
        [
          [-1.12, 1.62, -0.34],
          [-1.12, 1.62, 0.34],
        ],
        0.075,
        14,
      ),
      paint("#ff6f91", 0.4),
    );
    const goods = [
      [-0.36, 1.36, 0, "#ffc22b", 0.46, 0.5],
      [0.12, 1.4, 0.06, "#ff6f91", 0.4, 0.62],
      [0.5, 1.32, -0.04, "#2ec868", 0.34, 0.42],
    ].map(([x, y, z, c, w, h]) => {
      const g = group(car, x, y, z);
      add(g, box(w, h, 0.42, 0.07), paint(c, 0.42));
      return [g, y];
    });
    const wheels = [
      [-0.46, 0.3],
      [0.46, 0.3],
      [-0.46, -0.3],
      [0.46, -0.3],
    ].map(([x, z]) => {
      const w = group(car, x, 0.17, z);
      add(w, cyl(0.17, 0.17, 0.12, 0.04), navy).rx = P;
      add(w, cyl(0.07, 0.07, 0.14, 0.02), white).rx = P;
      add(w, ball(0.026), white, 0.11, 0, 0.06 * Math.sign(z));
      return w;
    });
    return (t) => {
      const calm = 1 - ease(t, 1.9, 2.5),
        go = ease(t, 0.1, 0.6),
        home = ease(t, 0.85, 1.45),
        lean = ease(t, 0, 0.12) * (1 - ease(t, 0.14, 0.3)),
        x = (go - home) * 0.42 - lean * 0.06;
      all.x = 0.1 + x;
      wheels.forEach((w) => (w.rz = -x / 0.17));
      car.rz =
        lean * 0.05 - wobble(t, 0.5, 13, 5) * 0.05 * calm + wobble(t, 1.42, 13, 5) * 0.05 * calm;
      car.y = 0;
      goods.forEach(([g, y], i) => {
        g.y =
          y +
          (Math.max(0, wobble(t, 0.52 + i * 0.03, 15, 6)) +
            Math.max(0, wobble(t, 1.42 + i * 0.03, 15, 6))) *
            0.13 *
            calm;
        g.rz = wobble(t, 1.4, 11, 5) * (i - 1) * 0.1 * calm;
      });
    };
  },
  sound(s) {
    for (let i = 0; i < 6; i++) s.hiss(1500, 0.035, 0.07, 0.12 + i * 0.075, 900, 0.004);
    s.tone(300, 190, 0.07, 0.12, 0.56, "triangle");
    for (let i = 0; i < 6; i++) s.hiss(1300, 0.035, 0.06, 0.88 + i * 0.085, 800, 0.004);
    s.tone(330, 210, 0.08, 0.13, 1.42, "triangle");
    s.tone(1319, 1319, 0.26, 0.06, 1.54);
  },
};
