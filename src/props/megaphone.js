import { add, group, box, cyl, lathe, paint, ink, ease, clamp, wobble } from "../engine.js";
import { arc } from "../parts.js";

export const megaphone = {
  name: "megaphone",
  title: "Megaphone",
  use: "Announcement",
  action: "Leans back and shouts it out.",
  yaw: -0.5,
  length: 2.3,
  hold: 0.75,
  make(root) {
    const all = group(root, -0.3, 0.1),
      head = group(all, 0, 0.82),
      red = paint("#ee4a3f"),
      cream = paint("#fff3e2"),
      dark = paint("#353845"),
      horn = add(
        head,
        lathe([
          [0.2, -0.12],
          [0.26, -0.1, 0.02],
          [0.36, 0.25, 0.3],
          [0.66, 0.92, 0.02],
          [0.7, 0.94, 0.02],
          [0.7, 1, 0.02],
          [0.62, 1, 0.02],
          [0.3, 0.3, 0.3],
          [0.16, 0.1],
          [0, 0.1],
        ]),
        cream,
      );
    horn.rz = -Math.PI / 2;
    const rim = add(
      head,
      lathe([
        [0.62, 0.9],
        [0.715, 0.9, 0.02],
        [0.725, 1.01, 0.02],
        [0.63, 1.015, 0.01],
      ]),
      red,
    );
    rim.rz = -Math.PI / 2;
    const tail = add(head, cyl(0.27, 0.24, 0.52, 0.07), red, -0.3);
    tail.rz = -Math.PI / 2;
    add(head, cyl(0.25, 0.25, 0.09, 0.03), dark, -0.57).rz = -Math.PI / 2;
    const core = add(head, cyl(0.1, 0.13, 0.3, 0.06), dark, 0.22);
    core.rz = -Math.PI / 2;
    const grip = add(head, box(0.2, 0.66, 0.2, 0.08), dark, -0.22, -0.5);
    grip.rz = 0.14;
    add(head, box(0.05, 0.16, 0.1, 0.02), red, -0.07, -0.38);
    const waves = [0, 1, 2].map((i) => {
      const o = add(head, arc(0.5 + i * 0.22, 0.05, -0.1, 0.1), paint("#ffb12e"), 0.82);
      o.noShadow = true;
      return o;
    });
    head.rz = 0.16;
    return (t) => {
      const back = ease(t, 0, 0.24) * (1 - ease(t, 0.28, 0.38)),
        shout = clamp((t - 0.36) / 0.08) * (1 - ease(t, 1.45, 1.75));
      head.rz =
        0.16 +
        back * 0.3 -
        wobble(t, 0.38, 20, 5) * 0.12 +
        (t < 0 ? 0 : Math.sin(t * 60) * 0.012 * shout);
      all.x = -0.3 - back * 0.12 + wobble(t, 0.36, 18, 6) * 0.1;
      const k = 1 + shout * (t < 0 ? 0 : 0.03 + Math.sin(t * 24) * 0.03);
      head.sy = head.sz = k;
      waves.forEach((o, i) => {
        const f = t < 0.36 ? 0 : Math.max(0, Math.sin((t - 0.36) * 6.2 - i * 0.75)) * shout;
        o.show = f > 0.04;
        o.sx = o.sy = 0.82 + f * 0.2;
        o.sz = Math.max(0.001, f);
      });
    };
  },
  sound(s) {
    s.hiss(700, 0.2, 0.05, 0.06, 1100);
    s.tone(392, 392, 0.16, 0.09, 0.38, "sawtooth");
    s.tone(523, 523, 0.16, 0.09, 0.58, "sawtooth");
    s.tone(659, 659, 0.5, 0.1, 0.78, "sawtooth");
  },
};
