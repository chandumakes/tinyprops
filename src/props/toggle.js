import { add, group, cyl, plate, paint, ease, spring, wobble } from "../engine.js";

export const toggle = {
  name: "toggle",
  title: "Switch",
  use: "Turned on",
  action: "Slides off, then snaps back on.",
  yaw: -0.25,
  length: 1.9,
  hold: 1.3,
  make(root) {
    const all = group(root, 0, 0.95),
      r = 0.56,
      side = 0.5,
      line = (k) =>
        [1, -1].flatMap((g) =>
          Array.from({ length: 25 }, (_, i) => {
            const a = (i / 24 - 0.5) * Math.PI;
            return [g * (side + Math.cos(a) * (r - k)), g * Math.sin(a) * (r - k)];
          }),
        ),
      body = paint("#22c55e", 0.4),
      on = body.c,
      off = [0.36, 0.39, 0.46];
    add(all, plate(line(0), 0.42, { bevel: 0.1 }), body);
    const knob = group(all, side, 0, 0.24);
    add(knob, cyl(0.43, 0.45, 0.26, 0.09), paint("#ffffff", 0.35)).rx = Math.PI / 2;
    return (t) => {
      const a = ease(t, 0.06, 0.26),
        b = spring(t, 0.82, 15, 8),
        k = t < 0 ? 1 : 1 - a + a * b,
        mid = ease(t, 0.82, 0.95);
      knob.x = -side + 2 * side * k;
      const move =
        ease(t, 0.06, 0.14) * (1 - ease(t, 0.2, 0.3)) +
        ease(t, 0.8, 0.87) * (1 - ease(t, 0.9, 1.02));
      knob.sx = 1 + move * 0.2;
      knob.sy = 1 - move * 0.06;
      const c = t < 0 ? 1 : 1 - a + mid;
      body.c = on.map((v, i) => off[i] + (v - off[i]) * Math.min(1, c));
      all.rz = wobble(t, 0.93, 18, 7) * -0.05 + wobble(t, 0.2, 20, 9) * 0.03;
      all.x = wobble(t, 0.93, 20, 8) * 0.03;
    };
  },
  sound(s) {
    s.tone(620, 340, 0.05, 0.11, 0.2, "square");
    s.tone(520, 980, 0.06, 0.13, 0.9, "square");
    s.tone(1319, 1319, 0.22, 0.06, 0.96);
  },
};
