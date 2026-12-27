import {
  add,
  group,
  cyl,
  ball,
  lathe,
  flame as fire,
  tube,
  paint,
  wax as tallow,
  matte,
  smoke as puff,
  ink,
  ease,
  spring,
  wobble,
} from "../engine.js";

export const candle = {
  name: "candle",
  title: "Candle",
  use: "Streak",
  action: "Lights up, flickers, then goes out.",
  yaw: 0.5,
  length: 4.2,
  hold: 1.5,
  make(root, lamp) {
    const blue = paint("#3b6fd4"),
      wax = tallow("#f6e8cc"),
      pool = paint("#f3dcae", 0.12),
      smoke = [0, 1, 2, 3].map(() => puff("#b5aea6"));
    add(
      root,
      lathe([
        [0, 0],
        [0.62, 0, 0.05],
        [0.98, 0.2, 0.05],
        [0.93, 0.25, 0.03],
        [0.58, 0.08, 0.06],
        [0, 0.08],
      ]),
      blue,
    );
    add(
      root,
      lathe([
        [0.36, 0.07],
        [0.46, 0.07, 0.02],
        [0.46, 0.3, 0.03],
        [0.38, 0.3, 0.02],
      ]),
      blue,
    );
    const ring = [];
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      ring.push([1.1 - Math.cos(a) * 0.2, 0.2 + Math.sin(a) * 0.2, 0]);
    }
    add(root, tube(ring, 0.05, 14), blue);
    add(
      root,
      lathe([
        [0, 0.1],
        [0.35, 0.1],
        [0.35, 1.18, 0.07],
        [0.27, 1.15, 0.04],
        [0.2, 1.1],
        [0, 1.1],
      ]),
      wax,
    );
    add(
      root,
      lathe([
        [0.235, 1.112],
        [0, 1.106],
      ]),
      pool,
    );
    add(
      root,
      lathe([
        [0.3, 0.075],
        [0.52, 0.075, 0.02],
        [0.5, 0.12, 0.03],
        [0.36, 0.15, 0.05],
        [0.3, 0.15],
      ]),
      wax,
    );
    for (const [a, h] of [
      [0.9, 0.42],
      [1.7, 0.22],
      [2.5, 0.55],
      [4.4, 0.34],
    ])
      add(
        root,
        tube(
          [
            [Math.cos(a) * 0.32, 1.12, Math.sin(a) * 0.32],
            [Math.cos(a) * 0.355, 1.04, Math.sin(a) * 0.355],
            [Math.cos(a) * 0.36, 1.02 - h, Math.sin(a) * 0.36],
          ],
          0.055,
          14,
        ),
        wax,
      );
    add(
      root,
      tube(
        [
          [0, 1.06, 0],
          [0.006, 1.16, 0],
          [0.03, 1.27, 0],
        ],
        0.02,
        10,
      ),
      ink,
    );
    const ember = matte("#ff5a1c");
    add(root, ball(0.023), ember, 0.032, 1.272).noShadow = true;
    const flame = group(root, 0.03, 1.22);
    const drop = (k) =>
      lathe([
        [0, 0],
        [0.06 * k, 0.01, 0.03],
        [0.155 * k, 0.17 * k, 0.14],
        [0.09 * k, 0.38 * k, 0.3],
        [0, 0.62 * k],
      ]);
    add(flame, drop(1), fire());
    const puffs = smoke.map((m, i) => add(root, ball(0.1 + i * 0.02), m));
    return (t) => {
      const on = Math.min(1.25, spring(t, 0.1, 14, 6)) * (1 - ease(t, 2.6, 2.78)),
        f = t < 0 ? 0 : Math.sin(t * 17) * 0.5 + Math.sin(t * 29 + 1) * 0.5;
      flame.show = on > 0.02;
      flame.sx = flame.sz = Math.max(0.001, on * (1 - f * 0.05));
      flame.sy = Math.max(0.001, on * (1 + f * 0.09));
      flame.rz = Math.sin(t * 7) * 0.07 + ease(t, 2.5, 2.75) * 0.6;
      ember.glow = [2 * Math.max(on, ease(t, 2.6, 2.7) * (1 - ease(t, 2.8, 3.6))), 0.3 * on, 0];
      ember.c = on > 0.1 || (t > 2.6 && t < 3.5) ? [1, 0.1, 0.02] : [0.02, 0.02, 0.02];
      lamp.at = [0.03, 1.55, 0.1];
      lamp.power = on * (0.5 + f * 0.06);
      puffs.forEach((p, i) => {
        const k = (t - 2.72 - i * 0.11) / 0.85;
        p.show = k > 0 && k < 1;
        p.x = 0.05 + Math.sin(k * 6 + i) * 0.09;
        p.y = 1.32 + k * 0.95;
        p.sx = p.sy = p.sz = Math.max(0.001, 0.35 + k);
        smoke[i].q[3] = 0.26 * (1 - Math.max(0, k));
      });
    };
  },
  sound(s) {
    s.hiss(3200, 0.3, 0.1, 0.02, 1200);
    s.hiss(700, 0.28, 0.12, 2.55, 1500);
  },
};
