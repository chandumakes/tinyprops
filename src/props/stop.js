import { add, group, ball, cyl, plate, tube, paint, metal, ease, wobble } from "../engine.js";

const eight = (r) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    return [Math.cos(a) * r, Math.sin(a) * r, r * 0.13];
  });

export const stop = {
  name: "stop",
  title: "Stop sign",
  use: "Access denied",
  action: "Swings round on its post and shakes its head no.",
  yaw: -0.25,
  length: 2.3,
  hold: 0.95,
  make(root) {
    const all = group(root),
      red = paint("#f02d3f", 0.34),
      white = paint("#fffaf6", 0.45),
      base = paint("#474c78", 0.45),
      steel = metal("#c9ced8", 0.35);
    add(all, cyl(0.46, 0.54, 0.16, 0.06), base, 0, 0.08);
    add(all, cyl(0.2, 0.24, 0.1, 0.04), base, 0, 0.2);
    const post = group(all, 0, 0.16);
    add(post, cyl(0.075, 0.075, 0.7, 0.02), steel, 0, 0.33);
    const sign = group(post, 0, 1.2);
    add(sign, plate(eight(0.8), 0.17, { bevel: 0.06 }), white);
    for (const g of [-1, 1])
      add(sign, plate(eight(0.68), 0.06, { bevel: 0.025 }), red, 0, 0, g * 0.09);
    const cross = group(sign, 0, 0, 0.15);
    for (const g of [-1, 1])
      add(
        cross,
        tube(
          [
            [-0.23, g * -0.23, 0],
            [0.23, g * 0.23, 0],
          ],
          0.1,
          18,
        ),
        white,
      );
    for (const g of [-1, 1]) add(sign, ball(0.045), steel, 0, g * 0.53, 0.125);
    return (t) => {
      const calm = 1 - ease(t, 1.7, 2.25),
        turn = ease(t, 0.02, 0.52),
        no = t < 0 ? 0 : Math.sin((t - 0.56) * 15) * ease(t, 0.56, 0.64) * (1 - ease(t, 1.1, 1.6)),
        // The post is springy, so the top comes last.
        lean = wobble(t, 0.5, 13, 3.6) * calm;
      sign.ry = t < 0 ? 0 : turn * Math.PI * 2 + no * 0.5;
      post.rz = lean * 0.09 + no * 0.05;
      sign.rz = lean * 0.05;
      cross.sx = cross.sy = 1 + wobble(t, 0.54, 14, 5) * 0.2 * calm;
    };
  },
  sound(s) {
    s.hiss(900, 0.28, 0.05, 0.05, 1800, 0.08);
    s.tone(196, 185, 0.15, 0.15, 0.56, "square", 0.01);
    s.tone(156, 147, 0.24, 0.15, 0.77, "square", 0.01);
  },
};
