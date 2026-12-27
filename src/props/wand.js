import { add, group, ball, tube, paint, metal, clamp, ease, spring, wobble } from "../engine.js";
import { puff } from "../parts.js";

// Four soft points: the sign everyone knows for AI.
const four = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2,
    r = i % 2 ? 0.4 : 1.04;
  return [Math.cos(a) * r, Math.sin(a) * r, i % 2 ? 0.32 : 0.09];
});
const START = 0.3,
  END = 1.1,
  C = [-0.36, 1.27],
  R = [0.52, 0.38],
  path = (k) => {
    const a = Math.PI / 2 + k * Math.PI * 2;
    return [C[0] + Math.cos(a) * R[0], C[1] + Math.sin(a) * R[1]];
  };
export const wand = {
  name: "wand",
  title: "Magic wand",
  use: "Made by AI",
  action: "Draws a ring of light, then bursts.",
  yaw: 0,
  length: 2.5,
  hold: 0.95,
  make(root) {
    // Built downwards from the tip, because the tip is what gets steered.
    const g = group(root),
      gold = metal("#ffc23c", 0.22, 0.5),
      stick = paint("#6a45f0", 0.25),
      white = paint("#fff6e4", 0.4),
      one = puff(four, 0.62, 3),
      tip = group(g);
    g.sz = 0.95;
    const head = add(tip, one, paint("#ffcb2e", 0.2));
    head.sx = head.sy = head.sz = 0.4;
    add(
      g,
      tube(
        [
          [0, -0.2, 0],
          [0, -1.42, 0],
        ],
        0.085,
        20,
      ),
      stick,
    );
    const twist = Array.from({ length: 90 }, (_, i) => {
      const a = (i / 89) * Math.PI * 9;
      return [Math.cos(a) * 0.078, -0.42 - (i / 89) * 0.68, Math.sin(a) * 0.078];
    });
    add(g, tube(twist, 0.022, 8), white);
    for (const [y, r] of [
      [-0.33, 0.115],
      [-1.14, 0.11],
    ])
      add(g, ball(r, 0.55), gold, 0, y);
    add(g, ball(0.135, 0.95), gold, 0, -1.45);
    const colors = ["#ff5fa8", "#ff9a4a", "#ffd23f", "#4fd1a1", "#3fb0ff", "#9a7bff"].map((c) =>
        paint(c, 0.3),
      ),
      beads = Array.from({ length: 120 }, (_, i) => {
        const [x, y] = path(i / 120),
          o = add(root, ball(0.07, 1, 8), colors[(i / 20) | 0], x, y, -0.02);
        o.noShadow = true;
        return o;
      });
    const bits = Array.from({ length: 8 }, (_, i) => {
        const o = add(root, one, colors[i % 6]);
        o.noShadow = true;
        return o;
      }),
      still = [
        [0.3, 1.86, 0.15, 0],
        [-0.92, 1.28, 0.11, 4],
      ].map(([x, y, s, c]) => [add(root, one, colors[c], x, y, 0.05), s]);
    return (t) => {
      const back = ease(t, 0, 0.24) * (1 - ease(t, 0.24, 0.42)),
        k = ease(t, START, END),
        [x, y] = path(k),
        up = t < 0 ? 0 : k * (1 - k) * 4,
        flick = wobble(t, END, 13, 5) * (1 - ease(t, 1.8, 2.4));
      g.x = x + back * 0.16;
      g.y = y + back * 0.1 + flick * 0.05;
      g.z = 0.12;
      g.rz = 0.62 + (C[1] + R[1] - y) * 0.56 - back * 0.22 + flick * 0.16;
      tip.rz = -k * Math.PI * 2;
      const pop = 1 + Math.max(0, wobble(t, END - 0.04, 11, 5)) * 0.5 + up * 0.12;
      tip.sx = tip.sy = tip.sz = pop;
      // The ring lights up behind the tip, thick at the front, and fades from the far end.
      beads.forEach((o, i) => {
        const u = i / 120,
          on = t > START && k > u ? 1 : 0,
          born = (() => {
            let a = START,
              b = END;
            for (let n = 0; n < 9; n++) {
              const m = (a + b) / 2;
              if (ease(m, START, END) < u) a = m;
              else b = m;
            }
            return a;
          })(),
          age = t - born,
          s = on ? ease(age, 0, 0.06) * (1 - ease(age, 0.3, 0.95)) : 0;
        o.show = s > 0.02;
        o.sx = o.sy = o.sz = Math.max(0.001, s);
      });
      bits.forEach((o, i) => {
        const f = clamp((t - END + 0.04) / 0.8),
          a = (i / 8) * Math.PI * 2 + 0.35,
          far = (1 - (1 - f) ** 3) * (0.5 + (i % 2) * 0.22);
        o.show = f > 0 && f < 1;
        o.x = C[0] + Math.cos(a) * far * 1.25;
        o.y = C[1] + R[1] + Math.sin(a) * far - f * f * 0.22;
        o.z = 0.3;
        o.rz = f * 2;
        o.sx =
          o.sy =
          o.sz =
            Math.max(0.001, ease(f, 0, 0.14) * (1 - ease(f, 0.5, 1)) * (0.12 + (i % 3) * 0.025));
      });
      still.forEach(([o, s], i) => {
        const v =
          (t < 0
            ? 1
            : 1 -
              ease(t, 0, 0.2) +
              spring(t, 1.75 + i * 0.16, 12, 7.5) * (t < 1.75 + i * 0.16 ? 0 : 1)) * s;
        o.sx = o.sy = o.sz = Math.max(0.001, v);
        o.show = v > 0.003;
      });
    };
  },
  sound(s) {
    s.hiss(900, 0.8, 0.05, 0.28, 4200, 0.3);
    [784, 988, 1175, 1319, 1568, 1976].forEach((n, i) =>
      s.tone(n, n, 0.22, 0.035, 0.34 + i * 0.12, "sine", 0.02),
    );
    [2093, 2637, 3136].forEach((n, i) => s.tone(n, n, 0.7, 0.05, 1.08 + i * 0.05, "sine", 0.005));
    s.hiss(7000, 0.5, 0.02, 1.08, 4000, 0.01);
  },
};
