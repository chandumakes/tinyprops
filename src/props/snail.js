import { add, group, ball, tube, paint, ink, ease, wobble } from "../engine.js";
import { curve, taper } from "../parts.js";

export const snail = {
  name: "snail",
  title: "Snail",
  use: "Slow connection",
  action: "Takes one very slow step.",
  yaw: -0.3,
  length: 3.4,
  hold: 1.3,
  make(root) {
    const all = group(root),
      body = group(all, -1),
      lime = paint("#a6e05a", 0.42),
      shellC = paint("#ff8a5c", 0.35),
      swirl = paint("#ffd9a8", 0.45),
      blush = paint("#ff8fa3", 0.5);
    const line = curve(
        [
          [0, 0.06, 0],
          [0.35, 0.12, 0],
          [0.9, 0.17, 0],
          [1.4, 0.19, 0],
          [1.68, 0.32, 0],
          [1.78, 0.62, 0],
          [1.8, 0.86, 0],
        ],
        8,
      ),
      n = line.length - 1;
    add(
      body,
      taper(
        [
          ...line.map(([x, y], i) => {
            const u = i / n;
            return [
              x,
              y,
              u < 0.45
                ? 0.04 + 0.15 * Math.sin(((u / 0.45) * Math.PI) / 2)
                : u < 0.7
                  ? 0.19
                  : 0.19 + (u - 0.7) * 0.2,
            ];
          }),
        ],
        28,
      ),
      lime,
    );
    const head = group(body, 1.81, 0.92),
      knob = add(head, ball(0.27, 0.95), lime),
      eyes = [-1, 1].map((g) => {
        const e = group(head, 0.04, 0.16, g * 0.12);
        add(
          e,
          tube(
            [
              [0, 0, 0],
              [0.05, 0.34, g * 0.04],
            ],
            0.042,
            12,
          ),
          lime,
        );
        add(e, ball(0.095), paint("#ffffff", 0.3), 0.055, 0.4, g * 0.045);
        add(e, ball(0.055), ink, 0.115, 0.41, g * 0.06);
        return e;
      });
    for (const g of [-1, 1]) {
      add(head, ball(0.05, 0.7, 12), blush, 0.13, -0.03, g * 0.215);
      add(head, ball(0.022, 1, 10), ink, 0.23, -0.03, g * 0.09);
    }
    const shell = group(all, -0.18, 0.74);
    const ballS = add(shell, ball(0.6), shellC);
    ballS.sz = 0.66;
    for (const g of [-1, 1]) {
      const q = [];
      for (let i = 0; i <= 70; i++) {
        const a = (i / 70) * Math.PI * 4.4,
          r = 0.05 + (i / 70) * 0.47,
          z = 0.66 * Math.sqrt(Math.max(0.02, 0.36 - r * r));
        q.push([Math.cos(a) * r, Math.sin(a) * r, g * (z + 0.005)]);
      }
      add(shell, tube(q, 0.035, 12), swirl);
    }
    return (t) => {
      const reach = ease(t, 0.15, 1.1),
        pull = ease(t, 1.15, 1.9),
        home = ease(t, 2.2, 3.3),
        at = pull * 0.24 * (1 - home);
      body.sx = 1 + (reach - pull) * 0.11;
      body.x = -1 + at - 0.06 * (reach - pull) * 0;
      shell.x = -0.18 + at + (reach - pull) * 0.05;
      shell.rz = (reach - pull) * 0.1 - wobble(t, 1.9, 9, 4) * 0.06;
      shell.y = 0.74 + (reach - pull) * 0.02;
      head.rz = Math.sin(reach * Math.PI) * -0.1;
      eyes.forEach((e, i) => {
        e.rz =
          Math.sin((t < 0 ? 0 : t) * 3 + i) *
            (t < 0 ? 0 : 0.12 * ease(t, 0, 0.3) * (1 - ease(t, 3, 3.4))) -
          (reach - pull) * 0.22;
      });
    };
  },
  sound(s) {
    s.tone(190, 330, 0.9, 0.045, 0.2, "sine", 0.25);
    s.hiss(380, 0.8, 0.03, 0.2, 700, 0.25);
    s.tone(340, 200, 0.6, 0.045, 1.2, "sine", 0.15);
    s.tone(620, 560, 0.1, 0.06, 1.92, "triangle");
  },
};
