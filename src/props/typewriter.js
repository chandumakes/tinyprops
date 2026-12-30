import {
  add,
  group,
  ball,
  box,
  cyl,
  plate,
  paint,
  matte,
  metal,
  ease,
  squash,
  wobble,
} from "../engine.js";
import { slab } from "../parts.js";

const START = 0.12,
  STEP = 0.085,
  LINE = 9, // Letters on a line.
  TURN = 0.34; // What going back to the start of the next line takes.
const at = (i) => START + i * STEP + Math.floor(i / LINE) * TURN,
  END = at(LINE * 2 - 1) + 0.1;
export const typewriter = {
  name: "typewriter",
  title: "Typewriter",
  use: "Typing",
  action: "Clacks out two lines, with a ding in between.",
  yaw: -0.36,
  length: END + 1.05,
  hold: at(LINE + 4),
  make(root) {
    const all = group(root),
      mint = paint("#3fc6a8", 0.34),
      dark = paint("#23836f", 0.42),
      cream = paint("#fff6e4", 0.4),
      black = paint("#34344a", 0.45),
      paper = matte("#ffdf8a"),
      words = matte("#4a3b52"),
      steel = metal("#d2d6de", 0.26, 0.85),
      red = paint("#ff5a5f", 0.38);
    const body = group(all);
    add(body, box(1.6, 0.24, 1.36, 0.11), mint, 0, 0.14, 0.06);
    // The front slopes down towards you.
    const back = add(
      body,
      plate(
        [
          [-0.64, 0.1, 0.05],
          [0.72, 0.1, 0.05],
          [0.7, 0.24, 0.05],
          [0.06, 0.46, 0.1],
          [-0.02, 0.78, 0.1],
          [-0.6, 0.78, 0.12],
        ],
        1.5,
        { bevel: 0.06, ears: true },
      ),
      mint,
    );
    back.ry = -Math.PI / 2;
    add(body, box(0.62, 0.13, 0.05, 0.022), cream, 0, 0.63, 0.0);
    // Keys in three rows, on the slope.
    const keys = [];
    const slope = group(body, 0, 0.35, 0.4);
    slope.rx = 0.33;
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 6; i++) {
        const k = group(slope, -0.52 + i * 0.2 + r * 0.02, 0.055, -0.19 + r * 0.19);
        add(k, cyl(0.075, 0.082, 0.06, 0.024), (r + i) % 7 === 5 ? red : cream, 0, 0.035);
        add(k, cyl(0.03, 0.03, 0.1, 0.005), steel, 0, -0.03);
        keys.push(k);
      }
    const bar = group(slope, 0, 0.05, 0.36);
    add(bar, box(0.72, 0.055, 0.1, 0.025), cream, 0, 0.02);
    // The carriage slides, with the roller and the paper on it.
    const car = group(all, 0, 0.86, -0.3);
    const roll = group(car);
    const drum = add(roll, cyl(0.125, 0.125, 1.5, 0.03), black);
    drum.rz = Math.PI / 2;
    for (const g of [-1, 1]) {
      const n = add(roll, cyl(0.1, 0.1, 0.1, 0.03), dark, g * 0.82);
      n.rz = Math.PI / 2;
    }
    add(car, box(1.4, 0.05, 0.12, 0.02), steel, 0, -0.1, 0.09);
    const lever = group(car, -0.72, 0.04, 0.1);
    add(lever, box(0.05, 0.26, 0.05, 0.02), steel, 0, 0.12);
    add(lever, ball(0.055), red, 0, 0.27);
    const sheet = group(car, 0, 0, -0.02);
    sheet.rx = -0.16;
    add(sheet, plate(slab(0.98, 0.94, 0.03), 0.018, { bevel: 0.005 }), paper, 0, 0.4);
    const marks = Array.from({ length: LINE * 2 }, (_, i) => {
      const line = Math.floor(i / LINE),
        n = i % LINE,
        o = add(
          sheet,
          box(n % 4 === 3 ? 0.03 : 0.07, 0.052, 0.01, 0.004),
          words,
          -0.36 + n * 0.09,
          0,
          0.013,
        );
      if (n % 4 === 3) o.sx = 0.01;
      return { o, line, n };
    });
    const hammer = group(all, 0, 0.72, 0.0);
    add(hammer, box(0.04, 0.22, 0.03, 0.01), steel, 0, 0.1);
    add(hammer, box(0.075, 0.07, 0.05, 0.015), black, 0, 0.21, -0.01);
    return (t) => {
      let typed = 0,
        hit = 0;
      for (let i = 0; i < LINE * 2; i++) {
        if (t >= at(i)) typed = i + 1;
        hit = Math.max(
          hit,
          t < at(i) - 0.03 || t > at(i) + 0.05 ? 0 : 1 - Math.abs(t - at(i)) / 0.05,
        );
      }
      const last = typed ? at(typed - 1) : 0,
        n = typed ? ((typed - 1) % LINE) + ease(t, last, last + 0.05) : 0,
        ret = at(LINE - 1) + 0.12,
        swipe = ease(t, ret, ret + 0.18),
        done = ease(t, END + 0.16, END + 0.5),
        fresh = ease(t, END + 0.56, END + 0.95);
      const x = typed > LINE ? n : typed === LINE ? (LINE - 1) * (1 - swipe) + (1 - swipe) : n;
      car.x =
        0.36 * (typed ? 1 : 0) * ease(t, START - 0.1, START) - x * 0.09 * (1 - done) - 0.36 * done;
      if (t < 0) car.x = 0;
      lever.rz = -ease(t, ret - 0.06, ret + 0.02) * (1 - ease(t, ret + 0.14, ret + 0.24)) * 0.6;
      // The paper climbs a line, then flies out and a clean one comes in.
      const climb = swipe * 0.13 + done * 1.35;
      sheet.y = 0.05 + (t > END + 0.52 ? -0.55 * (1 - fresh) : climb);
      sheet.sy = t > END + 0.52 ? Math.max(0.01, 0.35 + 0.65 * fresh) : 1;
      const small = t > END + 0.16 && t <= END + 0.52 ? 1 - ease(t, END + 0.3, END + 0.52) : 1;
      sheet.sx = Math.max(0.01, small);
      if (small < 1) sheet.sy = Math.max(0.01, small);
      roll.rx = swipe * 0.9 * (1 - fresh);
      marks.forEach(({ o, line: l, n: m }, i) => {
        o.show = i < typed && t <= END + 0.52 && m % 4 !== 3;
        o.y = 0.17 - l * 0.13;
      });
      hammer.rx = -0.9 + hit * 0.62;
      hammer.y = 0.6 + hit * 0.05;
      keys.forEach((k, i) => {
        const mine = typed && (typed * 7) % 18 === i ? hit : 0;
        k.y = 0.055 - mine * 0.05;
      });
      bar.y = 0.05 - (typed % 4 === 0 && typed ? hit : 0) * 0.04;
      squash(body, -hit * 0.012 + wobble(t, ret + 0.18, 30, 9) * 0.02);
    };
  },
  sound(s) {
    for (let i = 0; i < LINE * 2; i++) {
      const v = 0.1 + ((i * 5) % 4) * 0.012;
      s.hiss(2600 + ((i * 7) % 5) * 180, 0.018, v, at(i), 1500);
      s.tone(320 + ((i * 3) % 4) * 30, 180, 0.022, 0.07, at(i), "triangle");
    }
    const r = at(LINE - 1) + 0.1;
    s.tone(2093, 2080, 0.4, 0.075, r, "sine", 0.003);
    s.tone(4186, 4170, 0.2, 0.02, r, "sine", 0.003);
    s.hiss(1200, 0.17, 0.08, r + 0.03, 2200, 0.02);
    s.tone(200, 130, 0.04, 0.12, r + 0.2, "triangle");
    s.hiss(1700, 0.24, 0.07, END + 0.2, 3000, 0.04);
    s.hiss(2300, 0.2, 0.05, END + 0.62, 1500, 0.03);
  },
};
