import { add, group, ball, tube, paint, ink, clamp, ease } from "../engine.js";
import { arc, taper } from "../parts.js";

export const moon = {
  name: "moon",
  title: "Sleepy moon",
  use: "Do not disturb",
  action: "Rocks gently and snores.",
  yaw: 0.15,
  length: 3,
  hold: 1.2,
  make(root) {
    const all = group(root, -0.05, 0.98),
      g = group(all),
      sun = paint("#ffd23f", 0.4),
      pink = paint("#ff9f6a", 0.5),
      pts = Array.from({ length: 49 }, (_, i) => {
        const u = i / 48,
          a = Math.PI + (u - 0.5) * 4.15,
          k = Math.sin(u * Math.PI);
        return [
          Math.cos(a) * (0.68 - k * 0.06) + 0.12,
          Math.sin(a) * (0.74 - k * 0.05),
          0.035 + 0.4 * k ** 0.85,
        ];
      });
    add(g, taper(pts, 32), sun);
    const face = group(g, -0.47, 0.02, 0);
    for (const e of [-1, 1]) {
      add(face, arc(0.075, 0.022, 0.55, 0.95), ink, e * 0.15, 0.08, 0.42);
      add(face, ball(0.055, 0.7, 12), pink, e * 0.24, -0.06, 0.365).sz = 0.5;
    }
    add(face, ball(0.045, 1.1, 12), ink, 0, -0.13, 0.42).sz = 0.5;
    const white = paint("#8fb4ff", 0.4),
      zs = [0.15, 0.15, 0.15].map((s) => {
        const o = add(
          root,
          tube(
            [
              [-s, s, 0],
              [s, s, 0],
              [-s, -s, 0],
              [s, -s, 0],
            ].flatMap((q, i, l) =>
              i < 3
                ? [q, ...[0.03, 0.97].map((f) => q.map((v, j) => v + (l[i + 1][j] - v) * f))]
                : [q],
            ),
            s * 0.27,
            12,
          ),
          white,
        );
        o.noShadow = true;
        return o;
      });
    return (t) => {
      const on = ease(t, 0, 0.3) * (1 - ease(t, 2.5, 3)),
        sway = t < 0 ? 0 : Math.sin((t / 3) * Math.PI * 4) * on;
      g.rz = 0.1 + sway * 0.09;
      const breath = t < 0 ? 0 : Math.sin((t / 3) * Math.PI * 4 - 1.2) * on;
      g.sx = g.sy = 1 + breath * 0.018;
      zs.forEach((o, i) => {
        const f = ([0.14, 0.47, 0.8][i] + 2 * ease(t, 0, 3)) % 1;
        o.x = 0.3 + f * 0.62 + Math.sin(f * 7) * 0.05;
        o.y = 0.78 + f * 1.25;
        o.z = 0.3;
        o.rz = -0.15 + Math.sin(f * 6) * 0.15;
        const k = ease(f, 0, 0.22) * (1 - ease(f, 0.84, 1)) * (0.55 + f * 0.5);
        o.sx = o.sy = o.sz = Math.max(0.001, k);
        o.show = k > 0.01;
      });
    };
  },
  sound(s) {
    for (const a of [0.1, 1.6]) {
      s.hiss(260, 0.6, 0.06, a, 420, 0.25);
      s.tone(150, 190, 0.5, 0.035, a + 0.05, "triangle", 0.2);
      s.tone(620, 420, 0.4, 0.035, a + 0.72, "sine", 0.1);
    }
  },
};
