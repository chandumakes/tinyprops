import {
  group,
  add,
  ball,
  box,
  mesh,
  plate,
  tube,
  paint,
  matte,
  hollow,
  brass,
  ink,
} from "./engine.js";

/** A round little animal that stands on y = 0, about .9 tall. Returns its parts, so a prop can make it wave. */
const friend = (parent, fur, limbs, x, y, z) => {
  const all = group(parent, x, y, z),
    body = add(all, ball(0.23, 1.12), fur, 0, 0.25),
    head = group(all, 0, 0.62),
    skull = add(head, ball(0.255, 0.9), fur);
  body.sz = 0.85;
  const arms = [-1, 1].map((g) => {
    const a = group(all, g * 0.185, 0.37, 0.06);
    add(
      a,
      tube(
        [
          [0, 0, 0],
          [g * 0.1, -0.1, 0.03],
          [g * 0.14, -0.23, 0.06],
        ],
        0.066,
        14,
      ),
      limbs,
    );
    add(a, ball(0.08), limbs, g * 0.145, -0.24, 0.065);
    add(a, ball(0.068), limbs);
    return a;
  });
  for (const g of [-1, 1]) add(all, ball(0.09, 0.8), limbs, g * 0.11, 0.06, 0.1);
  return { all, body, head, skull, arms };
};
export const panda = (parent, x, y, z) => {
  const white = paint("#fffaf2", 0.5),
    black = paint("#35313f", 0.5),
    pad = paint("#ffb3bf", 0.5),
    all = group(parent, x, y, z),
    head = group(all, 0, 0.66),
    at = (to, r, tall, m, [x, y, z], [w, d] = [1, 1]) => {
      const o = add(to, ball(r, tall), m, x, y, z);
      o.sx = w;
      o.sz = d;
      return o;
    };
  // Black legs, black shoulders and arms, white in between.
  const body = at(all, 0.25, 0.98, white, [0, 0.26, 0], [1.02, 0.92]);
  at(all, 0.232, 0.5, black, [0, 0.425, 0], [1, 0.92]);
  for (const g of [-1, 1]) {
    at(all, 0.118, 0.95, black, [g * 0.15, 0.1, 0.13]);
    at(all, 0.058, 1, pad, [g * 0.155, 0.105, 0.235], [1, 0.35]);
  }
  const arms = [-1, 1].map((g) => {
    const a = group(all, g * 0.19, 0.42, 0.05);
    add(
      a,
      tube(
        [
          [0, 0, 0],
          [g * 0.1, -0.1, 0.04],
          [g * 0.13, -0.22, 0.08],
        ],
        0.074,
        14,
      ),
      black,
    );
    add(a, ball(0.088), black, g * 0.135, -0.235, 0.085);
    return a;
  });
  const skull = at(head, 0.28, 0.87, white, [0, 0, 0], [1.14, 0.95]);
  for (const g of [-1, 1]) {
    at(head, 0.1, 1, black, [g * 0.215, 0.195, -0.03], [1, 0.7]);
    const p = at(head, 0.073, 1.32, black, [g * 0.118, 0.012, 0.222], [1, 0.62]);
    p.rz = g * 0.62;
    p.ry = g * 0.3;
    at(head, 0.034, 1.1, ink, [g * 0.108, 0.026, 0.262], [1, 0.6]);
    at(head, 0.0145, 1, white, [g * 0.108 + 0.012, 0.042, 0.284]);
    at(head, 0.04, 0.7, pad, [g * 0.2, -0.075, 0.19], [1, 0.5]);
  }
  at(head, 0.092, 0.72, white, [0, -0.088, 0.222], [1.25, 0.9]);
  at(head, 0.036, 0.72, ink, [0, -0.055, 0.3], [1.25, 0.8]);
  for (const g of [-1, 1])
    add(
      head,
      tube(
        [
          [0, -0.098, 0.305],
          [g * 0.02, -0.116, 0.302],
          [g * 0.042, -0.112, 0.294],
          [g * 0.056, -0.096, 0.286],
        ],
        0.0085,
        8,
      ),
      ink,
    );
  return { all, body, head, skull, arms };
};
export const bunny = (parent, x, y, z) => {
  const fur = paint("#ffb0cb", 0.5),
    inner = paint("#ff7fa9", 0.5),
    white = paint("#fff6f3", 0.5),
    f = friend(parent, fur, fur, x, y, z),
    { head } = f,
    tummy = add(f.all, ball(0.15, 1.1), white, 0, 0.23, 0.1);
  tummy.sz = 0.8;
  f.ears = [-1, 1].map((g) => {
    const e = group(head, g * 0.1, 0.17, -0.02);
    add(e, ball(0.075, 2.5), fur, 0, 0.16).sz = 0.7;
    const i = add(e, ball(0.042, 2.9), inner, 0, 0.16, 0.04);
    i.sz = 0.5;
    e.rz = -g * 0.16;
    return e;
  });
  for (const g of [-1, 1]) {
    add(head, ball(0.036, 1.35), ink, g * 0.1, 0.02, 0.23).sz = 0.6;
    const c = add(head, ball(0.045, 0.65), inner, g * 0.165, -0.05, 0.175);
    c.sz = 0.5;
  }
  add(head, ball(0.028, 0.75), inner, 0, -0.03, 0.25);
  for (const g of [-1, 1]) add(head, ball(0.05, 0.8), white, g * 0.036, -0.075, 0.215);
  return f;
};

