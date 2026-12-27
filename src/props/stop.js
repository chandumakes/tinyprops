import { add, group, plate, tube, paint, ease, wobble } from "../engine.js";

export const stop = {
  name: "stop",
  title: "Stop sign",
  use: "Access denied",
  action: "Shakes its head no.",
  yaw: -0.25,
  length: 2,
  hold: 0.6,
  make(root) {
    const all = group(root, 0, 0.95),
      red = paint("#ff4552", 0.36),
      white = paint("#fffaf6", 0.45),
      eight = (r) =>
        Array.from({ length: 8 }, (_, i) => {
          const a = ((i + 0.5) / 8) * Math.PI * 2;
          return [Math.cos(a) * r, Math.sin(a) * r, r * 0.13];
        });
    add(all, plate(eight(0.98), 0.24, { bevel: 0.07 }), white);
    add(all, plate(eight(0.83), 0.1, { bevel: 0.035 }), red, 0, 0, 0.12);
    const cross = group(all, 0, 0, 0.19);
    for (const g of [-1, 1])
      add(
        cross,
        tube(
          [
            [-0.3, g * -0.3, 0],
            [0.3, g * 0.3, 0],
          ],
          0.11,
          18,
        ),
        white,
      );
    return (t) => {
      const calm = 1 - ease(t, 1.3, 1.9),
        near = ease(t, 0, 0.14) * (1 - ease(t, 0.75, 1.15)),
        no = t < 0 ? 0 : Math.sin((t - 0.1) * 15) * ease(t, 0.1, 0.18) * (1 - ease(t, 0.62, 1.1));
      all.sx = all.sy = all.sz = 1 + near * 0.07;
      all.ry = no * 0.42;
      all.x = no * 0.07;
      cross.sx = cross.sy = 1 + wobble(t, 0.06, 14, 5) * 0.22 * calm;
    };
  },
  sound(s) {
    s.tone(196, 185, 0.15, 0.15, 0.08, "square", 0.01);
    s.tone(156, 147, 0.24, 0.15, 0.29, "square", 0.01);
  },
};
