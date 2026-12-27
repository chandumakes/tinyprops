import {
  add,
  group,
  box,
  cyl,
  tube,
  matte,
  paint,
  steel,
  ease,
  spring,
  wobble,
  squash,
} from "../engine.js";
import { arc } from "../parts.js";

export const calendar = {
  name: "calendar",
  title: "Calendar",
  use: "Scheduled",
  action: "Turns to the day and ticks it off.",
  yaw: -0.4,
  length: 3.3,
  hold: 1.3,
  make(root) {
    const all = group(root, 0, 0.02),
      red = matte("#ec3d36"),
      page = matte("#fffdf6"),
      navy = matte("#2c3563"),
      green = paint("#2fb866"),
      T = 0.17;
    const board = (g) => {
        const b = group(all, 0, 1.68);
        b.rx = -T * g;
        add(b, box(1.66, 1.66, 0.06, 0.03), red, 0, -0.86, 0);
        return b;
      },
      front = board(1);
    board(-1);
    add(all, box(1.6, 0.05, 0.58, 0.02), red, 0, 0.045);
    // Round numbers: a 1 with a flag, then a 7 or an 8.
    const line = (g, pts, x) => {
        const o = add(
          g,
          tube(
            pts.map(([a, b]) => [a, b, 0]),
            0.066,
            16,
          ),
          navy,
          x,
        );
        o.sz = 0.36;
        return o;
      },
      hoop = (g, r, y, x) => {
        const o = add(g, arc(r, 0.066), navy, x, y);
        o.sz = 0.36;
      };
    const number = (g, eight) => {
      line(
        g,
        [
          [-0.13, 0.2],
          [0.03, 0.335],
          [0.03, 0.33],
        ],
        -0.3,
      );
      line(
        g,
        [
          [0.03, 0.335],
          [0.03, -0.34],
        ],
        -0.3,
      );
      if (eight) {
        hoop(g, 0.152, 0.185, 0.2);
        hoop(g, 0.185, -0.16, 0.2);
      } else {
        line(
          g,
          [
            [-0.2, 0.335],
            [0.2, 0.335],
          ],
          0.22,
        );
        line(
          g,
          [
            [0.2, 0.335],
            [0.1, 0.1],
            [0.03, -0.12],
            [-0.02, -0.34],
          ],
          0.22,
        );
      }
    };
    add(front, box(1.5, 1.2, 0.02, 0.008), page, 0, -0.96, 0.045);
    const n = group(front, 0, -0.95, 0.062);
    number(n, true);
    const bar = add(front, box(1.5, 0.06, 0.02, 0.008), matte("#c92b28"), 0, -0.37, 0.046);
    // The page is three strips on hinges, so it curls as it turns.
    const flip = group(all, 0, 1.68),
      a = group(flip, 0, -0.36, 0.058),
      b = group(a, 0, -0.2),
      c = group(b, 0, -0.78);
    add(a, box(1.5, 0.21, 0.016, 0.004), page, 0, -0.1);
    add(b, box(1.5, 0.79, 0.016, 0.004), page, 0, -0.39);
    add(c, box(1.5, 0.22, 0.016, 0.004), page, 0, -0.105);
    number(group(b, 0, -0.39, 0.035), false);
    for (const x of [-0.45, 0, 0.45]) {
      const r = [];
      for (let i = 0; i <= 18; i++) {
        const q = (i / 18) * Math.PI * 2;
        r.push([x, 1.62 + Math.cos(q) * 0.13, Math.sin(q) * 0.13]);
      }
      add(all, tube(r, 0.03, 10), steel);
    }
    const tick = group(front, 0.52, -1.36, 0.12);
    add(tick, cyl(0.25, 0.25, 0.09, 0.035), green).rx = Math.PI / 2;
    add(
      tick,
      tube(
        [
          [-0.1, 0.005, 0.06],
          [-0.03, -0.07, 0.06],
          [0.11, 0.085, 0.06],
        ],
        0.032,
        12,
      ),
      paint("#ffffff"),
    );
    return (t) => {
      const k = ease(t, 0.12, 0.66) * (1 - ease(t, 2.2, 2.68)),
        pull = ease(t, 0, 0.12) * (1 - ease(t, 0.14, 0.26)),
        go = t < 0 ? 0 : Math.sin(k * Math.PI) * (t < 1.4 ? 1 : -0.8);
      flip.rx = -T - pull * 0.09 - k * 5.77 - Math.abs(wobble(t, 2.68, 20, 9)) * 0.07;
      flip.show = k < 0.985;
      n.show = k > 0.02;
      a.rx = go * 0.32;
      b.rx = go * 0.5;
      c.rx = go * 0.62 + wobble(t, 2.6, 18, 7) * 0.14;
      const s = t < 0 ? 0 : spring(t, 0.82, 15, 6.5) * (1 - ease(t, 1.95, 2.12));
      tick.show = s > 0.01;
      tick.sx = tick.sy = tick.sz = Math.max(0.001, s);
      tick.rz = (1 - Math.min(1, s)) * -0.9;
      squash(
        all,
        -wobble(t, 0.6, 24, 8) * 0.05 -
          wobble(t, 0.84, 26, 8) * 0.05 -
          wobble(t, 2.66, 26, 9) * 0.04,
      );
      all.rx = wobble(t, 0.16, 9, 4) * -0.05;
    };
  },
  sound(s) {
    s.hiss(1500, 0.42, 0.1, 0.12, 3600, 0.16);
    s.hiss(900, 0.07, 0.1, 0.62, 500);
    s.tone(784, 784, 0.1, 0.08, 0.82);
    s.tone(1175, 1175, 0.34, 0.09, 0.91);
    s.hiss(3200, 0.4, 0.07, 2.22, 1400, 0.14);
    s.tone(230, 140, 0.06, 0.1, 2.67, "triangle");
  },
};
