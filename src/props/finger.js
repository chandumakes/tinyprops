import { add, group, box, plate, tube, paint, matte, clamp, ease, wobble } from "../engine.js";

export const finger = {
  name: "finger",
  title: "Fingerprint",
  use: "Verified",
  action: "Scans up, then turns green.",
  yaw: -0.25,
  length: 2.3,
  hold: 1.05,
  make(root) {
    const all = group(root, 0, 1),
      w = 0.86;
    add(
      all,
      plate(
        [
          [-w, -w, 0.34],
          [w, -w, 0.34],
          [w, w, 0.34],
          [-w, w, 0.34],
        ],
        0.26,
        { bevel: 0.07 },
      ),
      paint("#fffdf8", 0.4),
    );
    // Ridges, from the middle out.
    const blue = [0.045, 0.22, 0.95],
      green = [0.02, 0.5, 0.16],
      ridge = [
        [0.1, -70, 200],
        [0.235, -215, 40],
        [0.37, -20, 232],
        [0.505, -38, 208],
      ].map(([r, from, to]) => {
        const m = paint("#3a7bf5", 0.4),
          a = [];
        for (let i = 0; i <= 40; i++) {
          const k = ((from + ((to - from) * i) / 40) * Math.PI) / 180,
            y = Math.sin(k);
          a.push([Math.cos(k) * r, y * (r * 1.12 + 0.06) - 0.02, 0]);
        }
        add(all, tube(a, 0.045, 14), m, 0, 0, 0.13);
        return [m, r];
      });
    const bar = matte("#7fc0ff");
    bar.glow = [0.1, 0.4, 0.9];
    const line = add(all, box(1.36, 0.045, 0.05, 0.02), bar, 0, 0, 0.19);
    line.noShadow = true;
    return (t) => {
      const scan = clamp((t - 0.1) / 0.72),
        on = scan > 0 && scan < 1;
      line.show = on;
      line.y = -0.62 + 1.28 * scan;
      line.sx = ease(scan, 0, 0.12) * (1 - ease(scan, 0.88, 1)) || 0.001;
      ridge.forEach(([m, r]) => {
        const k = t < 0 ? 0 : ease(t, 0.84 + r * 0.3, 0.96 + r * 0.3) * (1 - ease(t, 1.95, 2.25));
        m.c = blue.map((v, i) => v + (green[i] - v) * k);
      });
      const s =
        1 +
        Math.max(0, wobble(t, 0.9, 13, 6)) * 0.09 -
        ease(t, 0, 0.1) * (1 - ease(t, 0.8, 0.92)) * 0.03;
      all.sx = all.sy = s;
    };
  },
  sound(s) {
    s.tone(420, 940, 0.7, 0.035, 0.1, "sine", 0.08);
    s.tone(1175, 1175, 0.1, 0.09, 0.92, "triangle");
    s.tone(1760, 1760, 0.34, 0.08, 1.03, "triangle");
  },
};
