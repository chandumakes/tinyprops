import {
  add,
  group,
  box,
  cyl,
  ball,
  lathe,
  tube,
  paint,
  matte,
  brass,
  steel,
  ink,
  clamp,
  wobble,
} from "../engine.js";

export const clock = {
  name: "clock",
  title: "Alarm clock",
  use: "Reminder",
  action: "Rattles its bells until you notice.",
  yaw: 0.4,
  length: 2.55,
  hold: 0.4,
  make(root) {
    const all = group(root),
      teal = paint("#2f9fb0"),
      face = group(all, 0, 0.92);
    for (const g of [-1, 1])
      add(
        all,
        tube(
          [
            [g * 0.38, 0.45, 0],
            [g * 0.62, 0.06, 0.1],
          ],
          0.07,
          14,
        ),
        steel,
      );
    const drum = group(face);
    drum.rx = Math.PI / 2;
    add(
      drum,
      lathe([
        [0, -0.28],
        [0.74, -0.28, 0.1],
        [0.78, 0.24, 0.04],
        [0.78, 0.3, 0.03],
        [0.7, 0.3, 0.03],
        [0.68, 0.22],
        [0, 0.22],
      ]),
      teal,
    );
    add(drum, cyl(0.69, 0.69, 0.02, 0.005), matte("#fffaf0"), 0, 0.225);
    for (let i = 0; i < 12; i += 3) {
      const a = (i / 12) * Math.PI * 2;
      const m = add(
        face,
        box(0.05, 0.14, 0.012, 0.005),
        ink,
        Math.sin(a) * 0.56,
        Math.cos(a) * 0.56,
        0.24,
      );
      m.rz = -a;
    }
    const hand = (l, w, a, m, z) => {
      const h = group(face, 0, 0, z);
      h.rz = a;
      add(h, box(w, l, 0.02, 0.008), m, 0, l / 2 - 0.05);
      return h;
    };
    hand(0.36, 0.07, 0.9, ink, 0.25);
    const long = hand(0.53, 0.055, -1.02, ink, 0.27);
    add(face, cyl(0.065, 0.065, 0.05, 0.015), paint("#e6483f"), 0, 0, 0.28).rx = Math.PI / 2;
    const bells = [-1, 1].map((g) => {
        const b = group(all, g * 0.42, 1.6);
        b.rz = -g * 0.5;
        add(b, cyl(0.035, 0.035, 0.2), steel, 0, 0);
        const p = [[0.31, 0.04, 0.02]];
        for (let i = 0; i <= 16; i++) {
          const a = ((i / 16) * Math.PI) / 2;
          p.push([Math.cos(a) * 0.3, 0.06 + Math.sin(a) * 0.26]);
        }
        add(b, lathe(p), brass);
        add(b, ball(0.05), steel, 0, 0.34);
        return b;
      }),
      hammer = group(all, 0, 1.62);
    add(hammer, cyl(0.025, 0.025, 0.34), steel, 0, 0.15);
    add(hammer, box(0.2, 0.1, 0.1, 0.035), steel, 0, 0.32);
    root.sx = root.sy = root.sz = 0.94;
    return (t) => {
      const on = t < 0 ? 0 : clamp(t / 0.05) * clamp((1.5 - t) / 0.15),
        s = Math.sin(t * 85);
      hammer.rz = on * s * 0.32;
      all.rz = on * Math.sin(t * 70) * 0.035 + wobble(t, 1.5, 20, 8) * 0.04;
      all.y = on * Math.abs(Math.sin(t * 42)) * 0.06;
      all.x = on * Math.sin(t * 53) * 0.025;
      bells.forEach((b, i) => (b.rz = (i ? -0.5 : 0.5) + on * s * 0.04));
      long.rz = -1.02 - on * 0;
    };
  },
  sound(s) {
    for (let i = 0; i < 20; i++) {
      s.tone(i % 2 ? 2350 : 2620, i % 2 ? 2340 : 2610, 0.12, 0.06, i * 0.073);
      s.tone(4700, 4690, 0.05, 0.02, i * 0.073);
    }
  },
};
