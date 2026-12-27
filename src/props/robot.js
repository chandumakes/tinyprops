import {
  add,
  group,
  box,
  cyl,
  ball,
  paint,
  matte,
  steel,
  ease,
  clamp,
  squash,
  wobble,
} from "../engine.js";

export const robot = {
  name: "robot",
  title: "Robot",
  use: "AI thinking",
  action: "Eyes turn to dots while it works it out.",
  yaw: 0.35,
  length: 3.3,
  hold: 1.4,
  make(root) {
    const all = group(root),
      shell = paint("#f4f1ea"),
      orange = paint("#f0692a"),
      dark = paint("#26304f", 0.2);
    add(all, box(0.92, 0.5, 0.66, 0.16), orange, 0, 0.27);
    add(all, box(0.4, 0.09, 0.02, 0.03), shell, 0, 0.3, 0.335);
    add(all, cyl(0.16, 0.16, 0.16, 0.03), steel, 0, 0.56);
    const head = group(all, 0, 0.62);
    add(head, box(1.56, 1.06, 1, 0.28), shell, 0, 0.52);
    add(head, box(1.24, 0.74, 0.12, 0.055), dark, 0, 0.52, 0.47);
    for (const g of [-1, 1]) {
      add(head, cyl(0.2, 0.2, 0.14, 0.05), orange, g * 0.81, 0.5).rz = Math.PI / 2;
    }
    add(head, cyl(0.035, 0.035, 0.26, 0.01), steel, 0, 1.14);
    const tip = paint("#ffc344"),
      knob = add(head, ball(0.115), tip, 0, 1.32);
    const cyan = matte("#58e0ff");
    cyan.glow = [0.1, 0.5, 0.62];
    const eyes = [-1, 0, 1].map((g) => {
        const e = add(head, box(0.17, 0.17, 0.05, 0.075), cyan, g * 0.3, 0.53, 0.545);
        e.g = g;
        return e;
      }),
      smile = add(head, box(0.2, 0.055, 0.04, 0.02), cyan, 0, 0.32, 0.54);
    return (t) => {
      const think = ease(t, 0.2, 0.42) * (1 - ease(t, 2.2, 2.42)),
        busy = think > 0.98;
      eyes.forEach((e, i) => {
        const wave = t < 0 ? 0 : Math.max(0, Math.sin((t - 0.45) * 7.5 - i * 0.9)) * think;
        e.y = 0.53 + wave * 0.1;
        e.x = e.g * 0.3;
        const k = e.g ? 1 : think;
        e.show = k > 0.02;
        e.sx = Math.max(0.001, k);
        const blink = t > 2.5 && t < 2.64 ? 0.15 : 1;
        e.sy = Math.max(0.001, e.g ? (1.55 - 0.55 * think) * blink : k);
      });
      smile.sx = Math.max(0.001, 1 - think);
      smile.show = think < 0.98;
      tip.glow = tip.c.map(
        (x) => x * 0.8 * think * (t < 0 ? 0 : 0.35 + 0.65 * Math.max(0, Math.sin((t - 0.4) * 9))),
      );
      knob.y = 1.32 + wobble(t, 2.42, 24, 6) * 0.07;
      head.rz = think * 0.09 + wobble(t, 2.42, 18, 6) * -0.05;
      head.y = 0.62 + (busy ? Math.sin(t * 7.5) * 0.012 : 0);
      squash(all, wobble(t, 2.42, 22, 7) * 0.08);
    };
  },
  sound(s) {
    for (let i = 0; i < 7; i++)
      s.tone(
        [660, 880, 740, 990, 700, 940, 830][i],
        [660, 880, 740, 990, 700, 940, 830][i],
        0.06,
        0.05,
        0.48 + i * 0.24,
        "square",
      );
    s.tone(784, 784, 0.1, 0.08, 2.42);
    s.tone(1175, 1175, 0.3, 0.09, 2.52);
  },
};
