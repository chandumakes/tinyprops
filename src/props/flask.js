import { add, group, ball, lathe, glass, paint, clamp, ease, wobble } from "../engine.js";

export const flask = {
  name: "flask",
  title: "Flask",
  use: "Beta feature",
  action: "Gets swirled and fizzes over.",
  yaw: -0.2,
  length: 2.8,
  hold: 1.1,
  make(root) {
    const all = group(root),
      pink = paint("#ff5fb0", 0.3),
      foam = paint("#ff9ed0", 0.3),
      clear = glass("#e8f6ff", 0.16);
    const juice = add(
      all,
      lathe([
        [0, 0.06],
        [0.7, 0.06, 0.12],
        [0.42, 0.86],
        [0, 0.86],
      ]),
      pink,
    );
    add(
      all,
      lathe([
        [0, 0],
        [0.8, 0, 0.16],
        [0.27, 1.28, 0.12],
        [0.27, 1.66, 0.03],
        [0.33, 1.7, 0.03],
        [0.33, 1.78, 0.03],
        [0.21, 1.78],
      ]),
      clear,
    );
    const bubbles = [
        [-0.16, 0.1, 0.12, 0],
        [0.14, 0.14, 0.16, 0.14],
        [-0.02, -0.05, 0.1, 0.3],
        [0.1, 0.1, 0.14, 0.46],
        [-0.1, 0.05, 0.17, 0.6],
        [0.04, 0.12, 0.11, 0.78],
      ].map(([x, z, r, at]) => [add(all, ball(r), foam, x, 0.9, z), x, r, at]),
      rest = [
        [-0.14, 0.98, 0.14],
        [0.16, 0.93, 0.11],
        [0.05, 1.2, 0.1],
      ].map(([x, y, r]) => add(all, ball(r), foam, x, y, 0.12));
    return (t) => {
      const on = t < 0 ? 0 : ease(t, 0, 0.15) * (1 - ease(t, 0.9, 1.5)),
        calm = 1 - ease(t, 2, 2.75);
      all.rz = t < 0 ? 0 : Math.sin(t * 13) * 0.13 * on;
      all.x = t < 0 ? 0 : -Math.sin(t * 13) * 0.05 * on;
      juice.rz = -all.rz * 0.25;
      const fizz = ease(t, 0.1, 0.4) * (1 - ease(t, 2.1, 2.6));
      bubbles.forEach(([b, x, r, at]) => {
        const k = clamp((t - 0.3 - at) / 1.15);
        b.show = t >= 0 && k > 0 && k < 1;
        b.y = 0.84 + k * 1.24;
        b.x =
          x * (1 - ease(k, 0.1, 0.5)) +
          Math.sin(k * 7 + r * 40) * 0.06 +
          ease(k, 0.75, 1) * x * 1.6;
        const s = ease(k, 0, 0.15) * (1 + ease(k, 0.8, 0.97) * 0.35) * (1 - ease(k, 0.97, 1));
        b.sx = b.sy = b.sz = Math.max(0.001, s);
      });
      rest.forEach((b, i) => {
        b.y =
          [0.98, 0.93, 1.2][i] +
          fizz * Math.sin(Math.max(0, t) * 9 + i * 2) * 0.04 +
          wobble(t, 0.1, 12, 3) * 0.03 * calm;
      });
    };
  },
  sound(s) {
    [0, 0.14, 0.3, 0.46, 0.6, 0.78].forEach((n, i) => {
      s.tone(420 + i * 60, 1050 + i * 90, 0.07, 0.07, 0.42 + n, "sine");
      s.tone(1300 + i * 120, 2300, 0.035, 0.06, 1.42 + n * 0.95, "sine");
    });
    s.hiss(5200, 1.3, 0.018, 0.3, 6400, 0.3);
  },
};
