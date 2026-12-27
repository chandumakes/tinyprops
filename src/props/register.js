import {
  add,
  group,
  box,
  cyl,
  plate,
  tube,
  paint,
  matte,
  metal,
  steel,
  chrome,
  ink,
  ease,
  spring,
  toss,
  wobble,
  squash,
} from "../engine.js";
import { digit } from "../parts.js";

export const register = {
  name: "register",
  title: "Cash register",
  use: "Paid",
  action: "Rings up and throws the drawer open.",
  yaw: -0.55,
  length: 3.45,
  hold: 1,
  make(root) {
    const all = group(root),
      mint = paint("#2f9e83"),
      cream = paint("#f7ecd6"),
      red = paint("#e6483f"),
      gold = metal("#ffd35e", 0.28),
      silver = metal("#eceff3", 0.28),
      tray = paint("#14705b", 0.6),
      W = 1.9,
      D = 1.5;
    // The base is a real hollow case: four walls and a back.
    const h = 0.3;
    add(
      all,
      plate(
        [
          [-W / 2, -h, 0.08],
          [W / 2, -h, 0.08],
          [W / 2, h, 0.08],
          [-W / 2, h, 0.08],
        ],
        D,
        { bevel: 0.025, wall: 0.075 },
      ),
      mint,
      0,
      0.37,
    );
    add(all, box(W - 0.1, 2 * h - 0.1, 0.05, 0.01), ink, 0, 0.37, -D / 2 + 0.05);
    for (const x of [-0.7, 0.7])
      for (const z of [-0.55, 0.55]) add(all, cyl(0.09, 0.08, 0.08, 0.025), ink, x, 0.04, z);
    const side = add(
      all,
      plate(
        [
          [-0.62, 0, 0.04],
          [0.7, 0, 0.05],
          [0.7, 0.14, 0.07],
          [-0.05, 0.64, 0.1],
          [-0.62, 0.64, 0.1],
        ],
        1.7,
        { bevel: 0.05 },
      ),
      mint,
      0,
      0.67,
    );
    side.ry = -Math.PI / 2;
    const keys = group(all, 0, 1.115, 0.34);
    keys.rx = 0.588;
    add(keys, box(1.5, 0.03, 0.78, 0.012), tray, 0, -0.015);
    const caps = [];
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++) {
        const last = c === 3,
          k = group(keys, -0.54 + c * 0.36, 0.045, -0.245 + r * 0.245);
        add(k, box(0.27, 0.1, 0.19, 0.04), last ? red : cream);
        caps.push(k);
      }
    const sign = group(all, 0, 1.3, -0.34);
    add(sign, cyl(0.08, 0.09, 0.22, 0.02), steel, 0, 0.06);
    add(sign, box(1.24, 0.48, 0.28, 0.1), mint, 0, 0.38);
    add(sign, box(1.06, 0.32, 0.04, 0.02), ink, 0, 0.38, 0.125);
    const green = matte("#5dffb0");
    [2, 4, 0, 0].forEach((n, i) => digit(sign, n, 0.21, green, -0.27 + i * 0.19, 0.38, 0.156));
    add(sign, box(0.03, 0.03, 0.01, 0.003, 2), green, 0.015, 0.285, 0.156);
    // The drawer: floor, four walls, coin cups and note slots with clips.
    const drawer = group(all, 0, 0.36),
      z0 = 0.1;
    add(drawer, box(1.8, 0.47, 0.07, 0.03), mint, 0, 0, D / 2 + 0.02);
    add(drawer, box(1.62, 0.32, 0.02, 0.01), cream, 0, 0, D / 2 + 0.056);
    add(
      drawer,
      tube(
        [
          [-0.2, 0.02, 0.81],
          [-0.18, 0.02, 0.88],
          [0.18, 0.02, 0.88],
          [0.2, 0.02, 0.81],
        ],
        0.024,
        12,
      ),
      chrome,
    );
    const till = group(drawer, 0, 0.13);
    add(till, box(1.68, 0.035, 1.34, 0.01), tray, 0, -0.2, z0);
    for (const x of [-0.83, -0.415, 0, 0.415, 0.83])
      add(till, box(0.03, 0.2, 1.34, 0.01), tray, x, -0.11, z0);
    for (const z of [0.36, -0.56])
      add(till, box(1.68, z > 0 ? 0.16 : 0.2, 0.03, 0.01), tray, 0, z > 0 ? -0.13 : -0.11, z);
    [
      [-0.62, gold, 0.15, 4],
      [-0.21, silver, 0.15, 3],
      [0.21, gold, 0.15, 5],
      [0.62, silver, 0.15, 4],
    ].forEach(([x, m, r, n], q) => {
      for (let i = 0; i < n; i++)
        add(
          till,
          cyl(r, r, 0.038, 0.01),
          m,
          x + Math.sin(i * 4 + q) * 0.025,
          -0.163 + i * 0.039,
          0.54 + Math.cos(i * 5 + q) * 0.025,
        );
      add(till, cyl(r, r, 0.038, 0.01), m, x + (q % 2 ? 0.06 : -0.07), -0.163, 0.46);
    });
    ["#8fe39a", "#e6b0ee", "#ffd27a", "#9fd0ff"].forEach((c, q) => {
      const x = -0.62 + q * 0.415;
      for (let i = 0; i < 3; i++)
        add(
          till,
          box(0.33, 0.022, 0.74, 0.006),
          matte(c),
          x,
          -0.165 + i * 0.026,
          -0.11 + i * 0.012,
        );
      add(till, box(0.12, 0.006, 0.18, 0.003), matte("#f6f0e2"), x, -0.1, 0.1);
      const clip = add(till, box(0.05, 0.015, 0.5, 0.006), chrome, x, -0.055, -0.2);
      clip.rx = 0.1;
    });
    const coin = group(all);
    add(coin, cyl(0.17, 0.17, 0.045, 0.012), gold);
    add(coin, cyl(0.125, 0.125, 0.052, 0.008), gold);
    root.sx = root.sy = root.sz = 0.96;
    return (t) => {
      const out = spring(t, 0.2, 16, 9) * (1 - ease(t, 2.3, 2.6));
      drawer.z = 0.8 * out;
      const f = ease(t, 0.3, 1.05);
      coin.show = t > 0.32 && t < 1.12;
      Object.assign(coin, {
        x: 0.3 - f * 0.51,
        y: 0.7 + toss(t, 0.28, 1.05) * 1.6 - f * 0.4,
        z: 1.28,
        rx: Math.PI / 2 + f * 12.57 - (Math.PI / 2) * f,
      });
      const on =
        t < 0
          ? 0.4
          : 0.4 +
            ease(t, 0.05, 0.15) *
              (1 - ease(t, 2.4, 2.9)) *
              (Math.sin(t * 26) > -0.2 || t > 0.8 ? 0.9 : 0.05);
      green.glow = [0.1 * on, 1.1 * on, 0.5 * on];
      caps.forEach((k, i) => (k.y = 0.045 - 0.045 * (i === 11 ? toss(t, 0, 0.2) : 0)));
      squash(all, wobble(t, 0.2, 26, 8) * 0.03 - wobble(t, 2.58, 28, 9) * 0.04);
      all.rx = wobble(t, 0.24, 22, 7) * -0.025;
    };
  },
  sound(s) {
    s.tone(400, 180, 0.05, 0.1, 0, "square");
    for (const at of [0.2, 0.3]) {
      s.tone(2640, 2630, 0.7, 0.07, at);
      s.tone(3520, 3510, 0.5, 0.05, at);
    }
    s.hiss(1400, 0.18, 0.06, 0.2, 500);
    s.tone(1900, 1880, 0.3, 0.05, 1.08);
    s.tone(180, 80, 0.1, 0.2, 2.58, "triangle");
  },
};
