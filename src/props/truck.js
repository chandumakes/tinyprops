import {
  add,
  group,
  box,
  cyl,
  ball,
  paint,
  card,
  glow,
  rubber,
  smoke,
  clamp,
  ease,
  wobble,
  squash,
} from "../engine.js";

export const truck = {
  name: "truck",
  title: "Delivery truck",
  use: "Shipped",
  action: "Two toots, and it’s off with the parcels.",
  yaw: -0.62,
  length: 4.1,
  hold: 0.98,
  make(root) {
    const all = group(root),
      body = group(all),
      coral = paint("#ff6a45"),
      deep = paint("#e04d2c"),
      cream = paint("#fff4e0"),
      black = rubber("#2f3137"),
      pane = paint("#23345c", 0.1),
      kraft = card("#d9a066"),
      mats = [0, 1, 2, 3, 4, 5, 6, 7].map(() => smoke("#d8d2c8"));
    add(body, box(2.02, 0.16, 0.84, 0.05), black, 0, 0.36);
    add(body, box(1.26, 0.1, 1.02, 0.035), cream, -0.42, 0.5);
    for (const z of [-0.49, 0.49]) add(body, box(1.26, 0.3, 0.07, 0.03), cream, -0.42, 0.66, z);
    add(body, box(0.07, 0.3, 1.02, 0.03), cream, -1.03, 0.66);
    // A round, friendly cab.
    add(body, box(0.86, 0.56, 1.02, 0.16), coral, 0.66, 0.62);
    add(body, box(0.66, 0.62, 0.94, 0.19), coral, 0.54, 1.06);
    add(body, box(0.06, 0.32, 0.7, 0.028), pane, 0.865, 1.1);
    for (const z of [-0.462, 0.462]) add(body, box(0.36, 0.3, 0.04, 0.018), pane, 0.56, 1.1, z);
    add(body, box(0.1, 0.14, 1, 0.05), black, 1.07, 0.4);
    add(body, box(0.04, 0.13, 0.36, 0.018), deep, 1.09, 0.62);
    const lights = glow("#ffe08a", 0.35);
    for (const z of [-0.34, 0.34]) {
      const l = add(body, cyl(0.095, 0.095, 0.07, 0.025), lights, 1.085, 0.64, z);
      l.rz = Math.PI / 2;
    }
    for (const x of [-0.6, 0.64])
      for (const z of [-1, 1])
        add(body, box(0.7, 0.1, 0.16, 0.045), x > 0 ? deep : cream, x, 0.6, z * 0.46);
    const load = [
      [-0.62, 0.84, -0.08, 0.62, 0.56, 0.66, 0.06],
      [-0.16, 0.74, 0.1, 0.36, 0.38, 0.52, -0.1],
      [-0.58, 1.29, -0.04, 0.42, 0.34, 0.44, -0.22],
    ].map(([x, y, z, w, h, d, r]) => {
      const g = group(body, x, y, z);
      g.ry = r;
      g.home = y;
      add(g, box(w, h, d, 0.035), kraft);
      add(g, box(w + 0.012, h + 0.012, 0.1, 0.01), paint("#2aa6a0"));
      return g;
    });
    const wheels = [];
    for (const x of [-0.6, 0.64])
      for (const z of [-0.46, 0.46]) {
        const w = group(all, x, 0.3, z);
        add(w, cyl(0.3, 0.3, 0.24, 0.08), black).rx = Math.PI / 2;
        add(w, cyl(0.15, 0.15, 0.27, 0.04), cream).rx = Math.PI / 2;
        for (let i = 0; i < 5; i++)
          add(
            w,
            cyl(0.026, 0.026, 0.285, 0.006),
            black,
            Math.cos(i * 1.257) * 0.09,
            Math.sin(i * 1.257) * 0.09,
          ).rx = Math.PI / 2;
        wheels.push(w);
      }
    const puffs = mats.map((m, i) => add(root, ball(0.17 + (i % 3) * 0.04), m));
    root.sx = root.sy = root.sz = 0.95;
    return (t) => {
      // Rears back, sets off out of the frame, then comes home from the other side for the next load.
      const back = ease(t, 0.5, 0.9) * (1 - ease(t, 0.98, 1.14)),
        out = clamp((t - 0.98) / 0.82) ** 2.1,
        home = 1 - (1 - clamp((t - 2.15) / 1)) ** 2.6,
        away = t >= 2.05 && t < 2.15,
        left = t >= 2.05;
      all.show = t < 1.82 || t >= 2.15;
      const x = t < 0 ? 0 : left ? (home - 1) * 2.4 : out * 2.5 - back * 0.22;
      all.x = x;
      const far = left ? ease(home, 0.05, 0.7) : 1 - ease(out, 0.12, 0.8);
      all.sx = all.sy = all.sz = Math.max(0.001, far);
      wheels.forEach((w) => (w.rz = t < 0 ? 0 : left ? (1 - home) * 9 : -out * 8.4 + back * 0.7));
      const rev = t < 0 ? 0 : ease(t, 0, 0.14) * (1 - ease(t, 3.2, 3.4)),
        stop = wobble(t, 2.98, 11, 4.5);
      body.y = Math.abs(Math.sin(t * 21)) * 0.022 * rev + wobble(t, 0.02, 24, 7) * 0.02;
      body.rz =
        t < 0
          ? 0
          : back * -0.05 + ease(t, 0.98, 1.12) * (1 - ease(t, 1.3, 1.7)) * 0.11 - stop * 0.1;
      load.forEach((g, i) => {
        g.y =
          g.home +
          rev * Math.abs(Math.sin(t * 21 - 0.7 - i * 0.5)) * (0.012 + (i === 2) * 0.022) +
          Math.max(0, stop) * (0.04 + (i === 2) * 0.1);
        g.rz = body.rz * -0.5 * (i === 2 ? 1.4 : 0.5);
      });
      squash(body, -wobble(t, 0.02, 26, 7) * 0.05);
      puffs.forEach((p, i) => {
        const born = i < 3 ? 0.14 + i * 0.2 : 0.96 + (i - 3) * 0.09,
          k = (t - born) / 0.8;
        p.show = k > 0 && k < 1;
        p.x = -1.15 + (i < 3 ? 0 : (i - 3) * 0.24) - k * 0.5;
        p.y = 0.22 + k * 0.42;
        p.z = Math.sin(i * 2.4) * 0.22;
        p.sx = p.sy = p.sz = Math.max(0.001, 0.45 + k * 1.1);
        mats[i].q[3] = 0.42 * (1 - clamp(k));
      });
    };
  },
  sound(s) {
    const putt = (a, k, v) => {
      s.tone(120 * k, 62 * k, 0.075, v, a, "triangle", 0.006);
      s.hiss(260 * k, 0.05, v * 0.45, a, 160, 0.006);
    };
    for (let i = 0; i < 9; i++) putt(0.04 + i * 0.1, 0.8 + i * 0.03, 0.1);
    let a = 0.98;
    for (let i = 0; i < 14; i++) {
      putt(a, 1.1 + i * 0.06, 0.13 * (1 - i / 15));
      a += 0.078 - i * 0.0022;
    }
    for (const h of [0.42, 0.62]) {
      s.tone(494, 490, 0.13, 0.07, h, "triangle", 0.012);
      s.tone(622, 618, 0.13, 0.06, h, "triangle", 0.012);
    }
    s.hiss(500, 0.7, 0.06, 1, 1500, 0.3);
    for (let i = 0; i < 8; i++) putt(2.3 + i * 0.095, 1.25 - i * 0.06, 0.05 + i * 0.006);
    s.tone(180, 90, 0.09, 0.1, 3, "triangle");
    s.hiss(1500, 0.18, 0.05, 3.08, 3200, 0.05);
  },
};
