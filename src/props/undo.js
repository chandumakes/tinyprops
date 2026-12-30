import {
  add,
  group,
  ball,
  box,
  cyl,
  lathe,
  paint,
  clamp,
  ease,
  squash,
  wobble,
} from "../engine.js";
import { arc, taper } from "../parts.js";

const HIT = 0.24,
  LAMPS = 12;
export const undo = {
  name: "undo",
  title: "Undo button",
  use: "Rolled back",
  action: "Goes down with a clunk and winds everything back.",
  yaw: -0.3,
  length: 2.4,
  hold: 0.62,
  make(root, light) {
    const all = group(root, 0, 0.74),
      me = group(all),
      navy = paint("#383c66", 0.42),
      sun = paint("#ffc12e", 0.36),
      red = paint("#ff4553", 0.28),
      white = paint("#ffffff", 0.35);
    // Leaning back on a foot, so you see its face.
    me.rx = 0.78;
    add(all, box(1.0, 0.16, 0.84, 0.07), navy, 0, -0.66, -0.16);
    add(all, box(0.5, 0.74, 0.34, 0.1), navy, 0, -0.32, -0.26);
    add(
      me,
      lathe([
        [0, -0.12],
        [0.86, -0.12, 0.06],
        [0.92, 0.12, 0.07],
        [0.68, 0.16, 0.03],
        [0.66, 0.06, 0.02],
        [0, 0.06],
      ]),
      sun,
    );
    const lamps = Array.from({ length: LAMPS }, (_, i) => {
      const a = (i / LAMPS) * Math.PI * 2,
        m = paint("#d98200", 0.35);
      add(me, ball(0.05, 0.6), m, Math.sin(a) * 0.79, 0.15, Math.cos(a) * 0.79);
      return m;
    });
    const cap = group(me, 0, 0.2);
    add(
      cap,
      lathe([
        [0, -0.2],
        [0.63, -0.2, 0.02],
        [0.63, 0.06, 0.12],
        [0.4, 0.17, 0.3],
        [0, 0.18],
      ]),
      red,
    );
    // The arrow that means back, lying on top.
    const sign = group(cap, 0, 0.19);
    sign.rx = -Math.PI / 2;
    const turn = group(sign);
    add(turn, arc(0.29, 0.062, -0.27, 0.38), white);
    const at = 0.38 * Math.PI * 2,
      head = add(
        turn,
        taper(
          [
            [0, 0.02, 0.003],
            [0, 0, 0.17],
            [0, -0.25, 0.006],
          ],
          22,
        ),
        white,
        Math.cos(at) * 0.29,
        Math.sin(at) * 0.29,
      );
    head.rz = at + Math.PI + 0.22;
    head.sz = 0.45;
    return (t) => {
      const press = ease(t, 0.1, HIT) * (1 - ease(t, 1.36, 1.5)),
        spin = t < 0 ? 0 : ease(t, HIT, 1.36),
        up = wobble(t, 1.48, 20, 6) * (1 - ease(t, 2.05, 2.35)),
        hit = wobble(t, HIT, 26, 8);
      cap.y = 0.2 - press * 0.13 + up * 0.03;
      turn.rz = spin * Math.PI * 6;
      // The lamps run round the same way.
      const on = ease(t, HIT, HIT + 0.05) * (1 - ease(t, 1.36, 1.7));
      lamps.forEach((m, i) => {
        const far = (((i / LAMPS - spin * 3) % 1) + 1) % 1,
          k = on * clamp(1 - far * 2.2);
        m.glow = [k * 1.1, k * 0.95, k * 0.6];
      });
      light.at = [0, 0.95, 0.8];
      light.c = [1, 0.3, 0.25];
      light.power = on * 0.2;
      squash(all, -hit * 0.05);
      all.rz = up * 0.015;
    };
  },
  sound(s) {
    s.tone(190, 85, 0.1, 0.2, HIT - 0.02, "triangle");
    s.hiss(1400, 0.04, 0.12, HIT - 0.02, 700);
    for (let i = 0; i < 12; i++) {
      const k = i / 11;
      s.tone(1250 - k * 720, 1130 - k * 680, 0.05, 0.05, HIT + 0.08 + k * 0.98, "triangle", 0.005);
    }
    s.tone(300, 420, 0.05, 0.12, 1.42, "triangle");
    s.tone(784, 784, 0.26, 0.08, 1.52, "triangle");
  },
};
