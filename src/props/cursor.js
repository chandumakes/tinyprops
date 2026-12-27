import { add, group, box, plate, paint, clamp, ease, wobble } from "../engine.js";
import { slab } from "../parts.js";

export const cursor = {
  name: "cursor",
  title: "Cursor",
  use: "Click here",
  action: "Presses the button.",
  yaw: -0.3,
  length: 2,
  hold: 0.6,
  make(root) {
    const all = group(root, 0, 1.02),
      blue = paint("#2f7bff", 0.36),
      side = paint("#1f58d8", 0.42),
      white = paint("#ffffff", 0.42),
      navy = paint("#474c78", 0.4);
    add(all, plate(slab(2.1, 0.92, 0.4), 0.2, { bevel: 0.06 }), side, 0, 0.2, -0.12);
    const pad = group(all, 0, 0.2, 0.06);
    add(pad, plate(slab(2, 0.82, 0.36), 0.26, { bevel: 0.08 }), blue);
    add(pad, box(0.98, 0.15, 0.05, 0.022), white, -0.18, 0.04, 0.13);
    // The arrow's tip is at 0, 0.
    const hand = group(all, 0.3, 0.08, 0.34),
      arrow = [
        [0, 0],
        [0, -1.02],
        [0.24, -0.8],
        [0.42, -1.16],
        [0.62, -1.06],
        [0.45, -0.72],
        [0.76, -0.7],
      ];
    add(
      hand,
      plate(
        arrow.map(([x, y]) => [x, y, 0.05]),
        0.14,
        { bevel: 0.04, ears: true },
      ),
      navy,
    );
    const big = arrow.map(([x, y]) => [
      (x - 0.27) * 1.24 + 0.27 - 0.02,
      (y + 0.66) * 1.17 - 0.66 + 0.02,
      0.09,
    ]);
    add(hand, plate(big, 0.1, { bevel: 0.035, ears: true }), white, 0, 0, -0.045);
    return (t) => {
      const lift = ease(t, 0, 0.2),
        k = clamp((t - 0.28) / 0.12),
        back = ease(t, 0.46, 0.66),
        calm = 1 - ease(t, 1.4, 1.95),
        press = k * k * (1 - back),
        up = lift * (1 - k * k);
      hand.x = 0.3 + up * 0.16;
      hand.y = 0.08 - up * 0.14;
      hand.z = 0.34 + up * 0.24 - press * 0.1;
      hand.rz = up * -0.1;
      hand.sx = hand.sy = 1 - press * 0.08 + wobble(t, 0.5, 14, 6) * 0.05 * calm;
      pad.z = 0.06 - press * 0.13;
      pad.sx = pad.sy = 1 - press * 0.03;
      const p = wobble(t, 0.62, 13, 5) * calm;
      all.sx = 1 + p * 0.05;
      all.sy = 1 + p * 0.05;
    };
  },
  sound(s) {
    s.tone(620, 420, 0.035, 0.2, 0.39, "square");
    s.hiss(3000, 0.03, 0.1, 0.39, 1500, 0.002);
    s.tone(820, 620, 0.03, 0.12, 0.52, "square");
    s.tone(1319, 1319, 0.28, 0.05, 0.68);
  },
};
