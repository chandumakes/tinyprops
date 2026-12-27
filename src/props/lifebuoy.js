import { add, group, ball, lathe, paint, matte, clamp, ease, wobble } from "../engine.js";
import { arc } from "../parts.js";

export const lifebuoy = {
  name: "lifebuoy",
  title: "Lifebuoy",
  use: "Help",
  action: "Plops into the water and bobs.",
  yaw: 0.3,
  length: 3.6,
  hold: 1.55,
  make(root) {
    const all = group(root),
      sea = paint("#37a9f0", 0.18),
      foam = paint("#d9f3ff", 0.3),
      red = paint("#ff5742", 0.32),
      white = paint("#fffaf0", 0.35);
    const water = group(all);
    add(
      water,
      lathe([
        [0, 0],
        [1.02, 0, 0.1],
        [1.08, 0.3, 0.12],
        [0.96, 0.36, 0.05],
        [0, 0.36],
      ]),
      sea,
    );
    const ring = group(all, 0, 0.5),
      tilt = group(ring);
    for (let i = 0; i < 4; i++) {
      const a = i / 4 + 0.06;
      add(tilt, arc(0.52, 0.2, a, a + 0.13), red);
      add(tilt, arc(0.52, 0.205, a + 0.125, a + 0.25), white);
    }
    for (let i = 0; i < 4; i++)
      add(tilt, arc(0.74, 0.026, i / 4 + 0.075, i / 4 + 0.24), matte("#f1dfb8"));
    const waves = [0, 1, 2].map(() => {
        const o = add(
          all,
          lathe([
            [0.44, 0],
            [0.5, 0.025, 0.014],
            [0.56, 0],
          ]),
          foam,
          0,
          0.355,
        );
        o.noShadow = true;
        return o;
      }),
      drops = Array.from({ length: 9 }, (_, i) => {
        const o = add(all, ball(0.05 + (i % 3) * 0.014), sea);
        o.a = (i / 9) * Math.PI * 2 + 0.3;
        o.v = 0.8 + (i % 4) * 0.18;
        return o;
      });
    root.sx = root.sy = root.sz = 0.95;
    const hit = 1.02;
    return (t) => {
      const rest = t < 0,
        up = ease(t, 0.04, 0.5),
        f = clamp((t - 0.62) / 0.4),
        air = rest ? 0 : t < 0.62 ? up : 1 - f * f,
        bob = wobble(t, hit, 8.5, 2.1);
      ring.y = 0.5 + air * 0.95 - bob * 0.2;
      tilt.rx =
        -1.02 -
        (rest || t > hit ? 0 : ease(t, 0.1, hit) * Math.PI * 2) +
        wobble(t, hit, 7.4, 2) * 0.24;
      tilt.rz = 0;
      ring.rz = wobble(t, hit + 0.06, 6.6, 1.9) * 0.16;
      water.sy = 1 + wobble(t, hit, 15, 5) * 0.06;
      waves.forEach((o, i) => {
        const k = clamp((t - hit - i * 0.26) / 0.95);
        o.show = k > 0 && k < 1;
        o.sx = o.sz = 0.75 + (1 - (1 - k) ** 2) * 0.95;
        o.sy = Math.max(0.001, (1 - k) * 1.6);
      });
      drops.forEach((o, i) => {
        const k = (t - hit) / (0.42 + (i % 3) * 0.08);
        o.show = k > 0 && k < 1;
        o.x = Math.cos(o.a) * (0.5 + k * 0.42 * o.v);
        o.z = Math.sin(o.a) * (0.5 + k * 0.42 * o.v);
        o.y = 0.36 + 4 * k * (1 - k) * 0.55 * o.v;
        o.sx = o.sy = o.sz = Math.max(0.001, 1 - k * 0.5);
      });
    };
  },
  sound(s) {
    s.tone(260, 620, 0.2, 0.07, 0.06, "sine", 0.02);
    s.tone(330, 110, 0.2, 0.2, 1.03, "sine", 0.006);
    s.hiss(900, 0.4, 0.13, 1.02, 500, 0.02);
    s.tone(420, 760, 0.09, 0.06, 1.2, "sine", 0.01);
    s.tone(500, 860, 0.08, 0.045, 1.42, "sine", 0.01);
    s.hiss(500, 0.7, 0.025, 1.5, 320, 0.25);
  },
};
