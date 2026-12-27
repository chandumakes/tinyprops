import {
  add,
  group,
  ball,
  box,
  cyl,
  lathe,
  tube,
  paint,
  clamp,
  ease,
  squash,
  wobble,
} from "../engine.js";
import { curve, puff } from "../parts.js";

export const extinguisher = {
  name: "extinguisher",
  title: "Fire extinguisher",
  use: "Fixed",
  action: "Puffs out a cloud of foam.",
  yaw: -0.3,
  length: 2.6,
  hold: 1,
  make(root) {
    const all = group(root, 0.12),
      red = paint("#ff4450", 0.34),
      white = paint("#fffdf6", 0.5),
      grey = paint("#c9d2e0", 0.4),
      slate = paint("#66718f", 0.45),
      fire = paint("#ff8f2e", 0.4),
      foam = paint("#ffffff", 0.7);
    add(
      all,
      lathe([
        [0, 0],
        [0.48, 0, 0.12],
        [0.48, 1.28, 0.34],
        [0.15, 1.42, 0.04],
        [0.15, 1.5],
        [0, 1.5],
      ]),
      red,
    );
    add(all, cyl(0.488, 0.488, 0.56, 0.01), white, 0, 0.66);
    const mark = add(
      all,
      puff(
        Array.from({ length: 60 }, (_, i) => {
          const a = (i / 60) * Math.PI * 2 + 0.05;
          return [Math.sin(a) * Math.sin(a / 2) ** 1.6 * -0.25, Math.cos(a) * 0.22 + 0.02];
        }),
        0.1,
      ),
      fire,
      0,
      0.67,
      0.47,
    );
    add(all, cyl(0.13, 0.15, 0.2, 0.03), grey, 0, 1.56);
    add(all, box(0.62, 0.1, 0.17, 0.045), slate, 0.16, 1.66).rz = -0.06;
    const lever = group(all, -0.1, 1.74);
    add(lever, box(0.62, 0.1, 0.17, 0.045), slate, 0.27, 0.06);
    lever.rz = 0.3;
    add(
      all,
      tube(
        curve(
          [
            [-0.1, 1.58, 0],
            [-0.42, 1.56, 0.02],
            [-0.64, 1.32, 0.04],
            [-0.62, 1.04, 0.06],
          ],
          8,
        ),
        0.06,
        14,
      ),
      slate,
    );
    const horn = group(all, -0.62, 1.06, 0.06);
    horn.rz = -0.35;
    add(
      horn,
      lathe([
        [0, -0.36],
        [0.17, -0.36, 0.03],
        [0.07, 0.04, 0.02],
        [0, 0.04],
      ]),
      slate,
    );
    const clouds = Array.from({ length: 12 }, (_, i) =>
      add(root, ball(0.24), foam, -0.62, 0.7, 0.06),
    );
    clouds.forEach((c) => (c.show = false));
    return (t) => {
      const press = ease(t, 0.1, 0.22) * (1 - ease(t, 1.15, 1.35)),
        calm = 1 - ease(t, 1.9, 2.55),
        on = t < 0 ? 0 : press;
      lever.rz = 0.3 - press * 0.26;
      all.x = 0.12 + press * 0.1;
      all.rz = -press * 0.07 + (t < 0 ? 0 : Math.sin(t * 46) * 0.012 * on);
      squash(all, wobble(t, 0.1, 15, 5) * -0.05 * calm);
      mark.sx = mark.sy = 1 + wobble(t, 1.4, 12, 5) * 0.2 * calm;
      clouds.forEach((c, i) => {
        const k = clamp((t - 0.18 - i * 0.075) / 1.3),
          s = ease(k, 0, 0.3) * (1 - ease(k, 0.65, 1)) * (0.85 + (i % 3) * 0.3);
        c.show = k > 0 && k < 1 && s > 0.01;
        c.sx = c.sy = c.sz = Math.max(0.001, s);
        const go = 1 - (1 - k) ** 2;
        c.x = -0.7 - go * (0.1 + (i % 4) * 0.11);
        c.y = 0.7 - go * 0.5 + ease(k, 0.3, 1) * (0.16 + (i % 2) * 0.14);
        c.z = 0.06 + go * (((i * 7) % 5) / 5 - 0.35) * 0.95;
      });
    };
  },
  sound(s) {
    s.tone(700, 420, 0.05, 0.1, 0.12, "triangle");
    s.hiss(2600, 1.1, 0.1, 0.18, 1700, 0.05);
    s.hiss(700, 1, 0.05, 0.2, 500, 0.08);
    s.tone(988, 988, 0.1, 0.06, 1.45);
    s.tone(1319, 1319, 0.32, 0.06, 1.55);
  },
};
