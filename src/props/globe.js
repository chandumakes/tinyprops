import { add, group, ball, cyl, lathe, paint, metal, ease, wobble } from "../engine.js";
import { arc } from "../parts.js";

export const globe = {
  name: "globe",
  title: "Globe",
  use: "Language",
  action: "One flick and it spins twice.",
  yaw: 0.3,
  length: 2.8,
  hold: 1.1,
  make(root) {
    const gold = metal("#ffb83c", 0.24, 0.6),
      sea = paint("#3f8ff0", 0.3),
      land = paint("#4cb86a", 0.5);
    add(
      root,
      lathe([
        [0, 0],
        [0.52, 0, 0.04],
        [0.5, 0.1, 0.05],
        [0.14, 0.16, 0.08],
        [0.085, 0.3],
      ]),
      gold,
    );
    const frame = group(root, 0, 1.12);
    frame.rz = -0.38;
    const ring = add(frame, arc(0.83, 0.05, 0.22, 0.78), gold);
    ring.z = 0;
    for (const y of [-0.77, 0.77]) add(frame, cyl(0.05, 0.05, 0.14, 0.02), gold, 0, y);
    const ballg = group(frame);
    add(ballg, ball(0.7), sea);
    // Each bit of land is a big ball that pokes out of the sea by a hair.
    for (const [lon, lat, r] of [
      [0, 0.5, 0.3],
      [0.3, 0.72, 0.22],
      [-0.32, 0.62, 0.24],
      [0.14, 0.12, 0.24],
      [0.2, -0.24, 0.19],
      [0.24, -0.5, 0.12],
      [1.75, 0.42, 0.24],
      [2.1, 0.62, 0.3],
      [2.55, 0.5, 0.28],
      [2.3, 0.2, 0.17],
      [2.95, -0.42, 0.19],
      [3.2, -0.38, 0.14],
      [3.9, 0.56, 0.26],
      [4.35, 0.62, 0.22],
      [4.55, 0.28, 0.17],
      [4.85, -0.1, 0.24],
      [4.95, -0.42, 0.16],
    ]) {
      const d = Math.sqrt(0.7 * 0.7 - r * r) * 0.99,
        q = Math.sqrt((0.722 - d) ** 2 + 0),
        o = add(
          ballg,
          ball(1),
          land,
          Math.cos(lat) * Math.sin(lon) * d,
          Math.sin(lat) * d,
          Math.cos(lat) * Math.cos(lon) * d,
        );
      o.rx = 0;
      const h = group(ballg);
      h.ry = lon;
      const g = group(h);
      g.rx = -lat;
      ballg.kids.splice(ballg.kids.indexOf(o), 1);
      o.x = o.y = 0;
      o.z = d;
      o.sx = o.sy = r * 1.08;
      o.sz = q;
      g.kids.push(o);
    }
    return (t) => {
      const k = t < 0 ? 0 : 1 - (1 - Math.min(1, Math.max(0, (t - 0.08) / 2.4))) ** 3;
      ballg.ry = k * Math.PI * 4 - 0.16 * ease(t, 0, 0.08) * (1 - ease(t, 0.1, 0.3));
      frame.rz = -0.38 + wobble(t, 0.1, 11, 3) * 0.05;
    };
  },
  sound(s) {
    s.hiss(1400, 0.22, 0.1, 0.08, 2600);
    [0, 0.11, 0.23, 0.37, 0.54, 0.75, 1.02, 1.4].forEach((a, i) =>
      s.tone(1500 - i * 60, 1100 - i * 50, 0.025, 0.07 - i * 0.005, 0.12 + a, "square"),
    );
  },
};
