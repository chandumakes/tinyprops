import {
  add,
  group,
  box,
  cyl,
  tube,
  pit,
  hollow,
  brass,
  chrome,
  steel,
  ease,
  spring,
  wobble,
  squash,
} from "../engine.js";
import { socket } from "../parts.js";

export const padlock = {
  name: "padlock",
  title: "Padlock",
  use: "Locked",
  action: "Springs open, then clicks shut.",
  yaw: -0.42,
  length: 2.4,
  hold: 1,
  back: 1.35,
  make(root) {
    const all = group(root),
      body = group(all, 0, 0.65);
    add(body, box(1.62, 1.3, 0.7, 0.24, 10), brass);
    // The cylinder, with a keyhole you can see into.
    const core = group(body, 0, -0.04, 0.35);
    core.rx = Math.PI / 2;
    add(core, cyl(0.33, 0.33, 0.05, 0.015), steel, 0, 0.02);
    add(core, pit(0.095), hollow("#2a2624", 0.095, 0, 0.4), 0, 0.046, -0.04);
    add(core, pit(0.045, 0.12), hollow("#2a2624", 0.045, 0.12, 0.3), 0, 0.0465, 0.1);
    for (const x of [-0.48, 0.48]) socket(body, x, 0.645, 0, 0.15, brass, 0.5);
    const bend = [
      [0, -0.5, 0],
      [0, -0.1, 0],
      [0, 0.3, 0],
    ];
    for (let i = 0; i <= 28; i++) {
      const a = Math.PI * (1 - i / 28);
      bend.push([0.48 + Math.cos(a) * 0.48, 0.32 + Math.sin(a) * 0.48, 0]);
    }
    bend.push([0.96, 0.1, 0], [0.96, -0.05, 0]);
    const loop = group(all, -0.48);
    add(loop, tube(bend, 0.125, 28), steel);
    root.sx = root.sy = root.sz = 0.92;
    return (t) => {
      const up = spring(t, 0.12, 24, 9) * (1 - ease(t, 1.52, 1.7));
      loop.y = 1.29 + 0.34 * up;
      loop.ry = -0.95 * ease(t, 0.2, 0.62) * (1 - ease(t, 1.35, 1.58));
      squash(all, -wobble(t, 1.7, 30, 9) * 0.08 - wobble(t, 0.12, 30, 10) * 0.04);
      all.rz = wobble(t, 0.12, 26, 7) * 0.04;
    };
  },
  sound(s) {
    s.tone(1100, 320, 0.05, 0.12, 0.12, "square");
    s.tone(2300, 2100, 0.12, 0.025, 0.14);
    s.tone(560, 140, 0.06, 0.14, 1.68, "square");
    s.tone(170, 90, 0.08, 0.14, 1.69, "triangle");
  },
};
