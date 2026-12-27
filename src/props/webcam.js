import { add, group, ball, box, cyl, plate, paint, ease, wobble } from "../engine.js";

export const webcam = {
  name: "webcam",
  title: "Video camera",
  use: "Video call",
  action: "Turns to you and starts recording.",
  yaw: -0.3,
  length: 2.5,
  hold: 1.1,
  make(root) {
    const all = group(root, -0.12, 0.92),
      body = group(all),
      green = paint("#22c07a", 0.38),
      light = paint("#74e3b0", 0.4),
      white = paint("#fffdf6", 0.45),
      lampM = paint("#ff4353", 0.32),
      base = lampM.c;
    add(body, box(1.36, 1.1, 0.56, 0.24), green, -0.2);
    const horn = group(body, 0.56);
    add(
      horn,
      plate(
        [
          [0, -0.2, 0.06],
          [0.5, -0.46, 0.1],
          [0.5, 0.46, 0.1],
          [0, 0.2, 0.06],
        ],
        0.42,
        { bevel: 0.08 },
      ),
      light,
    );
    const eye = group(body, -0.2, 0, 0.28);
    add(eye, cyl(0.32, 0.32, 0.1, 0.04), white).rx = Math.PI / 2;
    add(eye, cyl(0.21, 0.21, 0.08, 0.03), paint("#3f4370", 0.25), 0, 0, 0.04).rx = Math.PI / 2;
    const shine = add(eye, ball(0.055), white, -0.07, 0.08, 0.08);
    shine.sz = 0.4;
    const lamp = add(body, ball(0.085), lampM, 0.27, 0.33, 0.28);
    lamp.sz = 0.6;
    return (t) => {
      const calm = 1 - ease(t, 1.8, 2.45),
        look = ease(t, 0, 0.22) * (1 - ease(t, 0.3, 0.55));
      body.ry = -look * 0.8 + wobble(t, 0.5, 11, 4.5) * 0.16 * calm;
      all.y = 0.92 + Math.max(0, wobble(t, 0.52, 11, 4.5)) * 0.14 * calm;
      const z = Math.max(0, wobble(t, 0.6, 9, 3)) * calm;
      eye.sx = eye.sy = 1 + z * 0.28;
      horn.sx = 1 + wobble(t, 0.56, 15, 5.5) * 0.14 * calm;
      const on = t < 0.6 ? 0 : t < 2.1 ? +(Math.sin((t - 0.6) * 11) > -0.1) : 0;
      lampM.glow = base.map((v) => v * on * 0.9);
      lamp.sx = lamp.sy = 1 + on * 0.22;
    };
  },
  sound(s) {
    s.hiss(900, 0.24, 0.04, 0.02, 1700, 0.06);
    s.tone(392, 392, 0.13, 0.1, 0.58, "triangle");
    s.tone(587, 587, 0.13, 0.1, 0.74, "triangle");
    s.tone(784, 784, 0.4, 0.1, 0.9, "triangle");
  },
};
