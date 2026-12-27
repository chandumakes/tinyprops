import { add, group, plate, paint, glow, clamp, ease, wobble } from "../engine.js";
import { taper } from "../parts.js";

// The lightning sign: sharp points and plain, flat faces.
const EDGE = [
    [0.38, 1.06, 0.012],
    [-0.7, -0.18, 0.015],
    [-0.1, -0.18],
    [-0.38, -1.05, 0.012],
    [0.7, 0.22, 0.015],
    [0.1, 0.22],
  ],
  X = -0.38,
  HIT = 0.62,
  PI2 = Math.PI * 2;
// It rushes down along its own slant, from small and far to here. `way` is how much is left at a time.
const LEAN = 0.345,
  way = (t) => 1 - clamp((t - 0.1) / (HIT - 0.1)) ** 1.9,
  STEPS = 12;
export const bolt = {
  name: "bolt",
  title: "Lightning bolt",
  use: "Automation ran",
  action: "Rushes in on the wind, and flashes.",
  yaw: -0.3,
  length: 1.65,
  hold: 0.72,
  make(root) {
    const all = group(root, X, 0),
      gold = paint("#ffbe14", 0.28),
      base = gold.c;
    add(all, plate(EDGE, 0.3, { bevel: 0.022, ears: true }), gold, -X, 1.05);
    // Ribbons of wind, tied to its upper edges. The same ribbon is made at a few moments of its ripple; the loose end swings most.
    const ripple = Array.from({ length: STEPS }, (_, s) =>
        taper(
          Array.from({ length: 25 }, (_, i) => {
            const u = i / 24;
            return [
              Math.sin((u * 1.1 - s / STEPS) * PI2) * 0.03 * u,
              u,
              0.03 * Math.min(1, u * 6 + 0.2) * (1 - u) + 0.001,
            ];
          }),
          10,
        ),
      ),
      air = paint("#7fb0ea", 0.5);
    air.glow = air.c.map((v) => v * 0.12);
    const wind = [
      [0.72, 2, 1.1, 0],
      [0.3, 1.56, 1.3, 0.55],
      [-0.05, 1.16, 1.05, 0.25],
      [-0.32, 0.87, 0.8, 0.8],
      [1.06, 1.25, 1.25, 0.4],
      [0.8, 1.24, 0.8, 0.1],
    ].map(([x, y, long, beat]) => {
      const o = add(root, ripple[0], air, 0, 0, -0.2);
      o.noShadow = true;
      return { o, x, y, long, beat };
    });
    // One sharp flash of light.
    const ray = (r) =>
        Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * PI2,
            q = r * (i % 2 ? 0.13 : i % 4 ? 0.72 : 1);
          return [Math.sin(a) * q, Math.cos(a) * q];
        }),
      flash = [
        [1.12, "#ffa51f", 0.8, 0.3],
        [0.88, "#fffaf0", 1.4, 0.36],
      ].map(([r, c, k, z]) => {
        const o = add(root, plate(ray(r), 0.05, { bevel: 0.008 }), glow(c, k), 0.03, 1.14, z);
        o.noShadow = true;
        return o;
      });
    return (t) => {
      const w = t < 0.06 ? 0 : way(t),
        s = 1 - w * 0.55,
        shake =
          t > 0.1 && t < HIT ? Math.sin((t - 0.1) * 34) * ease(t, 0.1, 0.2) * (0.35 + w * 0.65) : 0,
        hit = wobble(t, HIT, 24, 9) * (1 - ease(t, 1.25, 1.6));
      all.show = !(t >= 0.06 && t < 0.12);
      all.x = X + 0.66 * w + shake * 0.035;
      all.y = 1.62 * w;
      all.sx = s * (1 - Math.min(0.12, w * 0.4) + hit * 0.05);
      all.sy = s * (1 + Math.min(0.14, w * 0.5) - hit * 0.1);
      all.sz = s;
      all.rz = shake * 0.06 + hit * 0.03;
      // They stretch as it speeds up, and are pulled in when it lands.
      const pull = ease(t, 0.12, 0.42) * (1 - ease(t, HIT, HIT + 0.2)),
        c = Math.cos(all.rz),
        n = Math.sin(all.rz);
      wind.forEach(({ o, x, y, long, beat }) => {
        const a = x * all.sx,
          b = y * all.sy,
          px = all.x + a * c - b * n,
          py = all.y + a * n + b * c,
          L = Math.min(long * pull * 1.25, (3.02 - py) / 0.94);
        o.show = t > 0.12 && L > 0.05;
        o.shape = ripple[Math.floor(((((t * 3.4 + beat) % 1) + 1) % 1) * STEPS)];
        if (!o.show) {
          o.x = o.y = o.rz = 0;
          o.sx = o.sy = 1;
          return;
        }
        o.x = px;
        o.y = py;
        o.rz = -LEAN + shake * 0.03;
        o.sx = Math.min(1.25, 0.3 + L);
        o.sy = L;
      });
      const k = ease(t, HIT, HIT + 0.06) * (1 - ease(t, HIT + 0.12, HIT + 0.4)),
        lit = t < 0.1 ? 0 : 1 - ease(t, HIT + 0.02, HIT + 0.3);
      gold.glow = base.map((v, i) => lit * [0.35, 0.22, 0.02][i]);
      for (const o of flash) {
        o.show = k > 0.02;
        o.sx = o.sy = Math.max(0.02, k);
        o.rz = 0.12 - ease(t, HIT, HIT + 0.4) * 0.35;
      }
    };
  },
  sound(s) {
    s.hiss(380, 0.56, 0.1, 0.06, 4200, 0.4);
    s.hiss(900, 0.4, 0.05, 0.22, 6500, 0.3);
    s.hiss(6000, 0.08, 0.1, HIT, 1400, 0.002);
    s.tone(1400, 140, 0.12, 0.07, HIT, "triangle", 0.002);
    s.tone(1568, 1568, 0.35, 0.05, HIT + 0.06);
    s.hiss(220, 0.4, 0.04, HIT + 0.02, 90, 0.03);
  },
};
