import { add, group, ball, plate, tube, paint, metal, ease, wobble } from "../engine.js";

export const scissors = {
  name: "scissors",
  title: "Scissors",
  use: "Unsubscribed",
  action: "Snip, snip.",
  yaw: -0.2,
  length: 2,
  hold: 0.95,
  make(root) {
    const all = group(root, 0, 0.98),
      steel = metal("#e6ebf3", 0.3, 0.35),
      red = paint("#ff5168", 0.36),
      OPEN = 0.36,
      half = [-1, 1].map((g) => {
        const h = group(all, 0, 0, g * 0.055);
        add(
          h,
          plate(
            [
              [g * -0.15, -0.22, 0.05],
              [g * 0.15, -0.22, 0.05],
              [g * 0.23, 0.32, 0.14],
              [g * -0.02, 1.1, 0.04],
              [g * -0.15, 0.94, 0.07],
            ],
            0.085,
            { bevel: 0.025, ears: true },
          ),
          steel,
        );
        const q = Array.from({ length: 41 }, (_, i) => {
          const a = (i / 40) * Math.PI * 2;
          return [g * 0.3 + Math.cos(a) * 0.235, -0.62 + Math.sin(a) * 0.29, 0];
        });
        add(h, tube(q, 0.095, 18), red);
        add(
          h,
          tube(
            [
              [0, -0.1, 0],
              [g * 0.13, -0.38, 0],
            ],
            0.115,
            16,
          ),
          red,
        );
        return h;
      });
    add(all, ball(0.085), paint("#ffd23f", 0.35), 0, 0.02, 0.1);
    all.rz = -0.3;
    return (t) => {
      const snip = (a, b) => ease(t, a, a + 0.09) * (1 - ease(t, b, b + 0.2)),
        wide =
          ease(t, 0, 0.18) * (1 - ease(t, 0.2, 0.29)) +
          ease(t, 0.42, 0.6) * (1 - ease(t, 0.62, 0.71)),
        k = Math.max(snip(0.2, 0.36), snip(0.62, 0.9)),
        calm = 1 - ease(t, 1.5, 1.95),
        a = OPEN + wide * 0.12 - k * (OPEN - 0.03);
      half[0].rz = -a;
      half[1].rz = a;
      all.y = 0.98 + ease(t, 0.1, 0.7) * (1 - ease(t, 1, 1.5)) * 0.1;
      all.rz = -0.3 + (wobble(t, 0.29, 16, 7) + wobble(t, 0.71, 16, 6)) * 0.06 * calm;
    };
  },
  sound(s) {
    for (const a of [0.2, 0.62]) {
      s.hiss(3800, 0.09, 0.1, a, 6200, 0.01);
      s.tone(2600, 1900, 0.04, 0.07, a + 0.085, "triangle");
      s.hiss(2400, 0.05, 0.06, a + 0.08, 1500, 0.004);
    }
    s.tone(900, 640, 0.22, 0.05, 0.95, "sine", 0.02);
  },
};
