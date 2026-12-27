import {
  add,
  group,
  box,
  ball,
  cyl,
  lathe,
  tube,
  plate,
  paint,
  matte,
  steel,
  wood,
  ease,
  clamp,
  wobble,
  squash,
} from "../engine.js";

export const vinyl = {
  name: "vinyl",
  title: "Record player",
  use: "Now playing",
  action: "The needle drops and the record spins.",
  yaw: -0.3,
  length: 4.4,
  hold: 2,
  make(root) {
    const all = group(root),
      black = paint("#26242b", 0.28),
      orange = paint("#ff8a3c", 0.4),
      cream = paint("#fff4df", 0.45);
    all.rx = 0.22;
    add(all, box(2.04, 0.36, 1.5, 0.1), paint("#35b8a6", 0.4), 0, 0.24);
    add(all, box(2.06, 0.1, 1.52, 0.04), wood("#b9793f"), 0, 0.1);
    for (const x of [-0.78, 0.78])
      for (const z of [-0.5, 0.5])
        add(all, cyl(0.1, 0.08, 0.1, 0.03), matte("#3a3633"), x, 0.02, z);
    const disc = group(all, -0.27, 0.43);
    add(disc, cyl(0.7, 0.7, 0.04, 0.012), cream, 0, 0.01);
    add(disc, cyl(0.66, 0.66, 0.05, 0.016), black, 0, 0.045);
    for (const r of [0.32, 0.42, 0.52])
      add(
        disc,
        lathe([
          [r, 0.07],
          [r + 0.02, 0.077, 0.004],
          [r + 0.04, 0.07],
        ]),
        paint("#46434e", 0.3),
      );
    add(disc, cyl(0.23, 0.23, 0.02, 0.006), orange, 0, 0.078);
    add(disc, box(0.05, 0.02, 0.13, 0.008), cream, 0, 0.082, 0.13);
    add(disc, cyl(0.025, 0.025, 0.1, 0.01), steel, 0, 0.1);
    const post = group(all, 0.74, 0.42, -0.46);
    add(post, cyl(0.13, 0.14, 0.1, 0.03), cream, 0, 0.03);
    add(post, cyl(0.06, 0.06, 0.2, 0.02), steel, 0, 0.13);
    const arm = group(post, 0, 0.2);
    add(
      arm,
      tube(
        [
          [0, 0, -0.18],
          [0, 0, 0],
          [0, 0, 0.5],
          [-0.04, -0.01, 0.72],
          [-0.1, -0.03, 0.86],
        ],
        0.03,
        12,
      ),
      steel,
    );
    add(arm, cyl(0.075, 0.075, 0.13, 0.03), cream, 0, 0, -0.2).rx = Math.PI / 2;
    const tip = add(arm, box(0.13, 0.09, 0.22, 0.03), orange, -0.13, -0.05, 0.93);
    tip.ry = -0.5;
    add(all, cyl(0.1, 0.11, 0.08, 0.025), cream, 0.78, 0.45, 0.5);
    const pointer = add(all, box(0.03, 0.02, 0.1, 0.008), orange, 0.78, 0.495, 0.48);
    // Two notes drift up from the record.
    const note = (c, two) => {
        const g = group(root),
          m = paint(c, 0.35);
        for (const x of two ? [-0.13, 0.13] : [0]) {
          const b = add(g, ball(0.1, 0.78), m, x - 0.065, 0);
          b.rz = 0.35;
          add(g, box(0.045, 0.36, 0.05, 0.018), m, x + 0.015, 0.18);
        }
        if (two) add(g, box(0.31, 0.09, 0.05, 0.02), m, 0.015, 0.35);
        else {
          const f = add(g, box(0.15, 0.08, 0.05, 0.02), m, 0.075, 0.31);
          f.rz = -0.6;
        }
        return g;
      },
      notes = [note("#ff5f7e"), note("#4aa3ff", true), note("#ffb52e")];
    return (t) => {
      const over = ease(t, 0.15, 0.75),
        away = ease(t, 3.3, 3.85),
        down = ease(t, 0.72, 0.95) * (1 - ease(t, 3.15, 3.35)),
        up = Math.max(
          ease(t, 0.02, 0.2) * (1 - ease(t, 0.72, 0.95)),
          ease(t, 3.15, 3.35) * (1 - ease(t, 3.82, 4)),
        );
      arm.ry = -0.72 * over * (1 - away) - clamp((t - 0.95) / 2.2) * 0.1 * (1 - away);
      arm.rx = -up * 0.16 + down * 0.055;
      // Turns exactly four times, so it ends where it began.
      const a = clamp((t - 0.25) / 3.6),
        k = a < 0.12 ? (a * a) / 0.24 : a > 0.86 ? 0.8 - ((1 - a) * (1 - a)) / 0.28 : a - 0.06;
      disc.ry = t < 0 || a >= 1 ? 0 : (-k / 0.8) * Math.PI * 8;
      pointer.ry = ease(t, 0.1, 0.25) * 1.2 * (1 - ease(t, 3.4, 3.6));
      squash(all, -wobble(t, 4, 26, 9) * 0.025);
      notes.forEach((g, i) => {
        const q = (t - 1.15 - i * 0.5) / 1.35;
        g.show = q > 0 && q < 1;
        const s = Math.max(0.001, Math.min(1, q * 5, (1 - q) * 4));
        g.sx = g.sy = g.sz = s * 1.05;
        g.x = -0.4 + i * 0.3 + Math.sin(q * 5 + i) * 0.12;
        g.y = 0.75 + q * 0.95;
        g.z = 0.15;
        g.rz = Math.sin(q * 6 + i) * 0.22;
        g.ry = 0.2;
      });
    };
  },
  sound(s) {
    s.hiss(2600, 0.05, 0.1, 0.94, 1200);
    s.hiss(3600, 2.1, 0.008, 0.98, 3000, 0.1);
    [
      [0, 392],
      [0.22, 494],
      [0.44, 587],
      [0.66, 784],
      [1.1, 659],
      [1.32, 587],
      [1.54, 784],
    ].forEach(([a, f]) => {
      s.tone(f, f, 0.3, 0.06, 1.12 + a, "triangle", 0.01);
      s.tone(f / 2, f / 2, 0.34, 0.035, 1.12 + a);
    });
    s.hiss(2200, 0.05, 0.06, 3.16, 1400);
    s.tone(300, 180, 0.05, 0.08, 3.98, "triangle");
  },
};
