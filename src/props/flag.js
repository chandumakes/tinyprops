import { add, group, box, ball, lathe, tube, paint, ease, spring, wobble } from "../engine.js";

export const flag = {
  name: "flag",
  title: "Flag",
  use: "Milestone",
  action: "Runs up the pole and waves.",
  yaw: -0.2,
  length: 2.6,
  hold: 1.2,
  make(root) {
    const grass = paint("#63cc63", 0.55),
      white = paint("#fffaf2", 0.5),
      red = paint("#ff4f58", 0.45),
      dome = Array.from({ length: 15 }, (_, i) => {
        const a = ((i / 14) * Math.PI) / 2;
        return [Math.cos(a) * 0.92, 0.06 + Math.sin(a) * 0.5];
      });
    add(root, lathe([[0, 0], [0.92, 0, 0.04], ...dome]), grass);
    add(
      root,
      tube(
        [
          [-0.32, 0.3, 0],
          [-0.32, 2, 0],
        ],
        0.05,
        16,
      ),
      white,
    );
    add(root, ball(0.085), paint("#ffc23a", 0.35), -0.32, 2.03);
    // Sixteen strips, each holding the next, so it can wave.
    const cloth = group(root, -0.28, 1.62),
      strips = [];
    let from = cloth;
    for (let i = 0; i < 16; i++) {
      const g = group(from, i ? 0.0675 : 0);
      add(g, box(0.074, 0.6, 0.05, 0.004), red, 0.034);
      strips.push(g);
      from = g;
    }
    return (t) => {
      const low = ease(t, 0.02, 0.34),
        up = spring(t, 0.5, 9, 5.5),
        k = low * (1 - up),
        blow = t < 0 ? 0 : ease(t, 0.55, 1) * (1 - ease(t, 2, 2.6));
      cloth.y = 1.62 - k * 0.74;
      strips.forEach((g, i) => {
        g.ry =
          (i ? Math.sin(i * 0.475) * 0.1 : -0.06) +
          blow * (Math.sin(t * 9 - i * 0.475) * 0.16 - Math.sin(i * 0.475) * 0.06) * (i ? 1 : 0.4);
      });
      cloth.rz = -k * 0.1;
    };
  },
  sound(s) {
    s.hiss(900, 0.24, 0.04, 0.04, 500, 0.05);
    s.hiss(700, 0.4, 0.06, 0.5, 2200, 0.1);
    for (let i = 0; i < 3; i++) s.hiss(520, 0.16, 0.05, 1.05 + i * 0.34, 900, 0.06);
    [784, 1047, 1319].forEach((n, i) => s.tone(n, n, i > 1 ? 0.4 : 0.12, 0.06, 0.82 + i * 0.1));
  },
};
