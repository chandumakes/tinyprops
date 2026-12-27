import { add, group, box, lathe, tube, paint, matte, steel, ease, wobble } from "../engine.js";

export const popper = {
  name: "popper",
  title: "Party popper",
  use: "Success",
  action: "Bang, then paper everywhere.",
  yaw: 0.15,
  length: 2.9,
  hold: 0.75,
  make(root) {
    const all = group(root, -0.42, 0.5),
      tilt = group(all);
    tilt.rz = -0.62;
    const violet = paint("#e0567f"),
      gold = paint("#eeb03a"),
      r = (y) => 0.13 + (y + 0.5) * 0.245;
    root.sx = root.sy = root.sz = 1.02;
    add(
      tilt,
      lathe([
        [0, -0.5],
        [0.13, -0.5, 0.03],
        [r(0.95), 0.95, 0.02],
        [r(0.95) - 0.05, 0.95, 0.02],
        [0.1, -0.4],
        [0, -0.4],
      ]),
      violet,
    );
    for (const y of [-0.24, 0.16, 0.56])
      add(
        tilt,
        lathe([
          [r(y) - 0.02, y],
          [r(y) + 0.012, y, 0.008],
          [r(y + 0.16) + 0.012, y + 0.16, 0.008],
          [r(y + 0.16) - 0.02, y + 0.16],
        ]),
        gold,
      );
    add(
      tilt,
      lathe([
        [r(0.9) - 0.06, 0.9],
        [r(0.9) + 0.035, 0.9, 0.03],
        [r(0.98) + 0.035, 0.99, 0.03],
        [r(0.98) - 0.06, 0.99],
      ]),
      gold,
    );
    // A crimped paper frill around the mouth, and the end cap.
    const frill = paint("#3b6fd4", 0.6);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2,
        f = group(tilt, Math.cos(a) * (r(0.95) + 0.02), 0.97, Math.sin(a) * (r(0.95) + 0.02));
      f.ry = -a;
      const p = add(f, box(0.02, 0.18, 0.15, 0.008, 3), i % 2 ? frill : violet, 0.045, 0.045);
      p.rz = -0.62 - (i % 3) * 0.1;
    }
    add(
      tilt,
      lathe([
        [0, -0.53],
        [0.115, -0.53, 0.02],
        [0.145, -0.42, 0.01],
        [0.13, -0.42],
      ]),
      gold,
    );
    const cord = group(tilt, 0, -0.5);
    add(
      cord,
      tube(
        [
          [0, 0.02, 0],
          [0.02, -0.1, 0],
          [-0.02, -0.2, 0],
        ],
        0.016,
        8,
      ),
      matte("#efe6d4"),
    );
    const ring = [];
    for (let i = 0; i <= 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      ring.push([Math.sin(a) * 0.065 - 0.02, -0.265 + Math.cos(a) * 0.065, 0]);
    }
    add(cord, tube(ring, 0.018, 8), steel);
    const inks = ["#f0503a", "#2f6fe0", "#f6b92c", "#1fa184", "#f43f6b", "#7a4df0"].map((c) =>
        paint(c, 0.5),
      ),
      rnd = (i) => {
        const v = Math.sin(i * 127.1 + 11.7) * 43758.5;
        return v - Math.floor(v);
      },
      slip = box(0.13, 0.012, 0.09, 0.004),
      strip = box(0.05, 0.012, 0.22, 0.004),
      bits = Array.from({ length: 44 }, (_, i) => ({
        o: add(root, i % 3 ? slip : strip, inks[i % 6]),
        a: 0.95 + (rnd(i) - 0.5) * 1.05,
        v: 3 + rnd(i + 50) * 2.7,
        z: (rnd(i + 99) - 0.5) * 2.6,
        s: 5 + rnd(i + 150) * 9,
      }));
    return (t) => {
      cord.y = -0.5 - 0.1 * ease(t, 0, 0.12) * (1 - ease(t, 0.2, 0.5));
      const kick = wobble(t, 0.16, 20, 7);
      all.x = -0.42 - kick * 0.1;
      all.y = 0.5 - kick * 0.07;
      tilt.sy = 1 - 0.1 * ease(t, 0, 0.14) * (1 - ease(t, 0.15, 0.2)) + kick * 0.1;
      tilt.sx = tilt.sz = 2 - tilt.sy;
      bits.forEach(({ o, a, v, z, s }) => {
        const k = t - 0.16;
        o.show = k > 0 && k < 2.7;
        if (!o.show) return;
        const d = (1 - Math.exp(-k * 2.3)) / 2.3,
          y = 1.15 + Math.sin(a) * v * d - 0.62 * k * k,
          down = Math.max(0.02, y),
          rest = y < 0.02 ? 0 : 1;
        if (rest) {
          o.rx = k * s;
          o.rz = k * s * 0.7;
        } else {
          o.rx = Math.round(o.rx / Math.PI) * Math.PI;
          o.rz = Math.round(o.rz / Math.PI) * Math.PI;
        }
        o.x = 0.1 + Math.cos(a) * v * d * 0.8;
        o.y = down;
        o.z = z * d;
        o.ry = s;
        o.sx = o.sy = o.sz = 1 - ease(k, 2.1, 2.65) + 0.001;
      });
    };
  },
  sound(s) {
    s.tone(90, 40, 0.16, 0.4, 0.16, "triangle");
    s.hiss(1500, 0.22, 0.35, 0.16, 500);
    for (let i = 0; i < 7; i++) s.tone(1400 + i * 210, 1500 + i * 210, 0.12, 0.025, 0.3 + i * 0.06);
  },
};
