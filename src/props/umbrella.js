import { add, group, ball, mesh, tube, paint, ease, spring, wobble } from "../engine.js";
import { curve } from "../parts.js";

// One slice of the canopy, inside and out, with a dip between the ribs.
const slice = (i, n) => {
  const p = [],
    N = [],
    t = [],
    R = 14,
    C = 10,
    from = (i / n) * Math.PI * 2,
    at = (u, v, off) => {
      const a = from + (v / n) * Math.PI * 2,
        dip = Math.sin(v * Math.PI),
        b = u * 1.42,
        r = (1 - 0.06 * dip * u) * Math.sin(b),
        y = Math.cos(b) * 0.74 + dip * u * u * 0.075;
      return [Math.cos(a) * r * (1 - off), y - off * 0.8, Math.sin(a) * r * (1 - off)];
    };
  for (const [off, g] of [
    [0, 1],
    [0.03, -1],
  ]) {
    const base = p.length / 3;
    for (let r = 0; r <= R; r++)
      for (let c = 0; c <= C; c++) {
        const u = r / R,
          v = c / C,
          e = 0.01,
          q = at(u, v, off),
          a = at(Math.max(0.02, u) + e, v, off),
          b = at(Math.max(0.02, u) - e, v, off),
          d = at(Math.max(0.02, u), v + e, off),
          f = at(Math.max(0.02, u), v - e, off),
          x = a.map((w, k) => w - b[k]),
          y = d.map((w, k) => w - f[k]);
        let m = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
        const l = Math.hypot(...m) || 1;
        m = m.map((w) => w / l);
        if (m[1] * g < 0) m = m.map((w) => -w);
        p.push(...q);
        N.push(...m);
        if (r < R && c < C)
          t.push(...[0, C + 1, C + 2, 0, C + 2, 1].map((w) => base + r * (C + 1) + c + w));
      }
  }
  return mesh(p, N, t);
};
export const umbrella = {
  name: "umbrella",
  title: "Umbrella",
  use: "Covered",
  action: "Folds up, then pops open.",
  yaw: -0.2,
  length: 2.4,
  hold: 0.95,
  make(root) {
    const all = group(root, 0.04, 0.04),
      sun = paint("#ffc93c", 0.42),
      orange = paint("#ff9a3d", 0.42),
      red = paint("#ff5a68", 0.36),
      cover = group(all, 0, 1.24);
    all.rz = 0.13;
    cover.ry = 0.3;
    for (let i = 0; i < 8; i++) add(cover, slice(i, 8), i % 2 ? orange : sun);
    add(all, ball(0.06), red, 0, 2.04);
    add(
      all,
      tube(
        [
          [0, 0.4, 0],
          [0, 1.96, 0],
        ],
        0.045,
        14,
      ),
      paint("#ffe3a3", 0.45),
    );
    add(
      all,
      tube(
        curve(
          [
            [0, 0.56, 0],
            [0, 0.22, 0],
            [0.07, 0.1, 0],
            [0.19, 0.08, 0],
            [0.29, 0.16, 0],
            [0.3, 0.27, 0],
          ],
          7,
        ),
        0.07,
        16,
      ),
      red,
    );
    return (t) => {
      const fold = ease(t, 0, 0.32),
        out = spring(t, 0.52, 14, 6.5),
        calm = 1 - ease(t, 1.7, 2.3),
        k = t < 0.52 ? fold : 1 - out * 1,
        q = t < 0.52 ? k : k * calm;
      cover.sx = cover.sz = 0.98 * (1 - Math.max(-0.12, q) * 0.8);
      cover.sy = 1 + q * 0.42;
      cover.y = 1.24 - q * 0.32;
      all.rz = 0.13 + wobble(t, 0.54, 10, 4) * 0.08 * calm;
      all.y = 0.04 + Math.max(0, wobble(t, 0.54, 11, 5)) * 0.16 * calm;
    };
  },
  sound(s) {
    s.hiss(900, 0.26, 0.05, 0.03, 500, 0.06);
    s.hiss(500, 0.14, 0.16, 0.52, 1900, 0.012);
    s.tone(170, 420, 0.12, 0.14, 0.53, "triangle");
    [0, 0.13, 0.22, 0.36, 0.49].forEach((n, i) =>
      s.tone(1700 + (i % 3) * 320, 1200, 0.03, 0.035, 0.95 + n, "sine"),
    );
  },
};
