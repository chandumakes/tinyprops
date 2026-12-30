import {
  add,
  group,
  ball,
  lathe,
  tube,
  paint,
  brass,
  clamp,
  ease,
  spring,
  toss,
  wobble,
} from "../engine.js";
import { curve, eye, half, leaf, puff, taper } from "../parts.js";

const TIP = [0.34, 1.62];
export const butterfly = {
  name: "butterfly",
  title: "Butterfly",
  use: "Update available",
  action: "Shakes open its cocoon and comes out all new.",
  yaw: -0.24,
  length: 4,
  hold: 2,
  make(root) {
    const all = group(root, -0.08),
      stem = paint("#4fae5a", 0.45),
      blades = paint("#5fbf55", 0.42),
      soil = paint("#8f5f43", 0.7),
      green = paint("#9be08a", 0.28),
      inside = paint("#7dbb52", 0.6),
      blue = paint("#4a8bff", 0.3),
      sky = paint("#a9d5ff", 0.35),
      dark = paint("#33324f", 0.4);
    add(
      all,
      lathe([
        [0, 0],
        [0.42, 0, 0.03],
        [0.36, 0.1, 0.06],
        [0.14, 0.19, 0.06],
        [0, 0.2],
      ]),
      soil,
      -0.42,
    );
    add(
      all,
      taper(
        curve(
          [
            [-0.42, 0.1, 0],
            [-0.5, 0.62, 0],
            [-0.4, 1.2, 0],
            [-0.06, 1.66, 0],
            [0.2, 1.73, 0],
            [0.32, 1.68, 0],
            [TIP[0] + 0.005, TIP[1] - 0.02, 0],
          ],
          8,
        ).map(([x, y], i, l) => [x, y, 0.062 - (i / l.length) * 0.03]),
        18,
      ),
      stem,
    );
    const blade = leaf(0.54, 0.155, { fold: 0.1, droop: 0.42, thick: 0.03 });
    const leaves = [
      [-0.475, 0.44, 0.4, 1.2, 1],
      [-0.485, 0.78, 0.46, 1.15, -0.86],
    ].map(([x, y, a, tip, k]) => {
      const g = group(all, x, y),
        o = group(g);
      // Turned to show its face.
      o.sx = k;
      o.sy = o.sz = Math.abs(k);
      o.rx = tip;
      add(o, blade, blades, 0.05);
      add(
        g,
        tube(
          [
            [0, 0, 0],
            [k * 0.09, 0.018, 0.012],
          ],
          0.02,
          10,
        ),
        stem,
      );
      a *= Math.sign(k);
      g.rz = a;
      return { g, a };
    });
    // The cocoon: two halves that open like a coat.
    const pod = group(all, ...TIP);
    add(pod, ball(0.045), stem, 0, -0.02);
    const shape = lathe(
      Array.from({ length: 25 }, (_, i) => {
        const u = i / 24;
        return [Math.sin(u * Math.PI) ** 0.6 * (0.22 + u * 0.06), -0.9 + u * 0.86];
      }),
    );
    const doors = [-1, 1].map((g) => {
      const d = group(pod);
      add(d, half(shape, g), green);
      for (let i = 0; i < 4; i++) {
        const a = (0.13 + (i / 3) * 0.74) * Math.PI,
          r = 0.236;
        add(d, ball(0.024), brass, g * Math.sin(a) * r, -0.3, Math.cos(a) * r);
      }
      // Ridges round its tail.
      for (const [y, r] of [
        [-0.56, 0.236],
        [-0.68, 0.205],
        [-0.78, 0.155],
      ])
        add(
          d,
          tube(
            Array.from({ length: 21 }, (_, i) => {
              const a = (i / 20) * Math.PI;
              return [g * Math.sin(a) * r, y, Math.cos(a) * r];
            }),
            0.016,
            8,
          ),
          inside,
        );
      return d;
    });
    // The butterfly.
    const fly = group(all),
      me = group(fly);
    add(
      me,
      taper(
        [
          [0, -0.3, 0.012],
          [0, -0.27, 0.035],
          [0, -0.12, 0.05],
          [0, 0.02, 0.052],
          [0, 0.1, 0.066],
          [0, 0.18, 0.052],
          [0, 0.22, 0.02],
        ],
        18,
      ),
      dark,
    );
    add(me, ball(0.085), dark, 0, 0.27, 0.02);
    for (const g of [-1, 1]) {
      eye(me, 0.03, g * 0.045, 0.29, 0.088, g * 0.4);
      add(
        me,
        tube(
          curve(
            [
              [g * 0.03, 0.33, 0.02],
              [g * 0.07, 0.45, 0.04],
              [g * 0.16, 0.52, 0.05],
            ],
            6,
          ),
          0.013,
          8,
        ),
        dark,
      );
      add(me, ball(0.026), dark, g * 0.165, 0.525, 0.05);
    }
    const top = [
        [0.02, 0.03, 0.03],
        [0.2, 0.42, 0.2],
        [0.62, 0.5, 0.16],
        [0.58, 0.06, 0.2],
        [0.16, -0.04, 0.08],
      ],
      low = [
        [0.02, 0.04, 0.03],
        [0.4, 0.05, 0.14],
        [0.46, -0.32, 0.17],
        [0.18, -0.38, 0.14],
      ],
      mid = (l) => l.reduce((s, q) => [s[0] + q[0] / l.length, s[1] + q[1] / l.length], [0, 0]),
      wingOf = (l, k = 1) => {
        const [x, y] = mid(l);
        return puff(
          l.map(([a, b, r]) => [(a - x) * k, (b - y) * k, r * k]),
          0.07,
          4,
        );
      };
    const wings = [-1, 1].map((g) => {
      const w = group(me, g * 0.03, 0.08, -0.01),
        m = group(w);
      m.sx = g;
      for (const l of [top, low]) {
        const [x, y] = mid(l);
        add(m, wingOf(l), blue, x, y);
        for (const z of [-1, 1]) add(m, wingOf(l, 0.56), sky, x + 0.02, y, z * 0.022);
      }
      return w;
    });
    return (t) => {
      const stir =
          wobble(t, 0.1, 30, 3.2) * (1 - ease(t, 0.75, 0.9)) + wobble(t, 0.62, 34, 5) * 0.8,
        open = clamp(spring(t, 0.95, 10, 5), 0, 1.15) * (1 - ease(t, 3.3, 3.6)),
        out = ease(t, 0.98, 1.35),
        grow = clamp(spring(t, 1.25, 9, 5), 0, 1.1),
        away = ease(t, 2.6, 3.3),
        gone = t < 0.95 || t > 3.3;
      pod.rz = stir * 0.2 + wobble(t, 1, 12, 3) * 0.12 + wobble(t, 3.6, 18, 7) * 0.08;
      doors.forEach((d, i) => {
        const g = i ? 1 : -1;
        d.rz = g * open * 0.42;
        d.x = g * open * 0.03;
      });
      fly.show = !gone;
      // Out to the front, a look around, then up and off.
      const bob = t < 0 ? 0 : Math.sin((t - 1.3) * 7) * 0.035 * out * (1 - away);
      fly.x = TIP[0] - out * 0.24 + Math.sin(away * 2.4) * 0.62 + bob * 0.6;
      fly.y = TIP[1] - 0.5 - out * 0.12 + away ** 1.5 * 1.5 + bob;
      fly.z = out * 0.5 - away * 0.2;
      const size = Math.max(0.01, (0.35 + 0.75 * grow) * (1 - ease(t, 3.05, 3.3)));
      fly.sx = fly.sy = fly.sz = size;
      fly.rz = -away * 0.35 + wobble(t, 1.3, 8, 3) * 0.12;
      me.rx = -0.25 - away * 0.2;
      const flap = 0.5 - Math.cos((t - 1.45) * (t > 2.5 ? 26 : 11)) * 0.5,
        shut =
          1.45 * (1 - clamp(grow)) +
          flap * 0.95 * ease(t, 1.45, 1.6) * (1 - toss(t, 1.86, 2.2) * 0.9);
      wings.forEach((w, i) => (w.ry = (i ? -1 : 1) * Math.min(1.45, shut + 0.12)));
      // Both leaves slip into the stem, then grow back, the low one first.
      leaves.forEach(({ g, a }, i) => {
        const size =
          t < 0
            ? 1
            : 1 -
              ease(t, 0.02 + i * 0.05, 0.24 + i * 0.05) +
              clamp(spring(t, 0.5 + i * 0.32, 8, 5), 0, 1.14);
        g.sx = g.sy = g.sz = Math.max(0.01, size);
        g.rz = a * (0.35 + 0.65 * Math.min(1, size)) + wobble(t, 1.02 + i * 0.05, 14, 4) * 0.1;
      });
    };
  },
  sound(s) {
    for (const a of [0.12, 0.22, 0.32, 0.64, 0.74]) s.hiss(1900, 0.05, 0.05, a, 1200, 0.01);
    s.tone(420, 760, 0.07, 0.09, 0.96, "triangle");
    s.hiss(1500, 0.1, 0.07, 0.97, 3200);
    [784, 988, 1175, 1568].forEach((f, i) =>
      s.tone(f, f, 0.34, 0.04, 1.28 + i * 0.09, "sine", 0.01),
    );
    for (let a = 1.6; a < 2.5; a += 0.29) s.hiss(520, 0.12, 0.05, a, 300, 0.05);
    for (let a = 2.62; a < 3.2; a += 0.12) s.hiss(700, 0.08, 0.045, a, 420, 0.03);
    s.tone(500, 330, 0.05, 0.05, 3.56, "triangle");
  },
};
