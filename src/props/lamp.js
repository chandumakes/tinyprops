import {
  add,
  group,
  cyl,
  ball,
  lathe,
  tube,
  paint,
  matte,
  steel,
  beam,
  pool,
  pit,
  ease,
  wobble,
} from "../engine.js";

export const lamp = {
  name: "lamp",
  title: "Lamp",
  use: "Focus mode",
  action: "A tug on the cord and the light comes on.",
  yaw: -0.4,
  length: 2.8,
  hold: 1,
  back: 2.16,
  make(root, light) {
    const green = paint("#3f9e6e"),
      bulb = matte("#fff3d6"),
      inside = matte("#f7efe0");
    add(root, cyl(0.56, 0.62, 0.14, 0.05), green, -0.25, 0.07);
    const bend = [];
    for (let i = 0; i <= 26; i++) {
      const k = i / 26;
      bend.push([
        -0.25 - Math.sin(k * Math.PI * 0.62) * 0.42 + k * k * 0.62,
        0.1 + k * 1.52 + Math.sin(k * Math.PI) * 0.12,
        0,
      ]);
    }
    add(root, tube(bend, 0.055, 16), steel);
    const [x, y] = bend.at(-1),
      head = group(root, x, y);
    head.rz = 0.42;
    add(head, cyl(0.13, 0.17, 0.16, 0.04), green, 0, 0.04);
    add(
      head,
      lathe([
        [0.62, -0.62, 0.01],
        [0.65, -0.62, 0.015],
        [0.2, 0.02, 0.1],
        [0.1, 0.04],
      ]),
      green,
    );
    add(
      head,
      lathe([
        [0.61, -0.61],
        [0.17, -0.02, 0.06],
        [0, 0],
      ]),
      inside,
    );
    add(head, ball(0.19), bulb, 0, -0.3);
    const cord = group(head, 0.3, -0.36);
    cord.rz = -0.42;
    add(cord, cyl(0.012, 0.012, 0.5, 0.004), steel, 0, -0.25);
    add(cord, ball(0.055), paint("#e6483f"), 0, -0.52);
    const ray = beam("#ffd58a", -0.56, 2.1),
      spot = pool("#ffcb78", 1.4),
      shaft = add(
        head,
        lathe(
          [
            [0.55, -0.56],
            [1.12, -2.3],
          ],
          80,
        ),
        ray,
      ),
      patch = add(root, pit(1.4), spot, x + 0.55, 0.006, 0.05);
    shaft.noShadow = patch.noShadow = true;
    return (t) => {
      const on = t < 0.16 ? 0 : (1 - ease(t, 2.31, 2.36)) * (t < 0.22 || t > 0.28 ? 1 : 0.3);
      cord.y =
        -0.36 -
        0.16 * ease(t, 0, 0.14) * (1 - ease(t, 0.18, 0.3)) -
        0.16 * ease(t, 2.16, 2.3) * (1 - ease(t, 2.34, 2.46));
      cord.rz = -0.42 + wobble(t, 0.3, 11, 3) * 0.25;
      head.rz = 0.42 - wobble(t, 0.18, 20, 6) * 0.06;
      bulb.glow = [1.6 * on, 1.2 * on, 0.6 * on];
      inside.glow = [0.75 * on, 0.55 * on, 0.24 * on];
      light.at = [x + 0.3, 0.8, 0.25];
      light.power = on * 0.95;
      ray.q[3] = 0.46 * on;
      spot.q[3] = 0.7 * on;
      shaft.show = patch.show = on > 0.01;
      light.c = [1, 0.74, 0.36];
    };
  },
  sound(s) {
    s.tone(1500, 500, 0.04, 0.12, 0.15, "square");
    s.tone(900, 400, 0.04, 0.1, 2.3, "square");
  },
};
