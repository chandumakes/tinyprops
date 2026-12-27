import { add, group, box, plate, paint, ease, spring, wobble } from "../engine.js";
import { heart, puff, slab } from "../parts.js";

export const mobile = {
  name: "mobile",
  title: "Smartphone",
  use: "App installed",
  action: "A new app pops onto the screen.",
  yaw: -0.35,
  length: 2.3,
  hold: 0.95,
  make(root) {
    const all = group(root, 0, 1.03),
      shell = paint("#5b67e8", 0.36),
      screen = paint("#e9efff", 0.45),
      dark = paint("#474c78", 0.4);
    add(all, plate(slab(1.16, 2.02, 0.24), 0.2, { bevel: 0.06 }), shell);
    add(all, plate(slab(1, 1.84, 0.17), 0.06, { bevel: 0.015 }), screen, 0, 0, 0.09);
    add(all, box(0.3, 0.075, 0.03, 0.013), dark, 0, 0.8, 0.125);
    add(all, box(0.36, 0.045, 0.03, 0.013), dark, 0, -0.83, 0.125);
    const at = [
        [-0.24, 0.46],
        [0.24, 0.46],
        [-0.24, -0.02],
        [0.24, -0.02],
        [-0.24, -0.5],
      ],
      apps = ["#ffb92e", "#2ec868", "#2f9bff", "#a56bff", "#ff8a4a"].map((c, i) => {
        const g = group(all, ...at[i], 0.13);
        add(g, plate(slab(0.37, 0.37, 0.1), 0.09, { bevel: 0.025 }), paint(c, 0.36));
        return g;
      }),
      last = group(all, 0.24, -0.5, 0.13);
    add(last, plate(slab(0.37, 0.37, 0.1), 0.09, { bevel: 0.025 }), paint("#ff4f7b", 0.36));
    add(last, puff(heart(0.1), 0.06), paint("#ffffff", 0.4), 0, -0.005, 0.06);
    return (t) => {
      const out = ease(t, 0, 0.18),
        up = spring(t, 0.5, 15, 5.8),
        calm = 1 - ease(t, 1.6, 2.25),
        k = t < 0 ? 1 : t < 0.5 ? 1 - out : 1 + (up - 1) * calm;
      last.show = k > 0.02;
      last.sx = last.sy = Math.max(0.02, k);
      last.sz = Math.max(0.02, Math.min(1, k));
      last.z = 0.13 + Math.max(0, k - 1) * 0.6;
      apps.forEach((g, i) => {
        const p = Math.max(0, wobble(t, 0.62 + (4 - i) * 0.045, 15, 6)) * calm;
        g.z = 0.13 + p * 0.09;
        g.sx = g.sy = 1 + p * 0.1;
      });
      all.rz = wobble(t, 0.56, 12, 5) * 0.06 * calm;
      all.y = 1.03 + Math.max(0, wobble(t, 0.56, 11, 5)) * 0.06 * calm;
    };
  },
  sound(s) {
    s.tone(700, 420, 0.09, 0.05, 0.03, "sine");
    s.tone(420, 1050, 0.1, 0.17, 0.5, "triangle");
    [784, 1047, 1319].forEach((n, i) => s.tone(n, n, i > 1 ? 0.34 : 0.09, 0.06, 0.66 + i * 0.08));
  },
};
