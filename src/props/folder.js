import { add, group, box, plate, matte, paint, ease, spring, wobble, squash } from "../engine.js";

export const folder = {
  name: "folder",
  title: "Folder",
  use: "Files",
  action: "Opens and shows what’s inside.",
  yaw: 0.4,
  length: 2.7,
  hold: 1,
  make(root) {
    const all = group(root),
      back = paint("#e89a1e"),
      front = paint("#ffc344"),
      ink = matte("#b6ada0");
    add(
      all,
      plate(
        [
          [-0.95, 0.02, 0.1],
          [0.95, 0.02, 0.1],
          [0.95, 1.38, 0.13],
          [-0.02, 1.38, 0.1],
          [-0.18, 1.58, 0.1],
          [-0.95, 1.58, 0.13],
        ],
        0.1,
        { bevel: 0.03 },
      ),
      back,
      0,
      0,
      -0.17,
    );
    add(all, box(1.86, 0.1, 0.36, 0.04), back, 0, 0.05);
    const papers = [
      ["#ffffff", -0.09, -0.1],
      ["#cfe3ff", 0, 0.06],
      ["#ffffff", 0.07, 0],
    ].map(([c, z, r], i) => {
      const g = group(all, 0, 0.1, z);
      g.rz = r * 0.4;
      g.tilt = r;
      add(g, box(1.5, 1.16, 0.03, 0.012), matte(c), 0, 0.58);
      for (let j = 0; j < 3; j++)
        add(
          g,
          box(j ? 1.05 : 0.6, 0.055, 0.012, 0.004),
          i === 1 ? paint("#4e9df2") : ink,
          j ? 0 : -0.225,
          1 - j * 0.17,
          0.016,
        );
      return g;
    });
    const flap = group(all, 0, 0.06, 0.16);
    add(flap, box(1.92, 1.2, 0.1, 0.045), front, 0, 0.6);
    return (t) => {
      const k = t < 0 ? 0 : spring(t, 0.05, 13, 6) * (1 - ease(t, 1.75, 2.1));
      flap.rx = 0.1 + k * 0.62;
      papers.forEach((p, i) => {
        const u =
          t < 0 ? 0 : spring(t, 0.16 + i * 0.09, 14, 6) * (1 - ease(t, 1.6 + i * 0.06, 1.95));
        p.y = 0.1 + u * (0.62 - i * 0.16);
        p.rz = p.tilt * (0.4 + u * 1.3);
      });
      squash(all, -wobble(t, 2.08, 26, 8) * 0.07);
    };
  },
  sound(s) {
    s.tone(280, 420, 0.1, 0.08, 0.05, "triangle");
    [0.16, 0.25, 0.34].forEach((a, i) => s.hiss(1800 + i * 600, 0.14, 0.08, a, 3200));
    s.hiss(2600, 0.25, 0.06, 1.66, 1300);
    s.tone(200, 100, 0.08, 0.18, 2.06, "triangle");
  },
};
