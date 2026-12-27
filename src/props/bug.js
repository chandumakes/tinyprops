import { add, group, ball, lathe, tube, paint, ink, ease, spring, wobble } from "../engine.js";
import { curve } from "../parts.js";

export const bug = {
  name: "bug",
  title: "Ladybug",
  use: "Bug found",
  action: "Scuttles off, then freezes.",
  yaw: -0.55,
  length: 2.7,
  hold: 1.5,
  make(root) {
    const all = group(root),
      body = group(all, -0.12, 0.2),
      red = paint("#ff4650", 0.28),
      navy = paint("#3f4370", 0.42),
      white = paint("#ffffff", 0.3),
      blush = paint("#ff8fa3", 0.5);
    body.sx = 1.1;
    const under = add(body, ball(0.72, 0.45), navy, 0, 0.06);
    under.sx = 1.02;
    const dome = Array.from({ length: 21 }, (_, i) => {
      const a = ((i / 20) * Math.PI) / 2;
      return [Math.cos(a) * 0.8, Math.sin(a) * 0.86];
    });
    const wings = [-1, 1].map((g) => {
      const w = group(body, -0.1, 0.04);
      add(w, lathe([[0, 0.03], [0.76, 0.03, 0.03], ...dome.slice(1)]), red);
      return w;
    });
    add(
      body,
      tube(
        Array.from({ length: 19 }, (_, i) => {
          const a = 0.28 + (i / 18) * (Math.PI - 0.34);
          return [-0.1 + Math.cos(a) * 0.8, 0.04 + Math.sin(a) * 0.866, 0];
        }),
        0.022,
        10,
      ),
      navy,
    );
    for (const g of [-1, 1])
      for (const [a, b, r] of [
        [0.75, 0.62, 0.15],
        [1.7, 0.72, 0.17],
        [2.45, 0.5, 0.13],
        [1.25, 1.12, 0.11],
      ]) {
        const y = Math.sin(b),
          c = Math.cos(b),
          o = add(body, ball(r, 1), navy, -0.1 + Math.cos(a) * c * 0.8 * 1, 0.04 + y * 0.86, 0);
        const z = g * Math.sin(a) * c * 0.8;
        o.z = z;
        const n = [Math.cos(a) * c, y, g * Math.sin(a) * c];
        o.ry = Math.atan2(n[0], n[2]);
        o.rx = -Math.asin(n[1]);
        o.sz = 0.22;
      }
    const head = group(body, 0.72, 0.3);
    add(head, ball(0.36, 0.95), navy);
    const eyes = [-1, 1].map((g) => {
      const e = group(head, 0.2, 0.13, g * 0.18);
      add(e, ball(0.125), white);
      add(e, ball(0.07), ink, 0.075, 0.01, g * 0.03);
      add(head, ball(0.06, 0.7), blush, 0.27, -0.08, g * 0.2);
      return e;
    });
    const feel = [-1, 1].map((g) => {
      const f = group(head, 0.04, 0.3, g * 0.12);
      add(
        f,
        tube(
          curve(
            [
              [0, 0, 0],
              [0.05, 0.2, g * 0.05],
              [0.2, 0.33, g * 0.1],
            ],
            5,
          ),
          0.028,
          10,
        ),
        navy,
      );
      add(f, ball(0.065), navy, 0.2, 0.33, g * 0.1);
      return f;
    });
    const legs = [-0.42, 0, 0.42].flatMap((x, i) =>
      [-1, 1].map((g) => {
        const l = group(body, x, 0.02, g * 0.52);
        add(
          l,
          tube(
            curve(
              [
                [0, 0, 0],
                [0.03, 0.04, g * 0.2],
                [0.06, -0.18, g * 0.34],
              ],
              5,
            ),
            0.055,
            12,
          ),
          navy,
        );
        return [l, i, g];
      }),
    );
    return (t) => {
      const calm = 1 - ease(t, 2, 2.6),
        on = t < 0 ? 0 : ease(t, 0, 0.1) * (1 - ease(t, 1, 1.12)),
        go = ease(t, 0.02, 0.5) - ease(t, 0.5, 1.1);
      all.x = go * 0.34;
      body.y =
        0.2 +
        (t < 0 ? 0 : Math.abs(Math.sin(t * 24)) * 0.05 * on) +
        Math.max(0, wobble(t, 1.12, 12, 5)) * 0.16 * calm;
      body.rz = t < 0 ? 0 : Math.sin(t * 24) * 0.035 * on;
      legs.forEach(
        ([l, i, g]) =>
          (l.ry = t < 0 ? 0 : Math.sin(t * 24 + i * 2 + (g > 0 ? Math.PI : 0)) * 0.5 * on),
      );
      feel.forEach(
        (f, i) =>
          (f.rz =
            wobble(t, 1.1, 20, 4) * 0.3 * calm + (t < 0 ? 0 : Math.sin(t * 18 + i) * 0.14 * on)),
      );
      eyes.forEach((e) => {
        e.sx = e.sy = e.sz = 1 + Math.max(0, wobble(t, 1.12, 9, 3)) * 0.4 * calm;
      });
    };
  },
  sound(s) {
    for (let i = 0; i < 13; i++)
      s.hiss(2400 + (i % 3) * 500, 0.02, 0.06, 0.04 + i * 0.078, 1500, 0.002);
    s.tone(700, 1500, 0.09, 0.12, 1.12, "triangle");
    s.tone(1500, 1450, 0.14, 0.05, 1.23, "sine");
  },
};
