import { add, group, ball, cyl, paint, clamp, ease, wobble } from "../engine.js";
import { arc, pen, TICK } from "../parts.js";

const BITS = [
  "#ffc422",
  "#ff5c8a",
  "#3fa9ff",
  "#2ec868",
  "#ffc422",
  "#8b5cf6",
  "#ff5c8a",
  "#3fa9ff",
];

export const check = {
  name: "check",
  title: "Tick",
  use: "Done",
  action: "Flips over and draws its own tick.",
  yaw: -0.3,
  length: 2.1,
  hold: 1.06,
  make(root) {
    const all = group(root, 0, 0.94),
      bits = BITS.map((c, i) => {
        const a = ((i + 0.5) / BITS.length) * Math.PI * 2,
          b = add(all, ball(i % 2 ? 0.07 : 0.095), paint(c, 0.4), 0, 0, -0.04);
        return (k, size) => {
          b.x = Math.cos(a) * k;
          b.y = Math.max(-0.82, Math.sin(a) * k);
          b.show = size > 0.01;
          b.sx = b.sy = b.sz = Math.max(0.01, size);
        };
      }),
      coin = group(all),
      deep = paint("#0fa958", 0.32),
      green = paint("#2ec868", 0.34),
      white = paint("#ffffff", 0.4);
    // A dish with a thick lip, and the tick standing in it.
    add(coin, cyl(0.84, 0.84, 0.26, 0.08), deep).rx = Math.PI / 2;
    for (const g of [-1, 1]) add(coin, arc(0.78, 0.13), green, 0, 0, g * 0.09);
    const mark = group(coin, -0.01, -0.02, 0.2);
    mark.sx = mark.sy = 1.06;
    const tick = pen(mark, TICK, 0.125, white);
    return (t) => {
      const press = ease(t, 0, 0.12) * (1 - ease(t, 0.12, 0.24)),
        calm = 1 - ease(t, 1.6, 2.05),
        flip = ease(t, 0.1, 0.62),
        hop = t > 0.1 && t < 0.62 ? Math.sin(((t - 0.1) / 0.52) * Math.PI) : 0,
        fly = clamp((t - 0.78) / 0.62);
      // It turns its back while the old tick goes.
      tick(t < 0 ? 1 : t < 0.36 ? (t < 0.24 ? 1 : 0) : clamp((t - 0.52) / 0.28));
      coin.ry = t < 0 ? 0 : flip * Math.PI * 2;
      all.y = 0.94 + hop * 0.24 - press * 0.03;
      const s = 1 - press * 0.08 + wobble(t, 0.78, 14, 5) * 0.09 * calm;
      coin.sx = coin.sy = s;
      coin.rz = wobble(t, 0.64, 11, 4.5) * 0.08 * calm;
      for (const [i, bit] of bits.entries())
        bit(
          0.55 + (1 - (1 - fly) ** 3) * (i % 2 ? 0.72 : 0.58),
          t < 0.78 || t > 1.4 ? 0 : Math.min(1, fly * 6) * (1 - ease(fly, 0.55, 1)),
        );
    };
  },
  sound(s) {
    s.tone(420, 300, 0.06, 0.08, 0.02, "triangle");
    s.hiss(2600, 0.16, 0.035, 0.3, 4200, 0.03);
    s.tone(988, 988, 0.09, 0.1, 0.6, "triangle");
    s.tone(1480, 1480, 0.36, 0.1, 0.76, "triangle");
  },
};
