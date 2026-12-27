import {
  add,
  group,
  box,
  cyl,
  ball,
  pit,
  hollow,
  plate,
  tube,
  paint,
  steel,
  brass,
  ease,
  clamp,
  spring,
  wobble,
} from "../engine.js";
import { arc } from "../parts.js";

export const safe = {
  name: "safe",
  title: "Safe",
  use: "Password saved",
  action: "The wheel spins and the door shuts.",
  yaw: -0.35,
  length: 2.8,
  hold: 1.05,
  back: 1.4,
  make(root) {
    const all = group(root),
      blue = paint("#4a7df0", 0.42),
      pale = paint("#6f9cff", 0.4),
      dark = paint("#2f58c4", 0.45);
    add(all, box(1.72, 1.6, 1.2, 0.13), blue, 0, 0.92);
    for (const x of [-0.6, 0.6])
      for (const z of [-0.38, 0.38]) add(all, cyl(0.11, 0.09, 0.16, 0.02), dark, x, 0.08, z);
    const gold = hollow("#ffffff", 0.6, 0.56, 0.5);
    gold.c = [1.5, 0.82, 0.2];
    const hole = add(all, pit(0.6, 0.56), gold, 0, 0.92, 0.606);
    hole.rx = Math.PI / 2;
    hole.noShadow = true;
    const key = group(all, 0, 0.92, 0.63);
    add(key, arc(0.15, 0.05), brass, -0.2, 0.02);
    add(
      key,
      tube(
        [
          [-0.05, 0.02, 0],
          [0.36, 0.02, 0],
        ],
        0.045,
        14,
      ),
      brass,
    );
    for (const x of [0.24, 0.34])
      add(
        key,
        tube(
          [
            [x, 0.02, 0],
            [x, -0.12, 0],
          ],
          0.04,
          12,
        ),
        brass,
      );
    const leaf = group(all, -0.68, 0.92, 0.62);
    add(
      leaf,
      plate(
        [
          [0, -0.64, 0.1],
          [1.36, -0.64, 0.1],
          [1.36, 0.64, 0.1],
          [0, 0.64, 0.1],
        ],
        0.14,
        { bevel: 0.04 },
      ),
      pale,
      0,
      0,
      0.07,
    );
    for (const y of [-0.36, 0.36])
      add(all, cyl(0.06, 0.06, 0.3, 0.02), steel, -0.72, 0.92 + y, 0.68);
    const wheel = group(leaf, 0.68, 0, 0.22);
    add(wheel, arc(0.3, 0.055), steel);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.52;
      add(
        wheel,
        tube(
          [
            [0, 0, 0],
            [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0],
          ],
          0.042,
          12,
        ),
        steel,
      );
    }
    add(wheel, ball(0.1), brass, 0, 0, 0.02);
    return (t) => {
      const k = clamp((t - 1.5) / 0.36),
        shut = k * k * (0.4 + 0.6 * k),
        open = spring(t, 0.5, 8, 5) * (1 - shut);
      wheel.rz = (-ease(t, 0.04, 0.56) * Math.PI * 4) / 3 + (ease(t, 1.92, 2.5) * Math.PI * 4) / 3;
      leaf.ry = -open * 1.8 - Math.max(0, wobble(t, 1.86, 20, 9)) * 0.05;
      key.show = open > 0.04;
      all.rz = wobble(t, 1.86, 24, 8) * 0.012;
      key.rz = wobble(t, 0.6, 11, 3) * 0.16;
    };
  },
  sound(s) {
    for (let i = 0; i < 7; i++) s.tone(1700, 1300, 0.022, 0.05, 0.06 + i * 0.066, "square");
    s.tone(260, 160, 0.08, 0.1, 0.52, "triangle");
    s.hiss(600, 0.3, 0.03, 0.56, 900, 0.1);
    s.tone(1568, 1568, 0.4, 0.04, 0.72, "sine", 0.02);
    s.tone(150, 62, 0.18, 0.26, 1.86, "triangle");
    for (let i = 0; i < 6; i++) s.tone(1500, 1150, 0.022, 0.05, 1.96 + i * 0.08, "square");
  },
};
