import {
  add,
  group,
  cyl,
  tube,
  lathe,
  plate,
  paint,
  steel,
  wood,
  clamp,
  ease,
  wobble,
} from "../engine.js";

export const target = {
  name: "target",
  title: "Target",
  use: "Goal hit",
  action: "An arrow lands dead centre.",
  yaw: -0.35,
  length: 2.2,
  hold: 0.8,
  make(root) {
    const all = group(root),
      red = paint("#ff4b4b", 0.4),
      white = paint("#fffaf2", 0.5),
      pole = wood("#f0b264");
    for (const g of [-1, 1])
      add(
        all,
        tube(
          [
            [g * 0.2, 1.6, -0.16],
            [g * 0.66, 0.04, -0.1],
          ],
          0.06,
          14,
        ),
        pole,
      );
    add(
      all,
      tube(
        [
          [0, 1.6, -0.2],
          [0, 0.04, -0.75],
        ],
        0.06,
        14,
      ),
      pole,
    );
    const face = group(all, 0, 1.08);
    face.rx = -0.1;
    [
      [0.95, red],
      [0.74, white],
      [0.53, red],
      [0.32, white],
      [0.14, red],
    ].forEach(([r, m], i) => {
      add(face, cyl(r, r, 0.18, 0.03), m, 0, 0, i * 0.022).rx = Math.PI / 2;
    });
    const line = group(face, 0, 0, 0.17);
    line.rx = -0.38;
    line.ry = 1.08;
    const arrow = group(line);
    add(
      arrow,
      tube(
        [
          [0, 0, -0.05],
          [0, 0, 1.12],
        ],
        0.036,
        12,
      ),
      paint("#ffc23a", 0.4),
    );
    for (let i = 0; i < 3; i++) {
      const g = group(arrow, 0, 0, 0.95);
      g.rz = (i / 3) * Math.PI * 2;
      const f = add(
        g,
        plate(
          [
            [-0.2, 0.02, 0.02],
            [0.14, 0.02, 0.02],
            [0.24, 0.2, 0.03],
            [-0.06, 0.2, 0.03],
          ],
          0.03,
          { bevel: 0.01 },
        ),
        paint("#3d86f7", 0.45),
      );
      f.ry = -Math.PI / 2;
    }
    return (t) => {
      const out = clamp(t / 0.22),
        fly = clamp((t - 0.48) / 0.16),
        away = t < 0 || t >= 0.64 ? 0 : t < 0.48 ? out * out * 2.4 : (1 - fly) * 3.2;
      arrow.z = away;
      arrow.sx =
        arrow.sy =
        arrow.sz =
          t < 0 || t >= 0.64 ? 1 : t < 0.48 ? 1 - ease(t, 0.1, 0.22) : ease(fly, 0, 0.3);
      arrow.show = arrow.sx > 0.01;
      const hit = wobble(t, 0.64, 26, 6);
      arrow.rx = hit * 0.07;
      face.rx = -0.1 - wobble(t, 0.64, 15, 5) * 0.16;
      all.rx = -wobble(t, 0.64, 13, 6) * 0.03;
      const k = 1 - Math.max(0, wobble(t, 0.64, 22, 10)) * 0.05;
      face.sx = face.sy = k;
    };
  },
  sound(s) {
    s.hiss(1500, 0.14, 0.05, 0.02, 3000, 0.04);
    s.hiss(3600, 0.16, 0.1, 0.48, 1200, 0.05);
    s.tone(210, 95, 0.13, 0.24, 0.64, "triangle");
    s.tone(520, 380, 0.22, 0.05, 0.66, "sawtooth");
    [988, 1319].forEach((n, i) => s.tone(n, n, 0.28, 0.06, 0.86 + i * 0.11));
  },
};
