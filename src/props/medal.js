import { add, group, box, cyl, plate, paint, metal, ease, wobble } from "../engine.js";
import { arc, puff, star } from "../parts.js";

export const medal = {
  name: "medal",
  title: "Medal",
  use: "Badge earned",
  action: "Spins on its ribbon.",
  yaw: -0.25,
  length: 2.4,
  hold: 0.9,
  make(root) {
    const pin = group(root, 0, 2.08),
      blue = paint("#3d86f7", 0.45),
      white = paint("#fff8ea", 0.5),
      gold = metal("#ffbf3c", 0.26, 0.5),
      light = paint("#ffdc74", 0.35),
      swing = group(pin);
    // The ribbon stops above the medal, so the medal can turn freely below it.
    for (const g of [-1, 1]) {
      const r = group(swing, g * 0.2, -0.32, g * 0.035);
      r.rz = -g * 0.5;
      add(
        r,
        plate(
          [
            [-0.17, -0.4, 0.02],
            [0.17, -0.4, 0.02],
            [0.17, 0.4, 0.03],
            [-0.17, 0.4, 0.03],
          ],
          0.06,
          { bevel: 0.02 },
        ),
        blue,
      );
      add(
        r,
        plate(
          [
            [-0.05, -0.4, 0.01],
            [0.05, -0.4, 0.01],
            [0.05, 0.4, 0.01],
            [-0.05, 0.4, 0.01],
          ],
          0.08,
          { bevel: 0.01 },
        ),
        white,
      );
    }
    add(swing, box(0.36, 0.13, 0.2, 0.05), gold, 0, -0.68);
    const disc = group(swing, 0, -0.8);
    add(disc, arc(0.07, 0.026), gold);
    const edge = Array.from({ length: 96 }, (_, i) => {
        const a = (i / 96) * Math.PI * 2,
          r = 0.575 + Math.cos(a * 12) * 0.028;
        return [Math.cos(a) * r, Math.sin(a) * r];
      }),
      face = group(disc, 0, -0.63);
    add(face, plate(edge, 0.2, { bevel: 0.05 }), gold);
    for (const g of [-1, 1]) {
      add(face, cyl(0.45, 0.45, 0.04, 0.015), light, 0, 0, g * 0.1).rx = Math.PI / 2;
      add(face, puff(star(0.33, 0.52, 0.16), 0.16), white, 0, 0, g * 0.12).ry = g < 0 ? Math.PI : 0;
    }
    return (t) => {
      const calm = 1 - ease(t, 1.5, 2.35);
      disc.ry = ease(t, 0.04, 0.95) * Math.PI * 4 + wobble(t, 0.95, 9, 3) * 0.25 * calm;
      swing.rz = wobble(t, 0.04, 5.6, 1.9) * 0.13 * calm;
      swing.rx = wobble(t, 0.04, 7, 2.4) * 0.05 * calm;
    };
  },
  sound(s) {
    s.hiss(800, 0.6, 0.035, 0.06, 2600, 0.16);
    [880, 1109, 1319, 1760].forEach((n, i) =>
      s.tone(n, n, i > 2 ? 0.6 : 0.12, 0.07, 0.55 + i * 0.12),
    );
  },
};
