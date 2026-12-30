import {
  add,
  group,
  ball,
  lathe,
  tube,
  paint,
  brass,
  ink,
  ease,
  squash,
  toss,
  wobble,
} from "../engine.js";
import { arc, curve, egg, eye, melt, taper } from "../parts.js";

export const dog = {
  name: "dog",
  title: "Happy dog",
  use: "Welcome back",
  action: "Hears you, jumps up and down and wags its whole tail.",
  yaw: -0.42,
  length: 2.9,
  hold: 1.36,
  make(root) {
    const all = Object.assign(group(root, 0, 0, 0.08), { sx: 1.14, sy: 1.14, sz: 1.14 }),
      fur = paint("#fff0d8", 0.5),
      brown = paint("#a4623a", 0.5),
      toe = paint("#6b4634", 0.6),
      pink = paint("#ff7f95", 0.42),
      red = paint("#f0484f", 0.35);
    const pet = group(all);
    add(
      pet,
      melt(
        [egg([0, 0.4, -0.14], [0.35, 0.42, 0.34]), egg([0, 0.74, 0], [0.26, 0.3, 0.25])],
        0.11,
        [0, 0.42, 0],
        1.2,
        72,
        110,
      ),
      fur,
    );
    for (const g of [-1, 1]) {
      // A front leg, straight down in front of the chest.
      const leg = group(pet, g * 0.135, 0, 0.29);
      add(
        leg,
        taper(
          curve(
            [
              [0, 0.7, 0.03],
              [0, 0.56, 0.1],
              [0, 0.34, 0.098],
              [0, 0.1, 0.088],
            ],
            8,
          ),
          24,
        ),
        fur,
      ).rx = -0.2;
      // A back leg, folded at the side, with a brown foot that points outwards.
      const thigh = add(pet, ball(0.2, 1.12), fur, g * 0.27, 0.23, -0.08);
      thigh.sx = 0.72;
      thigh.sz = 1.2;
      const foot = group(pet, g * 0.36, 0, 0.12);
      foot.ry = g * 0.42;
      for (const [o, m, r, z] of [
        [leg, fur, 0.112, 0.045],
        [foot, brown, 0.115, 0.03],
      ]) {
        const p = add(o, ball(r, 0.72), m, 0, r * 0.7, z);
        p.sz = 1.3;
        // Two lines between the toes.
        for (const x of [-0.36, 0.36]) {
          const c = add(o, ball(0.03, 1), toe, x * r, r * 0.62, z + r * 1.2);
          c.sx = 0.3;
          c.sz = 0.55;
        }
      }
    }
    const saddle = add(pet, ball(0.3, 1.15), brown, 0.09, 0.5, -0.24);
    saddle.sz = 0.95;
    saddle.rz = -0.2;
    // Its collar, with a gold tag.
    const collar = add(pet, arc(0.245, 0.052), red, 0, 0.86, 0.035);
    collar.rx = Math.PI / 2 + 0.22;
    const tag = group(pet, 0, 0.785, 0.285);
    add(
      tag,
      lathe([
        [0, -0.018],
        [0.075, -0.018, 0.01],
        [0.075, 0.018, 0.01],
        [0, 0.018],
      ]),
      brass,
      0,
      -0.05,
    ).rx = Math.PI / 2;
    const tail = group(pet, 0, 0.3, -0.42);
    add(
      tail,
      tube(
        curve(
          [
            [0, -0.04, 0.06],
            [0, 0.1, -0.12],
            [0, 0.32, -0.2],
            [0, 0.52, -0.14],
          ],
          8,
        ),
        0.082,
        16,
      ),
      fur,
    );
    add(tail, ball(0.094, 1.35), brown, 0, 0.53, -0.135);
    // The head, bigger than it should be.
    const neck = group(pet, 0, 0.98, 0.05),
      head = group(neck, 0, 0.26, 0.05);
    const skull = add(head, ball(0.43, 0.9), fur);
    skull.sz = 0.92;
    const patch = add(head, ball(0.19, 1.12), brown, 0.18, 0.09, 0.245);
    patch.sz = 0.72;
    patch.ry = 0.5;
    const nose = add(head, ball(0.23, 0.76), fur, 0, -0.125, 0.33);
    nose.sz = 0.86;
    add(head, ball(0.068, 0.72), ink, 0, -0.03, 0.51).sx = 1.25;
    for (const g of [-1, 1])
      add(head, arc(0.07, 0.014, 0.52, 0.96), ink, g * 0.068, -0.135, 0.522).ry = g * 0.3;
    const lick = group(head, 0, -0.205, 0.47);
    add(lick, ball(0.075, 1.3), pink, 0, -0.07, 0.02).sz = 0.36;
    const eyes = [-1, 1].map((g) => eye(head, 0.06, g * 0.175, 0.055, 0.365, g * 0.4));
    const ears = [-1, 1].map((g) => {
      const e = group(head, g * 0.315, 0.235, 0);
      const o = add(e, ball(0.2, 1.42), brown, g * 0.09, -0.21, 0.02);
      o.sx = 0.44;
      o.sz = 0.86;
      return e;
    });
    return (t) => {
      const glad = ease(t, 0.12, 0.3) * (1 - ease(t, 2.3, 2.75)),
        a = toss(t, 0.34, 0.66),
        b = toss(t, 0.78, 1.1),
        land = wobble(t, 0.66, 24, 9) + wobble(t, 1.1, 24, 8),
        dip = ease(t, 0.2, 0.32) * (1 - ease(t, 0.34, 0.42)),
        wag = t < 0 ? 0 : Math.sin((t - 0.12) * 27) * glad;
      pet.y = a * 0.24 + b * 0.18;
      squash(pet, a * 0.05 + b * 0.04 - dip * 0.1 - land * 0.09);
      tail.rz = wag * 0.85;
      tail.rx = -glad * 0.12;
      pet.ry = -wag * 0.035;
      // Head up, then to one side: is it really you?
      const ask = ease(t, 1.26, 1.44) * (1 - ease(t, 1.98, 2.2));
      head.y = 0.26 - 0.045 * (1 - glad);
      head.rx = 0.12 * (1 - glad) - (a + b) * 0.12;
      head.rz = ask * 0.3 - land * 0.05;
      const lift = a + b;
      ears.forEach((e, i) => {
        const g = i ? 1 : -1;
        e.rz = g * (0.06 + glad * 0.16 + lift * 0.75 - land * 0.45);
      });
      lick.sy = Math.max(0.02, ease(t, 0.5, 0.66) * (1 - ease(t, 2.2, 2.42))) * (1 + wag * 0.08);
      lick.show = lick.sy > 0.05;
      tag.rz = land * 0.6 + wag * 0.12;
      const blink =
        1 -
        0.9 *
          (ease(t, 1.62, 1.67) * (1 - ease(t, 1.7, 1.77)) +
            ease(t, 2.5, 2.55) * (1 - ease(t, 2.58, 2.65)));
      eyes.forEach((e) => (e.sy = blink * (1 + glad * 0.1)));
    };
  },
  sound(s) {
    for (const [a, v] of [
      [0.36, 0.13],
      [0.8, 0.11],
    ]) {
      s.tone(300, 620, 0.05, v, a, "sawtooth", 0.005);
      s.tone(560, 260, 0.09, v, a + 0.05, "sawtooth", 0.005);
      s.hiss(900, 0.09, 0.09, a + 0.02, 400);
    }
    for (const a of [0.66, 1.1]) s.tone(120, 70, 0.07, 0.14, a, "triangle");
    for (let a = 1.24; a < 2.3; a += 0.233) s.tone(170, 120, 0.035, 0.05, a, "triangle");
    s.tone(720, 980, 0.12, 0.035, 1.34, "sine", 0.03);
  },
};
