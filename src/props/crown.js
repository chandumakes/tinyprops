import { add, group, ball, mesh, metal, paint, clamp, squash, toss, wobble } from "../engine.js";
import { puff } from "../parts.js";

export const crown = {
  name: "crown",
  title: "Crown",
  use: "Upgraded",
  action: "Hops, turns and sits back down.",
  yaw: 0.2,
  length: 2,
  hold: 0.45,
  make(root) {
    const all = group(root),
      gold = metal("#ffbd38", 0.25, 0.5),
      red = paint("#ff4d6d", 0.22),
      blue = paint("#3f9bff", 0.22),
      N = 100,
      P = 5,
      tall = (a) => {
        const k = Math.abs((((a / (Math.PI * 2)) * P) % 1) * 2 - 1);
        return 0.5 + k ** 1.25 * 0.62;
      },
      p = [],
      n = [],
      t = [];
    // A ring with a zigzag top, wider the higher it gets.
    const rows = [
      [1, 0, 0],
      [1, 1, 0],
      [0.97, 1.03, 0],
      [0.92, 1.02, 1],
      [0.89, 0, 1],
    ];
    rows.forEach(([w, h, inside], i) => {
      for (let j = 0; j <= N; j++) {
        const a = (j / N) * Math.PI * 2,
          y = Math.max(0, tall(a) * h),
          r = (0.74 + y * 0.2) * w,
          g = i === 2 ? 0 : inside ? -1 : 1;
        p.push(Math.sin(a) * r, y + 0.06, Math.cos(a) * r);
        n.push(Math.sin(a) * g, i === 2 ? 1 : -0.2 * g, Math.cos(a) * g);
        if (i < 4 && j < N)
          t.push(...[0, N + 1, N + 2, 0, N + 2, 1].map((v) => i * (N + 1) + j + v));
      }
    });
    add(all, mesh(p, n, t), gold);
    for (let i = 0; i < P; i++) {
      const a = (i / P) * Math.PI * 2,
        b = a + Math.PI / P;
      add(all, ball(0.115), i % 2 ? blue : red, Math.sin(a) * 0.975, 1.25, Math.cos(a) * 0.975);
      const g = add(
        all,
        ball(0.13, 1.2),
        i % 2 ? red : blue,
        Math.sin(b) * 0.775,
        0.28,
        Math.cos(b) * 0.775,
      );
      g.ry = b;
      g.sz = 0.6;
    }
    return (t) => {
      const f = clamp((t - 0.12) / 0.62);
      all.y = toss(t, 0.12, 0.74) * 0.7 + toss(t, 0.74, 0.98) * 0.08;
      all.ry = ((f * f * (3 - 2 * f) * Math.PI * 2) / P) * 5;
      all.rz = Math.sin(f * Math.PI) * -0.16 + wobble(t, 0.74, 13, 5) * 0.04;
      squash(
        all,
        (t < 0.12 ? -0.1 * clamp(t / 0.12) : -0.1 * clamp(1 - (t - 0.12) / 0.08)) -
          wobble(t, 0.74, 24, 8) * 0.1,
      );
    };
  },
  sound(s) {
    s.tone(300, 680, 0.18, 0.08, 0.1);
    s.tone(420, 210, 0.1, 0.16, 0.74, "triangle");
    s.tone(1900, 1850, 0.1, 0.05, 0.75, "square");
    [784, 988, 1175].forEach((n) => s.tone(n, n, 0.7, 0.05, 0.86));
  },
};
