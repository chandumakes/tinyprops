import { add, group, ball, tube, paint, ease, squash, wobble } from "../engine.js";
import { arc, curve } from "../parts.js";

export const at = {
  name: "at",
  title: "At sign",
  use: "Mentioned",
  action: "An a grows its loop and hops.",
  yaw: -0.3,
  length: 2.2,
  hold: 1,
  make(root) {
    const all = group(root),
      c = group(all, 0, 1),
      violet = paint("#8b63ff", 0.35),
      R = 0.8,
      ring = add(c, arc(0.31, 0.135), violet);
    const round = Array.from({ length: 15 }, (_, i) => {
        const a = (-0.02 + (i / 14) * 0.87) * Math.PI * 2;
        return [Math.cos(a) * R, Math.sin(a) * R, 0];
      }),
      line = curve(
        [
          [0.33, 0.33, 0],
          [0.33, 0.05, 0],
          [0.35, -0.2, 0],
          [0.52, -0.33, 0],
          [0.72, -0.24, 0],
          ...round,
        ],
        7,
      ),
      tail = add(c, tube(line, 0.135, 20), violet),
      tip = add(c, ball(0.135), violet);
    return (t) => {
      const back = ease(t, 0, 0.28),
        out = ease(t, 0.36, 0.95);
      const k = t < 0 ? 1 : t < 0.36 ? 1 - back : out,
        f = 9 + (line.length - 10) * k,
        i = Math.min(line.length - 2, Math.floor(f));
      tail.drawn = k >= 1 ? 1 : (f + 5) / (line.length + 9);
      [tip.x, tip.y] = line[i].map((v, j) => v + (line[i + 1][j] - v) * (f - i));
      tip.show = k < 1;
      const calm = 1 - ease(t, 1.6, 2.15),
        pop = wobble(t, 0.95, 14, 5) * calm;
      squash(all, pop * 0.16);
      all.y = Math.max(0, pop) * 0.2;
      const s = 1 + ease(t, 0.05, 0.28) * (1 - ease(t, 0.36, 0.7)) * 0.16;
      ring.sx = ring.sy = s;
      c.rz = -ease(t, 0.36, 0.7) * (1 - ease(t, 0.7, 1)) * 0.14;
    };
  },
  sound(s) {
    s.tone(620, 380, 0.2, 0.05, 0.02, "sine", 0.03);
    s.tone(360, 980, 0.56, 0.06, 0.36, "sine", 0.06);
    s.tone(1319, 1319, 0.1, 0.09, 0.96, "triangle");
    s.tone(1760, 1760, 0.3, 0.07, 1.06, "triangle");
  },
};
