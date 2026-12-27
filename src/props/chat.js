import { add, group, ball, plate, tube, paint, ease, spring, wobble, squash } from "../engine.js";

export const chat = {
  name: "chat",
  title: "Speech bubble",
  use: "New message",
  action: "Types for a moment, then smiles.",
  yaw: -0.3,
  length: 3.3,
  hold: 2.3,
  make(root) {
    const all = group(root, -0.55, 0.14),
      bubble = group(all, 0.55, 1),
      blue = paint("#4aa3ff", 0.32),
      white = paint("#ffffff", 0.35);
    add(
      bubble,
      plate(
        [
          [-0.95, -0.6, 0.42],
          [0.95, -0.6, 0.42],
          [0.95, 0.6, 0.42],
          [-0.95, 0.6, 0.42],
        ],
        0.52,
        { bevel: 0.2 },
      ),
      blue,
    );
    add(
      bubble,
      plate(
        [
          [-0.62, -0.5, 0.02],
          [-0.12, -0.5, 0.02],
          [-0.66, -0.92, 0.07],
        ],
        0.3,
        { bevel: 0.08 },
      ),
      blue,
    );
    const face = group(bubble, 0, 0.02, 0.25),
      smile = [];
    for (let i = 0; i <= 20; i++) {
      const a = Math.PI * (1.14 + (i / 20) * 0.72);
      smile.push([Math.cos(a) * 0.3, Math.sin(a) * 0.26 + 0.06, 0.02]);
    }
    const eyes = [-1, 1].map((g) => {
      const e = add(face, ball(0.085, 1.35), white, g * 0.27, 0.15);
      e.sz = 0.55;
      return e;
    });
    add(face, tube(smile, 0.048, 14), white);
    const dots = [-1, 0, 1].map((g) => {
      const d = add(bubble, ball(0.125), white, g * 0.4, 0, 0.26);
      d.sz = 0.6;
      return d;
    });
    return (t) => {
      // Shrinks into its tail, pops back out, types, then the dots turn into a face.
      const rest = t < 0,
        k = rest ? 1 : t < 0.34 ? 1 - ease(t, 0.02, 0.26) : spring(t, 0.34, 15, 6.5),
        typing = t > 0.3 && t < 1.94,
        happy = rest ? 1 : t < 0.3 ? 1 : spring(t, 1.86, 17, 7),
        q = wobble(t, 1.86, 20, 7) * 0.09;
      all.sx = all.sz = Math.max(0.001, k * (1 - q / 2));
      all.sy = Math.max(0.001, k * (1 + q));
      all.rz = rest ? 0 : (1 - k) * 0.35;
      dots.forEach((d, i) => {
        d.show = typing;
        const s = spring(t, 0.5 + i * 0.07, 18, 8) * (1 - ease(t, 1.76, 1.92)),
          a = (t - 0.72 - i * 0.13) / 0.5,
          b =
            a > 0 && a < 2.2
              ? Math.max(0, Math.sin(((a % 1.1) * Math.PI) / 0.6)) * (a % 1.1 < 0.6 ? 1 : 0)
              : 0;
        d.sx = d.sy = Math.max(0.001, s);
        d.sz = d.sx * 0.6;
        d.y = b * 0.2;
      });
      face.show = !typing || t > 1.86;
      face.sx = face.sy = Math.max(0.001, happy);
      const blink = 1 - toBlink(t);
      eyes.forEach((e) => {
        e.sy = Math.max(0.08, blink);
      });
      bubble.rx = wobble(t, 2.3, 9, 3.5) * 0.16;
    };
  },
  sound(s) {
    s.tone(520, 260, 0.16, 0.05, 0.04, "sine", 0.02);
    s.tone(260, 700, 0.12, 0.13, 0.35, "sine", 0.01);
    [0, 1].forEach((r) =>
      [0, 1, 2].forEach((i) =>
        s.tone(620 + i * 90, 700 + i * 90, 0.05, 0.045, 0.8 + r * 0.55 + i * 0.13, "sine", 0.008),
      ),
    );
    s.tone(784, 790, 0.22, 0.08, 1.88);
    s.tone(1175, 1180, 0.3, 0.07, 1.98);
  },
};
const toBlink = (t) => (t > 2.55 && t < 2.71 ? Math.sin(((t - 2.55) / 0.16) * Math.PI) : 0);
