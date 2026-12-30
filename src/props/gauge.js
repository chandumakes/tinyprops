import {
  add,
  group,
  ball,
  box,
  cyl,
  lathe,
  paint,
  matte,
  metal,
  clamp,
  ease,
  squash,
  wobble,
} from "../engine.js";
import { arc } from "../parts.js";

export const gauge = {
  name: "gauge",
  title: "Fuel gauge",
  use: "Out of credits",
  action: "Sinks to empty, sputters and starts blinking.",
  yaw: -0.34,
  length: 3.2,
  hold: 1.24,
  make(root, light) {
    const all = group(root),
      navy = paint("#33406e", 0.34),
      cream = paint("#fffaf0", 0.45),
      ink = matte("#2d2f45"),
      red = paint("#ff4550", 0.3),
      orange = paint("#ffab2e", 0.35),
      green = paint("#35c777", 0.35),
      steel = metal("#d4d8df", 0.25, 0.85);
    // Standing on two short feet.
    for (const g of [-1, 1]) {
      const f = add(all, cyl(0.1, 0.13, 0.26, 0.04), navy, g * 0.42, 0.13);
      f.rz = g * 0.3;
    }
    const dial = group(all, 0, 0.98),
      put = (s, m, z) => {
        const o = add(dial, s, m, 0, 0, z);
        o.rx = Math.PI / 2;
        return o;
      };
    put(
      lathe([
        [0, -0.24],
        [0.62, -0.24, 0.1],
        [0.86, -0.1, 0.1],
        [0.86, 0.1, 0.03],
        [0, 0.1],
      ]),
      navy,
      0,
    );
    put(
      lathe([
        [0.74, 0],
        [0.88, 0, 0.04],
        [0.88, 0.16, 0.05],
        [0.76, 0.18, 0.04],
        [0.74, 0.1],
        [0.74, 0],
      ]),
      steel,
      0.03,
    );
    put(cyl(0.77, 0.77, 0.06, 0.01), cream, 0.09);
    // From empty on the left to full on the right.
    const A = (k) => 0.61 - k * 0.72; // in turns
    for (const [a, b, m] of [
      [0, 0.2, red],
      [0.235, 0.52, orange],
      [0.555, 1, green],
    ]) {
      const o = add(dial, arc(0.56, 0.055, A(b), A(a)), m, 0, 0, 0.125);
      o.sz = 0.5;
    }
    for (let i = 0; i <= 8; i++) {
      const g = group(dial, 0, 0, 0.128);
      g.rz = A(i / 8) * Math.PI * 2;
      add(g, box(i % 4 ? 0.06 : 0.1, 0.026, 0.016, 0.006), ink, 0.42);
    }
    // A small petrol pump at the bottom, which lights up.
    const pump = group(dial, 0, -0.4, 0.13);
    const lamp = paint("#ff4550", 0.4),
      off = paint("#cfd3dc", 0.4);
    const icon = (m) => {
      const g = group(pump);
      add(g, box(0.17, 0.23, 0.03, 0.025), m, -0.025, 0.01);
      add(g, box(0.23, 0.035, 0.03, 0.012), m, -0.025, -0.115);
      add(g, box(0.105, 0.075, 0.034, 0.012), cream, -0.025, 0.055, 0.004);
      add(g, box(0.028, 0.17, 0.028, 0.012), m, 0.1, 0);
      add(g, box(0.05, 0.028, 0.028, 0.012), m, 0.078, 0.08);
      return g;
    };
    const dull = icon(off),
      lit = icon(lamp);
    const needle = group(dial, 0, 0, 0.17);
    add(needle, box(0.56, 0.05, 0.035, 0.016), red, 0.2);
    add(needle, ball(0.026), red, 0.48);
    const cap = add(dial, cyl(0.1, 0.11, 0.09, 0.03), navy, 0, 0, 0.17);
    cap.rx = Math.PI / 2;
    return (t) => {
      const fall = ease(t, 0.1, 0.86),
        fill = ease(t, 2.3, 2.95),
        // It sticks and jumps on the way down, and trembles at the bottom.
        jerk = fall > 0 && fall < 1 ? Math.sin(t * 34) * 0.012 : 0,
        empty = ease(t, 0.8, 0.9) * (1 - ease(t, 2.24, 2.36)),
        k =
          0.86 -
          0.84 * (fall - fill) +
          jerk +
          wobble(t, 0.86, 30, 6) * 0.05 +
          wobble(t, 2.8, 20, 16) * 0.035;
      const cough = [1.12, 1.4, 1.62].reduce((q, a) => q + wobble(t, a, 42, 13), 0);
      needle.rz = A(clamp(k, -0.02, 1.02)) * Math.PI * 2 + cough * 0.12;
      dial.rz = cough * 0.05;
      dial.y = 0.98 + Math.abs(cough) * 0.03;
      squash(all, cough * 0.03 - ease(t, 1.72, 1.9) * (1 - ease(t, 2.2, 2.5)) * 0.045);
      const on = empty * (Math.sin((t - 0.9) * 13) > -0.25 ? 1 : 0);
      lit.show = on > 0.4;
      dull.show = !lit.show;
      lamp.glow = [on * 0.9, on * 0.08, on * 0.1];
      pump.sx = pump.sy = 1 + on * 0.14;
      light.at = [0, 0.6, 0.7];
      light.c = [1, 0.14, 0.14];
      light.power = on * 0.35;
    };
  },
  sound(s) {
    s.tone(420, 130, 0.72, 0.06, 0.12, "sawtooth", 0.03);
    s.tone(240, 160, 0.05, 0.12, 0.86, "triangle");
    for (const [i, a] of [1.12, 1.4, 1.62].entries()) {
      s.tone(120 - i * 14, 60, 0.09, 0.12 - i * 0.02, a, "sawtooth", 0.005);
      s.hiss(500, 0.09, 0.08, a, 240);
    }
    for (const a of [0.92, 1.4, 1.88]) s.tone(1180, 1180, 0.09, 0.05, a, "sine", 0.004);
    s.tone(180, 520, 0.6, 0.05, 2.32, "triangle", 0.05);
    s.tone(880, 880, 0.12, 0.05, 2.95, "sine", 0.004);
  },
};
