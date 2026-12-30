import { add, group, ball, cyl, plate, paint, clamp, ease, squash, wobble } from "../engine.js";
import { taper } from "../parts.js";

const triangle = (w, low, high, r) => [
  [-w, low, r],
  [w, low, r],
  [0, high, r],
];

export const warning = {
  name: "warning",
  title: "Warning sign",
  use: "Warning",
  action: "Jumps, rattles and flashes its lamp.",
  yaw: -0.25,
  length: 2.2,
  hold: 0.34,
  make(root, light) {
    const all = group(root),
      navy = paint("#3a3d63", 0.4),
      sun = paint("#ffb703", 0.34),
      lens = paint("#ff6a1a", 0.22);
    // Yellow with a dark band around it, as on the road.
    add(all, plate(triangle(1.06, 0, 1.72, 0.26), 0.3, { bevel: 0.09 }), sun);
    add(all, plate(triangle(0.83, 0.13, 1.45, 0.18), 0.05, { bevel: 0.02 }), navy, 0, 0, 0.15);
    add(all, plate(triangle(0.71, 0.2, 1.33, 0.13), 0.05, { bevel: 0.02 }), sun, 0, 0, 0.18);
    const mark = group(all, 0, 0.36, 0.23);
    mark.sx = mark.sy = 0.86;
    add(
      mark,
      taper(
        [
          [0, 0.3, 0.075],
          [0, 0.42, 0.09],
          [0, 0.72, 0.12],
        ],
        20,
      ),
      navy,
    );
    add(mark, ball(0.077), navy, 0, 0.3);
    add(mark, ball(0.122), navy, 0, 0.72);
    add(mark, ball(0.115), navy, 0, 0.05);
    const lamp = group(all, 0, 1.4);
    add(lamp, cyl(0.17, 0.2, 0.12, 0.03), navy, 0, 0.04);
    add(lamp, ball(0.17), lens, 0, 0.14).sy = 1.15;
    return (t) => {
      const dip = ease(t, 0, 0.12) * (1 - ease(t, 0.12, 0.2)),
        calm = 1 - ease(t, 1.6, 2.15),
        hop = t > 0.14 && t < 0.52 ? Math.sin(((t - 0.14) / 0.38) * Math.PI) : 0,
        land = wobble(t, 0.52, 17, 6) * calm,
        // Three flashes, each quick to light and slower to go out.
        since = t > 0.2 && t < 1.7 ? (t - 0.2) % 0.5 : 1,
        on = clamp(since / 0.05) * (1 - ease(since, 0.12, 0.42));
      all.y = hop * 0.26;
      squash(all, -dip * 0.1 + hop * 0.05 - land * 0.09);
      all.rz =
        t < 0 ? 0 : Math.sin(t * 38) * 0.075 * ease(t, 0.14, 0.22) * (1 - ease(t, 0.45, 0.95));
      mark.y = 0.36 + Math.max(0, wobble(t, 0.5, 14, 5)) * 0.08 * calm;
      lens.glow = [on * 0.9, on * 0.4, on * 0.06];
      light.at = [0, 1.65 + all.y, 0.45];
      light.c = [1, 0.42, 0.08];
      light.power = on * 0.35;
    };
  },
  sound(s) {
    s.tone(740, 740, 0.1, 0.13, 0.2, "triangle");
    s.tone(200, 120, 0.09, 0.12, 0.52, "triangle");
    s.tone(740, 740, 0.1, 0.12, 0.7, "triangle");
    s.tone(587, 587, 0.3, 0.1, 1.2, "triangle");
  },
};
