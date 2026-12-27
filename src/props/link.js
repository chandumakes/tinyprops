import { add, group, tube, paint, ease, wobble } from "../engine.js";

export const link = {
  name: "link",
  title: "Chain links",
  use: "Link shared",
  action: "Tugs tight twice.",
  yaw: -0.2,
  length: 2,
  hold: 0.75,
  make(root) {
    const all = group(root, 0, 0.95),
      ring = [];
    for (let i = 0; i <= 80; i++) {
      const a = (i / 80) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a);
      ring.push([Math.sign(c) * 0.24 * Math.min(1, Math.abs(c) * 6) + c * 0.31, s * 0.31, 0]);
    }
    all.rz = 0.5;
    const [a, b] = [
      ["#7a5cff", -0.41, 0.55],
      ["#ff6fa8", 0.41, -0.75],
    ].map(([c, x, turn]) => {
      const g = group(all, x),
        o = add(g, tube(ring, 0.115, 20), paint(c, 0.34));
      o.rx = turn;
      return g;
    });
    return (t) => {
      const slack =
          ease(t, 0, 0.16) * (1 - ease(t, 0.2, 0.28)) +
          ease(t, 0.42, 0.54) * (1 - ease(t, 0.56, 0.64)),
        calm = 1 - ease(t, 1.4, 1.95),
        clink = (wobble(t, 0.28, 26, 9) + wobble(t, 0.64, 26, 8)) * calm;
      a.x = -0.41 + slack * 0.12 - clink * 0.03;
      b.x = 0.41 - slack * 0.12 + clink * 0.03;
      a.rx = clink * 0.16 + slack * 0.2;
      b.rx = -clink * 0.16 - slack * 0.2;
      all.rz = 0.5 + wobble(t, 0.64, 9, 3.6) * 0.13 * calm;
      all.y = 0.95 - slack * 0.05;
    };
  },
  sound(s) {
    for (const [t, f] of [
      [0.27, 1750],
      [0.63, 2100],
    ]) {
      s.tone(f, f * 0.97, 0.14, 0.09, t, "triangle");
      s.tone(f * 1.52, f * 1.5, 0.08, 0.05, t + 0.005);
      s.hiss(5200, 0.03, 0.05, t, 3200, 0.002);
    }
    s.tone(1319, 1319, 0.3, 0.05, 0.82);
  },
};
