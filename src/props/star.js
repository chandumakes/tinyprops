import { add, group, paint, ink, ball, tube, ease, clamp, squash, wobble } from "../engine.js";
import { puff, star as points } from "../parts.js";

export const star = {
  name: "star",
  title: "Star",
  use: "Rated",
  action: "Tucks in, cartwheels and smiles.",
  yaw: -0.25,
  length: 2,
  hold: 0.95,
  make(root) {
    const all = group(root, 0, 0.92),
      g = group(all),
      sun = paint("#ffbf24", 0.28),
      blush = paint("#ff8f5a", 0.5);
    add(g, puff(points(1.08, 0.56, 0.2), 0.62, 3), sun);
    for (const s of [-1, 1]) {
      add(g, ball(0.075, 1.35), ink, s * 0.19, 0.1, 0.28);
      add(g, ball(0.075, 0.6), blush, s * 0.36, -0.06, 0.24);
    }
    const grin = [];
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI * (1.15 + (i / 12) * 0.7);
      grin.push([Math.cos(a) * 0.12, -0.02 + Math.sin(a) * 0.1, 0.305]);
    }
    add(g, tube(grin, 0.024, 10), ink);
    return (t) => {
      const f = clamp((t - 0.2) / 0.7),
        air = 4 * f * (1 - f);
      all.y = 0.92 + air * 0.75;
      g.rz =
        -ease(t, 0.16, 0.95) * Math.PI * 2 +
        (t < 0 ? 0 : 0.12 * ease(t, 0, 0.15) * (1 - ease(t, 0.18, 0.3)));
      squash(
        all,
        t < 0
          ? 0
          : -0.16 * ease(t, 0, 0.15) * (1 - ease(t, 0.18, 0.28)) - wobble(t, 0.9, 24, 7) * 0.14,
      );
      all.y += (all.sy - 1) * 0.9;
    };
  },
  sound(s) {
    s.tone(360, 900, 0.22, 0.08, 0.2);
    s.tone(170, 90, 0.1, 0.18, 0.9, "triangle");
    [1047, 1319, 1568].forEach((n, i) => s.tone(n, n, i > 1 ? 0.4 : 0.1, 0.06, 0.93 + i * 0.09));
  },
};
