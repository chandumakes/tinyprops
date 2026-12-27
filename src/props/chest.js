import {
  add,
  group,
  box,
  ball,
  plate,
  wood,
  metal,
  matte,
  clamp,
  ease,
  spring,
  wobble,
  squash,
} from "../engine.js";
import { file } from "../parts.js";

export const chest = {
  name: "chest",
  title: "Treasure chest",
  use: "Downloaded",
  action: "A file drops in and the lid snaps shut.",
  yaw: -0.45,
  length: 3,
  hold: 0.95,
  make(root, light) {
    const all = group(root),
      oak = wood("#e0914c"),
      inner = matte("#7a4526"),
      gold = metal("#ffbe3d", 0.28, 0.5),
      W = 1.6,
      H = 0.7,
      D = 1.04,
      k = 0.09;
    for (const g of [-1, 1]) {
      add(all, box(W, H, k, 0.03), oak, 0, H / 2, (g * (D - k)) / 2);
      add(all, box(k, H, D, 0.03), oak, (g * (W - k)) / 2, H / 2);
      add(all, box(W - k * 2, H - 0.1, 0.01, 0.004), inner, 0, H / 2, g * (D / 2 - k - 0.004));
      add(all, box(0.01, H - 0.1, D - k * 2, 0.004), inner, g * (W / 2 - k - 0.004), H / 2);
    }
    add(all, box(W - 0.06, 0.08, D - 0.06, 0.02), oak, 0, 0.05);
    const floor = matte("#7a4526");
    add(all, box(W - k * 2, 0.02, D - k * 2, 0.005), floor, 0, 0.1);
    const R = D / 2,
      bow = (r, from = 0, to = 1) =>
        Array.from({ length: 25 }, (_, i) => {
          const a = Math.PI * (from + ((to - from) * i) / 24);
          return [Math.cos(a) * r, Math.sin(a) * r * 0.84];
        });
    // The lid is a curved shell with two ends, so it's hollow when it opens.
    const lid = group(all, 0, H, -R),
      top = group(lid, 0, 0, R);
    add(top, plate([...bow(R), ...bow(R - k, 1, 0)], W - 0.04, { bevel: 0.012 }), oak).ry =
      Math.PI / 2;
    for (const g of [-1, 1])
      add(top, plate(bow(R - 0.004), k, { bevel: 0.02 }), oak, (g * (W - k)) / 2).ry = Math.PI / 2;
    for (const x of [-0.56, 0.56]) {
      add(
        top,
        plate([...bow(R + 0.025), ...bow(R - 0.02, 1, 0)], 0.15, { bevel: 0.012 }),
        gold,
        x,
      ).ry = Math.PI / 2;
      for (const g of [-1, 1])
        add(all, box(0.15, H + 0.02, 0.03, 0.012), gold, x, H / 2, g * (D / 2 + 0.008));
    }
    for (const g of [-1, 1]) {
      add(all, box(W + 0.03, 0.08, 0.03, 0.012), gold, 0, H - 0.04, g * (D / 2 + 0.008));
      add(all, box(0.03, 0.08, D + 0.03, 0.012), gold, g * (W / 2 + 0.004), H - 0.04);
    }
    const lock = group(top, 0, 0.02, R + 0.02);
    add(lock, box(0.25, 0.28, 0.07, 0.05), gold, 0, -0.03);
    add(lock, ball(0.042), matte("#4a2c16"), 0, 0, 0.03).sz = 0.35;
    add(lock, box(0.036, 0.1, 0.02, 0.008), matte("#4a2c16"), 0, -0.06, 0.034);
    const doc = file(root, "#4a9bff");
    root.sx = root.sy = root.sz = 0.97;
    return (t) => {
      const rest = t < 0,
        open = spring(t, 0.1, 13, 6.5) * (1 - clamp((t - 1.5) / 0.24) ** 2),
        f = clamp((t - 0.72) / 0.42),
        drop = f * f,
        glow = Math.exp(-Math.max(0, t - 1.14) * 3) * (t > 1.14 ? 1 : 0);
      lid.rx = -1.9 * open;
      doc.show = t > 0.3 && t < 1.74;
      const s = spring(t, 0.32, 14, 7);
      doc.sx = doc.sy = doc.sz = Math.max(0.001, s * 0.98);
      doc.y = 1.62 - drop * 1.49;
      doc.z = 0.02;
      doc.rz = Math.sin(clamp((t - 0.32) / 0.8) * Math.PI) * 0.12;
      doc.ry = 0.15;
      floor.glow = [glow * 0.9, glow * 0.55, glow * 0.15];
      light.at = [0, 0.9, 0.2];
      light.power = glow * 0.55;
      light.c = [1, 0.75, 0.35];
      squash(all, -wobble(t, 1.14, 24, 9) * 0.07 - wobble(t, 1.74, 28, 9) * 0.08);
      all.rz = wobble(t, 1.74, 24, 8) * 0.015;
    };
  },
  sound(s) {
    s.hiss(500, 0.2, 0.05, 0.1, 1100, 0.05);
    s.tone(260, 420, 0.14, 0.06, 0.1, "triangle", 0.02);
    s.tone(700, 260, 0.4, 0.04, 0.74, "sine", 0.1);
    s.tone(150, 80, 0.1, 0.16, 1.14, "triangle");
    [988, 1319, 1568].forEach((f, i) => s.tone(f, f, 0.3, 0.045, 1.16 + i * 0.07));
    s.tone(180, 75, 0.13, 0.24, 1.74, "triangle");
    s.tone(1300, 600, 0.04, 0.07, 1.78, "square");
  },
};
