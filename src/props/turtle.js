import {
  add,
  group,
  ball,
  lathe,
  tube,
  paint,
  ink,
  clamp,
  ease,
  spring,
  squash,
  wobble,
} from "../engine.js";
import { bar, egg, melt } from "../parts.js";

export const turtle = {
  name: "turtle",
  title: "Turtle",
  use: "Made private",
  action: "Pulls into its shell and peeks out again.",
  yaw: -0.88,
  length: 2.9,
  hold: 0.98,
  make(root) {
    const all = group(root, -0.1),
      skin = paint("#7cc365", 0.45),
      shell = paint("#ad5f34", 0.36),
      light = paint("#dc9450", 0.4),
      rim = paint("#f8e2b4", 0.42),
      dark = paint("#4a2a1c", 0.8),
      blush = paint("#ff9a86", 0.5),
      white = paint("#ffffff", 0.25),
      W = 0.82,
      H = 0.8,
      // The doorway: how high it is, its size, and how far the shell leans back there.
      Y = 0.3,
      R = 0.235,
      LEAN = 0.44;
    const front = (y, z) => W * Math.sqrt(1 - (y / H) ** 2 - (z / W) ** 2),
      X = front(Y, 0);
    const home = group(all, 0, 0.36);
    // The shell, with a real hole in it for the head.
    const dome = lathe(
      Array.from({ length: 37 }, (_, i) => {
        const a = ((1 - i / 36) * Math.PI) / 2;
        return [Math.sin(a) * W, Math.cos(a) * H];
      }),
    );
    const t = [];
    for (let i = 0; i < dome.t.length; i += 3) {
      const c = [0, 1, 2].map((k) =>
        [0, 1, 2].reduce((n, j) => n + dome.p[dome.t[i + j] * 3 + k] / 3, 0),
      );
      if (c[0] < 0 || Math.hypot(c[1] - Y, c[2]) > R) t.push(...dome.t.slice(i, i + 3));
    }
    add(home, { ...dome, t }, shell);
    add(
      home,
      lathe([
        [0, -0.12],
        [0.74, -0.12, 0.05],
        [0.9, -0.07, 0.05],
        [0.9, 0.05, 0.06],
        [0.76, 0.09, 0.03],
      ]),
      rim,
    );
    // One patch on top, five around it, none where the head comes out.
    const patch = (turn, down, r) => {
      const a = group(home),
        b = group(a, Math.sin(down) * W * 0.975, Math.cos(down) * H * 0.975);
      a.ry = turn;
      b.rz = -Math.atan2(Math.sin(down) / W, Math.cos(down) / H);
      add(b, ball(r, 0.2), light);
    };
    patch(0, 0, 0.25);
    for (let i = 1; i < 6; i++) patch((i / 6) * Math.PI * 2, 0.98, 0.23);
    // Its collar follows the curve of the shell.
    add(
      home,
      tube(
        Array.from({ length: 49 }, (_, i) => {
          const a = (i / 48) * Math.PI * 2,
            y = Y + Math.sin(a) * (R + 0.02),
            z = Math.cos(a) * (R + 0.02);
          return [front(y, z), y, z];
        }),
        0.066,
        16,
      ),
      rim,
    );
    const hall = group(home, X, Y);
    hall.rz = LEAN;
    const inside = add(
      hall,
      lathe([
        [0, -0.62],
        [R + 0.03, -0.62],
        [R + 0.03, -0.06],
        [R + 0.005, -0.06],
        [R + 0.005, -0.6],
        [0, -0.6],
      ]),
      dark,
    );
    inside.rz = -Math.PI / 2;
    inside.noShadow = true;
    const peek = [-1, 1].map((g) => {
      const e = group(hall, -0.05, -0.02, g * 0.088);
      add(e, ball(0.068, 1.1), white).sx = 0.4;
      add(e, ball(0.036, 1.1), ink, 0.022).sx = 0.4;
      return e;
    });
    const neck = group(hall);
    // Melted shapes stand on their own floor, so it's made higher up and lowered.
    add(
      neck,
      melt(
        [bar([-0.3, 0.5, 0], [0.3, 0.5, 0], 0.19), egg([0.47, 0.54, 0], [0.3, 0.275, 0.29])],
        0.16,
        [0.36, 0.52, 0],
        1,
      ),
      skin,
      0,
      -0.5,
    );
    const eyes = [-1, 1].map((g) => {
      const e = group(neck, 0.6, 0.13, g * 0.2);
      e.ry = g * -0.6;
      add(e, ball(0.064, 1.25), ink).sx = 0.7;
      add(e, ball(0.021), white, 0.04, 0.028, g * -0.012);
      add(neck, ball(0.054, 0.65), blush, 0.64, -0.005, g * 0.215).sx = 0.6;
      return e;
    });
    const legs = [
      [0.46, 0.44],
      [0.46, -0.44],
      [-0.46, 0.44],
      [-0.46, -0.44],
    ].map(([x, z]) => {
      const l = group(all, x, 0.3, z);
      add(
        l,
        melt([bar([0, 0.3, 0], [0.05, 0.12, 0], 0.17)], 0.1, [0.02, 0.2, 0], 0.7, 24, 32),
        skin,
        0,
        -0.3,
      );
      return l;
    });
    const tail = group(all, -0.82, 0.3);
    add(tail, ball(0.1, 0.7), skin, -0.05).sx = 1.4;
    return (t) => {
      const start = ease(t, 0, 0.1) * (1 - ease(t, 0.14, 0.2)),
        tuck = ease(t, 0.14, 0.3),
        half = ease(t, 1.55, 1.8) * 0.66,
        back = clamp(spring(t, 2.06, 12, 6), 0, 1.2),
        calm = 1 - ease(t, 2.5, 2.85),
        out = t < 0 ? 1 : t < 1.5 ? 1 - tuck : Math.max(half, 1 + (back - 1) * calm),
        stand =
          t < 0
            ? 1
            : t < 1.5
              ? 1 - ease(t, 0.18, 0.34)
              : 1 + (clamp(spring(t, 1.98, 13, 6), 0, 1.2) - 1) * (t < 1.98 ? 1 : calm);
      home.y = 0.36 - 0.23 * (1 - stand);
      home.rz = wobble(t, 0.34, 17, 5) * 0.09 + start * 0.05;
      squash(home, -Math.abs(wobble(t, 0.34, 22, 8)) * 0.09);
      const o = clamp(out, 0, 1.2);
      // Straight in and out through the doorway, a little smaller so it fits.
      neck.show = out > 0.05;
      neck.x = (o - 1) * 0.78;
      neck.y = start * 0.02;
      neck.sx = neck.sy = neck.sz = 0.74 + 0.26 * o;
      // Halfway out it looks both ways.
      const look = ease(t, 1.6, 1.75) * (1 - ease(t, 1.95, 2.05));
      neck.ry = t < 0 ? 0 : Math.sin((t - 1.6) * 14) * 0.2 * look;
      const wide = 1 + start * 0.3,
        blink = 1 - 0.9 * ease(t, 2.42, 2.47) * (1 - ease(t, 2.5, 2.57));
      eyes.forEach((e) => {
        e.sz = e.sx = wide;
        e.sy = wide * blink;
      });
      const inside = ease(t, 0.62, 0.7) * (1 - ease(t, 1.42, 1.5)),
        shut = 1 - ease(t, 1.1, 1.14) * (1 - ease(t, 1.17, 1.22));
      peek.forEach((e, i) => {
        e.show = inside > 0.05;
        e.sy = Math.max(0.05, inside * shut);
        e.z = (i ? 0.088 : -0.088) + (t < 0 ? 0 : Math.sin((t - 0.7) * 7) * 0.03 * inside);
      });
      legs.forEach((l, i) => {
        l.show = stand > 0.08;
        l.sy = Math.max(0.05, stand);
        l.y = 0.3 * Math.max(0.05, stand);
        l.x = (i < 2 ? 0.46 : -0.46) * (0.7 + 0.3 * stand);
      });
      tail.sx = Math.max(0.05, stand);
      tail.show = stand > 0.1;
      tail.y = home.y - 0.06;
    };
  },
  sound(s) {
    s.tone(760, 1150, 0.06, 0.07, 0.02, "sine");
    s.hiss(1400, 0.12, 0.08, 0.16, 500, 0.02);
    s.tone(150, 82, 0.13, 0.2, 0.33, "triangle");
    s.tone(320, 260, 0.05, 0.07, 0.46, "triangle");
    for (const a of [1.12, 1.62, 1.84]) s.tone(1250, 1400, 0.03, 0.05, a, "sine");
    s.tone(330, 660, 0.12, 0.1, 2.07, "sine", 0.01);
    s.tone(210, 180, 0.07, 0.07, 2.16, "triangle");
  },
};
