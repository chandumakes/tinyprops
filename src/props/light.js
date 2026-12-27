import { add, group, box, cyl, ball, lathe, paint, ease, squash, wobble } from "../engine.js";

const COLOURS = [
  ["#ff4b3e", "#6b2723"],
  ["#ffb925", "#6e5420"],
  ["#3fd07a", "#1f5a3a"],
].map(([a, b]) => [paint(a).c, paint(b).c]);
export const light = {
  name: "light",
  title: "Traffic light",
  use: "Status",
  action: "Red, amber, green, go.",
  yaw: -0.4,
  length: 2.8,
  hold: 2,
  make(root) {
    const all = group(root),
      dark = paint("#2f3340"),
      sun = paint("#ffc02e");
    add(root, cyl(0.4, 0.48, 0.12, 0.04), dark, 0, 0.06);
    add(root, cyl(0.1, 0.1, 0.4, 0.02), dark, 0, 0.26);
    add(all, box(0.84, 1.76, 0.58, 0.16), sun, 0, 1.24);
    add(all, box(0.66, 1.6, 0.1, 0.05), dark, 0, 1.24, 0.27);
    const lamps = COLOURS.map(([, off], i) => {
      const m = paint("#444444", 0.25),
        y = 1.76 - i * 0.52;
      m.c = off;
      const o = add(all, ball(0.2), m, 0, y, 0.32);
      o.sz = 0.5;
      const hood = add(
        all,
        lathe([
          [0.215, 0],
          [0.245, 0, 0.01],
          [0.245, 0.2, 0.01],
          [0.215, 0.2],
        ]),
        dark,
        0,
        y,
        0.3,
      );
      hood.rx = Math.PI / 2;
      return [m, o];
    });
    return (t) => {
      const s = t < 0 || t >= 2.75 ? 2 : t < 0.12 ? 2 : t < 0.9 ? 0 : t < 1.5 ? 1 : 2;
      lamps.forEach(([m, o], i) => {
        const on = i === s;
        m.c = COLOURS[i][on ? 0 : 1];
        m.glow = m.c.map((x) => (on ? x * 0.5 : 0));
        const a = [0.12, 0.9, 1.5][i],
          k = 1 + (on && t >= a ? wobble(t, a, 20, 7) * 0.14 : 0);
        o.sx = o.sy = k;
      });
      squash(
        all,
        (wobble(t, 0.12, 22, 8) + wobble(t, 0.9, 22, 8)) * -0.03 + wobble(t, 1.5, 19, 5) * 0.08,
      );
      all.y = t > 1.5 && t < 1.8 ? Math.sin(((t - 1.5) / 0.3) * Math.PI) * 0.08 : 0;
      all.rz = wobble(t, 1.5, 13, 4) * 0.05;
    };
  },
  sound(s) {
    s.tone(392, 392, 0.16, 0.1, 0.12);
    s.tone(523, 523, 0.16, 0.1, 0.9);
    s.tone(784, 784, 0.4, 0.11, 1.5);
    s.tone(1568, 1568, 0.3, 0.04, 1.52);
  },
};
