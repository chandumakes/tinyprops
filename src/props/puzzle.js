import { add, group, plate, paint, clamp, ease, squash, wobble } from "../engine.js";

export const puzzle = {
  name: "puzzle",
  title: "Puzzle",
  use: "Integration added",
  action: "The last piece clicks in.",
  yaw: -0.25,
  length: 2.1,
  hold: 0.3,
  make(root) {
    const all = group(root, 0, 0.95),
      H = 0.62,
      R = 0.19,
      half = 0.74;
    // One side of a piece. `out` is 1 for a knob, -1 for a hole, 0 for straight.
    const side = (from, to, out) => {
      const d = [to[0] - from[0], to[1] - from[1]],
        l = Math.hypot(...d),
        u = [d[0] / l, d[1] / l],
        m = [u[1], -u[0]],
        q = [[...from, out ? 0.1 : 0.14]];
      if (out)
        for (let i = 0; i <= 26; i++) {
          const a = -0.7 + (i / 26) * (Math.PI + 1.4),
            x = -Math.cos(a) * R,
            y = (Math.sin(a) * R + 0.13) * out;
          q.push([
            from[0] + d[0] / 2 + u[0] * x + m[0] * y,
            from[1] + d[1] / 2 + u[1] * x + m[1] * y,
          ]);
        }
      return q;
    };
    const piece = (x, [b, r, t, l], c) => {
      const g = group(all, x),
        a = half - 0.006,
        q = [
          [-a, -H * 1.18],
          [a, -H * 1.18],
          [a, H * 1.18],
          [-a, H * 1.18],
        ];
      add(
        g,
        plate(
          [
            ...side(q[0], q[1], b),
            ...side(q[1], q[2], r),
            ...side(q[2], q[3], t),
            ...side(q[3], q[0], l),
          ],
          0.3,
          { bevel: 0.03, ears: true },
        ),
        paint(c, 0.38),
      );
      return g;
    };
    const a = piece(-half, [0, -1, -1, 0], "#3f8ff7"),
      b = piece(half, [0, 0, -1, 1], "#ffb52e");
    all.rz = -0.05;
    all.sx = all.sy = all.sz = 0.8;
    return (t) => {
      const out = ease(t, 0, 0.34),
        k = clamp((t - 0.62) / 0.2),
        gone = out * (1 - k * k * k);
      b.x = half + gone * 0.16;
      b.y = gone * 0.16;
      b.z = gone * 0.62;
      b.rz = -gone * 0.34;
      b.ry = gone * 0.3;
      a.rz = 0;
      squash(all, -wobble(t, 0.82, 26, 9) * 0.05);
      all.sx *= 0.8;
      all.sy *= 0.8;
      all.sz *= 0.8;
      all.rz = -0.05 + wobble(t, 0.82, 15, 6) * 0.05;
      all.x = -gone * 0.1;
    };
  },
  sound(s) {
    s.tone(500, 760, 0.08, 0.06, 0.03, "triangle");
    s.hiss(1400, 0.14, 0.04, 0.62, 800, 0.05);
    s.tone(1500, 520, 0.045, 0.16, 0.81, "square");
    s.tone(220, 130, 0.08, 0.14, 0.82, "triangle");
    [988, 1319].forEach((n, i) => s.tone(n, n, 0.24, 0.05, 0.95 + i * 0.1));
  },
};
