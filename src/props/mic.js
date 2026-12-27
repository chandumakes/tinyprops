import {
  add,
  group,
  cyl,
  ball,
  lathe,
  tube,
  paint,
  metal,
  matte,
  steel,
  ease,
  wobble,
  clamp,
} from "../engine.js";
import { arc } from "../parts.js";

export const mic = {
  name: "mic",
  title: "Microphone",
  use: "Recording",
  action: "Red light on, and it’s listening.",
  yaw: -0.35,
  length: 2.8,
  hold: 1.2,
  make(root) {
    const violet = paint("#7b5be0"),
      dark = paint("#2f3142"),
      red = matte("#8a2a26");
    add(
      root,
      lathe([
        [0, 0],
        [0.55, 0, 0.05],
        [0.52, 0.12, 0.06],
        [0.12, 0.17, 0.05],
        [0.07, 0.24],
      ]),
      dark,
    );
    add(
      root,
      tube(
        [
          [0, 0.15, 0],
          [0, 0.62, 0],
        ],
        0.055,
        14,
      ),
      steel,
    );
    add(root, arc(0.5, 0.05, 0.5, 1), steel, 0, 1.12);
    for (const g of [-1, 1])
      add(root, cyl(0.09, 0.09, 0.1, 0.03), dark, g * 0.47, 1.12).rz = Math.PI / 2;
    const all = group(root, 0, 1.12);
    add(
      all,
      lathe([
        [0, -0.42],
        [0.3, -0.42, 0.14],
        [0.4, -0.1, 0.1],
        [0.4, 0.12, 0.02],
        [0, 0.12],
      ]),
      violet,
    );
    add(
      all,
      lathe([
        [0.38, 0.1],
        [0.435, 0.1, 0.03],
        [0.435, 0.2, 0.03],
        [0.38, 0.2],
      ]),
      steel,
    );
    const grille = metal("#c9cedb", 0.42, 0.7),
      side = [[0.38, 0.2]];
    for (let i = 0; i <= 18; i++) {
      const a = ((i / 18) * Math.PI) / 2;
      side.push([Math.cos(a) * 0.39, 0.38 + Math.sin(a) * 0.39]);
    }
    add(all, lathe(side), grille);
    for (let i = 0; i < 4; i++) {
      const a = i * 0.36,
        r = Math.cos(a) * 0.39;
      add(
        all,
        lathe([
          [r - 0.02, 0.36 + Math.sin(a) * 0.39],
          [r + 0.014, 0.375 + Math.sin(a) * 0.39, 0.01],
          [r - 0.02, 0.4 + Math.sin(a) * 0.39],
        ]),
        dark,
      );
    }
    const led = add(all, ball(0.065), red, 0, -0.12, 0.385);
    const waves = [1, -1].flatMap((g) =>
      [0, 1].map((i) => {
        const o = add(root, arc(0.72 + i * 0.24, 0.042, -0.075, 0.075), paint("#ff8a5c"), 0, 1.3);
        o.ry = g > 0 ? 0 : Math.PI;
        o.i = i;
        o.noShadow = true;
        return o;
      }),
    );
    return (t) => {
      const on = ease(t, 0.12, 0.2) * (1 - ease(t, 2.35, 2.5)),
        beat = clamp((t - 0.4) / 0.2) * (1 - ease(t, 2.1, 2.3));
      led.sx = led.sy = led.sz = 1 + on * 0.25;
      red.glow = [1.5 * on, 0.06 * on, 0.04 * on];
      waves.forEach((o) => {
        const k = t < 0 ? 0 : Math.max(0, Math.sin((t - 0.4) * 9 - o.i * 1.1)) * beat;
        o.show = k > 0.04;
        o.sx = o.sy = 0.86 + k * 0.16;
        o.sz = Math.max(0.001, k);
      });
      all.rx = wobble(t, 0.12, 16, 5) * 0.1;
      const v = t < 0 ? 0 : beat * Math.sin((t - 0.4) * 9) * 0.025;
      all.sx = all.sz = 1 - v;
      all.sy = 1 + v;
    };
  },
  sound(s) {
    s.tone(1300, 700, 0.04, 0.1, 0.12, "square");
    s.tone(880, 880, 0.12, 0.08, 0.2);
    [0, 0.7, 1.4].forEach((a, i) => {
      s.tone([330, 392, 294][i], [392, 330, 330][i], 0.3, 0.05, 0.45 + a, "triangle");
    });
    s.tone(700, 500, 0.05, 0.08, 2.4, "square");
  },
};
