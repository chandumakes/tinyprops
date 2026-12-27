import { add, group, tube, paint, toss, wobble } from "../../../src/engine.js";

const oval = (x, y, a, b, from, to, n = 28) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const k = (from + ((to - from) * i) / n) * Math.PI * 2;
    return [x + Math.cos(k) * a, y + Math.sin(k) * b];
  });
/** A smooth line in the numbers an SVG path uses: a start, then two handles and an end each time. */
const bend = (l) =>
  l.slice(1).flatMap((c, i) => {
    const a = l[i].slice(-2);
    return Array.from({ length: 10 }, (_, j) => {
      const t = (j + (i ? 1 : j / 9)) / 10,
        u = 1 - t;
      return [0, 1].map(
        (k) =>
          u * u * u * a[k] + 3 * u * u * t * c[k] + 3 * u * t * t * c[k + 2] + t * t * t * c[k + 4],
      );
    });
  });
// Each letter: where it starts, then its lines. y goes down and letters stand on 20.
const o = oval(5.95, 14, 5.95, 6, 0, 1, 44),
  p = [
    [
      [0, 8],
      [0, 25.4],
    ],
    o,
  ];
const TINY = [
  [
    -1.4,
    [
      [[3.2, 2.8], [3.2, 9], ...oval(7.8, 15.4, 4.6, 4.6, 0.5, 0.25)],
      [
        [0, 8],
        [7.4, 8],
      ],
    ],
  ],
  [
    14.3,
    [
      [
        [0, 8],
        [0, 20],
      ],
      [
        [0, 1.7],
        [0, 1.8],
      ],
    ],
  ],
  [
    22.2,
    [
      [
        [0, 8],
        [0, 20],
      ],
      [...oval(5.05, 13.4, 5.05, 5.4, 0.5, 1), [10.1, 20]],
    ],
  ],
  [
    40.2,
    [
      [[0, 8], ...oval(5.05, 13.2, 5.05, 5.4, 0.5, 0), [10.1, 8]],
      [[10.1, 12], ...oval(4.8, 19.6, 5.3, 5.6, 0, 0.36)],
    ],
  ],
];
const PROPS = [
  [35, p],
  [
    53.4,
    [
      [
        [0, 8],
        [0, 20],
      ],
      oval(5, 13.6, 5, 5.6, 0.5, 0.765),
    ],
  ],
  [63.6, [o]],
  [82.1, p],
  [
    100.3,
    [
      bend([
        [9.6, 10.7],
        [8.6, 8.9, 6.8, 8, 4.7, 8],
        [2.3, 8, 0.4, 9, 0.4, 10.9],
        [0.4, 12.9, 2.3, 13.5, 4.8, 13.9],
        [7.5, 14.4, 9.5, 15, 9.5, 17.1],
        [9.5, 19, 7.5, 20, 4.8, 20],
        [2.6, 20, 0.6, 19.1, -0.4, 17.4],
      ]),
    ],
  ],
];

const c = (v) => paint(v).c,
  INK = [c("#1d1a18"), c("#fffaf2")],
  TOYS = [
    "#ff5468",
    "#ffb52e",
    "#2fc46b",
    "#8f6bff",
    "#2f86ff",
    "#ff5468",
    "#ffb52e",
    "#2fc46b",
    "#8f6bff",
  ].map(c);
/** Black on a light page, white on a dark one. `lit` gives how colourful each letter is, 0 to 1. */
export const look = { dark: false, lit: () => 0 };

/** Only for the top of the page: the name, made the way the props are. */
export const logo = {
  name: "logo",
  title: "tinyprops",
  use: "Logo",
  action: "The letters hop, one after another.",
  yaw: 0,
  length: 1.5,
  hold: 0,
  make(root) {
    const all = group(root, 0, 1),
      U = 0.0194,
      letters = [],
      skins = [];
    all.rx = -0.2;
    for (const [list, k, r] of [
      [TINY, 0.56, 1.68],
      [PROPS, 1, 2.3],
    ])
      for (const [x, lines] of list) {
        const g = group(all, (x * k - 54.6) * U, -6 * U),
          skin = paint("#1d1a18", 0.4);
        skins.push(skin);
        for (const l of lines)
          add(
            g,
            tube(
              l.map(([a, b]) => [a * k * U, (20 - b) * k * U, 0]),
              r * U,
              16,
            ),
            skin,
          ).noShadow = true;
        letters.push(g);
      }
    // "tiny" jumps higher than "props", which is heavier.
    return (t) =>
      letters.forEach((g, i) => {
        const k = look.lit(i),
          from = INK[+look.dark];
        skins[i].c = from.map((v, n) => v + (TOYS[i][n] - v) * k);
        const a = i * 0.055,
          small = i < 4,
          up = t < 0 ? 0 : toss(t, a, a + 0.34),
          land = wobble(t, a + 0.34, 20, 9),
          q = up * 0.08 - land * 0.16;
        g.y = -6 * U + up * (small ? 0.17 : 0.1);
        g.sy = 1 + q;
        g.sx = 1 - q * 0.4;
      });
  },
};
