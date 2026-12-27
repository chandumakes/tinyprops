import {
  add,
  group,
  cyl,
  ball,
  lathe,
  paint,
  metal,
  steel,
  ease,
  wobble,
  squash,
} from "../engine.js";

export const bell = {
  name: "bell",
  title: "Bell",
  use: "Notifications",
  action: "One tap, one clear ding.",
  yaw: 0.3,
  length: 1.7,
  hold: 0.1,
  make(root) {
    add(root, cyl(1.02, 1.08, 0.2, 0.05), paint("#24262b"), 0, 0.1);
    const dome = group(root, 0, 0.25),
      gold = metal("#ffb83c", 0.22, 0.65),
      side = [
        [0.93, -0.05, 0.02],
        [0.96, -0.02, 0.02],
        [0.93, 0.03, 0.03],
      ];
    for (let i = 1; i <= 26; i++) {
      const a = ((i / 26) * Math.PI) / 2;
      side.push([Math.cos(a) * 0.88, 0.02 + Math.sin(a) * 0.82]);
    }
    add(dome, lathe(side), gold);
    add(dome, cyl(0.13, 0.17, 0.08), steel, 0, 0.85);
    const top = group(dome);
    add(top, cyl(0.05, 0.05, 0.24), steel, 0, 0.95);
    add(top, ball(0.17, 0.72), steel, 0, 1.09);
    return (t) => {
      top.y = -0.12 * ease(t, 0, 0.08) * (1 - ease(t, 0.1, 0.24));
      dome.rz = wobble(t, 0.08, 38, 3.2) * 0.055;
      dome.rx = wobble(t, 0.1, 33, 3.2) * 0.03;
      squash(dome, -wobble(t, 0.07, 36, 8) * 0.05);
    };
  },
  sound(s) {
    s.tone(2093, 2088, 1.5, 0.13, 0.07);
    s.tone(4210, 4200, 1, 0.05, 0.07);
    s.tone(5600, 5590, 0.6, 0.025, 0.07);
  },
};
