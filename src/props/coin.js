import { add, group, cyl, metal, paint, clamp, ease, toss, wobble } from "../engine.js";
import { arc, figure } from "../parts.js";

export const coin = {
  name: "coin",
  title: "Coin",
  use: "Cashback",
  action: "Flips up and lands on its edge.",
  yaw: -0.3,
  length: 2.2,
  hold: 0.5,
  make(root) {
    const all = group(root, 0, 0.84),
      g = group(all),
      gold = metal("#ffbe3a", 0.26, 0.5),
      light = paint("#ffd968", 0.35);
    add(g, cyl(0.82, 0.82, 0.2, 0.05), gold).rx = Math.PI / 2;
    for (const s of [-1, 1]) {
      const f = group(g, 0, 0, s * 0.1);
      f.ry = s < 0 ? Math.PI : 0;
      add(f, arc(0.67, 0.04), light);
      figure(f, "$", 0.07, light);
    }
    return (t) => {
      const calm = 1 - ease(t, 1.4, 2.15),
        f = clamp((t - 0.1) / 0.78),
        dip = t < 0.1 ? clamp(t / 0.1) : 0;
      all.y =
        0.84 + toss(t, 0.1, 0.88) * 0.85 + Math.abs(wobble(t, 0.88, 15, 6)) * 0.14 - dip * 0.04;
      g.rx = -f * Math.PI * 4;
      all.sy = 1 - dip * 0.05;
      g.ry = wobble(t, 0.88, 9, 2.6) * 0.7 * calm;
      g.rz = wobble(t, 0.88, 11, 3) * 0.1 * calm;
    };
  },
  sound(s) {
    s.tone(2100, 2350, 0.5, 0.09, 0.08, "sine");
    s.tone(3150, 3400, 0.3, 0.04, 0.08, "sine");
    s.tone(1500, 1450, 0.09, 0.12, 0.88, "triangle");
    s.tone(1800, 1780, 0.3, 0.05, 1.08, "sine");
  },
};
