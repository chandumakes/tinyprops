import { add, group, ball, box, cyl, tube, paint, ink, clamp, ease, squash } from "../engine.js";
import { bar, egg, melt } from "../parts.js";

const TURN = Math.PI * 3, // How far the wheel goes before the hamster stops running.
  START = 0.08,
  STOP = 1.5,
  SPEED = TURN / (STOP - START - 0.22);
export const hamster = {
  name: "hamster",
  title: "Hamster wheel",
  use: "Processing",
  action: "Runs flat out, stops, and gets carried round.",
  yaw: -0.42,
  length: 3.5,
  hold: 0.9,
  make(root) {
    const all = group(root),
      teal = paint("#2fc4b2", 0.34),
      pale = paint("#8be6d9", 0.4),
      yellow = paint("#ffcf4a", 0.38),
      fur = paint("#f7a653", 0.5),
      cream = paint("#fff1dc", 0.5),
      pink = paint("#ff93a3", 0.5),
      white = paint("#ffffff", 0.25),
      R = 0.86,
      Y = 1.03;
    // A stand behind the wheel, so the front stays open.
    add(all, box(1.3, 0.11, 0.98, 0.05), yellow, 0, 0.055, -0.08);
    add(
      all,
      melt(
        [
          bar([-0.36, 0.1, -0.44], [0, Y, -0.44], 0.075),
          bar([0.36, 0.1, -0.44], [0, Y, -0.44], 0.075),
        ],
        0.12,
        [0, Y, -0.44],
        2,
        50,
        60,
      ),
      yellow,
    );
    const wheel = group(all, 0, Y),
      ring = (r) =>
        tube(
          Array.from({ length: 65 }, (_, i) => {
            const a = (i / 64) * Math.PI * 2;
            return [Math.cos(a) * r, Math.sin(a) * r, 0];
          }),
          0.052,
          14,
        );
    for (const z of [-0.3, 0.3]) add(wheel, ring(R), teal, 0, 0, z);
    for (let i = 0; i < 24; i++) {
      const g = group(wheel);
      g.rz = (i / 24) * Math.PI * 2;
      add(g, box(0.05, 0.1, 0.6, 0.022), pale, R);
    }
    for (let i = 0; i < 3; i++)
      add(wheel, box(R * 2, 0.085, 0.06, 0.028), teal, 0, 0, -0.32).rz = (i / 3) * Math.PI;
    add(wheel, cyl(0.13, 0.13, 0.12, 0.04), yellow, 0, 0, -0.33).rx = Math.PI / 2;
    // The hamster hangs from the middle, so it can swing with the wheel.
    const swing = group(all, 0, Y),
      pet = group(swing, -0.05, -R + 0.05);
    const trunk = group(pet, 0, 0.36);
    add(
      trunk,
      melt(
        [egg([-0.1, 0.27, 0], [0.4, 0.27, 0.27]), egg([0.27, 0.4, 0], [0.265, 0.235, 0.245])],
        0.18,
        [0.05, 0.3, 0],
        1.1,
      ),
      fur,
      0,
      -0.27,
    );
    const tummy = add(trunk, ball(0.25, 0.7), cream, -0.03, -0.085);
    tummy.sx = 1.3;
    tummy.sz = 0.96;
    for (const g of [-1, 1]) {
      const c = add(trunk, ball(0.115, 0.85), cream, 0.4, 0.045, g * 0.125);
      c.sz = 0.9;
      const e = group(trunk, 0.2, 0.32, g * 0.165);
      e.rx = g * 0.5;
      add(e, ball(0.09, 1.05), fur).sx = 0.55;
      add(e, ball(0.055, 1.05), pink, 0.03).sx = 0.5;
      add(trunk, ball(0.045, 0.7), pink, 0.33, 0.05, g * 0.232).sz = 0.5;
    }
    add(trunk, ball(0.036, 0.85), pink, 0.528, 0.105);
    const eyes = [-1, 1].map((g) => {
      const e = group(trunk, 0.42, 0.185, g * 0.155);
      e.ry = g * -0.75;
      add(e, ball(0.052, 1.15), ink).sx = 0.7;
      add(e, ball(0.017), white, 0.034, 0.022, g * -0.01);
      return e;
    });
    add(trunk, ball(0.06), fur, -0.49, 0.02);
    const legs = [
      [0.2, 0.14],
      [0.2, -0.14],
      [-0.28, 0.15],
      [-0.28, -0.15],
    ].map(([x, z]) => {
      const l = group(pet, x, 0.17, z);
      add(l, ball(0.07, 1.15), fur, 0, -0.03);
      add(l, ball(0.066, 0.62), pink, 0.03, -0.112).sx = 1.35;
      return l;
    });
    return (t) => {
      const u = clamp(t - START, 0, STOP - START),
        run = u < 0.44 ? (SPEED * u * u) / 0.88 : SPEED * (u - 0.22),
        going = ease(t, START, 0.4) * (1 - ease(t, STOP - 0.02, STOP + 0.05)),
        s = t - STOP,
        calm = 1 - ease(t, 2.9, 3.45),
        // It holds on, and the wheel takes it up the other side.
        carried = s > 0 ? -Math.sin(s * 5.4) * Math.exp(-s * 1.15) * (SPEED / 5.4) * calm : 0;
      wheel.rz = (t < 0 ? 0 : -run) + carried;
      swing.rz = carried + going * 0.13;
      const step = t < 0 ? 0 : (t - START) * 30;
      legs.forEach(
        (l, i) =>
          (l.rz = Math.sin(step + (i % 3 ? Math.PI : 0) + (i > 1 ? 0.6 : 0)) * 0.95 * going),
      );
      trunk.y = 0.36 + Math.abs(Math.sin(step)) * 0.035 * going;
      trunk.rz = Math.sin(step + 0.6) * 0.05 * going;
      const grip = ease(t, STOP, STOP + 0.08) * (1 - ease(t, 2.6, 2.9));
      squash(trunk, -grip * 0.13);
      eyes.forEach((e) => (e.sy = e.sx = e.sz = 1 + grip * 0.35));
    };
  },
  sound(s) {
    for (let i = 0, a = 0.16; a < STOP; i++) {
      s.tone(i % 2 ? 900 : 760, 520, 0.028, 0.05, a, "triangle");
      a += Math.max(0.07, 0.15 - i * 0.02);
    }
    s.tone(520, 1250, 0.13, 0.08, STOP + 0.02, "sine", 0.01);
    for (const [a, v] of [
      [1.62, 0.05],
      [2.2, 0.035],
      [2.78, 0.02],
    ])
      s.tone(430, 300, 0.32, v, a, "sine", 0.1);
  },
};
