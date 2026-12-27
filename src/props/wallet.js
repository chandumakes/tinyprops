import {
  add,
  group,
  box,
  ball,
  plate,
  tube,
  paint,
  brass,
  ease,
  clamp,
  spring,
  wobble,
} from "../engine.js";
import { figure, arc, puff } from "../parts.js";

export const wallet = {
  name: "wallet",
  title: "Wallet",
  use: "Balance added",
  action: "Opens up, takes the cash, snaps shut.",
  yaw: -0.3,
  length: 2.6,
  hold: 0.95,
  make(root) {
    const all = group(root),
      teal = paint("#12b5a4", 0.48),
      deep = paint("#0b9184", 0.5),
      thread = paint("#a9f2e6", 0.55),
      mint = paint("#86e07a", 0.5),
      leaf = paint("#eaffdf", 0.5),
      body = [
        [-0.95, -0.6, 0.24],
        [0.95, -0.6, 0.24],
        [0.95, 0.6, 0.2],
        [-0.95, 0.6, 0.2],
      ];
    const back = group(all, 0, 0, -0.1),
      front = group(all, 0, 0, 0.1);
    add(back, puff(body, 0.3, 5), deep, 0, 0.64);
    add(
      front,
      puff(
        body.map(([x, y, r]) => [x, y > 0 ? y - 0.1 : y, r]),
        0.34,
        5,
      ),
      teal,
      0,
      0.62,
    );
    // Stitches along the edge.
    for (let i = 0; i < 11; i++)
      add(front, box(0.09, 0.024, 0.03, 0.01), thread, -0.75 + i * 0.15, 0.15, 0.155);
    for (const g of [-1, 1])
      for (let i = 0; i < 5; i++)
        add(front, box(0.024, 0.09, 0.03, 0.01), thread, g * 0.835, 0.28 + i * 0.15, 0.15);
    const strap = group(front, 0.95, 0.62, 0.12);
    add(
      strap,
      plate(
        [
          [-0.62, -0.2, 0.19],
          [0.04, -0.2, 0.1],
          [0.04, 0.2, 0.1],
          [-0.62, 0.2, 0.19],
        ],
        0.1,
        { bevel: 0.035 },
      ),
      deep,
      0,
      0,
      0.07,
    );
    add(strap, ball(0.09), brass, -0.42, 0, 0.13);
    const notes = [0, 1, 2].map((i) => {
        const g = group(all, 0, 0, -0.02 + i * 0.03),
          n = group(g, 0, 0.5);
        add(
          n,
          plate(
            [
              [-0.66, -0.42, 0.06],
              [0.66, -0.42, 0.06],
              [0.66, 0.42, 0.06],
              [-0.66, 0.42, 0.06],
            ],
            0.04,
            { bevel: 0.012 },
          ),
          mint,
        );
        add(n, arc(0.23, 0.028), leaf, 0, 0.08, 0.02);
        figure(n, "$", 0.1, leaf, 0, 0.08, 0.025, 0.36);
        return g;
      }),
      set = [
        [-0.12, 0.64, 0.13],
        [0.04, 0.6, 0],
        [0.16, 0.54, -0.13],
      ];
    return (t) => {
      const rest = t < 0,
        up = ease(t, 0.02, 0.34),
        wide = ease(t, 0.02, 0.28) * (1 - ease(t, 1.24, 1.42)),
        hit = wobble(t, 1.42, 20, 6.5);
      front.rx = wide * 0.3;
      back.rx = -wide * 0.12;
      // They all hop out, then drop back in one after another.
      notes.forEach((g, i) => {
        const f = clamp((t - 0.56 - i * 0.2) / 0.28),
          k = rest ? 0 : up * (1 - f * f);
        g.x = set[i][0] * (1 + k * 2.6);
        g.y = set[i][1] + k * 0.72;
        g.rz = set[i][2] * (1 + k * 1.4) + (rest ? 0 : Math.sin(t * 7 + i) * 0.05 * k);
      });
      strap.ry = wide * 0.5;
      all.sx = 1 + hit * 0.07;
      all.sy = 1 - hit * 0.07;
      all.sz = 1 + Math.max(0, hit) * 0.25;
    };
  },
  sound(s) {
    s.tone(620, 900, 0.05, 0.07, 0.03, "square");
    s.hiss(2400, 0.22, 0.05, 0.04, 3600, 0.05);
    [0, 1, 2].forEach((i) => {
      s.hiss(3000, 0.13, 0.06, 0.68 + i * 0.2, 1300, 0.03);
      s.tone(170 + i * 30, 110 + i * 20, 0.07, 0.11, 0.83 + i * 0.2, "triangle");
    });
    s.tone(900, 480, 0.04, 0.14, 1.41, "square");
    s.tone(1175, 1175, 0.1, 0.06, 1.5);
    s.tone(1568, 1568, 0.3, 0.06, 1.6);
  },
};