/** A door on its own, square or round at the top, hinged on the left (-1) or right (1). `swing` goes from 0, shut, to 1, open. */
export const doorway = (root, side, arch, color, trim = "#fffaf0") => {
  const all = group(root),
    white = paint(trim, 0.5),
    shape = (w, h) =>
      arch
        ? [
            [-w, 0, 0.02],
            [w, 0, 0.02],
            ...Array.from({ length: 33 }, (_, i) => {
              const a = (i / 32) * Math.PI;
              return [Math.cos(a) * w, h - w + Math.sin(a) * w];
            }),
          ]
        : [
            [-w, 0, 0.02],
            [w, 0, 0.02],
            [w, h, 0.1],
            [-w, h, 0.1],
          ];
  add(all, box(1.72, 0.12, 1.02, 0.05), matte("#d9d1c4"), 0, 0.06, 0.16);
  const face = group(all, 0, 0.1);
  add(face, plate(shape(0.64, 1.78), 0.2, { bevel: 0.03 }), white, 0, 0, -0.06);
  const mid = 0.84,
    p = [0, 0, 0],
    t = [],
    L = shape(0.53, 1.55);
  L.forEach(([x, y]) => p.push(x, 0, mid - y - 0.11));
  L.forEach((_, i) => t.push(0, i + 1, ((i + 1) % L.length) + 1));
  const glow = hollow("#ffffff", 0.53, 0.86, 0.5);
  glow.c = [1.7, 0.93, 0.34];
  const inside = add(
    face,
    mesh(
      p,
      p.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      t,
    ),
    glow,
    0,
    mid,
    0.046,
  );
  inside.rx = Math.PI / 2;
  inside.noShadow = true;
  add(face, plate(shape(0.66, 1.8), 0.16, { wall: 0.15, bevel: 0.035 }), white, 0, 0, 0.06);
  const leaf = group(face, side * 0.5, 0.14, 0.1),
    skin = paint(color, 0.38),
    wood = group(leaf, -side * 0.5);
  add(wood, plate(shape(0.49, 1.515), 0.09, { bevel: 0.025 }), skin);
  for (const g of [-1, 1]) add(wood, ball(0.07), brass, -side * 0.35, 0.68, g * 0.09);
  return {
    all,
    face,
    wood,
    swing: (k) => {
      leaf.ry = side * 1.85 * k;
    },
  };
};
