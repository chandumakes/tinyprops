import { add, group, box, plate, tube, paint, ease, spring, wobble, squash } from "../engine.js";
import { arc } from "../parts.js";

export const ticket = {
  name: "ticket",
  title: "Coupon",
  use: "Coupon",
  action: "Tears along the line.",
  yaw: -0.25,
  length: 2.4,
  hold: 0.95,
  make(root) {
    const all = group(root, 0, 1.12),
      pink = paint("#ff5277", 0.38),
      white = paint("#fffaf4", 0.5),
      D = 0.16,
      H = 0.58,
      cut = 0.42,
      bite = 0.1;
    // A round bite is missing at both ends of the line.
    const half = (g, end) => [
      [end, -H, 0.14],
      [cut + g * bite, -H],
      ...Array.from({ length: 9 }, (_, i) => {
        const a = ((i / 8) * Math.PI) / 2;
        return [cut + g * Math.cos(a) * bite, -H + Math.sin(a) * bite];
      }).slice(1),
      ...Array.from({ length: 9 }, (_, i) => {
        const a = ((1 - i / 8) * Math.PI) / 2;
        return [cut + g * Math.cos(a) * bite, H - Math.sin(a) * bite];
      }),
      [end, H, 0.14],
    ];
    const big = group(all);
    add(big, plate(half(-1, -1.14), D, { bevel: 0.025 }), pink);
    const sign = group(big, -0.36, 0, D / 2);
    for (const g of [-1, 1]) add(sign, arc(0.135, 0.06), white, g * 0.24, -g * 0.17);
    add(
      sign,
      tube(
        [
          [-0.22, -0.3, 0],
          [0.22, 0.3, 0],
        ],
        0.06,
        16,
      ),
      white,
    );
    for (let i = 0; i < 5; i++)
      add(big, box(0.035, 0.1, D + 0.014, 0.012), white, cut - 0.03, -0.36 + i * 0.18);
    const stub = group(all);
    add(stub, plate(half(1, 1.08), D, { bevel: 0.025 }), pink);
    return (t) => {
      const pull = ease(t, 0.05, 0.3),
        off = t < 0.3 ? 0 : spring(t, 0.3, 13, 6),
        home = ease(t, 1.5, 1.85),
        k = off * (1 - home);
      stub.x = k * 0.3;
      stub.y = -k * 0.06 + Math.sin(home * Math.PI) * 0.1;
      stub.rz = -k * 0.3;
      big.x = -k * 0.1;
      big.rz = k * 0.05;
      all.sx = 1 + pull * 0.07 * (1 - ease(t, 0.3, 0.38));
      if (t > 1.85) squash(all, -wobble(t, 1.85, 26, 9) * 0.07);
      all.y = 1.12;
      all.rz = -0.05 + (t < 0 ? 0 : Math.sin(t * 60) * 0.012 * pull * (1 - ease(t, 0.28, 0.32)));
    };
  },
  sound(s) {
    for (let i = 0; i < 6; i++) s.hiss(2600 + i * 260, 0.035, 0.1, 0.2 + i * 0.026, 1600);
    s.hiss(3200, 0.14, 0.09, 0.32, 1100, 0.02);
    s.tone(300, 620, 0.09, 0.05, 1.6, "sine", 0.02);
    s.tone(880, 420, 0.05, 0.12, 1.85, "square");
    s.tone(1175, 1175, 0.18, 0.05, 1.9);
  },
};
