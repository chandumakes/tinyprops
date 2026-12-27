import { add, group, box, plate, tube, paint, ease, spring, wobble, squash } from "../engine.js";

export const gift = {
  name: "gift",
  title: "Gift",
  use: "Reward",
  action: "The lid pops and a star jumps out.",
  yaw: 0.5,
  length: 3.35,
  hold: 1,
  make(root) {
    const all = group(root),
      violet = paint("#7560d0"),
      gold = paint("#eeb03a"),
      W = 1.3,
      H = 0.92;
    for (const g of [-1, 1]) {
      add(all, box(W, H, 0.07, 0.03), violet, 0, H / 2, g * (W / 2 - 0.035));
      add(all, box(0.07, H, W, 0.03), violet, g * (W / 2 - 0.035), H / 2);
      add(all, box(0.24, H, 0.02, 0.008), gold, 0, H / 2 + 0.003, g * (W / 2 + 0.004));
      add(all, box(0.02, H, 0.24, 0.008), gold, g * (W / 2 + 0.004), H / 2 + 0.003);
    }
    add(all, box(W - 0.04, 0.06, W - 0.04, 0.02), violet, 0, 0.04);
    const lid = group(all, 0, H);
    add(lid, box(W + 0.14, 0.26, W + 0.14, 0.06), violet, 0, 0.06);
    add(lid, box(0.25, 0.275, W + 0.155, 0.06), gold, 0, 0.062);
    add(lid, box(W + 0.155, 0.275, 0.25, 0.06), gold, 0, 0.062);
    for (const g of [-1, 1]) {
      const loop = [];
      for (let i = 0; i <= 26; i++) {
        const a = (i / 26) * Math.PI * 2;
        loop.push([
          g * (0.24 - Math.cos(a) * 0.24),
          0.24 + Math.sin(a) * 0.13 + (1 - Math.cos(a)) * 0.08,
          0,
        ]);
      }
      add(lid, tube(loop, 0.055, 14), gold);
    }
    add(lid, box(0.17, 0.15, 0.17, 0.06), gold, 0, 0.25);
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2,
        q = i % 2 ? 0.23 : 0.46;
      pts.push([Math.cos(a) * q, Math.sin(a) * q, i % 2 ? 0.03 : 0.07]);
    }
    const star = add(all, plate(pts, 0.18, { bevel: 0.06 }), paint("#f6b92c", 0.3));
    return (t) => {
      const out = spring(t, 0.16, 11, 5),
        back = ease(t, 2.15, 2.5),
        k = t < 0.16 ? 0 : out * (1 - back);
      lid.y = H + k * 0.5 + wobble(t, 0.02, 40, 14) * 0.03;
      lid.x = k * 0.72;
      lid.rz = -k * 0.85;
      star.show = t > 0.16 && t < 2.45;
      const u = spring(t, 0.2, 9, 4) * (1 - ease(t, 2, 2.4));
      star.y = 0.4 + u * 1.35;
      star.x = -u * 0.12;
      star.ry = t * 5.2;
      star.sx = star.sy = star.sz = Math.max(0.001, 0.55 + 0.5 * Math.min(1, u));
      squash(all, wobble(t, 0.14, 26, 7) * 0.07 - wobble(t, 2.48, 28, 9) * 0.06);
    };
  },
  sound(s) {
    s.tone(220, 520, 0.12, 0.16, 0.14, "triangle");
    [784, 988, 1175, 1568].forEach((f, i) => s.tone(f, f, 0.4, 0.06, 0.24 + i * 0.08));
    s.tone(170, 85, 0.1, 0.18, 2.47, "triangle");
  },
};
