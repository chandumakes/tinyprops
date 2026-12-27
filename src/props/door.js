import { add, box, paint, clamp, ease, spring, wobble } from "../engine.js";
import { doorway, panda } from "../friends.js";

export const door = {
  name: "door",
  title: "Panda at the door",
  use: "Logged out",
  action: "Waves bye and shuts the door.",
  yaw: -0.3,
  length: 2.7,
  hold: 1.05,
  back: 1.55,
  make(root) {
    const { all, face, wood, swing } = doorway(root, -1, false, "#ff6a52"),
      deep = paint("#ec523b", 0.42),
      host = panda(face, -0.02, 0.12, 0.1);
    for (const [y, h] of [
      [0.36, 0.42],
      [1.06, 0.62],
    ])
      for (const g of [-1, 1]) add(wood, box(0.62, h, 0.03, 0.012), deep, 0, y, g * 0.045);
    return (t) => {
      const k = clamp((t - 1.72) / 0.34),
        shut = k * k * (0.4 + 0.6 * k),
        near = spring(t, 0.22, 11, 6) * (1 - ease(t, 1.56, 1.8)),
        wave = ease(t, 0.4, 0.56) * (1 - ease(t, 1.56, 1.72)),
        beat = Math.sin((t - 0.55) * Math.PI * 4) * wave;
      swing(spring(t, 0.08, 9, 5.5) * (1 - shut) + Math.max(0, wobble(t, 2.06, 20, 9)) * 0.06);
      host.all.show = t > 0.16 && t < 1.95;
      host.all.sx = host.all.sy = 1.12 + near * 0.26;
      host.all.sz = 0.15 + Math.max(0, near) * 1.2;
      host.all.z = 0.1 + near * 0.22;
      host.all.rz = beat * 0.04 - wave * 0.05;
      host.head.rz = beat * 0.06 - wave * 0.08;
      host.arms[1].rz = wave * 1.85 + beat * 0.32;
      host.arms[0].rz = -wave * 0.1;
      all.rz = wobble(t, 2.06, 26, 8) * 0.014;
    };
  },
  sound(s) {
    s.hiss(500, 0.4, 0.035, 0.08, 900, 0.12);
    s.tone(560, 720, 0.13, 0.12, 0.56, "triangle", 0.02);
    s.tone(660, 400, 0.26, 0.12, 0.8, "triangle", 0.02);
    s.hiss(700, 0.28, 0.03, 1.76, 380, 0.14);
    s.tone(150, 70, 0.13, 0.2, 2.06, "triangle");
    s.tone(1200, 500, 0.035, 0.07, 2.09, "square");
  },
};
