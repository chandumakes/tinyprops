import {
  add,
  crumb,
  group,
  tube,
  paint,
  metal,
  wood,
  foil,
  rubber,
  steel,
  ease,
  squash,
  toss,
  wobble,
} from "../../../src/engine.js";

const R = 0.17,
  turn = (x, y, a, b, from, to, n = 26) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const k = (from + ((to - from) * i) / n) * Math.PI * 2;
      return [x + Math.cos(k) * a, y + Math.sin(k) * b, 0];
    });
// Middle lines of the letters. They stand on 0 and are 1.3 tall.
const THREE = [
    [...turn(-0.02, 0.9, 0.27, 0.23, 0.42, -0.25), [-0.1, 0.67, 0]],
    [[-0.1, 0.67, 0], ...turn(-0.02, 0.42, 0.32, 0.25, 0.25, -0.42)],
  ],
  D = [
    [
      [-0.3, 0.6, 0],
      ...turn(-0.2, 0.27, 0.1, 0.1, 0.5, 0.75, 6),
      ...turn(-0.08, 0.65, 0.4, 0.48, -0.25, 0.25),
      ...turn(-0.2, 1.03, 0.1, 0.1, 0.25, 0.5, 6),
      [-0.3, 0.6, 0],
    ],
  ];
/** What the letters can be made of, and what that sounds like: how high, how long, which wave. */
const MADE = [
  [paint("#ff5468", 0.3), paint("#2f86ff", 0.3), 520, 0.09, "sine"],
  [metal("#ffc13d", 0.2, 0.75), metal("#ffc13d", 0.2, 0.75), 1320, 0.7, "sine"],
  [wood("#c98a4b"), wood("#a9683a"), 300, 0.05, "triangle"],
  [foil("#ff5fae"), foil("#2fcf8f"), 420, 0.16, "sine"],
  [crumb("#dca25c"), crumb("#8a5230"), 150, 0.05, "triangle"],
  [rubber("#8f6bff"), rubber("#ffb52e"), 200, 0.14, "sine"],
  [steel, steel, 980, 0.6, "triangle"],
];
export const COUNT = MADE.length;
/** Which one it is now, and which one the next spin turns it into. */
export const made = { was: 0, now: 0 };

/** Only for the headline: the word 3D, in 3D. */
export const three = {
  name: "three",
  title: "3D",
  use: "Headline",
  action: "The letters spin round and come back made of something else.",
  yaw: -0.12,
  length: 1.25,
  hold: 0,
  make(root) {
    const all = group(root, 0, 0.4);
    const letters = [THREE, D].map((lines, i) => {
      const g = group(all, i ? 0.56 : -0.5);
      const skin = paint("#ffffff");
      for (const l of lines) add(g, tube(l, R, 24), skin).noShadow = true;
      return { g, skin };
    });
    return (t) =>
      letters.forEach(({ g, skin }, i) => {
        const a = i * 0.1,
          land = wobble(t, a + 0.55, 21, 7);
        Object.assign(skin, MADE[t < 0 || t > a + 0.3 ? made.now : made.was][i]);
        g.y = t < 0 ? 0 : toss(t, a + 0.06, a + 0.55) * 0.3;
        g.ry = ease(t, a + 0.04, a + 0.58) * Math.PI * 2;
        squash(g, ease(t, a, a + 0.07) * (1 - ease(t, a + 0.07, a + 0.16)) * -0.14 - land * 0.12);
      });
  },
  sound(s) {
    const [, , high, long, wave] = MADE[made.now];
    s.hiss(900, 0.16, 0.05, 0.06, 2400, 0.03);
    [0.55, 0.65].forEach((at, i) => {
      s.tone(high * (i ? 1.26 : 1), high * (i ? 1.24 : 0.98), long, 0.09, at, wave);
      s.tone(170, 90, 0.05, 0.08, at, "triangle");
    });
  },
};
