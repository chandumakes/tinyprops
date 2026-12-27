import { add, group, box, plate, paint, matte, ease, squash, wobble } from "../engine.js";
import { puff } from "../parts.js";

export const cloud = {
  name: "cloud",
  title: "Cloud",
  use: "Backed up",
  action: "Your file floats up and in.",
  yaw: 0.3,
  length: 2.6,
  hold: 1.05,
  make(root) {
    const all = group(root, 0, 1.52),
      sky = paint("#8cc4ff", 0.45);
    // The outline is the far edge of a few circles, seen from the middle, with a flat bottom.
    const dots = [
        [-0.62, -0.1, 0.37],
        [-0.2, 0.2, 0.5],
        [0.34, 0.1, 0.44],
        [0.72, -0.14, 0.33],
      ],
      edge = (a) => {
        const c = Math.cos(a),
          s = Math.sin(a),
          r = Math.max(
            ...dots.map(([x, y, r]) => {
              const b = x * c + y * s,
                d = r * r - x * x - y * y + b * b;
              return d < 0 ? 0 : b + Math.sqrt(d);
            }),
            0.3,
          );
        return s < 0 ? (r ** -8 + (0.47 / -s) ** -8) ** -0.125 : r;
      },
      soft = (a) => (edge(a - 0.045) + edge(a) * 2 + edge(a + 0.045)) / 4;
    add(
      all,
      puff(
        Array.from({ length: 150 }, (_, i) => {
          const a = (i / 150) * Math.PI * 2,
            r = soft(a);
          return [Math.cos(a) * r, Math.sin(a) * r];
        }),
        0.92,
        2.6,
      ),
      sky,
    );
    const file = group(root);
    add(
      file,
      plate(
        [
          [-0.3, -0.38, 0.06],
          [0.3, -0.38, 0.06],
          [0.3, 0.2, 0.02],
          [0.12, 0.38, 0.02],
          [-0.3, 0.38, 0.06],
        ],
        0.07,
      ),
      matte("#fffaf0"),
    );
    add(
      file,
      plate(
        [
          [0.12, 0.38],
          [0.12, 0.2, 0.03],
          [0.3, 0.2],
        ],
        0.078,
        { bevel: 0.004 },
      ),
      paint("#f0692a"),
    );
    for (const [y, w] of [
      [0.02, 0.36],
      [-0.1, 0.36],
      [-0.22, 0.22],
    ])
      add(file, box(w, 0.045, 0.012, 0.004), paint("#3b6fd4"), (w - 0.36) / 2, y, 0.038);
    return (t) => {
      const up = ease(t, 0.3, 0.95),
        back = ease(t, 1.7, 2.15),
        dip = Math.sin(ease(t, 0, 0.3) * Math.PI);
      file.x = 0;
      file.y = 0.42 + up * 0.95 - dip * 0.06 - (t > 1.2 ? 0.95 * back : 0);
      file.z = 0.5 - 0.45 * up + (t > 1.2 ? 0.45 * back : 0);
      file.rz = Math.sin(up * Math.PI) * 0.18;
      file.ry = up * Math.PI * 2;
      const s = 1 - ease(t, 0.72, 0.95) + back * (t > 1.2 ? 1 : 0);
      file.sx = file.sy = file.sz = Math.max(0.001, s);
      file.show = s > 0.01;
      squash(all, wobble(t, 0.92, 18, 5) * 0.13 + wobble(t, 1.72, 20, 7) * 0.06);
      all.y = 1.52 + (t < 0 ? 0 : Math.sin((t / 2.6) * Math.PI * 2) * 0.04);
    };
  },
  sound(s) {
    s.hiss(800, 0.5, 0.06, 0.3, 2600);
    s.tone(420, 840, 0.16, 0.1, 0.9);
    s.tone(1260, 1260, 0.25, 0.05, 1.02);
    s.tone(700, 400, 0.14, 0.06, 1.74);
  },
};
