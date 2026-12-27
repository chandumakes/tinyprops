import { add, group, ball, cyl, tube, paint, ease, toss, wobble } from "../engine.js";

export const mood = {
  name: "mood",
  title: "Mood faces",
  use: "Feedback sent",
  action: "The happy one jumps up.",
  yaw: -0.2,
  length: 2.4,
  hold: 0.7,
  make(root) {
    const all = group(root),
      navy = paint("#474c78", 0.42),
      face = (x, z, r, c, lift, eyes) => {
        const g = group(all, x, r, z),
          h = group(g);
        h.sx = h.sy = h.sz = r;
        add(h, ball(1), paint(c, 0.4)).sz = 0.62;
        for (const e of [-1, 1]) {
          const o = add(h, ball(0.12, 1.25), navy, e * 0.32, 0.2, 0.565);
          o.sz = 0.5;
          if (eyes) o.sy = 0.6;
        }
        add(
          h,
          tube(
            Array.from({ length: 21 }, (_, i) => {
              const u = i / 10 - 1;
              return [u * 0.34, -0.27 + lift * 0.15 * (u * u - 0.5), 0.59 - u * u * 0.06];
            }),
            0.06,
            12,
          ),
          navy,
        );
        return [g, h];
      };
    const sad = face(-0.72, -0.24, 0.42, "#ff7d6b", -1),
      flat = face(0.72, -0.24, 0.42, "#ffc43a", 0),
      glad = face(0, 0.22, 0.6, "#39cf74", 1.35);
    return (t) => {
      const calm = 1 - ease(t, 1.7, 2.35),
        dip = ease(t, 0, 0.14) * (1 - ease(t, 0.14, 0.22)),
        up = toss(t, 0.16, 0.62),
        land = wobble(t, 0.62, 16, 6) * calm;
      glad[0].y = 0.6 + up * 0.58 - dip * 0.06;
      glad[0].sy = 1 - dip * 0.12 + up * 0.05 - land * 0.1;
      glad[0].sx = 1 + dip * 0.07 + land * 0.06;
      glad[0].rz = Math.sin(ease(t, 0.16, 0.62) * Math.PI * 2) * 0.22;
      for (const [o, d, g] of [
        [sad, 0.64, 1],
        [flat, 0.68, -1],
      ]) {
        o[0].y = 0.42 + Math.max(0, wobble(t, d, 13, 5)) * 0.12 * calm;
        o[0].rz = wobble(t, d, 11, 4) * 0.12 * g * calm;
        o[1].ry = ease(t, 0.1, 0.3) * (1 - ease(t, 1.4, 1.9)) * 0.4 * g;
      }
    };
  },
  sound(s) {
    s.tone(300, 820, 0.2, 0.13, 0.16, "triangle", 0.01);
    s.tone(260, 170, 0.08, 0.13, 0.62, "triangle");
    [784, 988, 1319].forEach((n, i) => s.tone(n, n, i > 1 ? 0.36 : 0.1, 0.065, 0.76 + i * 0.09));
  },
};
