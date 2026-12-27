import { add, group, cyl, lathe, paint, steel, clamp, squash, wobble } from "../engine.js";

const GREEN = paint("#35b46a").c,
  RED = paint("#e6483f").c,
  OFF = paint("#5b5f68").c;
export const battery = {
  name: "battery",
  title: "Battery",
  use: "Charging",
  action: "Runs empty, then fills up bar by bar.",
  yaw: 0.3,
  length: 2.8,
  hold: 1.1,
  make(root) {
    const all = group(root),
      dark = paint("#33363d");
    add(all, cyl(0.6, 0.6, 1.72, 0.1), dark, 0, 0.86);
    add(all, cyl(0.24, 0.24, 0.2, 0.05), steel, 0, 1.8);
    add(all, cyl(0.42, 0.42, 0.06, 0.02), steel, 0, 1.72);
    const bars = [0, 1, 2, 3].map((i) => {
      const m = paint("#35b46a"),
        g = group(all, 0, 0.2 + i * 0.355);
      add(
        g,
        lathe([
          [0.5, 0],
          [0.665, 0, 0.06],
          [0.665, 0.285, 0.06],
          [0.5, 0.285],
        ]),
        m,
      );
      return [g, m];
    });
    return (t) => {
      // Empties from the top down, one red bar is left, then up again.
      bars.forEach(([g, m], i) => {
        const out = 0.08 + (3 - i) * 0.09,
          back = i ? 0.95 + i * 0.34 : 0.95,
          on = t < out || t >= back || !i;
        m.c = !on ? OFF : t >= 0.35 && t < 1.29 && !i ? RED : GREEN;
        const k = 1 + (t >= back ? wobble(t, back, 18, 7) * 0.16 : 0);
        g.sx = g.sz = k;
        const e = t >= back ? Math.exp(-(t - back) * 6) * 0.45 : 0;
        m.glow = m.c.map(
          (x) =>
            x *
            (e + (!i && t > 0.35 && t < 0.95 ? 0.35 * Math.abs(Math.sin((t - 0.35) * 10.5)) : 0)),
        );
      });
      squash(all, -wobble(t, 1.97, 24, 7) * 0.07);
    };
  },
  sound(s) {
    [0.08, 0.17, 0.26].forEach((a, i) =>
      s.tone(520 - i * 90, 460 - i * 90, 0.07, 0.06, a, "triangle"),
    );
    [523, 659, 784, 1047].forEach((n, i) =>
      s.tone(n, n, i > 2 ? 0.45 : 0.12, 0.09, i ? 0.95 + i * 0.34 : 0.95),
    );
  },
};
