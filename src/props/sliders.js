import { add, group, cyl, plate, tube, paint, ease, spring, wobble } from "../engine.js";
import { slab } from "../parts.js";

export const sliders = {
  name: "sliders",
  title: "Sliders",
  use: "Customized",
  action: "The knobs slide to new places.",
  yaw: -0.3,
  length: 2.7,
  hold: 0.85,
  make(root) {
    const all = group(root, 0, 0.92),
      white = paint("#fffdf7", 0.45),
      track = paint("#d6deee", 0.5),
      cap = paint("#ffffff", 0.38);
    add(all, plate(slab(1.94, 1.76, 0.24), 0.18, { bevel: 0.055 }), white);
    const rows = [
      ["#ff6f91", 0.5, 0.3, -0.42],
      ["#2f8bff", 0, -0.32, 0.4],
      ["#ffb52e", -0.5, 0.1, -0.2],
    ].map(([c, y, a, b]) => {
      const m = paint(c, 0.38);
      add(
        all,
        tube(
          [
            [-0.66, y, 0.1],
            [0.66, y, 0.1],
          ],
          0.062,
          14,
        ),
        track,
      );
      const fill = group(all, -0.66, y, 0.115);
      add(
        fill,
        tube(
          [
            [0, 0, 0],
            [1, 0, 0],
          ],
          0.066,
          14,
        ),
        m,
      );
      const k = group(all, a, y, 0.17);
      add(k, cyl(0.19, 0.19, 0.16, 0.06), m).rx = Math.PI / 2;
      add(k, cyl(0.09, 0.09, 0.06, 0.025), cap, 0, 0, 0.08).rx = Math.PI / 2;
      return { fill, k, a, b };
    });
    return (t) => {
      const calm = 1 - ease(t, 2.1, 2.65);
      rows.forEach((r, i) => {
        const s = 0.06 + i * 0.16,
          go = t < s ? 0 : spring(t, s, 11, 7),
          h = 1.25 + i * 0.14,
          back = t < h ? 0 : 1 + (spring(t, h, 11, 7) - 1) * calm,
          x = r.a + (r.b - r.a) * (go * (t < h ? 1 : 1 - back));
        r.k.x = x;
        r.fill.sx = Math.max(0.05, x + 0.66);
        const p =
          ease(t, s, s + 0.08) * (1 - ease(t, s + 0.3, s + 0.45)) +
          ease(t, h, h + 0.08) * (1 - ease(t, h + 0.3, h + 0.45));
        r.k.sx = r.k.sy = 1 + p * 0.14;
      });
      all.rz = 0;
    };
  },
  sound(s) {
    [0, 1, 2].forEach((i) => {
      s.hiss(1300, 0.14, 0.035, 0.07 + i * 0.16, 2100, 0.03);
      s.tone(520 + i * 130, 480 + i * 130, 0.05, 0.12, 0.22 + i * 0.16, "triangle");
      s.hiss(2000, 0.14, 0.03, 1.27 + i * 0.14, 1200, 0.03);
      s.tone(780 - i * 130, 740 - i * 130, 0.05, 0.1, 1.42 + i * 0.14, "triangle");
    });
  },
};
