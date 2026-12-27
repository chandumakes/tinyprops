import { add, group, box, lathe, plate, paint, clamp, ease, metal, wobble } from "../engine.js";

export const pushpin = {
  name: "pushpin",
  title: "Pinned note",
  use: "Pinned",
  action: "The pin pops out and pushes back in.",
  yaw: -0.3,
  length: 2.4,
  hold: 0.8,
  make(root) {
    const swing = group(root, 0, 1.76),
      note = group(swing),
      sun = paint("#ffd84d", 0.6),
      line = paint("#e8a91c", 0.6),
      red = paint("#ff4f6d", 0.33),
      W = 0.82;
    add(
      note,
      plate(
        [
          [-W, -1.66, 0.06],
          [W - 0.34, -1.66, 0.03],
          [W, -1.32, 0.03],
          [W, 0, 0.06],
          [-W, 0, 0.06],
        ],
        0.07,
        { bevel: 0.02 },
      ),
      sun,
    );
    add(
      note,
      plate(
        [
          [W - 0.34, -1.66, 0.02],
          [W, -1.32, 0.02],
          [W - 0.34, -1.32, 0.05],
        ],
        0.08,
        { bevel: 0.015 },
      ),
      line,
      0,
      0,
      0.012,
    );
    [
      [-0.58, 0.98],
      [-0.86, 0.98],
      [-1.14, 0.56],
    ].forEach(([y, w]) => add(note, box(w, 0.085, 0.04, 0.018), line, (w - 0.98) / 2, y, 0.035));
    const pin = group(root, 0, 1.6, 0.03),
      body = group(pin);
    body.rx = 1.12;
    add(
      body,
      lathe([
        [0, 0],
        [0.03, 0.02],
        [0.03, 0.2],
      ]),
      metal("#eef1f6", 0.25, 0.5),
    );
    add(
      body,
      lathe([
        [0, 0.13],
        [0.27, 0.13, 0.05],
        [0.2, 0.25, 0.05],
        [0.14, 0.52, 0.06],
        [0.27, 0.64, 0.05],
        [0.27, 0.76, 0.06],
        [0, 0.76],
      ]),
      red,
    );
    return (t) => {
      const out = ease(t, 0, 0.26),
        k = clamp((t - 0.46) / 0.16),
        push = k * k,
        gone = out * (1 - push),
        calm = 1 - ease(t, 1.6, 2.3);
      pin.z = 0.03 + gone * 0.62;
      pin.y = 1.6 + gone * 0.3;
      body.rx = 1.12 + gone * 0.18;
      swing.rz = -out * (1 - ease(t, 0.5, 0.62)) * 0.14 + wobble(t, 0.6, 8.5, 2.4) * 0.13 * calm;
      swing.y = 1.76 - out * (1 - ease(t, 0.48, 0.62)) * 0.07;
      note.rx = Math.max(0, wobble(t, 0.62, 13, 4)) * -0.12 * calm;
      body.sy = 1 - Math.max(0, wobble(t, 0.61, 20, 8)) * 0.22;
    };
  },
  sound(s) {
    s.tone(520, 900, 0.06, 0.08, 0.03, "triangle");
    s.hiss(1300, 0.14, 0.03, 0.1, 800, 0.04);
    s.tone(1100, 320, 0.06, 0.17, 0.6, "triangle");
    s.hiss(1500, 0.05, 0.07, 0.6, 600, 0.005);
    s.hiss(1000, 0.24, 0.025, 0.74, 700, 0.05);
  },
};
