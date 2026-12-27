import { add, group, cyl, paint, clamp, ease, squash, wobble } from "../engine.js";
import { arc, pen, TICK } from "../parts.js";

export const check = {
  name: "check",
  title: "Tick",
  use: "Done",
  action: "The tick draws itself.",
  yaw: -0.3,
  length: 1.9,
  hold: 0.75,
  make(root) {
    const all = group(root, 0, 0.92),
      green = paint("#2ec868", 0.34),
      rim = paint("#7be59d", 0.36),
      white = paint("#ffffff", 0.4);
    add(all, cyl(0.86, 0.86, 0.3, 0.1), green).rx = Math.PI / 2;
    add(all, arc(0.72, 0.045), rim, 0, 0, 0.15);
    const mark = group(all, -0.01, -0.02, 0.18);
    mark.sx = mark.sy = 1.12;
    const tick = pen(mark, TICK, 0.105, white);
    return (t) => {
      const press = ease(t, 0, 0.16) * (1 - ease(t, 0.3, 0.42)),
        calm = 1 - ease(t, 1.4, 1.85),
        pop = wobble(t, 0.36, 14, 5) * calm;
      tick(t < 0 ? 1 : t < 0.22 ? 1 - ease(t, 0, 0.16) : clamp((t - 0.3) / 0.28));
      const s = 1 - press * 0.12 + pop * 0.13;
      all.sx = all.sy = s;
      all.sz = 1 - press * 0.2;
      all.rz = -press * 0.12 + wobble(t, 0.4, 11, 4.5) * 0.1 * calm;
      all.y = 0.92 + Math.max(0, wobble(t, 0.52, 11, 5)) * 0.12 * calm;
    };
  },
  sound(s) {
    s.tone(420, 300, 0.06, 0.08, 0.02, "triangle");
    s.hiss(2600, 0.16, 0.035, 0.3, 4200, 0.03);
    s.tone(988, 988, 0.09, 0.1, 0.42, "triangle");
    s.tone(1480, 1480, 0.36, 0.1, 0.54, "triangle");
  },
};
