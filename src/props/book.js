import { add, group, box, matte, paint, ease, wobble, squash } from "../engine.js";

export const book = {
  name: "book",
  title: "Book",
  use: "Guide",
  action: "Opens and flicks through a few pages.",
  yaw: 0.35,
  length: 3.05,
  hold: 1.2,
  make(root) {
    const all = group(root),
      cover = paint("#3f9e6e"),
      dark = paint("#2f7d55"),
      page = matte("#fffaf0"),
      ink = matte("#b3ab9d"),
      gold = paint("#ffc344");
    add(all, box(1.36, 1.8, 0.08, 0.035), cover, 0.68, 0.9, -0.17);
    add(all, box(0.1, 1.8, 0.42, 0.045), dark, 0.02, 0.9);
    add(all, box(1.24, 1.66, 0.27, 0.03), page, 0.66, 0.9, 0);
    const lines = (g, x, z, c) => {
      for (const [y, w] of [
        [1.42, 0.5],
        [1.2, 0.86],
        [1.02, 0.86],
        [0.84, 0.86],
        [0.66, 0.6],
      ])
        add(g, box(w, 0.055, 0.01, 0.004), y > 1.4 ? c : ink, x + (w - 0.86) / 2, y, z);
    };
    lines(all, 0.68, 0.139, paint("#f0692a"));
    const leaves = [0, 1, 2].map((i) => {
      const g = group(all, 0.06, 0, 0.15 - i * 0.003);
      add(g, box(1.18, 1.62, 0.012, 0.004), page, 0.6, 0.9);
      lines(g, 0.62, 0.01, paint("#3b6fd4"));
      return g;
    });
    const front = group(all, 0, 0, 0.18);
    add(front, box(1.36, 1.8, 0.08, 0.035), cover, 0.68, 0.9);
    add(front, box(0.78, 0.34, 0.03, 0.012), gold, 0.7, 1.3, 0.045);
    add(front, box(0.44, 0.07, 0.03, 0.012), gold, 0.7, 0.95, 0.045);
    return (t) => {
      const o = ease(t, 0.05, 0.55) * (1 - ease(t, 2.1, 2.55));
      front.ry = -o * 2.45 + wobble(t, 2.55, 24, 9) * -0.05;
      leaves.forEach((g, i) => {
        const a = 0.5 + i * 0.26,
          k = ease(t, a, a + 0.42) * (1 - ease(t, 2 - i * 0.06, 2.4 - i * 0.04));
        g.ry = -k * (2.36 - i * 0.05);
        g.show = o > 0.02;
      });
      all.x = -0.66 + o * 0.5;
      squash(all, -wobble(t, 2.52, 26, 9) * 0.05);
    };
  },
  sound(s) {
    s.tone(240, 180, 0.08, 0.1, 0.06, "triangle");
    [0.55, 0.81, 1.07].forEach((a, i) => s.hiss(2000 + i * 300, 0.24, 0.09, a, 3600));
    s.hiss(2600, 0.3, 0.06, 2.02, 1400);
    s.tone(170, 85, 0.1, 0.2, 2.5, "triangle");
  },
};
