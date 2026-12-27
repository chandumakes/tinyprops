import {
  add,
  group,
  box,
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
  squash,
} from "../engine.js";
import { sign } from "../writing.js";

// The writing, sized for the page.
const plan = (text) => {
  const p = sign(text, 1.8, -0.04, 0.5, 0.0195, 0.62, 2.46);
  return {
    ...p,
    strokes: p.lines.map((l) => l.map(([x, y]) => [x, y, 0.078])),
    thick: 0.024 * Math.max(0.55, p.size),
  };
};
export const pencil = {
  name: "pencil",
  title: "Pencil",
  use: "Signed",
  action: "A fresh page, and it signs any name.",
  yaw: -0.22,
  length: 3.35,
  hold: 2.5,
  make(root, light, text) {
    const { strokes, when, end, thick } = plan(text),
      down = end + 0.4;
    const all = group(root, 0, 0.06, 0.05);
    all.rx = -0.4;
    const blue = matte("#3272e6"),
      white = matte("#fffdf6"),
      grey = matte("#cfcabf"),
      ink = paint("#2440c8", 0.4);
    add(all, box(2.36, 1.62, 0.09, 0.045), blue, 0, 0.8);
    add(all, box(2.36, 0.1, 0.24, 0.045), blue, 0, 0.04, 0.1);
    const leg = add(root, box(0.34, 1.3, 0.07, 0.03), matte("#2458b3"), 0, 0.6, -0.72);
    leg.rx = 0.32;
    const page = (g) => {
      add(g, box(2.12, 1.4, 0.02, 0.008), white, 0, 0.83, 0.056);
      [
        [1.36, 0.7],
        [1.2, 1.7],
        [1.06, 1.35],
      ].forEach(([y, w], i) =>
        add(g, box(w, 0.055, 0.008, 0.003), i ? grey : paint("#ff9a3d"), (w - 1.72) / 2, y, 0.068),
      );
      add(g, box(1.8, 0.014, 0.006, 0.002), grey, 0, 0.44, 0.068);
    };
    page(all);
    const lines = strokes.map((s) => {
        const o = add(all, tube(s, thick, 10), ink);
        o.noShadow = true;
        return o;
      }),
      old = group(all);
    page(old);
    strokes.forEach((s) => add(old, tube(s, thick, 10), ink));
    const p = group(all),
      lean = group(p),
      hex = Array.from({ length: 6 }, (_, i) => [
        Math.cos((i / 6) * Math.PI * 2) * 0.17,
        Math.sin((i / 6) * Math.PI * 2) * 0.17,
        0.03,
      ]);
    lean.sx = lean.sy = lean.sz = 0.8;
    add(
      lean,
      lathe([
        [0, 0],
        [0.03, 0.03, 0.01],
        [0.052, 0.1],
      ]),
      ink,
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
    const rest = [1, 0.3, 0.085],
      spot = (s, k) => {
        const i = clamp(k * (s.length + 9) - 5, 0, s.length - 1),
          a = s[Math.floor(i)],
          b = s[Math.min(s.length - 1, Math.floor(i) + 1)],
          f = i % 1;
        return a.map((v, j) => v + (b[j] - v) * f);
      };
    root.sx = root.sy = root.sz = 0.9;
    // Every place the tip has to be, and when. It lifts off the page in between.
    const stops = [
      [0, rest],
      ...strokes.flatMap((s, i) => [
        [when[i][0], s[0]],
        [when[i][1], s.at(-1)],
      ]),
      [down, rest],
    ];
    return (t) => {
      const off = ease(t, 0.06, 0.56),
        k = strokes.map((_, i) =>
          t < 0 ? 1 : clamp((t - when[i][0]) / (when[i][1] - when[i][0])),
        );
      lines.forEach((o, i) => {
        o.drawn = k[i];
        o.show = k[i] > 0;
      });
      old.show = t >= 0 && off < 0.99;
      Object.assign(old, {
        x: off * 0.75,
        y: off * off * 1.25,
        z: 0.004 + Math.sin((off * Math.PI) / 2) * 0.55,
        rz: -off * 0.5,
        ry: off * 0.7,
      });
      old.sx = old.sy = old.sz = 1 - ease(off, 0.55, 1);
      let at = rest,
        up = 0,
        busy = false;
      for (let i = 0; i < stops.length - 1; i++) {
        const [a, from] = stops[i],
          [b, to] = stops[i + 1];
        if (t >= a && t < b) {
          if (i % 2) {
            at = spot(strokes[(i - 1) / 2], k[(i - 1) / 2]);
            busy = true;
          } else {
            const f = ease(t, a, b);
            at = from.map((v, j) => v + (to[j] - v) * f);
            up = Math.sin(f * Math.PI) * Math.min(0.34, (b - a) * 0.75);
          }
        }
      }
      p.x = at[0];
      p.y = at[1];
      p.z = at[2] + up;
      lean.rz = -0.62 - (at[0] - 1) * 0.1 + (busy ? Math.sin(t * 24) * 0.035 : 0);
      lean.rx =
        0.72 + up * 0.4 + (busy ? Math.cos(t * 19) * 0.03 : 0) - wobble(t, down, 20, 8) * 0.06;
      all.rz = off < 1 && t > 0 ? -Math.sin(off * Math.PI) * 0.02 : 0;
      squash(all, -wobble(t, end, 26, 10) * 0.015);
    };
  },
  // One scratch for each bit of a long stroke, a tap for each dot.
  sound(s, text) {
    const { when, end } = plan(text);
    s.hiss(1700, 0.3, 0.07, 0.08, 4200, 0.1);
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
    s.tone(340, 220, 0.06, 0.06, end + 0.4, "triangle");
  },
};
