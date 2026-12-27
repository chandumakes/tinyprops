import { add, group, plate, paint, clamp, ease, wobble } from "../engine.js";
import { puff, star } from "../parts.js";

export const bookmark = {
  name: "bookmark",
  title: "Bookmark",
  use: "Bookmarked",
  action: "Drops into place.",
  yaw: -0.3,
  length: 2,
  hold: 0.8,
  make(root) {
    const all = group(root, 0, 1.92),
      red = paint("#ff4f7b", 0.38),
      sun = paint("#ffd23f", 0.35);
    add(
      all,
      plate(
        [
          [-0.62, 0, 0.16],
          [-0.62, -1.84, 0.07],
          [0, -1.36, 0.08],
          [0.62, -1.84, 0.07],
          [0.62, 0, 0.16],
        ],
        0.26,
        { bevel: 0.075, ears: true },
      ),
      red,
    );
    const mark = add(all, puff(star(0.4, 0.55, 0.16), 0.2), sun, 0, -0.68, 0.14);
    return (t) => {
      const up = ease(t, 0, 0.26),
        k = clamp((t - 0.34) / 0.2),
        gone = up * (1 - k * k),
        calm = 1 - ease(t, 1.4, 1.95),
        hit = wobble(t, 0.54, 17, 5.5) * calm;
      all.y = 1.92 + gone * 0.16;
      all.sy = 1 - gone * 0.42 + hit * 0.11;
      all.sx = 1 + gone * 0.06 - hit * 0.05;
      mark.rz = ease(t, 0.4, 1.1) * -Math.PI * 0.8 * (t < 0 ? 0 : 1);
      mark.sx = mark.sy = 1 + Math.max(0, wobble(t, 0.6, 12, 4.5)) * 0.3 * calm;
      mark.sy *= 1 + gone * 0.5;
    };
  },
  sound(s) {
    s.hiss(1500, 0.16, 0.05, 0.04, 2600, 0.04);
    s.hiss(2400, 0.14, 0.08, 0.36, 900, 0.01);
    s.tone(380, 240, 0.08, 0.16, 0.53, "triangle");
    s.tone(1319, 1319, 0.1, 0.07, 0.68);
    s.tone(1760, 1760, 0.32, 0.07, 0.78);
  },
};
