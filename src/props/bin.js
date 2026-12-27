import {
  add,
  group,
  box,
  lathe,
  cyl,
  crumple,
  paint,
  rubber,
  matte,
  steel,
  chrome,
  ink,
  ease,
  wobble,
  squash,
} from "../engine.js";

export const bin = {
  name: "bin",
  title: "Bin",
  use: "Deleted",
  action: "Opens, swallows the paper and shuts.",
  yaw: -0.4,
  length: 2.3,
  hold: 0.5,
  make(root) {
    const all = group(root),
      sun = paint("#eeb03a"),
      black = rubber("#3a3b40"),
      paper = matte("#fbf7ec");
    add(all, cyl(0.67, 0.66, 0.13, 0.03), black, 0, 0.065);
    add(
      all,
      lathe([
        [0.55, 0.12],
        [0.64, 0.12, 0.02],
        [0.715, 1.38, 0.02],
        [0.69, 1.38],
        [0.6, 0.2],
      ]),
      sun,
    );
    add(
      all,
      lathe([
        [0.652, 0.24],
        [0.68, 0.24, 0.012],
        [0.684, 0.31, 0.012],
        [0.656, 0.31],
      ]),
      chrome,
    );
    // Lift-out bucket with its own rim and wire handle.
    add(
      all,
      lathe([
        [0, 0.2],
        [0.57, 0.2, 0.05],
        [0.655, 1.37],
        [0.715, 1.375, 0.012],
        [0.715, 1.415, 0.015],
        [0.635, 1.415, 0.015],
        [0.55, 0.25, 0.05],
        [0, 0.24],
      ]),
      paint("#4a4d52", 0.6),
    );
    const pedal = group(all, 0, 0.1, 0.58);
    add(pedal, box(0.1, 0.035, 0.3, 0.012), steel, 0, 0, 0.1);
    add(pedal, box(0.38, 0.06, 0.22, 0.025), black, 0, 0.01, 0.26);
    add(all, box(0.34, 0.16, 0.1, 0.03), black, 0, 1.38, -0.73);
    add(all, cyl(0.035, 0.035, 0.3, 0.01), chrome, 0, 1.46, -0.745).rz = Math.PI / 2;
    const lid = group(all, 0, 1.45, -0.72);
    add(
      lid,
      lathe([
        [0.62, -0.03],
        [0.71, -0.03, 0.01],
        [0.755, -0.01, 0.02],
        [0.755, 0.05, 0.03],
        [0.6, 0.17, 0.3],
        [0, 0.25],
      ]),
      sun,
      0,
      0,
      0.72,
    );
    add(
      lid,
      lathe([
        [0, -0.012],
        [0.7, -0.02, 0.01],
        [0.7, -0.045, 0.008],
        [0.64, -0.045, 0.01],
        [0.6, -0.005, 0.04],
        [0, 0.02],
      ]),
      black,
      0,
      0,
      0.72,
    );
    add(
      lid,
      lathe([
        [0.735, -0.018],
        [0.765, -0.018, 0.01],
        [0.765, 0.016, 0.01],
        [0.735, 0.016],
      ]),
      chrome,
      0,
      0,
      0.72,
    );
    const wad = add(root, crumple(0.27, 4), paper);
    return (t) => {
      const open = ease(t, 0.05, 0.3) * (1 - ease(t, 1.1, 1.3)),
        f = Math.max(0, Math.min(1, (t - 0.28) / 0.62));
      lid.rx = -1.4 * open + wobble(t, 0.3, 26, 8) * -0.1 - Math.abs(wobble(t, 1.3, 26, 9)) * 0.12;
      pedal.rx = 0.2 * open;
      wad.show = t > 0.28 && t < 1.15;
      const k = Math.min(1, Math.max(0.001, (t - 0.28) / 0.12));
      Object.assign(wad, {
        x: 1.5 * (1 - f),
        y: f < 1 ? 1.15 + 4 * f * (1 - f) * 0.95 + (1 - f) * 0.5 - f * 0.25 : 0.9 - (t - 0.9) * 3,
        z: 0.6 * (1 - f),
        rx: f * 7,
        rz: f * 5,
        sx: k,
        sy: k,
        sz: k,
      });
      squash(all, -wobble(t, 0.98, 28, 9) * 0.06 - wobble(t, 1.3, 30, 9) * 0.06);
    };
  },
  sound(s) {
    s.tone(330, 220, 0.06, 0.1, 0.05, "triangle");
    s.hiss(1800, 0.12, 0.1, 0.28);
    s.tone(130, 70, 0.12, 0.22, 0.98, "triangle");
    s.tone(420, 160, 0.08, 0.14, 1.3, "square");
    s.hiss(900, 0.1, 0.08, 1.3);
  },
};
