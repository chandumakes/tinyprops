import {
  add,
  group,
  box,
  cyl,
  lathe,
  ball,
  paint,
  matte,
  metal,
  steel,
  ink,
  ease,
  wobble,
  squash,
} from "../engine.js";

export const camera = {
  name: "camera",
  title: "Camera",
  use: "Screenshot",
  action: "Clicks, and the flash goes off.",
  yaw: -0.42,
  length: 1.6,
  hold: 0.2,
  make(root, light) {
    const all = group(root),
      cream = paint("#f0e4cd"),
      bulb = matte("#f4f4f0"),
      red = paint("#e6483f");
    add(all, box(1.9, 1.16, 0.66, 0.16, 8), cream, 0, 0.62);
    add(all, box(1.92, 0.56, 0.68, 0.1, 8), paint("#33343a", 0.55), 0, 0.56);
    add(all, box(0.8, 0.3, 0.5, 0.1), cream, 0, 1.25);
    add(all, box(0.52, 0.2, 0.06, 0.03), steel, 0, 1.27, 0.24);
    const lens = group(all, 0, 0.6, 0.33);
    lens.rx = Math.PI / 2;
    add(
      lens,
      lathe([
        [0, 0],
        [0.5, 0, 0.02],
        [0.5, 0.12, 0.03],
        [0.43, 0.14, 0.02],
        [0.43, 0.34, 0.03],
        [0.35, 0.34, 0.02],
        [0.3, 0.2],
        [0, 0.2],
      ]),
      steel,
    );
    add(lens, cyl(0.31, 0.31, 0.02, 0.005), ink, 0, 0.2);
    add(lens, ball(0.29, 0.34), paint("#27406e", 0.1), 0, 0.2);
    add(
      lens,
      lathe([
        [0.42, 0.16],
        [0.445, 0.16, 0.01],
        [0.445, 0.27, 0.01],
        [0.42, 0.27],
      ]),
      ink,
    );
    const flash = add(all, box(0.34, 0.2, 0.06, 0.025), bulb, 0.62, 1.03, 0.33);
    const button = group(all, -0.62, 1.2);
    add(button, cyl(0.15, 0.16, 0.06, 0.02), steel, 0, 0.02);
    const key = add(button, cyl(0.1, 0.1, 0.1, 0.03), red, 0, 0.07);
    add(all, cyl(0.18, 0.18, 0.1, 0.03), steel, 0.64, 1.24);
    return (t) => {
      const k = t < 0.14 ? 0 : Math.exp(-(t - 0.14) * 7) * (1 - ease(t, 0.8, 1.2));
      key.y = 0.07 - 0.05 * ease(t, 0, 0.1) * (1 - ease(t, 0.16, 0.3));
      bulb.glow = [2.6 * k, 2.6 * k, 2.4 * k];
      light.at = [0.62, 1.1, 1.1];
      light.power = 1.7 * k;
      light.c = [1, 0.97, 0.9];
      squash(all, -wobble(t, 0.12, 28, 9) * 0.05);
      all.rx = -wobble(t, 0.14, 18, 7) * 0.05;
      flash.sx = 1 + k * 0.08;
    };
  },
  sound(s) {
    s.tone(1800, 500, 0.035, 0.16, 0.08, "square");
    s.hiss(2600, 0.07, 0.14, 0.14);
    s.tone(1200, 380, 0.035, 0.1, 0.22, "square");
    s.tone(3000, 5200, 0.9, 0.01, 0.35);
  },
};
