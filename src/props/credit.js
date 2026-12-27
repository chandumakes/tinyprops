import { add, group, box, plate, paint, metal, ease, spring, toss, wobble } from "../engine.js";
import { arc } from "../parts.js";

export const credit = {
  name: "credit",
  title: "Bank card",
  use: "Card added",
  action: "Flips over and back.",
  yaw: -0.3,
  length: 1.7,
  hold: 0.5,
  make(root) {
    const all = group(root, 0, 1.05),
      card = group(all),
      body = paint("#6d5cf6", 0.3),
      white = paint("#ffffff", 0.5),
      gold = metal("#ffc34a", 0.28, 0.5),
      D = 0.11;
    card.rz = -0.08;
    add(
      card,
      plate(
        [
          [-1.05, -0.66, 0.16],
          [1.05, -0.66, 0.16],
          [1.05, 0.66, 0.16],
          [-1.05, 0.66, 0.16],
        ],
        D,
        { bevel: 0.03 },
      ),
      body,
    );
    add(card, box(0.42, 0.32, 0.04, 0.04), gold, -0.66, 0.1, D / 2);
    for (const y of [-0.05, 0.05])
      add(card, box(0.42, 0.014, 0.046, 0.004), paint("#c98a1c"), -0.66, 0.1 + y, D / 2);
    for (let i = 0; i < 4; i++)
      add(card, box(0.3, 0.085, 0.03, 0.035), white, -0.72 + i * 0.42, -0.34, D / 2);
    for (let i = 0; i < 3; i++)
      add(card, arc(0.1 + i * 0.1, 0.026, -0.12, 0.12), white, 0.6, 0.32, D / 2);
    add(card, box(2.08, 0.27, 0.03, 0.01), paint("#2b2352"), 0, 0.3, -D / 2);
    add(card, box(1.3, 0.2, 0.03, 0.02), white, -0.2, -0.1, -D / 2);
    return (t) => {
      const f = ease(t, 0.08, 0.62),
        up = toss(t, 0.06, 0.8);
      card.ry = f * Math.PI * 2 + wobble(t, 0.62, 14, 5) * 0.25;
      card.y = up * 0.34;
      card.rx = up * 0.18;
      card.rz = -0.08 + wobble(t, 0.78, 16, 6) * 0.05;
    };
  },
  sound(s) {
    s.hiss(900, 0.34, 0.06, 0.08, 3200, 0.1);
    s.tone(1400, 900, 0.04, 0.08, 0.7, "square");
    s.tone(1047, 1047, 0.12, 0.06, 0.8);
    s.tone(1568, 1568, 0.3, 0.06, 0.9);
  },
};
