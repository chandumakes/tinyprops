import {
  add,
  group,
  box,
  tube,
  crumple,
  paint,
  matte,
  rubber,
  clamp,
  ease,
  wobble,
  squash,
} from "../engine.js";
import { curve } from "../parts.js";

export const eraser = {
  name: "eraser",
  title: "Eraser",
  use: "Undo",
  action: "Rubs out a scribble and flicks the crumbs.",
  yaw: -0.28,
  length: 3.5,
  hold: 1.45,
  make(root) {
    const all = group(root, 0, 0.1, 0.1),
      pad = group(all, 0, 0);
    all.rx = 0.42;
    add(root, box(1.5, 0.5, 0.12, 0.04), paint("#e09a1c", 0.5), 0, 0.24, -0.42).rx = -0.1;
    add(pad, box(2, 0.16, 1.4, 0.04), paint("#ffb92e", 0.45), 0, -0.01);
    add(pad, box(1.9, 0.04, 1.22, 0.015), matte("#fffdf6"), 0, 0.085, 0.04);
    // From the end to the start, so rubbing it out follows the eraser.
    const line = curve(
        Array.from({ length: 14 }, (_, i) => [0.62 - i * 0.1, i % 2 ? -0.28 : 0.34]),
        6,
      ).map(([x, z]) => [x, 0.115, 0.06 - z]),
      ink = add(pad, tube(line, 0.036, 8), paint("#ff5a4a", 0.5));
    ink.noShadow = true;
    const block = group(all),
      body = group(block);
    add(body, box(1.1, 0.42, 0.6, 0.12), rubber("#ff8fa6"));
    add(body, box(0.62, 0.44, 0.62, 0.05), paint("#2f6fe0", 0.45), 0.17);
    add(body, box(0.1, 0.448, 0.628, 0.03), paint("#ffffff", 0.5), 0.02);
    const bits = Array.from({ length: 7 }, (_, i) => {
      const o = add(all, crumple(0.045 + (i % 3) * 0.012, i * 3), rubber("#ff8fa6"));
      o.a = i * 2.4;
      o.v = 0.5 + (i % 3) * 0.22;
      return o;
    });
    root.sx = root.sy = root.sz = 0.95;
    const home = [0.4, 0.32, 0.22],
      from = 0.92,
      to = 2.1;
    return (t) => {
      const rest = t < 0,
        k = clamp((t - from) / (to - from)),
        on = ease(t, 0.7, from) * (1 - ease(t, to, 2.5)),
        away = ease(t, 0.02, 0.22) * (1 - ease(t, 2.2, 2.72)),
        i = (1 - k) * (line.length - 1),
        p = line[Math.round(i)];
      // The mistake draws itself, then the eraser follows it back.
      ink.drawn = rest ? 0 : t < from ? ease(t, 0.2, 0.68) : 1 - k;
      ink.show = ink.drawn > 0.01;
      const x = p[0] + 0.1,
        z = p[2];
      block.x = home[0] + (x - home[0]) * on;
      block.z = home[2] + (z * 0.55 + 0.04 - home[2]) * on;
      block.y = home[1] + away * (1 - on) * 0.62 + on * 0.03;
      body.rz = rest ? 0 : on * 0.3 + away * (1 - on) * 0.2;
      body.ry = -0.25 + on * (0.1 + Math.sin(t * 21) * 0.1);
      squash(body, -wobble(t, 2.72, 26, 9) * 0.12);
      bits.forEach((o, n) => {
        const born = from + 0.15 + n * 0.14,
          q = clamp((t - born) / 0.3),
          blow = clamp((t - 2.42 - n * 0.02) / 0.5),
          px = 0.55 - ((born - from) / (to - from)) * 1.2;
        o.show = t > born && blow < 1;
        o.x = px + Math.cos(o.a) * 0.16 * q - blow * blow * 1.1 * o.v;
        o.z = 0.2 + Math.sin(o.a) * 0.3 * q;
        o.y = 0.24 + Math.sin(q * Math.PI) * 0.14 + Math.sin(blow * Math.PI * 0.8) * 0.35;
        o.rx = q * 3 + blow * 6;
        o.sx = o.sy = o.sz = Math.max(0.001, Math.min(1, q * 3) * (1 - blow * 0.8));
      });
    };
  },
  sound(s) {
    s.hiss(3000, 0.4, 0.05, 0.22, 2200, 0.08);
    for (let i = 0; i < 9; i++)
      s.hiss(i % 2 ? 900 : 1250, 0.12, 0.09, 0.94 + i * 0.13, i % 2 ? 1250 : 850, 0.04);
    s.hiss(1100, 0.4, 0.06, 2.4, 3000, 0.12);
    s.tone(190, 110, 0.07, 0.12, 2.72, "triangle");
  },
};
