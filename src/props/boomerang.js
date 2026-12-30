import {
  add,
  group,
  ball,
  lathe,
  tube,
  paint,
  wood,
  brass,
  metal,
  clamp,
  ease,
  toss,
  wobble,
} from "../engine.js";
import { curve, figure } from "../parts.js";

const AWAY = 0.34,
  BACK = 1.72;
export const boomerang = {
  name: "boomerang",
  title: "Boomerang",
  use: "Refunded",
  action: "Flies off and comes back with your coin.",
  yaw: -0.28,
  length: 3.1,
  hold: 1.86,
  make(root) {
    const all = group(root),
      timber = wood("#e08a3c"),
      dark = paint("#8c3f22", 0.45),
      cream = paint("#fff0d2", 0.45),
      teal = paint("#2fb8ac", 0.4),
      gold = metal("#ffc43a", 0.24, 0.62),
      rim = brass;
    // A small stand that holds it, and a dish for the coin.
    add(
      all,
      lathe([
        [0, 0],
        [0.66, 0, 0.03],
        [0.7, 0.13, 0.05],
        [0.62, 0.15, 0.03],
        [0.56, 0.09, 0.05],
        [0, 0.08],
      ]),
      teal,
    );
    const V = curve(
      [
        [-0.78, -0.3, 0],
        [-0.42, 0.16, 0],
        [0, 0.42, 0],
        [0.42, 0.16, 0],
        [0.78, -0.3, 0],
      ],
      9,
    );
    const fly = group(all),
      spin = group(fly);
    const flat = add(spin, tube(V, 0.15, 24), timber);
    flat.sz = 0.42;
    for (const [i, j, m] of [
      [3, 6, cream],
      [7, 10, dark],
      [V.length - 11, V.length - 8, dark],
      [V.length - 7, V.length - 4, cream],
    ]) {
      const b = add(spin, tube(V.slice(i, j + 1), 0.157, 24), m);
      b.sz = 0.425;
    }
    const mark = add(spin, ball(0.075, 1), cream, 0, 0.41, 0.045);
    mark.sz = 0.5;
    const coin = group(all),
      face = group(coin);
    add(
      face,
      lathe([
        [0, -0.045],
        [0.27, -0.045, 0.02],
        [0.27, 0.045, 0.02],
        [0, 0.045],
      ]),
      gold,
    ).rx = Math.PI / 2;
    for (const g of [-1, 1]) {
      const r = add(
        face,
        lathe([
          [0.2, 0],
          [0.255, 0, 0.01],
          [0.255, 0.022, 0.01],
          [0.2, 0.022, 0.01],
          [0.2, 0],
        ]),
        rim,
        0,
        0,
        g * 0.04,
      );
      r.rx = (g * Math.PI) / 2;
      figure(face, "$", 0.024, rim, 0, 0, g * 0.05, 0.36);
    }
    return (t) => {
      const k = clamp((t - AWAY) / (BACK - AWAY)),
        out = t >= AWAY && t < BACK,
        a = ease(k, 0, 1) * 0.35 + k * 0.65,
        // Out to the right, round the back, and in again from the left.
        th = a * Math.PI * 2,
        wind = ease(t, 0.08, 0.26) * (1 - ease(t, 0.28, AWAY + 0.04)),
        land = wobble(t, BACK, 20, 6);
      fly.x = out ? Math.sin(th) * 0.95 : 0;
      fly.z = out ? -(1 - Math.cos(th)) * 1.15 : 0;
      fly.y = 0.53 + (out ? Math.sin(k * Math.PI) * 0.95 : 0) - wind * 0.08 + land * 0.05;
      fly.rx = out ? -0.95 * Math.sin(k * Math.PI) : 0;
      fly.rz = wind * 0.3 + land * 0.12;
      spin.rz = t < 0 ? 0 : -k * Math.PI * 2 * 5;
      const s = 1 - (out ? Math.sin(k * Math.PI) * 0.3 : 0);
      fly.sx = fly.sy = fly.sz = s;
      // The coin rides home in the bend, then drops into the dish and pops off at the end.
      const ride = k > 0.5 && t < BACK + 0.12,
        drop = clamp((t - BACK - 0.12) / 0.26) ** 2,
        leave = ease(t, 2.7, 2.98);
      coin.show = k > 0.5 && leave < 0.99;
      const y = 0.14,
        rest = 0.36;
      coin.x = ride ? fly.x : 0;
      coin.z = ride ? fly.z + 0.05 : 0.05 + drop * 0.24;
      coin.y = ride
        ? fly.y - y * s
        : 0.53 -
          y +
          (rest - 0.39) * drop +
          toss(t, BACK + 0.12, BACK + 0.38) * 0.2 +
          Math.abs(wobble(t, BACK + 0.38, 15, 6)) * 0.13;
      const grow = clamp((k - 0.5) * 8) * s * (1 - leave);
      coin.sx = coin.sy = coin.sz = Math.max(0.01, grow);
      face.ry = out ? k * Math.PI * 8 : ease(t, BACK + 0.12, BACK + 0.9) * Math.PI * 2;
    };
  },
  sound(s) {
    s.hiss(700, 0.2, 0.08, 0.28, 1800, 0.03);
    for (let i = 0; i < 9; i++) {
      const k = i / 8;
      s.hiss(
        900 + Math.sin(k * 3.14) * 500,
        0.09,
        0.025 + Math.abs(k - 0.5) * 0.12,
        AWAY + 0.08 + i * 0.145,
        600,
        0.03,
      );
    }
    s.tone(260, 170, 0.07, 0.16, BACK, "triangle");
    s.tone(1760, 1740, 0.34, 0.07, BACK + 0.38, "sine", 0.003);
    s.tone(2637, 2620, 0.3, 0.05, BACK + 0.4, "sine", 0.003);
    for (const [a, v] of [
      [BACK + 0.58, 0.03],
      [BACK + 0.72, 0.018],
    ])
      s.tone(2300, 2280, 0.12, v, a, "sine", 0.003);
  },
};
