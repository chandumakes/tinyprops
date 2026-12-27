import { add, group, plate, paint, ease, spring, wobble } from "../engine.js";

export const levelup = {
  name: "levelup",
  title: "Up arrows",
  use: "Level up",
  action: "Three arrows shoot up.",
  yaw: -0.3,
  length: 2.2,
  hold: 0.95,
  make(root) {
    const all = group(root),
      v = [
        [-0.78, 0, 0.1],
        [-0.78, -0.34, 0.1],
        [0, 0.2, 0.06],
        [0.78, -0.34, 0.1],
        [0.78, 0, 0.1],
        [0, 0.56, 0.12],
      ].reverse(),
      bits = [
        ["#ff7d5c", 0.44, 0.8],
        ["#ffb52e", 1, 0.92],
        ["#2ec868", 1.56, 1.04],
      ].map(([c, y, s]) => {
        const g = group(all, 0, y),
          o = group(g);
        add(o, plate(v, 0.3, { bevel: 0.08, ears: true }), paint(c, 0.36));
        o.sx = o.sy = s * 0.86;
        o.sz = s;
        return [g, y];
      });
    return (t) => {
      const calm = 1 - ease(t, 1.5, 2.15);
      bits.forEach(([g, y], i) => {
        const a = 0.36 + i * 0.13,
          dip = ease(t, 0, 0.24) * (1 - ease(t, a, a + 0.06)),
          p = wobble(t, a, 13, 5) * calm;
        g.y = y - dip * (0.05 + i * 0.16) + p * 0.2;
        g.sy = 1 - dip * 0.16 + p * 0.16;
        g.sx = 1 + dip * 0.05 - p * 0.05;
      });
    };
  },
  sound(s) {
    s.tone(400, 220, 0.2, 0.05, 0.03, "sine", 0.02);
    [523, 698, 1047].forEach((n, i) =>
      s.tone(n * 0.7, n, i > 1 ? 0.4 : 0.11, 0.12, 0.36 + i * 0.13, "triangle", 0.004),
    );
    s.hiss(900, 0.4, 0.045, 0.34, 3600, 0.1);
  },
};
