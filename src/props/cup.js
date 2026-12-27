import {
  add,
  group,
  lathe,
  tube,
  ball,
  cyl,
  plate,
  paint,
  card,
  smoke,
  clamp,
  ease,
  wobble,
  squash,
} from "../engine.js";

// When the tea moves: the biscuit goes in, comes out, and drips twice.
const rings = [1.06, 1.5, 2.2, 2.68, 2.98],
  drips = [2.42, 2.72],
  land = 3.6;
export const cup = {
  name: "cup",
  title: "Tea and a biscuit",
  use: "Take a break",
  action: "The biscuit takes a long, slow dip.",
  yaw: -0.3,
  length: 4.3,
  hold: 1.7,
  make(root) {
    const base = group(root, -0.1),
      teal = paint("#25a89f"),
      cream = paint("#fff4e0"),
      tea = paint("#a34c18", 0.4),
      biscuit = card("#cf8440"),
      chip = paint("#5a3420", 0.5),
      wisps = [0, 1, 2, 3, 4, 5, 6, 7].map(() => smoke("#efebe4"));
    add(
      base,
      lathe([
        [0, 0],
        [0.55, 0, 0.04],
        [1.12, 0.13, 0.06],
        [1.1, 0.19, 0.03],
        [0.6, 0.07, 0.04],
        [0, 0.06],
      ]),
      cream,
    );
    add(
      base,
      lathe([
        [1.03, 0.165],
        [1.105, 0.18, 0.02],
        [1.12, 0.15, 0.02],
      ]),
      teal,
    );
    const mug = group(base, -0.1, 0.07);
    add(
      mug,
      lathe([
        [0, 0],
        [0.42, 0, 0.1],
        [0.7, 0.38, 0.36],
        [0.76, 0.9, 0.02],
        [0.755, 0.95, 0.03],
        [0.69, 0.95, 0.03],
        [0.66, 0.5, 0.3],
        [0, 0.3],
      ]),
      teal,
    );
    add(
      mug,
      lathe([
        [0.7, 0.5],
        [0.742, 0.5, 0.01],
        [0.758, 0.66, 0.01],
        [0.7, 0.66],
      ]),
      cream,
    );
    add(
      mug,
      lathe([
        [0.67, 0.8],
        [0.695, 0.945, 0.01],
        [0.67, 0.92],
      ]),
      cream,
    );
    add(
      mug,
      lathe([
        [0, 0.865],
        [0.71, 0.86],
      ]),
      tea,
    );
    const ripples = [0, 1].map(() => {
      const o = add(
        mug,
        lathe([
          [0.24, 0],
          [0.27, 0.01, 0.006],
          [0.3, 0],
        ]),
        paint("#d98a4e", 0.3),
        0,
        0.866,
      );
      o.noShadow = true;
      return o;
    });
    const loop = [];
    for (let i = 0; i <= 22; i++) {
      const a = (i / 22 - 0.5) * 3.3;
      loop.push([-0.68 - Math.cos(a) * 0.32, 0.52 + Math.sin(a) * 0.27, 0]);
    }
    add(mug, tube(loop, 0.085, 18), teal);
    const bite = group(root),
      disc = group(bite);
    add(disc, cyl(0.33, 0.33, 0.13, 0.05), biscuit).rx = Math.PI / 2;
    for (const [x, y] of [
      [-0.13, 0.1],
      [0.09, 0.15],
      [0.16, -0.06],
      [-0.03, -0.05],
      [-0.17, -0.12],
      [0.06, -0.2],
    ])
      for (const z of [-1, 1]) add(disc, ball(0.055, 0.8), chip, x, y, z * 0.045);
    const soaked = card("#7c5434"),
      dry = card("#cf8440"),
      damp = card("#cf8440");
    // The half that was in the tea stays darker for a while.
    const wet = add(
      disc,
      plate(
        [
          ...Array.from({ length: 25 }, (_, i) => {
            const a = Math.PI * (1.02 + (i / 24) * 0.96);
            return [Math.cos(a) * 0.334, Math.sin(a) * 0.334];
          }),
          [0.17, 0.01, 0.1],
          [0, -0.03, 0.1],
          [-0.17, 0.015, 0.1],
        ],
        0.136,
        { bevel: 0.05 },
      ),
      damp,
    );
    wet.rz = -0.12;
    const drops = drips.map(() => {
      const o = add(root, ball(0.045), tea);
      o.noShadow = true;
      return o;
    });
    const puffs = wisps.map((m, i) => add(base, ball(0.17 + (i % 3) * 0.035), m));
    // Where the biscuit is, and when. It rests against the cup.
    const home = [0.42, 0.47, 0.82],
      over = [-0.2, 1.66, 0.12],
      keys = [
        [0, home],
        [0.12, home],
        [0.72, over],
        [1.5, [-0.2, 0.97, 0.12]],
        [1.84, [-0.2, 0.97, 0.12]],
        [2.42, [-0.2, 1.6, 0.12]],
        [3, over],
        [land, home],
      ];
    return (t) => {
      let i = keys.findIndex(([a]) => t < a) - 1,
        at = home;
      if (t >= 0 && i >= 0) {
        const [a, p] = keys[i],
          [b, q] = keys[i + 1];
        let f = clamp((t - a) / (b - a));
        if (i === 2) f = 1 - (1 - f) ** 1.7;
        f = ease(f, 0, 1);
        const side = i === 1 ? clamp(f * 1.7 - 0.7) : i === 6 ? clamp(f * 1.8) : f;
        at = p.map((v, j) => v + (q[j] - v) * (j === 1 ? f : side));
        if (i === 1 || i === 6) at[1] += Math.sin(f * Math.PI) * 0.42;
      }
      // In the tea it sways a little, like something held between two fingers.
      const fly = ease(t, 0.12, 0.72) * (1 - ease(t, 3, land)),
        soak = ease(t, 1.1, 1.5) * (1 - ease(t, 1.8, 2.2)),
        crouch = ease(t, 0, 0.1) * (1 - ease(t, 0.12, 0.24));
      bite.x = at[0] + Math.sin((t - 1.1) * 7) * 0.03 * soak;
      bite.y = at[1] - crouch * 0.03 + Math.max(0, wobble(t, land, 15, 9)) * 0.06;
      bite.z = at[2];
      bite.rx = -0.3 * (1 - fly);
      bite.ry =
        Math.sin(ease(t, 0.12, 1.1) * Math.PI) * 0.5 - Math.sin(ease(t, 2.9, land) * Math.PI) * 0.4;
      disc.rz = 0.3 - 0.18 * fly + Math.sin((t - 1.1) * 7) * 0.05 * soak;
      squash(bite, -crouch * 0.08 - wobble(t, land, 26, 9) * 0.08);
      const w = ease(t, 1.3, 1.5) * (1 - ease(t, 3.55, 4.2));
      wet.show = w > 0;
      damp.c = dry.c.map((v, j) => v + (soaked.c[j] - v) * w);
      squash(mug, -wobble(t, land, 28, 10) * 0.02);
      ripples.forEach((o, i) => {
        const from = rings.findLast((a, j) => j % 2 === i && t >= a),
          k = (t - from) / 0.85;
        o.show = k >= 0 && k < 1;
        const drop = from > 2.5 ? 0.5 : 1;
        o.sx = o.sz = 0.4 + drop * 0.5 + ((1 - (1 - clamp(k)) ** 2) * 1.2 * (drop + 0.5)) / 1.5;
        o.sy = Math.max(0.001, 1 - clamp(k));
      });
      drops.forEach((o, i) => {
        const k = t - drips[i],
          fall = clamp((k - 0.12) / 0.14);
        o.show = k > 0 && fall < 1;
        o.x = at[0] + (i ? 0.05 : -0.03);
        o.z = at[2] + 0.04;
        const low = at[1] - 0.34;
        o.y = low + (0.94 - low) * fall * fall;
        o.sx = o.sz = ease(k, 0, 0.1);
        o.sy = o.sx * (1 + fall * 0.5);
      });
      puffs.forEach((p, i) => {
        const k = (t - 0.9 - i * 0.24) / 1.5;
        p.show = k > 0 && k < 1;
        p.x = -0.12 + Math.sin(k * 4.4 + i * 0.35) * 0.15;
        p.y = 1.1 + k * 1.1;
        p.sx = p.sz = Math.max(0.001, 0.5 + k * 0.8);
        p.sy = p.sx * 1.35;
        wisps[i].q[3] = 0.17 * Math.sin(clamp(k) * Math.PI);
      });
    };
  },
  sound(s) {
    s.tone(300, 440, 0.12, 0.04, 0.13, "sine", 0.03);
    s.tone(300, 210, 0.3, 0.09, 1.06, "sine", 0.06);
    s.hiss(700, 0.4, 0.03, 1.05, 420, 0.12);
    s.tone(380, 560, 0.1, 0.035, 1.36, "sine", 0.02);
    s.tone(460, 660, 0.09, 0.03, 1.58, "sine", 0.02);
    s.hiss(900, 0.4, 0.022, 2.05, 1700, 0.15);
    for (const [a, k] of [
      [2.68, 1],
      [2.98, 1.2],
    ])
      s.tone(720 * k, 1450 * k, 0.08, 0.08, a, "sine", 0.008);
    s.tone(1720, 1700, 0.3, 0.05, land);
    s.tone(2790, 2770, 0.18, 0.025, land);
  },
};
