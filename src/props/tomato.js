import {
  add,
  group,
  mesh,
  box,
  cyl,
  lathe,
  tube,
  paint,
  matte,
  ease,
  squash,
  wobble,
} from "../engine.js";
import { puff } from "../parts.js";

/** Half a tomato: round, with soft ribs that fade out towards the seam, and a dip where the stem is. */
const half = (up) => {
  const R = 22,
    S = 90,
    p = [],
    n = [],
    t = [],
    at = (k, a) => {
      const e = (k * Math.PI) / 2,
        rib = 1 - 0.09 * k * (1 + Math.cos(a * 6)) * 0.5,
        r = 0.9 * Math.cos(e) ** 0.82 * rib,
        dip = up ? 0.16 * Math.exp(-17.6 * (1 - k) ** 2) : 0.06 * Math.exp(-16 * (1 - k) ** 2);
      return [
        r * Math.cos(a),
        (up ? 1 : -1) * ((up ? 0.74 : 0.66) * Math.sin(e) ** 0.95 - dip),
        r * Math.sin(a),
      ];
    };
  for (let i = 0; i <= R; i++)
    for (let j = 0; j <= S; j++) {
      const k = i / R,
        a = (j / S) * Math.PI * 2,
        u = at(Math.max(0, k - 0.01), a),
        v = at(Math.min(0.995, k + 0.01), a),
        g = at(Math.min(k, 0.985), a - 0.02),
        h = at(Math.min(k, 0.985), a + 0.02),
        x = v.map((q, z) => q - u[z]),
        y = h.map((q, z) => q - g[z]);
      let m = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
      const l = Math.hypot(...m) || 1,
        o = m[0] * Math.cos(a) + m[2] * Math.sin(a) + m[1] * (up ? 1 : -1) < 0 ? -1 : 1;
      p.push(...at(k, a));
      n.push(...m.map((q) => (q / l) * o));
      if (i < R && j < S) t.push(...[0, S + 1, S + 2, 0, S + 2, 1].map((q) => i * (S + 1) + j + q));
    }
  return mesh(p, n, t);
};
export const tomato = {
  name: "tomato",
  title: "Tomato timer",
  use: "Focus session",
  action: "Winds up, ticks down and rings.",
  yaw: -0.25,
  length: 3,
  hold: 2.05,
  make(root) {
    const all = group(root),
      red = paint("#f93a30", 0.36),
      green = paint("#3dbb58", 0.45),
      cream = paint("#fff8ea", 0.5),
      dark = matte("#54483f");
    add(all, half(false), red, 0, 0.72);
    // The seam: a cream band with minutes on it, and a mark that says where you are.
    add(all, cyl(0.905, 0.905, 0.2, 0.03), cream, 0, 0.78);
    for (let i = 0; i < 24; i++) {
      const g = group(all, 0, 0.765),
        big = i % 3 === 0;
      g.ry = (i / 24) * Math.PI * 2;
      add(g, box(big ? 0.045 : 0.03, big ? 0.12 : 0.07, 0.02, 0.008), dark, 0, 0, 0.903);
    }
    red.q[2] = 0.6;
    const lid = group(all, 0, 0.88);
    add(lid, half(true), red);
    const arrow = add(
      lid,
      puff(
        [
          [-0.1, 0.1, 0.03],
          [0.1, 0.1, 0.03],
          [0, -0.09, 0.03],
        ],
        0.06,
        3,
      ),
      cream,
      0,
      0.13,
      0.895,
    );
    arrow.rx = -0.1;
    const crown = group(lid, 0, 0.63),
      leaves = Array.from({ length: 6 }, (_, i) => {
        const g = group(crown),
          a = add(
            g,
            puff(
              [
                [-0.02, -0.1, 0.02],
                [0.19, 0.2, 0.12],
                [0, 0.58, 0.05],
                [-0.19, 0.2, 0.12],
              ],
              0.12,
              2.6,
            ),
            green,
            0,
            0.02,
            0,
          );
        g.ry = (i / 6) * Math.PI * 2 + 0.3;
        a.rx = Math.PI / 2 + 0.1;
        return a;
      });
    add(
      crown,
      tube(
        [
          [0, 0, 0],
          [0.01, 0.12, 0],
          [0.05, 0.24, 0.02],
        ],
        0.06,
        14,
      ),
      green,
    );
    return (t) => {
      // Turned most of the way round, then back in little steps, a tick for each.
      const wind = ease(t, 0.05, 0.55),
        left = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 1.1),
        n = 11,
        step = left * n,
        back = (Math.floor(step) + ease(step % 1, 0.35, 1)) / n,
        ring = t < 1.86 ? 0 : ease(t, 1.86, 1.92) * (1 - ease(t, 2.3, 2.62)),
        shake = Math.sin(t * 62) * ring;
      lid.ry = t < 0 ? 0 : -wind * back * 2.5;
      const beat = t > 0.72 && t < 1.82 ? Math.sin((step % 1) * Math.PI) : 0,
        grip = ease(t, 0, 0.12) * (1 - ease(t, 0.5, 0.62));
      all.rz = shake * 0.055;
      all.x = shake * 0.02;
      all.y = Math.abs(shake) * 0.05 + ring * 0.04;
      squash(
        all,
        -grip * 0.035 + beat * 0.012 - wobble(t, 2.5, 16, 7) * 0.05 * (1 - ease(t, 2.7, 2.95)),
      );
      leaves.forEach(
        (o, i) =>
          (o.rx = Math.PI / 2 + 0.1 - ring * (0.2 + Math.sin(t * 50 + i) * 0.14) - grip * 0.1),
      );
    };
  },
  sound(s) {
    for (let i = 0; i < 9; i++) s.hiss(2600 + i * 90, 0.025, 0.06, 0.1 + i * 0.05, 1800);
    for (let i = 0; i < 11; i++)
      s.tone(i % 2 ? 1500 : 1900, i % 2 ? 1100 : 1400, 0.025, 0.07, 0.74 + i * 0.1, "triangle");
    for (let i = 0; i < 9; i++)
      s.tone(i % 2 ? 2093 : 1760, i % 2 ? 2093 : 1760, 0.09, 0.06, 1.87 + i * 0.055, "triangle");
    s.tone(1760, 1760, 0.4, 0.05, 2.38);
  },
};
