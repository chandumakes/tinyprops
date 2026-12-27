import { add, group, ball, tube, paint, ease, wobble } from "../engine.js";

export const infinity = {
  name: "infinity",
  title: "Infinity",
  use: "Unlimited",
  action: "A ball runs round and round.",
  yaw: -0.25,
  length: 2.6,
  hold: 1.2,
  make(root) {
    const all = group(root, 0, 0.86),
      at = (a) => {
        const s = Math.sin(a),
          c = Math.cos(a),
          d = 1 + s * s;
        return [(c * 1.02) / d, (s * c * 1.3) / d, Math.sin(a) * 0.1];
      },
      part = (from, to) => Array.from({ length: 50 }, (_, i) => at(from + ((to - from) * i) / 49)),
      P = Math.PI;
    add(all, tube(part(-P / 2, P / 2), 0.155, 22), paint("#7a5cff", 0.34));
    add(all, tube(part(P / 2, P * 1.5), 0.155, 22), paint("#ff6fa8", 0.34));
    const run = add(all, ball(0.2), paint("#ffd23f", 0.3));
    return (t) => {
      const k = ease(t, 0.05, 1.7) * 2,
        a = 0.62 + k * P * 2,
        calm = 1 - ease(t, 1.95, 2.55),
        q = at(a),
        go = t < 0 ? 0 : ease(t, 0.1, 0.4) * (1 - ease(t, 1.3, 1.7));
      [run.x, run.y] = q;
      run.z = q[2] + 0.14;
      run.sx = run.sy = run.sz = 1 + go * 0.08;
      all.rz = -q[0] * 0.09 * go + wobble(t, 1.62, 11, 4) * 0.05 * calm;
      all.y = 0.86;
    };
  },
  sound(s) {
    [0, 1, 2, 3].forEach((i) =>
      s.tone(440 + (i % 2) * 220, 660 - (i % 2) * 220, 0.4, 0.055, 0.14 + i * 0.36, "sine", 0.1),
    );
    s.tone(1047, 1047, 0.1, 0.07, 1.62, "triangle");
    s.tone(1568, 1568, 0.36, 0.07, 1.72, "triangle");
  },
};
