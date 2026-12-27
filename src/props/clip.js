import { add, group, box, tube, matte, paint, ease, wobble, squash } from "../engine.js";

export const clip = {
  name: "clip",
  title: "Paper clip",
  use: "Attached",
  action: "Slides on and holds the pages together.",
  yaw: 0.35,
  length: 2.4,
  hold: 0.75,
  make(root) {
    const all = group(root, 0, 0.02),
      ink = matte("#a9a39a"),
      pages = [0, 1].map((i) => {
        const g = group(all, 0, 0, -i * 0.09);
        add(g, box(1.36, 1.7, 0.035, 0.014), matte(i ? "#ffd98a" : "#fffaf0"), 0, 0.85);
        return g;
      });
    for (const [y, w] of [
      [1.02, 0.62],
      [0.8, 0.96],
      [0.6, 0.96],
      [0.4, 0.7],
    ])
      add(
        pages[0],
        box(w, 0.06, 0.012, 0.004),
        y > 1 ? paint("#3b6fd4") : ink,
        (w - 0.96) / 2,
        y,
        0.02,
      );
    // A wire bent three times: the big loop goes in front, the small one behind.
    const path = [],
      bend = (x, y, r, from, to, z0, z1) => {
        for (let i = 0; i <= 16; i++) {
          const k = i / 16,
            a = (from + (to - from) * k) * Math.PI;
          path.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z0 + (z1 - z0) * k]);
        }
      };
    path.push([-0.2, -0.12, 0.09]);
    bend(0, -0.52, 0.2, 1, 2, 0.09, 0.09);
    bend(-0.04, 0.3, 0.24, 0, 1, 0.09, -0.17);
    bend(-0.02, -0.38, 0.26, 1, 1.02, -0.17, -0.17);
    bend(-0.02, -0.36, 0.26, 1, 2, -0.17, -0.17);
    path.push([0.24, 0.1, -0.17]);
    const g = group(all, -0.3, 1.62);
    add(g, tube(path, 0.055, 16), paint("#ee4a5e"));
    all.rx = -0.1;
    return (t) => {
      const off = ease(t, 0, 0.3) * (1 - ease(t, 0.42, 0.72));
      g.y = 1.62 + off * 0.62;
      g.rz = off * -0.14;
      const loose = off * (1 - ease(t, 0.5, 0.72));
      pages[0].rz = loose * 0.06;
      pages[1].rz = -loose * 0.09;
      pages[1].x = loose * 0.08;
      squash(all, -wobble(t, 0.72, 24, 8) * 0.07);
      all.rx = -0.1 + wobble(t, 0.72, 15, 5) * 0.05;
    };
  },
  sound(s) {
    s.hiss(2600, 0.16, 0.06, 0.04, 3600);
    s.hiss(3600, 0.2, 0.08, 0.48, 2200);
    s.tone(1500, 1100, 0.06, 0.1, 0.71);
    s.tone(260, 150, 0.06, 0.12, 0.72, "triangle");
  },
};
