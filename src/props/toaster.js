import {
  add,
  group,
  box,
  cyl,
  plate,
  tube,
  pit,
  hollow,
  paint,
  matte,
  steel,
  chrome,
  ink,
  ease,
  toss,
  wobble,
  squash,
} from "../engine.js";

export const toaster = {
  name: "toaster",
  title: "Toaster",
  use: "Saved",
  action: "Drops the bread, glows, then pops it up.",
  yaw: -0.5,
  length: 3,
  hold: 1.68,
  make(root) {
    const body = group(root),
      low = group(body, 0, 0.8),
      crust = matte("#b56c3c"),
      inner = matte("#f0cb9a"),
      red = paint("#e6483f");
    add(low, box(2.05, 1.2, 1.12, 0.36, 10), red, 0, 0.02);
    add(low, box(1.94, 0.17, 1.04, 0.07), steel, 0, -0.6);
    // Two deep slots with glowing wires inside, each in a raised steel frame.
    add(low, box(1.54, 0.05, 0.8, 0.022), steel, 0, 0.612);
    const heat = [0.18, -0.18].map((z) => {
      const m = hollow("#6b635c", 0.6, 0.115, 0.5),
        hole = add(low, pit(0.6, 0.115), m, 0, 0.646, z);
      hole.noShadow = true;
      return m;
    });
    for (const x of [-0.72, 0.72])
      for (const z of [-0.34, 0.34]) add(low, cyl(0.1, 0.08, 0.12, 0.03), ink, x, -0.74, z);
    add(low, box(0.03, 0.72, 0.1, 0.015), ink, 1.022, 0.02);
    const lever = add(low, box(0.26, 0.13, 0.36, 0.06), steel, 1.14, 0.24);
    const dial = add(low, cyl(0.17, 0.19, 0.1, 0.03), steel, 0.58, -0.18, 0.58);
    dial.rx = Math.PI / 2;
    add(dial, box(0.035, 0.03, 0.15, 0.01), ink, 0, 0.055, 0.04);
    const bread = (k) => [
      [-0.5 * k, -0.45 * k, 0.06],
      [0.5 * k, -0.45 * k, 0.06],
      [0.5 * k, 0.1 * k, 0.05],
      [0.61 * k, 0.17 * k, 0.12],
      [0.61 * k, 0.5 * k, 0.24],
      [-0.61 * k, 0.5 * k, 0.24],
      [-0.61 * k, 0.17 * k, 0.12],
      [-0.5 * k, 0.1 * k, 0.05],
    ];
    const slice = (z) => {
        const s = group(low, 0, 0, z);
        add(s, plate(bread(0.97), 0.13, { bevel: 0.035 }), crust);
        add(s, plate(bread(0.86), 0.146, { bevel: 0.012 }), inner);
        return s;
      },
      a = slice(0.18),
      b = slice(-0.18);
    return (t) => {
      const down = ease(t, 0, 0.22) * (1 - ease(t, 1.35, 1.41)),
        hot = ease(t, 0.25, 0.8) * (1 - ease(t, 1.36, 1.9)),
        fly = toss(t, 1.36, 1.98),
        late = toss(t, 1.4, 1.98);
      a.y = 0.74 - 0.52 * down + fly * 0.78;
      b.y = 0.74 - 0.52 * down + late * 0.52;
      a.rz = fly * 0.16 + wobble(t, 1.98) * 0.05;
      b.rz = -late * 0.2;
      lever.y = 0.24 - 0.44 * down;
      heat.forEach((m) => (m.glow = [2.6 * hot, 0.62 * hot, 0.08 * hot]));
      const q = wobble(t, 1.36, 26) * 0.09 - wobble(t, 1.98, 26, 9) * 0.05;
      squash(body, q);
      body.rz = t > 0.5 && t < 1.36 ? Math.sin(t * 70) * 0.005 : 0;
    };
  },
  sound(s) {
    s.tone(180, 90, 0.08, 0.1, 0, "square");
    s.tone(320, 960, 0.16, 0.2, 1.36, "triangle");
    s.tone(150, 80, 0.09, 0.14, 1.98, "triangle");
  },
};
