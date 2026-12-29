import { add, group, ball, tube, paint, ink, ease, wobble } from "../engine.js";
import { curve, taper } from "../parts.js";

export const chameleon = {
  name: "chameleon",
  title: "Chameleon",
  use: "Theme changed",
  action: "Changes colour from nose to tail.",
  yaw: -0.2,
  length: 1.9,
  hold: 0.8,
  make(root) {
    const all = group(root, 0.06, 0.06),
      wood = paint("#d9954f", 0.6),
      white = paint("#ffffff", 0.3);
    add(
      all,
      tube(
        curve(
          [
            [-1.12, 0.3, 0],
            [-0.5, 0.36, 0],
            [0.2, 0.3, 0],
            [1.05, 0.4, 0],
          ],
          8,
        ),
        0.085,
        16,
      ),
      wood,
    );
    // Bits of the body in order from the nose, so the new color can travel along it.
    const parts = [],
      skin = (at) => {
        const m = paint("#5fd35a", 0.42);
        parts.push([m, at]);
        return m;
      },
      body = group(all);
    const line = curve(
        [
          [0.78, 0.98, 0],
          [0.45, 1.05, 0],
          [0.1, 1.16, 0],
          [-0.25, 1.02, 0],
          [-0.52, 0.72, 0],
        ],
        10,
      ),
      fat = (u) => 0.27 + Math.sin(Math.min(1, u * 1.15) * Math.PI) * 0.13 - u * 0.13,
      N = line.length - 1;
    for (let i = 0; i < 4; i++) {
      const a = Math.floor((N * i) / 4),
        b = Math.floor((N * (i + 1)) / 4);
      add(
        body,
        taper(
          line
            .slice(Math.max(0, a - 1), b + 2)
            .map(([x, y], j) => [x, y, fat((Math.max(0, a - 1) + j) / N)]),
          28,
        ),
        skin(0.18 + i * 0.13),
      );
    }
    const coil = [];
    for (let i = 0; i <= 60; i++) {
      const k = i / 60,
        a = 1.05 + k * Math.PI * 3.3,
        r = 0.4 * (1 - k) + 0.07;
      coil.push([-0.72 + Math.cos(a) * r, 0.62 + Math.sin(a) * r - 0.02, 0.155 * (1 - k * 0.55)]);
    }
    add(body, taper(coil.slice(0, 33), 20), skin(0.72));
    add(body, taper(coil.slice(29), 20), skin(0.86));
    add(body, ball(coil[60][2]), parts.at(-1)[0], coil[60][0], coil[60][1]);
    const head = group(body, 0.82, 1.04),
      hs = skin(0.06),
      h = add(head, ball(0.33, 0.92), hs);
    h.sz = 0.85;
    add(head, ball(0.2, 0.8), hs, 0.27, -0.07).sz = 1;
    const crest = add(head, ball(0.2, 1.15), hs, -0.16, 0.24);
    crest.sz = 0.5;
    crest.rz = 0.5;
    add(
      head,
      tube(
        curve(
          [
            [0.44, -0.1, 0.1],
            [0.3, -0.15, 0.2],
            [0.1, -0.12, 0.28],
          ],
          6,
        ),
        0.014,
        8,
      ),
      ink,
    );
    const eye = [-1, 1].map((g) => {
      const e = group(head, 0.08, 0.1, g * 0.25);
      add(e, ball(0.15), hs);
      const w = group(e);
      add(w, ball(0.095), white, 0, 0, g * 0.085);
      add(w, ball(0.052), ink, 0, 0, g * 0.15);
      return w;
    });
    for (const [x, at, lean] of [
      [0.42, 0.25, 0.1],
      [-0.2, 0.5, -0.08],
    ])
      for (const g of [-1, 1]) {
        const m = skin(at);
        add(
          body,
          tube(
            curve(
              [
                [x, 0.92, g * 0.16],
                [x + lean, 0.66, g * 0.27],
                [x + lean * 0.4, 0.4, g * 0.12],
              ],
              6,
            ),
            0.085,
            14,
          ),
          m,
        );
      }
    const looks = [
        [0.115, 0.65, 0.1],
        [1, 0.3, 0.02],
        [0.95, 0.08, 0.38],
        [0.1, 0.3, 1],
      ],
      mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
    return (t) => {
      const wave = (at, a) => ease(t, a + at * 0.26, a + at * 0.26 + 0.15);
      for (const [m, at] of parts) {
        let c = looks[0];
        if (t >= 0) {
          c = mix(c, looks[1], wave(at, 0.02));
          c = mix(c, looks[2], wave(at, 0.36));
          c = mix(c, looks[3], wave(at, 0.7));
          c = mix(c, looks[0], wave(at, 1.26));
        }
        m.c = c;
      }
      const calm = 1 - ease(t, 1.3, 1.85);
      eye.forEach((w, i) => {
        const a = t < 0 ? 0 : t,
          on = ease(a, 0, 0.12) * calm;
        w.rz = 0;
        w.ry = Math.sin(a * 4.6 + i) * 0.5 * on;
        w.rx = Math.sin(a * 6 + i * 2) * 0.45 * on;
      });
      head.rz = wobble(t, 0.05, 8, 2.4) * 0.06 * calm;
      body.y = wobble(t, 0.1, 9, 2.5) * 0.02 * calm;
    };
  },
  sound(s) {
    [
      [523, 0.04],
      [659, 0.38],
      [784, 0.72],
      [1047, 1.28],
    ].forEach(([f, a]) => {
      s.tone(f * 0.75, f, 0.24, 0.07, a, "sine", 0.05);
      s.tone(f * 2, f * 2, 0.22, 0.028, a + 0.14);
    });
  },
};
