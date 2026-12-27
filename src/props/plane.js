import { add, group, mesh, ball, paint, clamp, ease, wobble, squash } from "../engine.js";
import { curve } from "../parts.js";

// A folded sheet: flat corners with a little thickness.
const sheet = (pts, k = 0.017) => {
  const [a, b, c] = pts,
    u = b.map((v, i) => v - a[i]),
    v = c.map((q, i) => q - a[i]),
    m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
    l = Math.hypot(...m),
    n = m.map((x) => x / l),
    p = [],
    q = [],
    t = [];
  for (const g of [1, -1]) {
    const s = p.length / 3;
    for (const e of pts) {
      p.push(...e.map((x, i) => x + n[i] * k * g));
      q.push(...n.map((x) => x * g));
    }
    for (let i = 2; i < pts.length; i++) t.push(s, s + i - 1, s + i);
  }
  return mesh(p, q, t);
};
// The way out goes once around, then off into the distance. The way back comes in from behind, on the left.
const trip = (pts) => {
  const at = curve(pts, 16);
  let was = 0;
  return at.map((p, i) => {
    const a = at[Math.max(0, i - 1)],
      b = at[Math.min(at.length - 1, i + 1)];
    let r = Math.atan2(
      b[1] - a[1],
      Math.hypot(b[0] - a[0], (b[2] - a[2]) * 0.6) * Math.sign(b[0] - a[0] || 1),
    );
    while (r - was > Math.PI) r -= Math.PI * 2;
    while (was - r > Math.PI) r += Math.PI * 2;
    was = r;
    return [...p, r];
  });
};
const LOW = 0.56,
  out = trip([
    [-0.32, LOW, 0],
    [0.35, 0.6, 0],
    [0.92, 1.12, 0],
    [0.55, 1.86, 0],
    [-0.2, 1.84, 0],
    [-0.55, 1.25, 0],
    [-0.05, 0.8, 0],
    [0.75, 1.02, -0.4],
    [1.75, 1.75, -2],
    [3, 2.7, -4.6],
  ]),
  home = trip([
    [-3.1, 2.7, -4.4],
    [-1.9, 1.85, -2.2],
    [-0.95, 1.05, -0.7],
    [-0.35, 0.66, -0.1],
    [0, LOW, 0],
  ]);
const spot = (path, k) => {
  const q = clamp(k) * (path.length - 1),
    i = Math.min(path.length - 2, Math.floor(q));
  return path[i].map((v, j) => v + (path[i + 1][j] - v) * (q - i));
};
export const plane = {
  name: "plane",
  title: "Paper plane",
  use: "Sent",
  action: "Loops once and flies off with your message.",
  yaw: -0.5,
  length: 3.5,
  hold: 0.86,
  make(root) {
    const fly = group(root),
      all = group(fly),
      top = paint("#4b9cf5", 0.55),
      light = paint("#a9d3ff", 0.55),
      keel = paint("#2b6fd0", 0.6),
      stripe = paint("#ff5a36", 0.55),
      nose = [1.12, 0, 0];
    for (const g of [1, -1]) {
      const tip = [-0.8, 0.27, 0.92 * g],
        root1 = [-0.92, 0.05, 0.15 * g],
        along = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
      add(all, sheet([nose, tip, root1]), top);
      add(
        all,
        sheet(
          [nose, along(tip, root1, 0.74), root1].map((p) => [p[0], p[1] + 0.026, p[2]]),
          0.01,
        ),
        light,
      );
      add(
        all,
        sheet(
          [tip, along(tip, nose, 0.13), along(root1, nose, 0.13), root1].map((p) => [
            p[0],
            p[1] + 0.022,
            p[2],
          ]),
          0.012,
        ),
        stripe,
      );
      add(all, sheet([nose, root1, [-0.86, 0.1, 0.012 * g]]), light);
      add(all, sheet([nose, root1, [-0.7, -0.46, 0]]), keel);
    }
    const dust = Array.from({ length: 22 }, (_, i) => {
        const k = 0.06 + (i / 22) * 0.7,
          o = add(root, ball(0.045), paint("#8fb4e8", 0.6));
        o.k = k;
        [o.x, o.y, o.z] = spot(out, k);
        o.noShadow = true;
        return o;
      }),
      going = (t) => clamp((t - 0.3) / 1.42) ** 1.18;
    all.sx = all.sy = all.sz = 1.05;
    return (t) => {
      const wind = ease(t, 0, 0.24) * (1 - ease(t, 0.28, 0.42)),
        k = going(t),
        b = 1 - (1 - clamp((t - 2) / 0.95)) ** 2,
        back = t >= 1.9;
      let [x, y, z, r] = back ? spot(home, b) : spot(out, k);
      if (t < 0.3) x = -0.32 * ease(t, 0, 0.24);
      if (t < 0) [x, y, z] = [0, LOW, 0];
      fly.show = t < 1.72 || t >= 2;
      const small = back ? ease(b, 0, 0.3) : 1 - ease(k, 0.86, 1);
      fly.sx = fly.sy = fly.sz = Math.max(0.001, small);
      fly.x = x;
      fly.y = y - wind * 0.03;
      fly.z = z;
      const sit = t < 0.3 ? 1 : back ? ease(t, 2.6, 2.95) : 1 - ease(t, 0.3, 0.5);
      fly.rz = r * (1 - sit) + 0.15 * sit + wind * 0.16 + wobble(t, 2.92, 16, 6) * 0.07;
      const bank = back
        ? (1 - ease(b, 0.5, 1)) * -0.4
        : Math.sin(clamp(k / 0.72) * Math.PI) * -0.55;
      all.rx = 0.5 + (t < 0 ? 0 : bank);
      all.sy = 1.05 * (1 + wobble(t, 0.3, 22, 6) * 0.14 - wobble(t, 2.92, 24, 8) * 0.1);
      dust.forEach((o) => {
        const age = k - o.k,
          s = t < 0.3 || back ? 0 : ease(age, 0.02, 0.07);
        const fade = 1 - ease(t, 0.3 + o.k ** 0.847 * 1.42 + 0.5, 0.3 + o.k ** 0.847 * 1.42 + 0.85);
        const q = (t >= 0.3 && age > 0 ? ease(age, 0.06, 0.12) : 0) * fade;
        o.show = q > 0.02;
        o.sx = o.sy = o.sz = Math.max(0.001, q);
      });
    };
  },
  sound(s) {
    s.hiss(2400, 0.12, 0.05, 0.04, 3400, 0.03);
    s.hiss(500, 0.62, 0.1, 0.26, 1500, 0.24);
    s.hiss(1500, 0.55, 0.07, 0.72, 700, 0.22);
    s.hiss(700, 0.75, 0.1, 1.08, 3000, 0.3);
    s.tone(660, 1320, 0.4, 0.025, 1.15, "sine", 0.2);
    s.hiss(1900, 0.8, 0.05, 2, 700, 0.4);
    s.tone(230, 140, 0.06, 0.09, 2.92, "triangle");
    s.hiss(1400, 0.07, 0.05, 2.92, 900);
  },
};
