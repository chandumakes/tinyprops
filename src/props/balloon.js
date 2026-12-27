import { add, group, lathe, tube, ball, paint, matte, ease, spring, wobble } from "../engine.js";

export const balloon = {
  name: "balloon",
  title: "Balloons",
  use: "Birthday",
  action: "Three balloons puff up, one after another.",
  yaw: -0.25,
  length: 3.5,
  hold: 2,
  make(root) {
    const all = group(root),
      gold = paint("#ffb52e", 0.35),
      string = matte("#8a8178");
    add(
      all,
      lathe([
        [0, 0],
        [0.3, 0, 0.05],
        [0.24, 0.17, 0.06],
        [0.07, 0.25, 0.03],
        [0, 0.25],
      ]),
      gold,
    );
    for (const g of [-1, 1]) {
      const loop = [];
      for (let i = 0; i <= 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        loop.push([
          g * (0.12 - Math.cos(a) * 0.12),
          0.27 + Math.sin(a) * 0.06 + (1 - Math.cos(a)) * 0.035,
          0.02,
        ]);
      }
      add(all, tube(loop, 0.026, 10), paint("#ff5f7e", 0.4));
    }
    const side = [
      [0.02, -0.07, 0.006],
      [0.085, -0.09, 0.008],
      [0.09, -0.07, 0.008],
      [0.035, -0.03, 0.012],
      [0.045, -0.005, 0.012],
      [0.028, 0.02, 0.02],
    ];
    for (let i = 2; i <= 40; i++) {
      const a = (i / 40 - 0.5) * Math.PI,
        y = Math.sin(a);
      side.push([Math.cos(a) * 0.56 * (1 + y * 0.13), 0.68 + y * (y < 0 ? 0.66 : 0.6)]);
    }
    const skin = lathe(side);
    // Each one leans its own way and hangs on its own string.
    const each = [
      [-0.5, 0.62, -0.08, "#3f9bf5", 0.29, 0.66],
      [0.52, 0.56, -0.02, "#ffc42e", -0.33, 0.64],
      [0.02, 0.82, 0.12, "#ff4f5e", 0, 0.74],
    ].map(([x, y, z, c, rz, k], i) => {
      const line = group(all, 0, 0.26),
        body = group(line, x, y, z),
        at = [x, y, z];
      const cord = add(
        line,
        tube(
          Array.from({ length: 9 }, (_, j) => {
            const u = j / 8;
            return [x * u ** 1.5, y * u, z * u];
          }),
          0.013,
          6,
        ),
        string,
      );
      cord.noShadow = true;
      body.rz = rz;
      add(body, skin, paint(c, 0.28));
      const shine = add(body, ball(0.06, 1.6), paint("#ffffff", 0.5), -0.27, 1, 0.37);
      shine.sz = 0.3;
      shine.rz = -0.35;
      shine.sx = 0.7;
      shine.noShadow = true;
      return { line, body, cord, at, rz, k, puff: 0.42 + i * 0.36 };
    });
    root.sx = root.sy = root.sz = 0.97;
    return (t) => {
      const rest = t < 0;
      each.forEach((b, i) => {
        // Goes limp first, then two breaths fill it.
        const out = ease(t, 0.02 + i * 0.05, 0.28 + i * 0.05),
          breath = 0.45 * spring(t, b.puff, 16, 9) + 0.55 * spring(t, b.puff + 0.24, 14, 6),
          full = rest ? 1 : t < b.puff ? 1 - out : breath,
          sway = rest
            ? 0
            : Math.sin(t * 3.2 + i * 2) * 0.06 * ease(t, 1.3, 1.8) * (1 - ease(t, 2.9, 3.4));
        const s = b.k * (0.2 + 0.8 * full);
        b.body.sx = b.body.sz = s * (0.82 + 0.18 * full);
        b.body.sy = s;
        const up = 0.3 + 0.7 * full;
        b.body.x = b.at[0] * up;
        b.body.y = b.at[1] * up;
        b.body.z = b.at[2] * up;
        b.cord.sx = b.cord.sy = b.cord.sz = up;
        b.line.rz = sway;
        b.body.rz = b.rz + (1 - full) * (i ? -0.5 : 0.5);
      });
      all.rz = wobble(t, 1.5, 9, 3) * 0.02;
    };
  },
  sound(s) {
    s.hiss(1900, 0.35, 0.05, 0.03, 700, 0.04);
    [0, 1, 2].forEach((i) => {
      s.hiss(700, 0.2, 0.09, 0.42 + i * 0.36, 1500, 0.08);
      s.hiss(800, 0.22, 0.09, 0.66 + i * 0.36, 1900, 0.08);
      s.tone(260 + i * 60, 420 + i * 90, 0.12, 0.06, 0.76 + i * 0.36, "sine", 0.02);
    });
    [784, 988, 1175].forEach((f, i) => s.tone(f, f, 0.34, 0.05, 1.68 + i * 0.09));
  },
};
