import {
  add,
  group,
  ball,
  box,
  cyl,
  lathe,
  plate,
  paint,
  ease,
  squash,
  wobble,
} from "../engine.js";
import { arc } from "../parts.js";

export const compass = {
  name: "compass",
  title: "Compass",
  use: "Getting started",
  action: "The needle spins and finds the way.",
  yaw: -0.3,
  length: 2.9,
  hold: 1.5,
  make(root) {
    const all = group(root, 0, 0.96),
      sea = paint("#1fb6c9", 0.36),
      cream = paint("#fff8e8", 0.5),
      red = paint("#ff4a57", 0.35),
      pale = paint("#c4d3e6", 0.4),
      sun = paint("#ffc93c", 0.36),
      face = group(all, 0, 0, 0);
    face.rx = -0.12;
    add(
      face,
      lathe([
        [0, -0.14],
        [0.86, -0.14, 0.1],
        [0.86, 0.14, 0.08],
        [0.72, 0.14, 0.02],
        [0.72, 0.07],
        [0, 0.07],
      ]),
      sea,
    ).rx = Math.PI / 2;
    add(face, cyl(0.73, 0.73, 0.05, 0.01), cream, 0, 0, 0.06).rx = Math.PI / 2;
    add(face, arc(0.12, 0.042), sun, 0, 1);
    for (let i = 0; i < 4; i++) {
      const g = group(face);
      g.rz = (i * Math.PI) / 2;
      add(g, box(0.09, 0.13, 0.04, 0.018), i ? pale : red, 0, 0.625, 0.085);
    }
    const needle = group(face, 0, 0, 0.15),
      tip = [
        [-0.2, 0, 0.02],
        [0.2, 0, 0.02],
        [0, 0.58, 0.03],
      ];
    add(needle, plate(tip, 0.07, { bevel: 0.025 }), red);
    add(needle, plate(tip, 0.07, { bevel: 0.025 }), pale).rz = Math.PI;
    add(needle, ball(0.09), sun, 0, 0, 0.04);
    const AT = -0.6;
    needle.rz = AT;
    return (t) => {
      const go = t < 0 ? 0 : ease(t, 0.02, 1.3),
        calm = 1 - ease(t, 2, 2.8);
      needle.rz = AT - go * Math.PI * 6 + wobble(t, 1.2, 9, 2.4) * 0.55 * calm;
      all.rz = wobble(t, 0.02, 11, 3) * 0.09 * calm;
      all.y = 0.96;
      squash(all, wobble(t, 0, 15, 6) * 0.04);
      all.y = 0.96 * all.sy;
    };
  },
  sound(s) {
    for (let i = 0; i < 12; i++)
      s.tone(1500 + (i % 2) * 180, 1400, 0.025, 0.05, 0.05 + 1.15 * (i / 12) ** 0.8, "triangle");
    s.tone(1319, 1319, 0.1, 0.06, 1.42);
    s.tone(1976, 1976, 0.4, 0.06, 1.52);
  },
};
