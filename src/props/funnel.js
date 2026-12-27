import { add, group, ball, lathe, paint, clamp, ease, squash, wobble } from "../engine.js";

export const funnel = {
  name: "funnel",
  title: "Funnel",
  use: "Filtered",
  action: "Only the right one gets through.",
  yaw: -0.2,
  length: 2.7,
  hold: 1.15,
  make(root) {
    const all = group(root),
      cone = group(all, 0, 0.72),
      coral = paint("#ff7a50", 0.38),
      rim = paint("#ffa07a", 0.4);
    add(
      cone,
      lathe([
        [0.15, -0.14],
        [0.2, -0.14, 0.03],
        [0.22, 0.24, 0.06],
        [0.92, 0.9, 0.05],
        [0.92, 1.04, 0.04],
        [0.84, 1.04, 0.03],
        [0.82, 0.92],
        [0.15, 0.28],
      ]),
      coral,
    );
    add(
      cone,
      lathe([
        [0.9, 0.9, 0.02],
        [0.985, 0.9, 0.05],
        [0.985, 1.06, 0.05],
        [0.84, 1.06, 0.04],
        [0.84, 0.96],
      ]),
      rim,
    );
    const pick = add(all, ball(0.155), paint("#2ec868", 0.33)),
      rest = [
        [-0.45, 1.68, 0.1, "#ffc62f"],
        [0.42, 1.66, 0.14, "#2f8bff"],
        [0.02, 1.72, -0.34, "#a56bff"],
        [-0.06, 1.7, 0.5, "#ff6fa8"],
        [0.02, 1.86, 0.1, "#ffc62f"],
      ].map(([x, y, z, c]) => [add(all, ball(0.21), paint(c, 0.33)), x, y, z]);
    return (t) => {
      const calm = 1 - ease(t, 2, 2.65),
        on = t < 0 ? 0 : ease(t, 0, 0.12) * (1 - ease(t, 0.5, 0.75));
      cone.rz = t < 0 ? 0 : Math.sin(t * 26) * 0.05 * on;
      rest.forEach(([o, x, y, z], i) => {
        o.x = x + (t < 0 ? 0 : Math.sin(t * 21 + i * 2) * 0.05 * on);
        o.y =
          y +
          (t < 0 ? 0 : Math.abs(Math.sin(t * 17 + i * 1.3)) * 0.12 * on) +
          Math.max(0, wobble(t, 0.95, 14, 6)) * 0.06 * calm;
        o.z = z;
      });
      const k = clamp((t - 0.62) / 0.3),
        out = ease(t, 2.15, 2.55);
      pick.show = t < 0 || t > 0.62;
      pick.y =
        t < 0
          ? 0.17
          : Math.max(0.17, 0.6 - k * k * 0.45) +
            (t > 0.92 ? Math.abs(wobble(t, 0.92, 13, 4.5)) * 0.3 * calm : 0);
      pick.x = 0.0;
      const s = t < 0 ? 1 : 1;
      pick.sx = pick.sy = pick.sz = s;
      squash(cone, Math.max(0, wobble(t, 0.62, 18, 8)) * -0.06 * calm);
    };
  },
  sound(s) {
    [0, 1, 2, 3, 4, 5].forEach((i) =>
      s.tone(700 + ((i * 83) % 400), 520, 0.035, 0.09, 0.05 + i * 0.085, "triangle"),
    );
    s.tone(900, 420, 0.12, 0.07, 0.62, "sine");
    s.tone(1050, 800, 0.07, 0.15, 0.92, "triangle");
    s.tone(1050, 850, 0.05, 0.07, 1.16, "triangle");
    s.tone(1568, 1568, 0.3, 0.05, 1.26);
  },
};
