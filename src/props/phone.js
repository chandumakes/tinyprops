import {
  add,
  group,
  box,
  cyl,
  lathe,
  plate,
  tube,
  paint,
  matte,
  chrome,
  steel,
  ink,
  wobble,
  clamp,
} from "../engine.js";

export const phone = {
  name: "phone",
  title: "Telephone",
  use: "Incoming call",
  action: "Rings twice and shakes the receiver.",
  yaw: -0.45,
  length: 2.5,
  hold: 0.3,
  make(root) {
    const all = group(root),
      shellc = paint("#f3e6cc", 0.3),
      ivory = paint("#fffaf0"),
      red = paint("#e6483f"),
      dots = matte("#4a4440");
    for (const x of [-0.62, 0.62])
      for (const z of [-0.5, 0.5]) add(all, cyl(0.09, 0.08, 0.08, 0.03), ink, x, 0.04, z);
    const shell = add(
      all,
      plate(
        [
          [-0.72, 0, 0.1],
          [0.8, 0, 0.1],
          [0.8, 0.16, 0.14],
          [0.12, 0.84, 0.16],
          [-0.52, 0.84, 0.16],
          [-0.72, 0.2, 0.3],
        ],
        1.56,
        { bevel: 0.1 },
      ),
      shellc,
      0,
      0.07,
    );
    shell.ry = -Math.PI / 2;
    add(all, box(1.62, 0.05, 1.56, 0.02), chrome, 0, 0.11, 0.04);
    // The dial: numbers underneath, a finger wheel with real holes on top.
    const face = group(all, 0, 0.6, 0.5);
    face.rx = Math.PI / 2 - 0.8;
    const up = group(face);
    add(up, cyl(0.47, 0.5, 0.05, 0.02), chrome, 0, 0.02);
    add(up, cyl(0.44, 0.44, 0.05, 0.01), ivory, 0, 0.035);
    add(up, cyl(0.2, 0.22, 0.07, 0.02), chrome, 0, 0.055);
    add(up, cyl(0.155, 0.155, 0.02, 0.006), red, 0, 0.092);
    for (let i = 0; i < 10; i++) {
      const a = -1.9 - i * 0.5,
        x = Math.sin(a) * 0.335,
        z = -Math.cos(a) * 0.335;
      add(up, cyl(0.075, 0.075, 0.02, 0.008), dots, x, 0.055, z);
    }
    const stop = add(up, box(0.05, 0.05, 0.2, 0.02), chrome, 0.4, 0.085, 0.22);
    stop.ry = 0.9;
    for (const x of [-0.36, 0.36]) {
      add(all, box(0.12, 0.22, 0.34, 0.05), shellc, x, 0.98, -0.2);
      for (const z of [-0.36, -0.04]) add(all, box(0.12, 0.13, 0.07, 0.03), shellc, x, 1.12, z);
    }
    const hand = group(all, 0, 1.2, -0.2),
      bar = [];
    for (let i = 0; i <= 24; i++) {
      const k = (i / 24) * 2 - 1;
      bar.push([k * 0.8, 0.12 - k * k * 0.13, 0]);
    }
    add(hand, tube(bar, 0.1, 24), shellc);
    for (const g of [-1, 1]) {
      const cup = group(hand, g * 0.82, -0.06);
      cup.rz = g * 0.16;
      add(
        cup,
        lathe([
          [0, -0.2],
          [0.2, -0.2, 0.03],
          [0.235, -0.1, 0.05],
          [0.21, 0.02, 0.08],
          [0.1, 0.1, 0.06],
          [0, 0.11],
        ]),
        shellc,
      );
      add(cup, cyl(0.215, 0.22, 0.03, 0.012), chrome, 0, -0.1);
    }
    const coil = [];
    for (let i = 0; i <= 260; i++) {
      const k = i / 260,
        a = k * 88,
        r = 0.05;
      coil.push([
        -0.9 - Math.sin(k * Math.PI) * 0.22 + Math.cos(a) * r,
        0.98 - k * 0.86 - Math.sin(k * Math.PI) * 0.06 + Math.sin(a) * r * 0.4,
        -0.2 + k * 0.1 + Math.sin(a) * r,
      ]);
    }
    const cord = add(all, tube(coil, 0.016, 7), shellc);
    root.sx = root.sy = root.sz = 1.02;
    return (t) => {
      const ring =
          t < 0
            ? 0
            : Math.max(
                clamp(t / 0.04) * clamp((0.8 - t) / 0.1),
                clamp((t - 1.15) / 0.04) * clamp((1.95 - t) / 0.1),
              ),
        s = Math.sin(t * 95),
        e = Math.sin(t * 61);
      hand.y =
        1.2 +
        ring * (0.05 + 0.035 * s) +
        Math.abs(wobble(t, 0.8, 18, 9)) * 0.05 +
        Math.abs(wobble(t, 1.95, 18, 9)) * 0.05;
      hand.rz = ring * 0.045 * e;
      all.rz = ring * 0.012 * s;
      all.x = ring * 0.01 * e;
      cord.sx = 1 + ring * 0.01 * s;
    };
  },
  sound(s) {
    for (const at of [0, 1.15])
      for (let i = 0; i < 16; i++) {
        s.tone(1480, 1470, 0.12, 0.05, at + i * 0.05);
        s.tone(1870, 1860, 0.12, 0.035, at + 0.025 + i * 0.05);
      }
  },
};
