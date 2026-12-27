import { add, group, ball, plate, tube, paint, ease, wobble } from "../engine.js";
import { sign } from "../writing.js";

export const open = {
  name: "open",
  title: "Shop sign",
  use: "Now open",
  action: "Flips from closed to open.",
  yaw: 0.25,
  length: 2.4,
  hold: 1.2,
  make(root) {
    const pin = group(root, 0, 1.98),
      board = group(pin),
      green = paint("#22b573", 0.4),
      red = paint("#f2604f", 0.4),
      white = paint("#fffdf5", 0.5),
      cord = paint("#ffb52e", 0.4),
      line = [
        [-1.08, -1.5, 0.18],
        [1.08, -1.5, 0.18],
        [1.08, -0.62, 0.18],
        [-1.08, -0.62, 0.18],
      ];
    add(pin, ball(0.1), cord);
    for (const g of [-1, 1])
      add(
        board,
        tube(
          [
            [0, 0, 0],
            [g * 0.8, -0.66, 0],
          ],
          0.028,
          12,
        ),
        cord,
      );
    add(board, plate(line, 0.09, { bevel: 0.03 }), green, 0, 0, 0.04);
    add(board, plate(line, 0.09, { bevel: 0.03 }), red, 0, 0, -0.04);
    for (const [word, g, wide, base] of [
      ["Open", 1, 1.02, -1.14],
      ["Closed", -1, 1.45, -1.2],
    ]) {
      const face = group(board, 0, 0, g * 0.09);
      face.ry = g < 0 ? Math.PI : 0;
      const w = sign(word, wide, 0, base, 0.033, 0, 1);
      for (const l of w.lines)
        add(
          face,
          tube(
            l.map(([x, y]) => [x, y, 0]),
            0.046 * Math.max(0.7, w.size),
            12,
          ),
          white,
        );
    }
    return (t) => {
      const calm = 1 - ease(t, 1.6, 2.35),
        back = ease(t, 0, 0.4),
        on = ease(t, 0.72, 1.12);
      board.ry = (back + on) * Math.PI + wobble(t, 1.1, 10, 3.6) * 0.32 * calm;
      board.rz = wobble(t, 0.3, 9, 3) * 0.04 + wobble(t, 1.1, 7, 2.6) * 0.05 * calm;
    };
  },
  sound(s) {
    s.hiss(700, 0.2, 0.04, 0.06, 1500, 0.06);
    s.hiss(700, 0.24, 0.05, 0.76, 1700, 0.06);
    s.tone(700, 380, 0.05, 0.12, 1.1, "square");
    s.tone(1319, 1319, 0.5, 0.07, 1.16);
    s.tone(1760, 1760, 0.6, 0.05, 1.28);
  },
};
