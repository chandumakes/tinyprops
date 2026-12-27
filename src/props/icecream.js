import { add, group, ball, lathe, tube, paint, clamp, ease, squash, wobble } from "../engine.js";
import { curve } from "../parts.js";

export const icecream = {
  name: "icecream",
  title: "Ice cream",
  use: "Ends soon",
  action: "Starts to melt and drip.",
  yaw: -0.3,
  length: 3,
  hold: 1.4,
  make(root) {
    const all = group(root, 0, 0.04),
      waffle = paint("#f3a64a", 0.5),
      dark = paint("#dd8630", 0.55),
      pink = paint("#ff86b3", 0.34),
      red = paint("#ff3f55", 0.25),
      stem = paint("#58b957", 0.5);
    all.rz = 0.1;
    const R = (y) => 0.09 + (y / 1.1) * 0.4;
    add(
      all,
      lathe([
        [0, 0],
        [0.09, 0.0, 0.06],
        [0.49, 1.1, 0.03],
        [0, 1.1],
      ]),
      waffle,
    );
    for (const g of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const q = [];
        for (let j = 0; j <= 24; j++) {
          const y = 0.06 + (j / 24) * 1.0,
            a = (i / 5) * Math.PI * 2 + ((g * j) / 24) * 2.2;
          q.push([Math.cos(a) * (R(y) + 0.002), y, Math.sin(a) * (R(y) + 0.002)]);
        }
        add(all, tube(q, 0.017, 8), dark);
      }
    const top = group(all, 0, 1.08),
      scoop = add(top, ball(0.56), pink, 0, 0.33);
    const skirt = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + 0.2,
        long = [0, 0.12, 0.03, 0.16, 0.05, 0.1, 0, 0.14, 0.06][i];
      const o = add(
        top,
        ball(0.18, 1 + long * 2),
        pink,
        Math.cos(a) * 0.42,
        0.03 - long * 0.5,
        Math.sin(a) * 0.42,
      );
      return o;
    });
    const cherry = group(top, 0.03, 0.92);
    add(cherry, ball(0.145), red);
    add(
      cherry,
      tube(
        curve(
          [
            [0, 0.1, 0],
            [0.02, 0.22, 0],
            [0.1, 0.32, 0],
          ],
          6,
        ),
        0.022,
        10,
      ),
      stem,
    );
    const drop = add(all, ball(0.1, 1.25), pink),
      pool = add(root, ball(0.3, 0.16), pink, -0.06, 0.01, 0.34);
    return (t) => {
      const sag = ease(t, 0.1, 1.3) * (1 - ease(t, 2.05, 2.4)),
        calm = 1 - ease(t, 2.5, 2.95),
        back = wobble(t, 2.32, 15, 6) * 0.07 * calm,
        slide = ease(t, 0.3, 1.15),
        fall = clamp((t - 1.15) / 0.26),
        wet = ease(t, 1.39, 1.55) * (1 - ease(t, 2.05, 2.4));
      squash(top, -sag * 0.15 + back);
      skirt.forEach((o, i) => (o.sy = 1 + sag * (0.25 + (i % 3) * 0.28)));
      cherry.rz = -sag * 0.3;
      cherry.x = 0.03 + sag * 0.06;
      drop.show = t > 0.3 && fall < 1;
      const y = 0.98 - slide * 0.55,
        r = R(y) + 0.045;
      drop.y = y - fall * fall * 0.4;
      drop.z = r;
      drop.x = -0.05;
      const s = ease(t, 0.3, 0.5);
      drop.sx = drop.sz = Math.max(0.001, s);
      drop.sy = Math.max(0.001, s * (1 + slide * (1 - fall) * 0.5));
      pool.show = wet > 0.01;
      pool.sx = pool.sz = Math.max(0.001, wet);
      pool.sy = Math.max(0.001, wet);
    };
  },
  sound(s) {
    s.tone(520, 300, 0.9, 0.035, 0.2, "sine", 0.2);
    s.tone(900, 1500, 0.06, 0.13, 1.41, "sine");
    s.tone(560, 950, 0.05, 0.06, 1.47, "sine");
    s.tone(300, 760, 0.16, 0.08, 2.12, "triangle");
    s.tone(1319, 1319, 0.22, 0.05, 2.36);
  },
};
