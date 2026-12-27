import { add, group, box, plate, paint, clamp, ease, toss, wobble } from "../engine.js";
import { slab } from "../parts.js";

export const kanban = {
  name: "kanban",
  title: "Board",
  use: "Task moved",
  action: "A card hops to the next column.",
  yaw: -0.25,
  length: 2.8,
  hold: 0.9,
  make(root) {
    const all = group(root, 0, 0.95),
      white = paint("#fffdf7", 0.5),
      lane = paint("#dfe6f3", 0.55),
      text = paint("#ffffff", 0.5),
      C = ["#ffb52e", "#2f8bff", "#2ec868"];
    add(all, plate(slab(2.12, 1.76, 0.18), 0.15, { bevel: 0.05 }), white);
    C.forEach((c, i) => {
      add(all, box(0.58, 1.5, 0.05, 0.022), lane, (i - 1) * 0.66, 0, 0.075);
      add(all, box(0.44, 0.1, 0.06, 0.028), paint(c, 0.4), (i - 1) * 0.66, 0.62, 0.1);
    });
    const card = (x, y, c) => {
      const g = group(all, x, y, 0.14);
      add(g, box(0.48, 0.36, 0.1, 0.045), paint(c, 0.4));
      add(g, box(0.3, 0.055, 0.04, 0.018), text, -0.03, 0.06, 0.05);
      add(g, box(0.2, 0.055, 0.04, 0.018), text, -0.08, -0.06, 0.05);
      return g;
    };
    card(-0.66, 0.33, C[0]);
    card(0, 0.33, C[1]);
    card(-0.66, -0.1, "#ff7d9f");
    const end = card(0.66, 0.33, C[2]),
      go = card(0, -0.1, "#a56bff");
    return (t) => {
      const k = clamp((t - 0.22) / 0.5),
        e = k * k * (3 - 2 * k),
        home = ease(t, 1.7, 2.2),
        calm = 1 - ease(t, 2.2, 2.75),
        x = e * (1 - home),
        up = toss(t, 0.22, 0.72) + toss(t, 1.7, 2.2) * 0.6,
        lift = ease(t, 0, 0.18) * (1 - ease(t, 0.62, 0.74));
      go.x = 0.66 * x;
      go.y = -0.1 + up * 0.2;
      go.z = 0.14 + Math.max(lift * 0.16, up * 0.3);
      go.rz = -Math.sin(k * Math.PI) * 0.22 + wobble(t, 0.72, 15, 6) * 0.07 * calm;
      go.sx = go.sy = 1 + lift * 0.1;
      end.y = 0.33 + Math.max(0, wobble(t, 0.72, 16, 7)) * 0.05 * calm;
      all.rz = wobble(t, 0.72, 13, 6) * -0.025 * calm;
    };
  },
  sound(s) {
    s.tone(420, 640, 0.07, 0.09, 0.04, "triangle");
    s.hiss(900, 0.32, 0.05, 0.24, 1900, 0.08);
    s.tone(520, 300, 0.06, 0.15, 0.71, "triangle");
    s.tone(1319, 1319, 0.3, 0.07, 0.82);
    s.hiss(1400, 0.3, 0.025, 1.75, 800, 0.08);
  },
};
