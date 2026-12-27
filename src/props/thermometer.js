import { add, group, ball, box, tube, paint, clamp, ease, wobble } from "../engine.js";

export const thermometer = {
  name: "thermometer",
  title: "Thermometer",
  use: "Almost full",
  action: "Climbs until it is nearly at the top.",
  yaw: -0.25,
  length: 2.8,
  hold: 1.4,
  make(root) {
    const all = group(root, 0, 0.04),
      white = paint("#fffdf8", 0.4),
      red = paint("#ff3f4f", 0.32),
      pale = paint("#dfe6f2", 0.5),
      blue = paint("#9fb4d6", 0.5);
    add(
      all,
      tube(
        [
          [0, 0.46, 0],
          [0, 1.74, 0],
        ],
        0.335,
        32,
      ),
      white,
    );
    add(all, ball(0.46), white, 0, 0.46);
    add(
      all,
      tube(
        [
          [0, 0.55, 0],
          [0, 1.74, 0],
        ],
        0.115,
        20,
      ),
      pale,
      0,
      0,
      0.26,
    );
    add(all, ball(0.33), red, 0, 0.46, 0.19);
    const col = group(all, 0, 0.6, 0.28),
      rise = add(
        col,
        tube(
          [
            [0, 0, 0],
            [0, 1, 0],
          ],
          0.118,
          20,
        ),
        red,
      ),
      head = add(all, ball(0.118), red, 0, 1.6, 0.28);
    for (let i = 0; i < 4; i++)
      add(all, box(i % 2 ? 0.1 : 0.15, 0.06, 0.06, 0.024), blue, 0.24, 0.92 + i * 0.24, 0.22);
    return (t) => {
      const down = ease(t, 0, 0.4),
        up = clamp((t - 0.5) / 0.85),
        climb = 1 - (1 - up) ** 2,
        calm = 1 - ease(t, 2, 2.7),
        k = t < 0 ? 1 : t < 0.5 ? 1 - down : climb,
        at = 0.22 + k * 0.76 + wobble(t, 1.32, 20, 6) * 0.04 * calm;
      rise.sy = at;
      head.y = 0.6 + at;
      const hot = ease(t, 1.1, 1.35) * (1 - ease(t, 1.8, 2.2));
      all.rz = t < 0 ? 0 : Math.sin(t * 42) * 0.035 * hot;
      all.sx = all.sy = all.sz = 1 + hot * 0.035;
    };
  },
  sound(s) {
    s.tone(700, 300, 0.32, 0.04, 0.02, "sine", 0.04);
    s.tone(300, 1250, 0.85, 0.07, 0.5, "sine", 0.08);
    for (let i = 0; i < 3; i++) s.tone(1480, 1480, 0.07, 0.07, 1.36 + i * 0.14, "triangle");
  },
};
