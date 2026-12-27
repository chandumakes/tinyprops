import { add, group, box, ball, paint, ease, clamp, wobble, squash } from "../engine.js";

export const dice = {
  name: "dice",
  title: "Dice",
  use: "Surprise me",
  action: "Tumbles, and always lands on six.",
  yaw: -0.6,
  length: 2.5,
  hold: 1.7,
  make(root) {
    const S = 1.24,
      all = group(root),
      cube = group(all, 0, S / 2),
      white = paint("#fffaf0", 0.3),
      navy = paint("#2c3f8f", 0.4),
      red = paint("#ff5247", 0.4);
    add(cube, box(S, S, S, 0.22, 10), white);
    const a = 0.3,
      spots = {
        1: [[0, 0]],
        2: [
          [-a, a],
          [a, -a],
        ],
        3: [
          [-a, a],
          [0, 0],
          [a, -a],
        ],
        4: [
          [-a, a],
          [a, a],
          [-a, -a],
          [a, -a],
        ],
        5: [
          [-a, a],
          [a, a],
          [0, 0],
          [-a, -a],
          [a, -a],
        ],
        6: [
          [-a, a],
          [-a, 0],
          [-a, -a],
          [a, a],
          [a, 0],
          [a, -a],
        ],
      };
    for (const [n, rx, ry] of [
      [6, -Math.PI / 2, 0],
      [1, Math.PI / 2, 0],
      [3, 0, 0],
      [4, 0, Math.PI],
      [5, 0, Math.PI / 2],
      [2, 0, -Math.PI / 2],
    ]) {
      const f = group(cube);
      f.rx = rx;
      f.ry = ry;
      for (const [x, y] of spots[n]) {
        const p = add(f, ball(n === 1 ? 0.17 : 0.115), n === 1 ? red : navy, x, y, S / 2 - 0.005);
        p.sz = 0.16;
      }
    }
    return (t) => {
      // One high throw, then two smaller hops as it settles.
      const hops = [
          [0.12, 0.86, 1.02],
          [0.86, 1.24, 0.26],
          [1.24, 1.46, 0.07],
        ],
        h = hops.reduce((y, [a, b, k]) => {
          const u = clamp((t - a) / (b - a));
          return y + 4 * u * (1 - u) * k;
        }, 0),
        u = clamp((t - 0.12) / 0.74),
        v = ease(t, 0.86, 1.24);
      cube.y = S / 2 + h + Math.sin(u * Math.PI) * 0.12;
      cube.rx = t < 0 || t > 1.24 ? 0 : u * Math.PI * 2;
      cube.rz = t < 0 || t > 1.24 ? 0 : -u * Math.PI * 1.5 - v * Math.PI * 0.5;
      all.x = Math.sin(u * Math.PI) * -0.12;
      all.ry = wobble(t, 0.86, 9, 4) * 0.2;
      squash(
        all,
        -ease(t, 0, 0.1) * (1 - ease(t, 0.12, 0.2)) * 0.12 -
          wobble(t, 0.86, 28, 9) * 0.12 -
          wobble(t, 1.24, 30, 10) * 0.07,
      );
    };
  },
  sound(s) {
    s.tone(260, 520, 0.12, 0.07, 0.12, "sine", 0.02);
    for (const [a, v] of [
      [0.86, 0.2],
      [1.24, 0.13],
      [1.46, 0.07],
    ]) {
      s.tone(420, 170, 0.06, v, a, "triangle");
      s.hiss(1800, 0.035, v * 0.6, a, 900);
    }
    s.tone(784, 784, 0.18, 0.05, 1.62);
    s.tone(1175, 1175, 0.3, 0.05, 1.72);
  },
};
