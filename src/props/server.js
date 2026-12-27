import { add, group, ball, box, tube, paint, clamp, ease, wobble } from "../engine.js";
import { curve } from "../parts.js";

export const server = {
  name: "server",
  title: "Server",
  use: "Server down",
  action: "Shudders, smokes and gives up.",
  yaw: -0.32,
  length: 2.7,
  hold: 1,
  make(root) {
    const all = group(root),
      body = group(all),
      shell = paint("#8fa2ff", 0.4),
      panel = paint("#fff9ef", 0.48),
      navy = paint("#474c78", 0.45),
      red = paint("#ff4353", 0.35),
      slot = paint("#c9d2ea", 0.5),
      puff = paint("#dfe3ee", 0.8);
    add(body, box(1.36, 1.8, 0.92, 0.16), shell, 0, 0.92);
    add(body, box(1.12, 0.72, 0.1, 0.045), panel, 0, 1.34, 0.44);
    const eyes = [-1, 1].map((g) => {
      const e = group(body, g * 0.27, 1.44, 0.5);
      for (const a of [-1, 1])
        add(
          e,
          tube(
            [
              [-0.075, a * -0.075, 0],
              [0.075, a * 0.075, 0],
            ],
            0.03,
            10,
          ),
          navy,
        );
      return e;
    });
    add(
      body,
      tube(
        curve(
          [
            [-0.17, 1.12, 0.5],
            [-0.08, 1.2, 0.5],
            [0.08, 1.2, 0.5],
            [0.17, 1.12, 0.5],
          ],
          6,
        ),
        0.032,
        10,
      ),
      navy,
    );
    const lamps = [0.7, 0.36].map((y) => {
      add(body, box(1.12, 0.26, 0.1, 0.045), panel, 0, y, 0.44);
      const m = paint("#ff4353", 0.35),
        o = add(body, ball(0.07), m, -0.4, y, 0.5);
      o.sz = 0.6;
      for (let i = 0; i < 3; i++)
        add(body, box(0.15, 0.075, 0.04, 0.018), slot, -0.02 + i * 0.21, y, 0.49);
      return m;
    });
    const smoke = Array.from({ length: 5 }, () => add(all, ball(0.17), puff));
    return (t) => {
      const calm = 1 - ease(t, 2, 2.6),
        on = t < 0 ? 0 : ease(t, 0.05, 0.14) * (1 - ease(t, 0.6, 0.95));
      body.rz = (t < 0 ? 0 : Math.sin(t * 52) * 0.03 * on) + wobble(t, 0.9, 9, 4) * -0.07 * calm;
      body.x = t < 0 ? 0 : Math.sin(t * 44 + 1) * 0.02 * on;
      body.sy = 1 + on * 0.03 - Math.max(0, wobble(t, 0.86, 13, 5)) * 0.1 * calm;
      const blink = t < 0 ? 1 : t < 1.9 ? +(Math.sin(t * 20) > -0.2) : 1;
      lamps.forEach((m, i) => {
        const k = i ? blink : 1;
        m.c = [0.95 * k + 0.2 * (1 - k), 0.05 + 0.1 * (1 - k), 0.09 + 0.12 * (1 - k)];
      });
      eyes.forEach((e) => (e.sx = e.sy = 1 + Math.max(0, wobble(t, 0.86, 13, 5)) * 0.35 * calm));
      smoke.forEach((o, i) => {
        const k = clamp((t - 0.75 - i * 0.16) / 0.95),
          s = ease(k, 0, 0.3) * (1 - ease(k, 0.5, 1)) * (0.8 + (i % 2) * 0.35);
        o.show = k > 0 && k < 1 && s > 0.01;
        o.sx = o.sy = o.sz = Math.max(0.001, s);
        o.x = (i % 2 ? 0.22 : -0.2) + Math.sin(k * 4 + i) * 0.1;
        o.y = 1.82 + k * 0.5;
        o.z = -0.1;
      });
    };
  },
  sound(s) {
    s.tone(120, 135, 0.75, 0.09, 0.08, "square", 0.05);
    s.hiss(500, 0.5, 0.05, 0.1, 900, 0.1);
    s.tone(520, 90, 0.55, 0.12, 0.72, "triangle", 0.02);
    s.hiss(1800, 0.7, 0.035, 0.85, 700, 0.1);
  },
};
