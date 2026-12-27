import { add, group, box, cyl, plate, paint, steel, ease, wobble } from "../engine.js";

const cog = (r, n, tooth) => {
  const p = [];
  for (let i = 0; i < n; i++)
    for (const [a, q] of [
      [-0.3, r - tooth],
      [-0.17, r + tooth],
      [0.17, r + tooth],
      [0.3, r - tooth],
    ]) {
      const b = ((i + a) / n) * Math.PI * 2;
      p.push([Math.cos(b) * q, Math.sin(b) * q, 0.022]);
    }
  return p;
};
export const gears = {
  name: "gears",
  title: "Gears",
  use: "Settings",
  action: "One turn, and everything clicks into place.",
  yaw: -0.35,
  length: 2.6,
  hold: 1.1,
  make(root) {
    const navy = paint("#3a4478"),
      at = 0.62;
    add(root, box(1.7, 0.16, 0.72, 0.06), navy, 0, 0.08);
    const [bx, by] = [-0.3, 0.9],
      sx = bx + Math.cos(at) * 0.97,
      sy = by + Math.sin(at) * 0.97;
    for (const [x, y] of [
      [bx, by],
      [sx, sy],
    ]) {
      add(root, box(0.2, y, 0.1, 0.04), navy, x, y / 2, -0.24);
      add(root, cyl(0.09, 0.09, 0.5, 0.02), steel, x, y, -0.02).rx = Math.PI / 2;
    }
    const make = (x, y, r, n, c, d) => {
      const g = group(root, x, y);
      add(g, plate(cog(r, n, 0.075), 0.3, { bevel: 0.035 }), paint(c));
      add(g, cyl(r * 0.62, r * 0.62, 0.36, 0.04), paint(d)).rx = Math.PI / 2;
      add(g, cyl(r * 0.3, r * 0.3, 0.42, 0.03), steel).rx = Math.PI / 2;
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4;
        add(
          g,
          cyl(r * 0.085, r * 0.085, 0.375, 0.01),
          navy,
          Math.cos(a) * r * 0.46,
          Math.sin(a) * r * 0.46,
        ).rx = Math.PI / 2;
      }
      return g;
    };
    const big = make(bx, by, 0.582, 12, "#ffb12e", "#f58f1d"),
      small = make(sx, sy, 0.388, 8, "#2aa6a0", "#1d8580");
    return (t) => {
      const a =
        (t < 0 ? 0 : ease(t, 0.12, 2.2)) * Math.PI * 2 -
        0.1 * ease(t, 0, 0.1) * (1 - ease(t, 0.12, 0.3)) +
        wobble(t, 2.15, 24, 8) * 0.03;
      big.rz = at - a;
      small.rz = at + Math.PI + Math.PI / 8 + a * 1.5;
    };
  },
  sound(s) {
    for (let i = 0; i < 12; i++) {
      const k = (i + 0.5) / 12,
        a = 0.12 + 2.08 * (0.5 - Math.sin(Math.asin(1 - 2 * k) / 3));
      s.tone(i % 2 ? 900 : 1100, 600, 0.025, 0.08, a, "square");
    }
    s.tone(240, 130, 0.07, 0.16, 2.18, "triangle");
  },
};
