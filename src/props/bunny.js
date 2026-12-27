import { clamp, ease, spring, wobble } from "../engine.js";
import { doorway, bunny as pet } from "../friends.js";

export const bunny = {
  name: "bunny",
  title: "Bunny at the door",
  use: "Logged in",
  action: "Pops out to say hi.",
  yaw: 0.3,
  length: 2.5,
  hold: 1.1,
  back: 1.6,
  make(root) {
    const { all, face, swing } = doorway(root, 1, true, "#3fa2f7"),
      host = pet(face, 0.02, 0.12, 0.1);
    return (t) => {
      // It starts out waving, so ducks back in first.
      const rest = t < 0,
        k = clamp(t / 0.3),
        shut = rest ? 0 : k * k * (0.4 + 0.6 * k),
        again = spring(t, 0.52, 10, 5.5),
        near = rest ? 1 : t < 0.5 ? 1 - ease(t, 0, 0.2) : spring(t, 0.6, 14, 6),
        wave = rest ? 1 : t < 0.5 ? 1 - ease(t, 0, 0.14) : ease(t, 0.7, 0.86),
        beat =
          Math.sin((t - 0.85) * Math.PI * 4) *
          (rest ? 0 : ease(t, 0.7, 0.9) * (1 - ease(t, 2.1, 2.35))),
        hop = Math.abs(beat);
      swing(rest ? 1 : t < 0.5 ? 1 - shut : again);
      host.all.show = rest || t < 0.28 || t > 0.58;
      host.all.sx = host.all.sy = 1.02 + near * 0.2;
      host.all.sz = 0.15 + Math.max(0, near) * 1;
      host.all.z = 0.1 + near * 0.24;
      host.all.y = 0.12 + hop * 0.06;
      host.all.rz = -beat * 0.04;
      host.head.rz = beat * 0.06 + wave * 0.05;
      host.arms[0].rz = -wave * 2 + beat * 0.36;
      host.arms[1].rz = wave * 0.1;
      host.ears.forEach((e, i) => {
        e.rz = (i ? -1 : 1) * (0.16 + hop * 0.12);
        e.rx = rest ? 0 : -wobble(t, 0.66, 16, 4) * 0.5;
      });
      all.rz = wobble(t, 0.3, 26, 9) * 0.014;
    };
  },
  sound(s) {
    s.tone(170, 90, 0.1, 0.14, 0.3, "triangle");
    s.hiss(600, 0.36, 0.035, 0.52, 1100, 0.1);
    s.tone(520, 1040, 0.14, 0.14, 0.74, "triangle", 0.02);
    s.tone(1040, 1180, 0.12, 0.06, 0.88, "sine", 0.03);
  },
};
