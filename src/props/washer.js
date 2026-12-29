import {
  add,
  group,
  box,
  ball,
  cyl,
  lathe,
  pit,
  paint,
  matte,
  steel,
  glass,
  ease,
  wobble,
  squash,
} from "../engine.js";
import { arc } from "../parts.js";

export const washer = {
  name: "washer",
  title: "Washing machine",
  use: "Refreshing",
  action: "Tumbles, shakes, and it’s done.",
  yaw: -0.42,
  length: 3.9,
  hold: 1.6,
  make(root) {
    const all = group(root),
      body = group(all, 0, 0.1),
      white = paint("#f7f8fa", 0.35),
      blue = paint("#59b7ff", 0.3),
      lamp = matte("#4a5560");
    add(body, box(1.55, 1.66, 1.3, 0.16, 8), white, 0, 0.83);
    for (const x of [-0.55, 0.55])
      for (const z of [-0.42, 0.42])
        add(all, cyl(0.1, 0.09, 0.12, 0.03), matte("#5b636c"), x, 0.06, z);
    const panel = group(body, 0, 1.43, 0.65);
    add(panel, box(1.3, 0.24, 0.03, 0.012), paint("#dfe6ee", 0.5));
    const knob = add(panel, cyl(0.09, 0.1, 0.1, 0.03), blue, 0.47, 0, 0.05);
    knob.rx = Math.PI / 2;
    add(panel, box(0.42, 0.11, 0.03, 0.012), paint("#59b7ff", 0.5), -0.36, 0, 0.012);
    const led = add(panel, ball(0.045), lamp, 0.16, 0, 0.02);
    const front = group(body, 0, 0.7, 0.65);
    add(front, arc(0.5, 0.085), steel).z = 0.03;
    const tub = add(front, pit(0.47), matte("#33414f"), 0, 0, 0.012);
    tub.rx = Math.PI / 2;
    // Socks and shirts, flat enough to stay behind the glass.
    const drum = group(front, 0, 0, 0.05),
      cloth = [
        ["#ff6a5a", -0.2, -0.2, 0.2],
        ["#ffc53d", 0.1, -0.26, 0.19],
        ["#6cd08a", 0.27, -0.04, 0.16],
        ["#ff9fc0", -0.05, -0.03, 0.15],
      ].map(([c, x, y, r], i) => {
        const o = add(drum, ball(r, 0.82), matte(c), x, y, 0.02 + i * 0.012);
        o.sz = 0.32;
        o.a = Math.atan2(y, x);
        o.d = Math.hypot(x, y);
        return o;
      });
    const pane = add(
      front,
      lathe([
        [0.46, 0],
        [0.4, 0.07],
        [0.22, 0.12],
        [0, 0.135],
      ]),
      glass("#cfeaff", 0.22),
      0,
      0,
      0.1,
    );
    pane.rx = Math.PI / 2;
    pane.noShadow = true;
    add(front, box(0.09, 0.24, 0.09, 0.035), steel, 0.54, 0, 0.08);
    root.sx = root.sy = root.sz = 0.96;
    // How far the drum has turned: slow start, fast middle, slow stop.
    const turn = (t) =>
        t < 0.2
          ? 0
          : t < 0.9
            ? ((t - 0.2) ** 2 / 1.4) * 9
            : t < 2.3
              ? 3.15 + (t - 0.9) * 9
              : t < 3
                ? 15.75 + 9 * (t - 2.3 - (t - 2.3) ** 2 / 1.4)
                : 18.9,
      whole = (Math.PI * 6) / 18.9;
    return (t) => {
      const a = t < 0 ? 0 : turn(t) * whole,
        fast = ease(t, 0.6, 1.1) * (1 - ease(t, 2.2, 2.9));
      drum.rz = -a;
      cloth.forEach((o, i) => {
        const s = 1 + fast * 0.16;
        o.x = Math.cos(o.a) * o.d * s;
        o.y = Math.sin(o.a) * o.d * s + Math.sin(a * 2 + i * 2) * 0.03 * fast;
      });
      knob.ry = ease(t, 0, 0.16) * 1.6 - ease(t, 3, 3.2) * 1.6;
      body.x = Math.sin(t * 47) * 0.012 * fast;
      body.rz = Math.sin(t * 39) * 0.009 * fast;
      body.y = 0.1 + Math.abs(Math.sin(t * 31)) * 0.018 * fast;
      squash(body, -wobble(t, 0.02, 26, 9) * 0.03 + wobble(t, 3.05, 22, 7) * 0.07);
      const ok = ease(t, 3.05, 3.1) * (1 - ease(t, 3.6, 3.88)),
        run = ease(t, 0.1, 0.2) * (1 - ease(t, 3, 3.05)) * (0.6 + 0.4 * Math.sin(t * 9));
      lamp.glow = [run * 1.6, run * 0.8 + ok * 1.6, ok * 0.5];
    };
  },
  sound(s) {
    s.tone(900, 600, 0.04, 0.09, 0.03, "square");
    s.hiss(240, 2.6, 0.06, 0.3, 420, 0.7);
    for (let i = 0; i < 9; i++) s.tone(92, 66, 0.1, 0.1, 0.75 + i * 0.2, "triangle");
    s.tone(1318, 1318, 0.3, 0.08, 3.05);
    s.tone(1760, 1760, 0.42, 0.07, 3.19);
  },
};
