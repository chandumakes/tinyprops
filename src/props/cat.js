import {
  add,
  group,
  ball,
  box,
  lathe,
  plate,
  tube,
  paint,
  ink,
  ease,
  squash,
  wobble,
} from "../engine.js";
import { arc, curve, slab } from "../parts.js";

export const cat = {
  name: "cat",
  title: "Cat in the inbox",
  use: "All caught up",
  action: "Looks up for new mail, finds none and goes back to sleep.",
  yaw: -0.3,
  length: 3,
  hold: 0.62,
  make(root) {
    const all = group(root, 0, 0.02),
      blue = paint("#4f95ff", 0.35),
      fur = paint("#ffa94d", 0.5),
      dark = paint("#f07f2a", 0.5),
      cream = paint("#fff3e2", 0.5),
      pink = paint("#ff8fa6", 0.5),
      white = paint("#ffffff", 0.3);
    // The tray, empty but for the cat.
    add(all, box(1.66, 0.12, 1.2, 0.05), blue, 0, 0.07);
    const wall = add(all, plate(slab(1.66, 1.2, 0.22), 0.34, { wall: 0.09, bevel: 0.04 }), blue);
    wall.rx = Math.PI / 2;
    wall.y = 0.24;
    const pet = group(all, 0, 0.12);
    pet.sx = pet.sy = pet.sz = 1.14;
    const body = group(pet, -0.1, 0, -0.08);
    const back = add(body, ball(0.62, 0.86), fur, 0, 0.42);
    back.sx = 1.08;
    back.sz = 0.82;
    // Stripes that lie on its back.
    for (const x of [-0.34, -0.12, 0.1]) {
      const w = Math.sqrt(1 - (x / 0.67) ** 2);
      add(
        body,
        tube(
          Array.from({ length: 17 }, (_, i) => {
            const a = (0.16 + (i / 16) * 0.42) * Math.PI;
            return [x, 0.42 + Math.sin(a) * 0.528 * w, Math.cos(a) * 0.503 * w];
          }),
          0.034,
          10,
        ),
        dark,
      );
    }
    // The tail hangs over the edge.
    const tail = group(all, -0.42, 0.5, 0.5);
    add(
      tail,
      tube(
        curve(
          [
            [0.12, -0.16, -0.3],
            [0.02, 0.02, -0.1],
            [-0.02, 0.05, 0.12],
            [-0.02, -0.1, 0.2],
            [0.02, -0.26, 0.21],
          ],
          8,
        ),
        0.095,
        16,
      ),
      fur,
    );
    add(tail, ball(0.103, 1.05), cream, 0.025, -0.28, 0.21);
    // Head on its paws.
    for (const x of [0.18, 0.46]) add(pet, ball(0.13, 0.75), cream, x, 0.22, 0.38).sz = 1.2;
    const head = group(pet, 0.3, 0.53, 0.3),
      face = group(head);
    const skull = add(face, ball(0.38, 0.86), fur);
    skull.sx = 1.08;
    skull.sz = 0.92;
    const ears = [-1, 1].map((g) => {
      const e = group(face, g * 0.25, 0.2, -0.02);
      const o = add(
        e,
        lathe([
          [0, -0.06],
          [0.15, -0.06, 0.03],
          [0.045, 0.2, 0.04],
          [0, 0.225],
        ]),
        fur,
      );
      o.sz = 0.62;
      const i = add(
        e,
        lathe([
          [0, -0.02],
          [0.09, -0.02, 0.02],
          [0.022, 0.14, 0.02],
          [0, 0.15],
        ]),
        pink,
        0,
        0,
        0.058,
      );
      i.sz = 0.55;
      e.rz = -g * 0.32;
      return e;
    });
    for (const g of [-1, 1]) add(face, ball(0.088, 0.82), cream, g * 0.066, -0.115, 0.3);
    add(face, ball(0.036, 0.75), pink, 0, -0.056, 0.375);
    for (const x of [-0.085, 0, 0.085])
      add(face, box(0.04, x ? 0.1 : 0.14, 0.05, 0.019), dark, x, 0.238, 0.232).rx = -0.68;
    const lids = [],
      eyes = [-1, 1].map((g) => {
        const e = group(face, g * 0.165, 0.035, 0.298);
        e.ry = g * 0.42;
        const o = group(e);
        add(o, ball(0.062, 1.25), ink).sz = 0.6;
        add(o, ball(0.02), white, 0.02, 0.032, 0.034);
        lids.push(add(e, arc(0.066, 0.019, 0.54, 0.96), ink, 0, 0.03, 0.018));
        add(face, ball(0.05, 0.62), pink, g * 0.255, -0.075, 0.245).sz = 0.5;
        return o;
      });
    return (t) => {
      const up = ease(t, 0.22, 0.46) * (1 - ease(t, 1.9, 2.3)),
        see = ease(t, 0.34, 0.44) * (1 - ease(t, 1.62, 1.86)),
        blink = 1 - 0.9 * ease(t, 1.24, 1.29) * (1 - ease(t, 1.31, 1.38)),
        left = ease(t, 0.7, 0.86) * (1 - ease(t, 1.08, 1.24)),
        right = ease(t, 1.08, 1.24) * (1 - ease(t, 1.5, 1.7));
      head.y = 0.53 + up * 0.27 + wobble(t, 0.4, 18, 6) * 0.025;
      head.z = 0.3 + up * 0.05;
      face.ry = right * 0.62 - left * 0.62;
      face.rz = -0.1 * (1 - up) + (left - right) * 0.09;
      face.rx = 0.1 * (1 - up);
      eyes.forEach((e) => {
        e.show = see > 0.04;
        e.sy = Math.max(0.06, see * blink);
      });
      lids.forEach((l) => (l.show = see <= 0.04));
      ears.forEach(
        (e, i) =>
          (e.rz =
            (i ? -0.32 : 0.32) +
            (i ? 1 : -1) * wobble(t, i ? 0.04 : 0.12, 34, 8) * 0.4 -
            (i ? 1 : -1) * wobble(t, 2.26, 26, 8) * 0.12),
      );
      // One long sigh when it lies down again.
      squash(body, up * 0.03 - wobble(t, 2.2, 9, 4.5) * 0.07 * (1 - ease(t, 2.75, 2.98)));
      const swish = ease(t, 0.6, 0.8) * (1 - ease(t, 1.5, 1.9));
      tail.rz = t < 0 ? 0 : Math.sin((t - 0.6) * 9) * 0.3 * swish;
    };
  },
  sound(s) {
    s.tone(620, 760, 0.1, 0.05, 0.26, "triangle", 0.03);
    s.tone(540, 880, 0.16, 0.05, 0.66, "sine", 0.05);
    s.tone(880, 560, 0.3, 0.05, 0.82, "sine", 0.02);
    s.hiss(420, 0.14, 0.09, 2.2, 260, 0.03);
    s.tone(150, 105, 0.12, 0.09, 2.21, "triangle");
    for (const a of [2.36, 2.44, 2.52, 2.6, 2.68]) s.tone(78, 70, 0.06, 0.05, a, "triangle", 0.015);
  },
};
