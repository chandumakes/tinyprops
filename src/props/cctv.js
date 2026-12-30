import {
  add,
  group,
  ball,
  box,
  cyl,
  lathe,
  plate,
  paint,
  matte,
  metal,
  clamp,
  ease,
  wobble,
} from "../engine.js";
import { slab } from "../parts.js";

export const cctv = {
  name: "cctv",
  title: "Security camera",
  use: "Suspicious login",
  action: "Looks around, spots something and stares.",
  yaw: -0.3,
  length: 3.1,
  hold: 0.5,
  make(root, light) {
    const all = group(root, 0, 0),
      white = paint("#f6f7fb", 0.32),
      navy = paint("#3a4170", 0.4),
      black = paint("#1c1d2b", 0.18),
      steel = metal("#c4c8d2", 0.3, 0.8),
      red = paint("#ff3b45", 0.3),
      blue = paint("#5b8cff", 0.12),
      shine = matte("#ffffff");
    // A post with a foot, and an arm that turns.
    add(
      all,
      lathe([
        [0, 0],
        [0.5, 0, 0.04],
        [0.48, 0.09, 0.05],
        [0.14, 0.15, 0.06],
        [0, 0.15],
      ]),
      navy,
    );
    add(all, cyl(0.085, 0.095, 0.66, 0.02), steel, 0, 0.42);
    add(all, cyl(0.13, 0.13, 0.12, 0.04), navy, 0, 0.76);
    const pan = group(all, 0, 0.82);
    add(pan, cyl(0.1, 0.1, 0.1, 0.03), steel, 0, 0.05);
    add(pan, ball(0.13), navy, 0, 0.15);
    const tilt = group(pan, 0, 0.2);
    // The body, with a little roof over the lens.
    const body = group(tilt, 0, 0.26, 0.04);
    body.sx = body.sy = body.sz = 1.32;
    add(body, box(0.56, 0.5, 1.02, 0.17), white);
    const roof = add(
      body,
      plate(slab(0.66, 1.02, 0.16), 0.07, { bevel: 0.03 }),
      navy,
      0,
      0.285,
      0.1,
    );
    roof.rx = Math.PI / 2;
    const face = add(body, cyl(0.232, 0.232, 0.12, 0.04), black, 0, -0.01, 0.5);
    face.rx = Math.PI / 2;
    const ring = add(
      body,
      lathe([
        [0.17, 0],
        [0.232, 0, 0.02],
        [0.232, 0.06, 0.02],
        [0.17, 0.06, 0.02],
        [0.17, 0],
      ]),
      steel,
      0,
      -0.01,
      0.54,
    );
    ring.rx = Math.PI / 2;
    // The lens is an eye: the pupil opens and shuts.
    const lens = add(body, ball(0.165, 0.5), blue, 0, -0.01, 0.55);
    lens.rx = Math.PI / 2;
    const pupil = add(body, ball(0.1, 0.36), black, 0, -0.01, 0.612);
    pupil.rx = Math.PI / 2;
    add(body, ball(0.03, 0.6), shine, 0.055, 0.055, 0.648).noShadow = true;
    const lamp = add(body, ball(0.042), red, 0.19, -0.205, 0.475);
    lamp.noShadow = true;
    return (t) => {
      const calm = 1 - ease(t, 2.55, 3),
        left = ease(t, 0.1, 0.42) - ease(t, 0.66, 1.0),
        right = ease(t, 0.66, 1.0) - ease(t, 1.18, 1.3),
        spot = ease(t, 1.18, 1.3) * calm,
        jolt = wobble(t, 1.3, 26, 7);
      pan.ry = -left * 0.62 + right * 0.72 + spot * 0.24 + jolt * 0.06;
      tilt.rx = 0.06 * left + spot * 0.06 + jolt * 0.05;
      tilt.rz = spot * 0.1 * ease(t, 1.7, 1.9);
      body.z = 0.04 + spot * 0.1;
      const size =
        1 + 0.18 * (left + right) - spot * 0.46 + ease(t, 1.7, 1.86) * calm * 0.2 + jolt * 0.2;
      pupil.sx = pupil.sz = size;
      const on = t < 1.3 || t > 2.7 ? 0 : Math.sin((t - 1.3) * 18) > -0.2 ? 1 : 0.1;
      lamp.sx = lamp.sy = lamp.sz = 1 + on * 0.45;
      red.glow = [on * 1.1, on * 0.06, on * 0.08];
      light.at = [0.3, 1.1, 0.95];
      light.c = [1, 0.12, 0.12];
      light.power = clamp(on) * 0.5;
    };
  },
  sound(s) {
    s.tone(240, 300, 0.3, 0.028, 0.1, "sawtooth", 0.05);
    s.tone(300, 230, 0.34, 0.028, 0.66, "sawtooth", 0.05);
    s.tone(1500, 1400, 0.02, 0.06, 0.55, "triangle");
    s.tone(260, 420, 0.1, 0.05, 1.18, "sawtooth", 0.02);
    for (let i = 0; i < 4; i++) s.tone(1320, 1320, 0.07, 0.07, 1.32 + i * 0.35, "sine", 0.004);
    s.tone(300, 230, 0.3, 0.024, 2.6, "sawtooth", 0.06);
  },
};
