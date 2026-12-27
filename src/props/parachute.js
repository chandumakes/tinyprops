import {
  add,
  group,
  box,
  tube,
  mesh,
  paint,
  wood,
  matte,
  ease,
  wobble,
  squash,
} from "../engine.js";

// One panel of the canopy: it bulges between its two seams.
const panel = (from, to, r, h) => {
  const p = [],
    n = [],
    t = [],
    U = 10,
    V = 14;
  for (let i = 0; i <= V; i++)
    for (let j = 0; j <= U; j++) {
      const v = ((i / V) * Math.PI) / 2,
        u = j / U,
        a = from + (to - from) * u,
        q = 1 + Math.sin(u * Math.PI) * 0.07 * Math.cos(v) ** 0.5;
      p.push(
        Math.cos(a) * Math.cos(v) ** 0.8 * r * q,
        Math.sin(v) * h - Math.cos(v) * 0.07 * (1 - Math.sin(u * Math.PI)),
        Math.sin(a) * Math.cos(v) ** 0.8 * r * q,
      );
      const b = a + (u - 0.5) * 0.35,
        m = [Math.cos(b) * Math.cos(v), (Math.sin(v) * r) / h, Math.sin(b) * Math.cos(v)],
        l = Math.hypot(...m);
      n.push(...m.map((x) => x / l));
      if (i < V && j < U) {
        const k = i * (U + 1) + j;
        t.push(k, k + 1, k + U + 2, k, k + U + 2, k + U + 1);
      }
    }
  return mesh(p, n, t);
};
export const parachute = {
  name: "parachute",
  title: "Parachute",
  use: "Delivered",
  action: "Floats down and lands with a bump.",
  yaw: 0.35,
  length: 3.5,
  hold: 1.5,
  make(root) {
    const all = group(root),
      crate = group(all),
      top = group(all, 0, 0.56),
      pine = wood("#f0bd7e"),
      edge = wood("#d99a58"),
      red = paint("#ff6a3d", 0.5),
      cream = paint("#fff6e6", 0.5),
      S = 0.6;
    add(crate, box(S, S, S, 0.03), pine, 0, S / 2);
    for (const g of [-1, 1])
      for (const y of [0.06, S - 0.06]) {
        add(crate, box(S + 0.06, 0.11, 0.05, 0.015), edge, 0, y, (g * S) / 2);
        add(crate, box(0.05, 0.11, S + 0.06, 0.015), edge, (g * S) / 2, y);
      }
    for (const g of [-1, 1])
      for (const f of [-1, 1])
        add(crate, box(0.1, S, 0.1, 0.02), edge, g * (S / 2 - 0.02), S / 2, f * (S / 2 - 0.02));
    const N = 8,
      R = 0.92,
      chute = group(top, 0, 0.56);
    for (let i = 0; i < N; i++) {
      const a = ((i + 0.5) / N) * Math.PI * 2;
      add(chute, panel(a, a + (Math.PI * 2) / N, R, 0.64), i % 2 ? cream : red);
      add(
        top,
        tube(
          [
            [Math.cos(a) * 0.05, 0.02, Math.sin(a) * 0.05],
            [Math.cos(a) * R * 0.97, 0.5, Math.sin(a) * R * 0.97],
          ],
          0.013,
          6,
        ),
        matte("#8d857b"),
      ).noShadow = true;
    }
    root.sx = root.sy = root.sz = 0.98;
    return (t) => {
      // Whisked up out of sight, then it drifts back down.
      const rest = t < 0,
        gone = ease(t, 0, 0.26),
        fall = t < 0.5 ? 0 : Math.min(1, (t - 0.5) / 1.75),
        high = rest ? 0 : t < 0.5 ? gone : 1 - (fall * 0.75 + fall * fall * 0.25),
        size = rest ? 1 : t < 0.5 ? 1 - gone : ease(t, 0.5, 0.8),
        land = 2.25,
        sway =
          rest || t > 3
            ? 0
            : Math.sin((t - 0.5) * 4.2) * 0.2 * ease(t, 0.5, 0.9) * (1 - ease(t, 1.7, land));
      all.y = high * 1.05;
      all.sx = all.sy = all.sz = Math.max(0.001, size);
      all.rz = sway;
      all.x = -sway * 0.9;
      crate.rz = -sway * 0.5 + wobble(t, land, 18, 7) * 0.05;
      squash(crate, -wobble(t, land, 26, 9) * 0.14);
      // Without the weight the canopy sinks a little, then fills again.
      const calm = 1 - ease(t, 2.9, 3.45),
        sag = Math.max(0, wobble(t, land, 5.2, 2.6)) * calm;
      top.y = 0.56 - sag * 0.16;
      chute.sy = 1 - sag * 0.34;
      chute.sx = chute.sz = 1 + sag * 0.1;
      top.rz = wobble(t, land, 6, 3) * 0.09 * calm;
    };
  },
  sound(s) {
    s.hiss(900, 0.3, 0.05, 0.02, 2600, 0.1);
    s.hiss(420, 1.6, 0.035, 0.55, 260, 0.5);
    s.tone(520, 240, 1.5, 0.03, 0.65, "sine", 0.3);
    s.tone(140, 62, 0.16, 0.22, 2.25, "triangle");
    s.hiss(700, 0.12, 0.07, 2.25, 300);
    s.hiss(500, 0.5, 0.02, 2.4, 260, 0.15);
  },
};
