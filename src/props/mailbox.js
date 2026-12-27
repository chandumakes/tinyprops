import {
  add,
  group,
  box,
  cyl,
  plate,
  tube,
  paint,
  matte,
  wood,
  steel,
  ink,
  ease,
  spring,
  wobble,
  squash,
  clamp,
} from "../engine.js";

export const mailbox = {
  name: "mailbox",
  title: "Mailbox",
  use: "Inbox",
  action: "Opens, takes a letter and raises its flag.",
  yaw: 0.62,
  length: 3.2,
  hold: 2.4,
  make(root) {
    const blue = paint("#3b6fd4"),
      red = paint("#e6483f"),
      arch = (k) => [
        [-k, -0.5 + (0.62 - k), 0.04],
        [k, -0.5 + (0.62 - k), 0.04],
        [k, 0.72 - (0.62 - k), k],
        [-k, 0.72 - (0.62 - k), k],
      ];
    add(root, box(0.32, 0.72, 0.32, 0.05), wood("#b98a5a"), 0, 0.36, -0.05);
    const all = group(root, 0, 1.22);
    add(all, plate(arch(0.62), 1.56, { bevel: 0.025, wall: 0.05 }), blue, 0, 0, -0.05);
    add(all, plate(arch(0.59), 0.06), blue, 0, 0, -0.8);
    add(all, plate(arch(0.565), 0.02, { bevel: 0.004 }), paint("#1c2c50"), 0, 0, -0.76);
    const door = group(all, 0, -0.5, 0.78);
    add(door, plate(arch(0.62), 0.06, { bevel: 0.026 }), blue, 0, 0.5);
    add(door, box(0.24, 0.09, 0.13, 0.04), steel, 0, 1, 0.08);

    const flag = group(all, -0.655, -0.05, 0.22);
    const pin = add(flag, cyl(0.09, 0.09, 0.08, 0.02), steel);
    pin.rz = Math.PI / 2;
    const pole = add(flag, box(0.05, 0.66, 0.12, 0.02), red, -0.05, 0.3);
    add(flag, box(0.05, 0.32, 0.48, 0.02), red, -0.05, 0.5, 0.18);
    const mail = group(all),
      paper = matte("#fbf6e9");
    add(mail, box(0.82, 0.045, 0.58, 0.016), paper);
    add(mail, box(0.13, 0.006, 0.16, 0.003), red, 0.3, 0.024, -0.17);
    add(mail, box(0.085, 0.008, 0.11, 0.003), paper, 0.3, 0.025, -0.17);
    for (const [w, z] of [
      [0.36, 0.03],
      [0.24, 0.13],
    ])
      add(mail, box(w, 0.006, 0.035, 0.003), matte("#a49c90"), -0.1 + (w - 0.36) / 2, 0.024, z);
    return (t) => {
      const open = ease(t, 0, 0.3) * (1 - ease(t, 1.15, 1.42)),
        f = ease(t, 0.4, 1.08),
        far = 1 - f;
      door.rx = 1.75 * open + Math.abs(wobble(t, 1.42, 24, 8)) * 0.1;
      mail.show = t > 0.38 && t < 1.42;
      Object.assign(mail, {
        x: 0.5 * far * far,
        y: -0.2 + Math.sin(f * Math.PI) * 0.34 + far * 1.1,
        z: 2 - f * 2.1,
        rx: far * 0.7,
        ry: far * 1.4,
        rz: far * -0.5,
      });
      mail.sx = mail.sy = mail.sz = clamp((t - 0.38) / 0.15, 0.001);
      flag.rx = 1.5 * (1 - spring(t, 1.5, 20, 7) * (1 - ease(t, 2.75, 3.1)));
      squash(all, -wobble(t, 1.42, 28, 9) * 0.07);
    };
  },
  sound(s) {
    s.tone(260, 130, 0.09, 0.12, 0, "triangle");
    s.hiss(2400, 0.35, 0.05, 0.5, 900);
    s.tone(170, 80, 0.1, 0.2, 1.42, "triangle");
    s.tone(700, 1050, 0.12, 0.06, 1.52);
  },
};
