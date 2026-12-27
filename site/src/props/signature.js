import {
  add,
  group,
  cyl,
  plate,
  lathe,
  tube,
  matte,
  paint,
  wood,
  steel,
  ease,
  clamp,
  wobble,
} from "../../../src/engine.js";
import { sign } from "../../../src/writing.js";

const plan = (text) => sign(text, 2.7, -0.16, 0.1, 0.05, 0.55, 2.5),
  FLY = 0.72;
/** Only for the bottom of the site: the pencil writes a name, flips through the air and lands on its tip, like a full stop. */
export const signature = {
  name: "signature",
  title: "chandumakes, signed",
  use: "Made by",
  action: "Writes it again.",
  yaw: -0.1,
  length: 4,
  hold: 3.6,
  make(scene, light, text) {
    const root = group(scene, -0.12);
    const { lines: flat, when, end } = plan(text),
      strokes = flat.map((l) => l.map(([x, y]) => [x, y, 0])),
      land = end + FLY,
      ink = paint("#3f8dff", 0.36),
      lines = strokes.map((s) => add(root, tube(s, 0.036, 14), ink));
    const p = group(root),
      lean = group(p),
      hex = Array.from({ length: 6 }, (_, i) => [
        Math.cos((i / 6) * Math.PI * 2) * 0.17,
        Math.sin((i / 6) * Math.PI * 2) * 0.17,
        0.03,
      ]);
    lean.sx = lean.sy = lean.sz = 0.74;
    add(
      lean,
      lathe([
        [0, 0],
        [0.03, 0.03, 0.01],
        [0.052, 0.1],
      ]),
      matte("#2f6fe0"),
    );
    add(
      lean,
      lathe([
        [0.05, 0.1],
        [0.155, 0.37],
      ]),
      wood("#eec48f"),
    );
    add(lean, plate(hex, 0.95, { bevel: 0.012 }), paint("#ffb52e"), 0, 0.83).rx = Math.PI / 2;
    add(lean, cyl(0.17, 0.17, 0.16, 0.02), steel, 0, 1.37);
    add(lean, cyl(0.16, 0.165, 0.2, 0.07), paint("#f0788c"), 0, 1.54);
    const rest = [1.42, 0.02, 0.05],
      TILT = -0.2,
      HALF = 0.6,
      spot = (s, k) => {
        const i = clamp(k * (s.length + 9) - 5, 0, s.length - 1),
          a = s[Math.floor(i)],
          b = s[Math.min(s.length - 1, Math.floor(i) + 1)],
          f = i % 1;
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0.05];
      };
    const stops = [
        [0.1, rest],
        ...strokes.flatMap((s, i) => [
          [when[i][0], [...s[0].slice(0, 2), 0.05]],
          [when[i][1], [...s.at(-1).slice(0, 2), 0.05]],
        ]),
      ],
      last = stops.at(-1)[1],
      held = (x) => -0.62 - (x - 1.4) * 0.08;
    // Where the middle of the pencil is when its tip is here and it leans this much.
    const middle = ([x, y], a) => [x - Math.sin(a) * HALF, y + Math.cos(a) * HALF],
      a0 = held(last[0]),
      m0 = middle(last, a0),
      m1 = middle(rest, TILT);
    return (t) => {
      // The old one rolls up from the end, last stroke first, while the pencil goes back to the start.
      const n = strokes.length,
        gone = t < 0 ? 0 : clamp(t / 0.46) * n;
      lines.forEach((o, i) => {
        const k =
          t < 0
            ? 1
            : t < 0.5
              ? 1 - clamp(gone - (n - 1 - i))
              : clamp((t - when[i][0]) / (when[i][1] - when[i][0]));
        o.drawn = k;
        o.show = k > 0;
        o.y = t < 0 ? 0 : Math.max(0, wobble(t, land + (n - 1 - i) * 0.02, 15, 7)) * 0.09;
      });
      let at = rest,
        up = 0,
        busy = false;
      for (let i = 0; i < stops.length - 1; i++) {
        const [a, from] = stops[i],
          [b, to] = stops[i + 1];
        if (t >= a && t < b) {
          if (i % 2) {
            at = spot(strokes[(i - 1) / 2], clamp((t - a) / (b - a)));
            busy = true;
          } else {
            const f = ease(t, a, b);
            at = from.map((v, j) => v + (to[j] - v) * f);
            up = Math.sin(f * Math.PI) * Math.min(0.34, (b - a) * 0.75);
          }
        }
      }
      let a =
          busy || (t >= 0.1 && t < end)
            ? held(at[0]) + (busy ? Math.sin(t * 24) * 0.035 : 0)
            : TILT,
        tip = 0.4 + up * 0.4 + (busy ? Math.cos(t * 19) * 0.03 : 0);
      if (t < 0 || t >= land) {
        at = rest;
        a = TILT + wobble(t, land, 30, 5.5) * 0.3;
        tip = 0.1;
      } else if (t < 0.1) {
        at = rest;
        tip = 0.1;
      }
      // One flip, high up, and down on the tip.
      else if (t >= end) {
        const f = (t - end) / FLY,
          turn = ease(f, 0.04, 0.96);
        a = a0 + (TILT - Math.PI * 2 - a0) * turn;
        const x = m0[0] + (m1[0] - m0[0]) * f,
          y = m0[1] + (m1[1] - m0[1]) * f + 4 * f * (1 - f) * 1.05;
        at = [x + Math.sin(a) * HALF, y - Math.cos(a) * HALF, 0.05];
        up = Math.sin(f * Math.PI) * 0.25;
        tip = 0.4 + (0.1 - 0.4) * f;
      }
      p.x = at[0];
      p.y = at[1];
      p.z = at[2] + up;
      lean.rz = a;
      lean.rx = tip;
    };
  },
  sound(s, text) {
    const { when, end } = plan(text);
    s.hiss(3200, 0.34, 0.045, 0.04, 1500, 0.08);
    let n = 0;
    for (const [a, b] of when)
      if (b - a < 0.07) s.tone(1050, 620, 0.045, 0.06, a, "triangle");
      else
        for (let t = a; t < b - 0.04; t += 0.13, n++)
          s.hiss(
            n % 2 ? 2300 : 3300,
            Math.min(0.15, b - t + 0.04),
            0.06 + (n % 3) * 0.018,
            t,
            n % 2 ? 3300 : 2100,
            0.05,
          );
    s.hiss(500, FLY * 0.8, 0.05, end + 0.04, 1900, 0.16);
    s.tone(300, 140, 0.09, 0.16, end + FLY, "triangle");
    s.hiss(2200, 0.05, 0.05, end + FLY, 900);
    s.tone(1047, 1047, 0.3, 0.05, end + FLY + 0.06);
  },
};
