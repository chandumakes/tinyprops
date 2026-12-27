import { add, group, box, ball, plate, tube, paint, ink, steel, ease, wobble } from "../engine.js";
import { arc } from "../parts.js";

export const badge = {
  name: "badge",
  title: "Name badge",
  use: "Profile",
  action: "Turns round to show a new face.",
  yaw: 0.25,
  length: 2.2,
  hold: 0.9,
  make(root) {
    const pin = group(root, 0, 2.05),
      swing = group(pin),
      strap = paint("#ff6a52", 0.5),
      white = paint("#fffdf8", 0.45),
      blue = paint("#4d8ef7", 0.42),
      grey = paint("#cfd6e4", 0.55),
      face = paint("#ffcf4a", 0.4);
    for (const g of [-1, 1])
      add(
        swing,
        tube(
          [
            [g * 0.34, 0, 0],
            [0, -0.42, 0],
          ],
          0.045,
          14,
        ),
        strap,
      );
    add(swing, box(0.2, 0.16, 0.1, 0.04), steel, 0, -0.45);
    const card = group(swing, 0, -1.2);
    add(
      card,
      plate(
        [
          [-0.62, -0.76, 0.14],
          [0.62, -0.76, 0.14],
          [0.62, 0.72, 0.14],
          [-0.62, 0.72, 0.14],
        ],
        0.12,
        { bevel: 0.03 },
      ),
      white,
    );
    for (const s of [-1, 1]) {
      const f = group(card, 0, 0, 0);
      f.ry = s < 0 ? Math.PI : 0;
      const head = group(f, 0, 0.16, 0.06);
      add(head, ball(0.38), s > 0 ? blue : paint("#ff8fb0", 0.42)).sz = 0.12;
      const g = group(head, 0, 0, 0.05);
      add(g, ball(0.27), face).sz = 0.4;
      for (const e of [-1, 1]) add(g, ball(0.034, 1.4, 12), ink, e * 0.09, 0.04, 0.105);
      add(g, arc(0.12, 0.018, 0.6, 0.9), ink, 0, 0.01, 0.1);
      add(f, box(0.74, 0.1, 0.03, 0.04), blue, 0, -0.4, 0.06);
      add(f, box(0.46, 0.08, 0.03, 0.035), grey, 0, -0.57, 0.06);
    }
    return (t) => {
      card.ry = ease(t, 0.06, 0.8) * Math.PI * 2 + wobble(t, 0.8, 9, 3.2) * 0.3;
      swing.rz = wobble(t, 0.06, 6, 2.1) * 0.13;
      swing.rx = wobble(t, 0.06, 7, 2.6) * 0.06;
    };
  },
  sound(s) {
    s.hiss(1300, 0.3, 0.05, 0.08, 2600, 0.08);
    s.tone(1500, 1000, 0.04, 0.07, 0.6, "square");
    s.tone(880, 1175, 0.12, 0.08, 0.82, "triangle", 0.01);
    s.tone(1175, 1175, 0.22, 0.05, 0.95);
  },
};
