import { add, group, paint, ease, clamp, squash, wobble } from "../engine.js";
import { puff, heart as outline } from "../parts.js";

export const heart = {
  name: "heart",
  title: "Heart",
  use: "Liked",
  action: "Two beats, and a few small ones float off.",
  yaw: -0.3,
  length: 2.2,
  hold: 0.5,
  make(root) {
    const all = group(root, 0, 1.02),
      red = paint("#ee4058", 0.25),
      pink = paint("#ff8fa6", 0.3);
    add(all, puff(outline(0.96), 0.72, 3), red);
    const small = [
      [-0.95, 0.2, 0],
      [0.98, 0.1, 0.16],
      [0.25, 0.4, 0.3],
    ].map(([x, z, at]) => {
      const o = add(root, puff(outline(0.17), 0.15, 3), pink, x, 0, z);
      o.at = at;
      o.from = x;
      o.noShadow = true;
      return o;
    });
    return (t) => {
      const beat = (a) => (t < a ? 0 : Math.sin(clamp((t - a) / 0.3) * Math.PI) ** 1.4);
      const k = 1 + beat(0.02) * 0.1 + beat(0.34) * 0.2 + wobble(t, 0.64, 20, 7) * 0.06;
      all.sx = all.sy = k;
      all.sz = k * 1.05;
      all.y = 1.02 + (k - 1) * 0.85;
      small.forEach((o, i) => {
        const f = (t - 0.42 - o.at) / 1.15;
        o.show = f > 0 && f < 1;
        o.y = 1.35 + f * 1.15;
        o.x = o.from * (0.72 + 0.28 * f) + Math.sin(f * 6 + i) * 0.08;
        o.rz = Math.sin(f * 7 + i) * 0.25;
        o.sx =
          o.sy =
          o.sz =
            Math.max(0.001, ease(f, 0, 0.2) * (1 - ease(f, 0.72, 1)) * (1 - i * 0.12));
      });
    };
  },
  sound(s) {
    s.tone(110, 62, 0.14, 0.3, 0.06);
    s.tone(130, 62, 0.2, 0.36, 0.38);
    s.tone(1100, 1500, 0.1, 0.05, 0.55);
    s.tone(1300, 1800, 0.1, 0.04, 0.75);
  },
};
