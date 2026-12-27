import {
  add,
  group,
  box,
  ball,
  cyl,
  lathe,
  plate,
  tube,
  paint,
  matte,
  clamp,
  ease,
  wobble,
  squash,
} from "../engine.js";
import { arc } from "../parts.js";

export const stamp = {
  name: "stamp",
  title: "Stamp",
  use: "Copied",
  action: "A dab of ink, and there are two.",
  yaw: -0.22,
  length: 3.2,
  hold: 1.62,
  make(root) {
    const inky = paint("#7b4df0", 0.45),
      white = paint("#fffdf6", 0.7),
      blue = paint("#3f9bf5", 0.4),
      tilt = 0.82;
    // A slanted desk with the card on it.
    const desk = group(root, -0.42, 0.13, 0.3),
      card = group(desk, 0, 0, -0.52);
    desk.rx = tilt;
    add(card, box(1.36, 0.12, 1.18, 0.05), blue, 0, -0.03);
    const page = group(card, 0, 0.045);
    add(page, box(1.24, 0.04, 1.04, 0.015), white);
    for (const x of [-0.5, 0.1]) {
      const foot = add(root, box(0.12, 0.72, 0.1, 0.04), blue, x - 0.22, 0.34, -0.42);
      foot.rx = -0.35;
    }
    const print = (x) => {
      const g = group(page, x, 0.024, 0);
      g.rx = -Math.PI / 2;
      const smile = [];
      for (let i = 0; i <= 16; i++) {
        const a = Math.PI * (1.15 + (i / 16) * 0.7);
        smile.push([Math.cos(a) * 0.115, Math.sin(a) * 0.1 + 0.01, 0]);
      }
      const o = [
        add(g, arc(0.225, 0.026), inky),
        add(g, tube(smile, 0.024, 10), inky),
        ...[-1, 1].map((q) => add(g, ball(0.034, 1.5), inky, q * 0.08, 0.06)),
      ];
      o.forEach((p) => {
        p.sz = 0.4;
        p.noShadow = true;
      });
      return g;
    };
    print(-0.3);
    const copy = print(0.3);
    // The ink pad it lives on.
    const tin = group(root, 0.74, 0, 0.2);
    add(tin, cyl(0.4, 0.38, 0.14, 0.04), paint("#ffb52e", 0.4), 0, 0.07);
    add(tin, cyl(0.32, 0.32, 0.04, 0.015), matte("#5a34c4"), 0, 0.135);
    const tool = group(root),
      body = group(tool);
    add(body, cyl(0.27, 0.27, 0.07, 0.02), matte("#5a34c4"), 0, 0.035);
    add(
      body,
      lathe([
        [0, 0.06],
        [0.3, 0.06, 0.03],
        [0.3, 0.22, 0.06],
        [0.12, 0.32, 0.08],
        [0.1, 0.46, 0.05],
        [0.24, 0.68, 0.14],
        [0.2, 0.92, 0.12],
        [0, 0.94],
      ]),
      paint("#ff5a4f", 0.32),
    );
    const home = [0.74, 0.155, 0.2],
      c = Math.cos(tilt),
      n = Math.sin(tilt),
      on = (x, y, z) => [desk.x + x, desk.y + y * c - z * n, desk.z + y * n + z * c],
      spot = on(0.3, 0.072, -0.52),
      above = on(0.3, 0.62, -0.52),
      hit = 1.12,
      land = 2.32;
    const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    return (t) => {
      const rest = t < 0,
        gone = rest || t >= hit ? 1 : 1 - ease(t, 0.02, 0.26),
        over = ease(t, 0.34, 0.86),
        d = clamp((t - 0.96) / 0.16),
        off = ease(t, 1.3, 1.52),
        back = ease(t, 1.62, 2.16);
      copy.show = gone > 0.01;
      copy.sx = copy.sy = Math.max(0.001, gone);
      // Up from the ink, over to the card, down hard, and home again.
      let p = home,
        lean = 0;
      if (!rest) {
        if (t < 0.96) {
          p = mix(home, above, over);
          p[1] += Math.sin(over * Math.PI) * 0.32 + ease(t, 0.2, 0.36) * (1 - over) * 0.1;
          lean = over;
        } else if (t < 1.62) {
          p = mix(above, spot, d * d * (1 - off));
          lean = 1;
        } else {
          p = mix(above, home, back);
          p[1] += Math.sin(back * Math.PI) * 0.32;
          lean = 1 - back;
        }
      }
      [tool.x, tool.y, tool.z] = p;
      tool.rx = lean * tilt;
      const dab = ease(t, 0.04, 0.12) * (1 - ease(t, 0.14, 0.24));
      squash(
        body,
        -dab * 0.16 - wobble(t, hit, 24, 9) * 0.22 - wobble(t, land - 0.16, 26, 8) * 0.12,
      );
      squash(page, -wobble(t, hit, 26, 10) * 0.05);
      tin.sy = 1 - dab * 0.08;
    };
  },
  sound(s) {
    s.tone(220, 130, 0.06, 0.08, 0.06, "triangle");
    s.hiss(700, 0.07, 0.05, 0.08, 400);
    s.tone(260, 480, 0.16, 0.04, 0.32, "sine", 0.04);
    s.tone(170, 70, 0.14, 0.24, 1.12, "triangle");
    s.hiss(900, 0.07, 0.1, 1.12, 400);
    s.hiss(2400, 0.08, 0.05, 1.34, 3400, 0.02);
    s.tone(200, 110, 0.07, 0.1, 2.16, "triangle");
  },
};
