import { add, group, ball, lathe, paint, ink, ease, clamp, squash, wobble } from "../engine.js";

export const duck = {
  name: "duck",
  title: "Rubber duck",
  use: "Debugging",
  action: "Listens, then squeaks twice.",
  yaw: -0.6,
  length: 2.2,
  hold: 0.5,
  make(root) {
    const all = group(root, -0.05),
      sun = paint("#ffc928", 0.28),
      deep = paint("#f5ac12", 0.3),
      beak = paint("#f56a24", 0.3);
    const body = add(all, ball(0.68, 0.8), sun, 0, 0.52);
    body.sx = 1.2;
    const belly = add(
      all,
      lathe([
        [0, 0],
        [0.42, 0, 0.1],
        [0.62, 0.3, 0.2],
        [0.3, 0.5],
        [0, 0.5],
      ]),
      sun,
    );
    belly.sx = 1.2;
    const tail = add(all, ball(0.27, 1.2), sun, -0.76, 0.76);
    tail.rz = 0.75;
    tail.sz = 0.85;
    for (const g of [-1, 1]) {
      const w = group(all, -0.12, 0.6, g * 0.6);
      w.rx = g * 0.22;
      w.rz = 0.22;
      add(w, ball(0.33, 0.68), deep).sz = 0.42;
      const b = add(w, ball(0.17, 0.8), deep, -0.27, 0.1);
      b.sz = 0.5;
    }
    const head = group(all, 0.4, 1.02);
    add(head, ball(0.47), sun, 0, 0.3);
    for (const g of [-1, 1]) {
      add(head, ball(0.068, 1.2), ink, 0.37, 0.4, g * 0.235);
      if (g > 0) add(head, ball(0.02), paint("#ffffff"), 0.425, 0.44, 0.225).noShadow = true;
    }
    const top = add(head, ball(0.2, 0.42), beak, 0.46, 0.22);
    top.sz = 1.25;
    top.sx = 1.2;
    const low = add(head, ball(0.16, 0.4), beak, 0.43, 0.13);
    low.sz = 1.15;
    return (t) => {
      const press = [0.45, 0.85].reduce(
          (q, a) => q + (t > a && t < a + 0.26 ? Math.sin(((t - a) / 0.26) * Math.PI) : 0),
          0,
        ),
        look = ease(t, 0, 0.25) * (1 - ease(t, 0.32, 0.45));
      squash(all, -press * 0.2 + wobble(t, 1.11, 20, 6) * 0.09);
      head.rx = look * 0.28;
      head.rz = press * 0.12;
      low.y = 0.13 - press * 0.07;
      all.rz = wobble(t, 1.15, 9, 2.8) * 0.06;
      top.rz = press * 0.16;
    };
  },
  sound(s) {
    for (const a of [0.45, 0.85]) {
      s.tone(900, 1700, 0.09, 0.09, a, "triangle");
      s.tone(1700, 1050, 0.12, 0.08, a + 0.1, "triangle");
    }
  },
};
