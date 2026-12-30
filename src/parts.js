import {
  add,
  group,
  ball,
  box,
  clamp,
  cyl,
  pit,
  hollow,
  mesh,
  round,
  tube,
  plate,
  paint,
  ink,
} from "./engine.js";

const white = paint("#ffffff", 0.25);

const LIT = [
  "1110111",
  "0010010",
  "1011101",
  "1011011",
  "0111010",
  "1101011",
  "1101111",
  "1010010",
  "1111111",
  "1111011",
];
/** A digit made of seven small bars, facing z. */
export const digit = (parent, n, size, mat, x = 0, y = 0, z = 0) => {
  const g = group(parent, x, y, z),
    w = size * 0.5,
    h = size * 0.46,
    k = size * 0.13;
  [
    [0, h, 1],
    [-w / 2, h / 2],
    [w / 2, h / 2],
    [0, 0, 1],
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [0, -h, 1],
  ].forEach(
    ([a, b, flat], i) =>
      +LIT[n][i] && add(g, box(flat ? w * 0.8 : k, flat ? k : h * 0.8, 0.008, 0.003, 2), mat, a, b),
  );
  return g;
};
/** A round hole facing up, with a metal collar. */
export const socket = (parent, x, y, z, r, mat, deep = 0.6) => {
  const h = add(parent, pit(r), hollow("#4a3410", r, 0, deep), x, y + 0.008, z);
  return h;
};

/** A soft, pillow-like shape from an outline of [x, y, cornerRadius] points around 0, 0. `flat` 2 is an egg, 5 a fat biscuit. */
export const puff = (pts, depth, flat = 4) => {
  const l = round(pts, true);
  if (Math.hypot(l[0][0] - l.at(-1)[0], l[0][1] - l.at(-1)[1]) < 1e-5) l.pop();
  const L = l.length,
    h = depth / 2,
    p = [],
    n = [],
    t = [],
    R = 22;
  const N = l.map(([x, y], i) => {
    const a = l[(i + L - 1) % L],
      b = l[(i + 1) % L];
    let u = b[1] - a[1],
      v = a[0] - b[0];
    const d = u * x + v * y;
    return [u / d, v / d];
  });
  for (let i = 0; i <= R; i++) {
    const a = (i / R - 0.5) * Math.PI,
      s = Math.max(0, Math.cos(a)) ** (2 / flat),
      z = Math.sin(a);
    for (let j = 0; j <= L; j++) {
      const q = l[j % L],
        g = N[j % L],
        e = flat * s ** (flat - 1),
        m = [e * g[0], e * g[1], (2 * z) / h],
        k = Math.hypot(...m);
      p.push(q[0] * s, q[1] * s, z * h);
      n.push(...m.map((x) => x / k));
      if (i < R && j < L) t.push(...[0, L + 1, L + 2, 0, L + 2, 1].map((x) => i * (L + 1) + j + x));
    }
  }
  return mesh(p, n, t);
};
export const star = (r, inner = 0.52, soft = 0.12) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2,
      q = i % 2 ? r * inner : r;
    return [Math.cos(a) * q, Math.sin(a) * q, i % 2 ? r * soft * 0.8 : r * soft];
  });
export const heart = (r) =>
  Array.from({ length: 72 }, (_, i) => {
    const a = (i / 72) * Math.PI * 2;
    return [
      r * Math.sin(a) ** 3,
      (r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))) / 16,
    ];
  });
/** Part of a ring, facing z. Angles in turns: 0 is right, .25 is up. */
export const arc = (r, thick, from = 0, to = 1) =>
  tube(
    Array.from({ length: 41 }, (_, i) => {
      const a = (from + ((to - from) * i) / 40) * Math.PI * 2;
      return [Math.cos(a) * r, Math.sin(a) * r, 0];
    }),
    thick,
    14,
  );
/** A row of short beams around a point. Set how far they reach with `rays(0 to 1)`. */
export const beams = (parent, x, y, z, r, len, mat, from, to, count) => {
  const all = Array.from({ length: count }, (_, i) => {
    const g = group(parent, x, y, z),
      b = add(g, box(0.085, len, 0.085, 0.04), mat, 0, r + len / 2);
    g.rz = (from + ((to - from) * i) / (count - 1)) * Math.PI * 2;
    b.noShadow = true;
    return g;
  });
  return (k) =>
    all.forEach((g, i) => {
      g.show = k > 0.02;
      g.kids[0].sy = Math.max(0.001, k);
      g.kids[0].y = r + (len * k) / 2 + (k - 1) * 0.1;
    });
};
/** A smooth line through a few points. */
export const curve = (pts, steps = 6) =>
  pts.slice(1).flatMap((b, i) => {
    const a = pts[i],
      p = pts[i - 1] ?? a,
      n = pts[i + 2] ?? b;
    return Array.from({ length: steps }, (_, j) => {
      const t = (j + (i ? 1 : j / (steps - 1))) / steps;
      return a.map(
        (_, k) =>
          0.5 *
          (2 * a[k] +
            (b[k] - p[k]) * t +
            (2 * p[k] - 5 * a[k] + 4 * b[k] - n[k]) * t * t +
            (3 * a[k] - p[k] - 3 * b[k] + n[k]) * t ** 3),
      );
    });
  });
const round8 = (w, h) =>
  Array.from({ length: 33 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2;
    return [Math.sin(a) * w, Math.cos(a) * h, 0];
  });
const SIGNS = {
  1: [
    [
      [-0.13, 0.22, 0],
      [0.04, 0.34, 0],
    ],
    [
      [0.04, 0.34, 0],
      [0.04, -0.34, 0],
    ],
  ],
  3: [
    [
      [-0.2, 0.27, 0],
      [-0.04, 0.35, 0],
      [0.15, 0.28, 0],
      [0.17, 0.12, 0],
      [0.05, 0.02, 0],
      [-0.05, 0.01, 0],
    ],
    [
      [-0.05, 0.01, 0],
      [0.08, 0, 0],
      [0.21, -0.11, 0],
      [0.19, -0.27, 0],
      [0.02, -0.35, 0],
      [-0.2, -0.26, 0],
    ],
  ],
  $: [
    [
      [0.25, 0.2, 0],
      [0.13, 0.33, 0],
      [-0.1, 0.33, 0],
      [-0.24, 0.2, 0],
      [-0.14, 0.05, 0],
      [0.12, -0.05, 0],
      [0.24, -0.2, 0],
      [0.1, -0.33, 0],
      [-0.13, -0.33, 0],
      [-0.25, -0.2, 0],
    ],
    [
      [0, 0.36, 0],
      [0, 0.47, 0],
    ],
    [
      [0, -0.36, 0],
      [0, -0.47, 0],
    ],
  ],
  0: [round8(0.21, 0.34)],
  4: [
    [
      [0.1, -0.34, 0],
      [0.1, 0.34, 0],
    ],
    [
      [0.1, 0.34, 0],
      [-0.22, -0.12, 0],
    ],
    [
      [-0.22, -0.12, 0],
      [0.25, -0.12, 0],
    ],
  ],
  2: [
    [
      [-0.2, 0.18, 0],
      [-0.1, 0.32, 0],
      [0.09, 0.33, 0],
      [0.2, 0.18, 0],
      [0.1, 0.0, 0],
      [-0.21, -0.33, 0],
    ],
    [
      [-0.21, -0.33, 0],
      [0.23, -0.33, 0],
    ],
  ],
  9: [
    round8(0.2, 0.19).map(([x, y]) => [x, y + 0.15, 0]),
    [
      [0.2, 0.15, 0],
      [0.19, -0.04, 0],
      [0.1, -0.23, 0],
      [-0.05, -0.34, 0],
    ],
  ],
};
/** Round, chunky figures: $, 0, 1, 2, 3 and 9, about .7 tall. */
export const figure = (parent, sign, thick, mat, x = 0, y = 0, z = 0, size = 1) => {
  const g = group(parent, x, y, z);
  g.sx = g.sy = g.sz = size;
  for (const l of SIGNS[sign])
    add(g, tube(l.length > 20 || l.length < 3 ? l : curve(l, 8), thick, 14), mat);
  return g;
};
/** A sheet of paper with a folded corner, .5 wide and .64 tall, standing on y = 0. */
export const file = (parent, color, x = 0, y = 0, z = 0) => {
  const g = group(parent, x, y, z),
    white = paint("#fffdf6", 0.6),
    c = paint(color, 0.45);
  add(
    g,
    plate(
      [
        [-0.25, 0, 0.05],
        [0.25, 0, 0.05],
        [0.25, 0.47, 0.01],
        [0.08, 0.64, 0.01],
        [-0.25, 0.64, 0.05],
      ],
      0.08,
      { bevel: 0.015 },
    ),
    white,
  );
  add(
    g,
    plate(
      [
        [0.085, 0.47, 0.02],
        [0.24, 0.47],
        [0.085, 0.625],
      ],
      0.1,
      { bevel: 0.01 },
    ),
    c,
  );
  for (const [y, w] of [
    [0.12, 0.32],
    [0.23, 0.32],
    [0.34, 0.2],
  ])
    add(g, box(w, 0.05, 0.1, 0.02), c, (w - 0.32) / 2, y);
  return g;
};
/** A line that gets thicker and thinner, lying in the x-y plane: points of [x, y, radius]. */
export const taper = (pts, seg = 24) => {
  const L = pts.length,
    p = [],
    n = [],
    t = [];
  pts.forEach(([x, y, r], i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(L - 1, i + 1)],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l],
      k = (b[2] - a[2]) / l;
    for (let j = 0; j <= seg; j++) {
      const w = (j / seg) * Math.PI * 2,
        c = Math.cos(w),
        s = Math.sin(w),
        m = [-d[1] * c - d[0] * k, d[0] * c - d[1] * k, s],
        q = Math.hypot(...m);
      p.push(x - d[1] * c * r, y + d[0] * c * r, s * r);
      n.push(...m.map((v) => v / q));
      if (i < L - 1 && j < seg)
        t.push(...[0, seg + 1, seg + 2, 0, seg + 2, 1].map((v) => i * (seg + 1) + j + v));
    }
  });
  return mesh(p, n, t);
};
/** Flat, sharp faces: a list of triangles and of the points they use. */
export const facets = (pts, faces, mid) => {
  const p = [],
    n = [],
    t = [];
  for (const f of faces) {
    const [a, b, c] = f.map((i) => pts[i]),
      u = b.map((v, i) => v - a[i]),
      v = c.map((w, i) => w - a[i]);
    let m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...m);
    m = m.map((x) => x / l);
    if (m.reduce((s, x, i) => s + x * (a[i] - mid[i]), 0) < 0) m = m.map((x) => -x);
    for (const q of [a, b, c]) {
      t.push(p.length / 3);
      p.push(...q);
      n.push(...m);
    }
  }
  return mesh(p, n, t);
};
/** Straight lines through a few points, cut up finely enough to be drawn bit by bit. */
export const stroke = (pts, step = 0.04) => {
  const o = [[...pts[0], 0].slice(0, 3)];
  for (let i = 1; i < pts.length; i++) {
    const a = o.at(-1),
      b = [...pts[i], 0].slice(0, 3),
      n = Math.max(1, Math.round(Math.hypot(...b.map((v, k) => v - a[k])) / step));
    for (let j = 1; j <= n; j++) o.push(b.map((v, k) => a[k] + ((v - a[k]) * j) / n));
  }
  return o;
};
/** A line that draws itself, with a round end. Call it with 0 to 1. */
export const pen = (parent, path, thick, mat) => {
  const g = group(parent),
    line = add(g, tube(path, thick, 16), mat),
    tip = add(g, ball(thick), mat),
    L = path.length;
  return (k) => {
    g.show = k > 0.004;
    const f = (L - 1) * clamp(k),
      i = Math.min(L - 2, Math.floor(f));
    line.drawn = k >= 1 ? 1 : (f + 5) / (L + 9);
    tip.show = k < 1;
    [tip.x, tip.y, tip.z] = path[i].map((v, j) => v + (path[i + 1][j] - v) * (f - i));
  };
};
export const TICK = stroke([
  [-0.36, 0.02],
  [-0.1, -0.24],
  [0.38, 0.28],
]);
/** Outline of a rounded rectangle around 0, 0. */
export const slab = (w, h, r) => [
  [-w / 2, -h / 2, r],
  [w / 2, -h / 2, r],
  [w / 2, h / 2, r],
  [-w / 2, h / 2, r],
];
// ── Melted-together shapes ──
/** How far a point is from a rounded block. */
export const brick = (c, half, r) => (p) => {
  const x = Math.abs(p[0] - c[0]) - half[0] + r,
    y = Math.abs(p[1] - c[1]) - half[1] + r,
    z = Math.abs(p[2] - c[2]) - half[2] + r,
    a = Math.max(x, 0),
    b = Math.max(y, 0),
    d = Math.max(z, 0);
  return Math.sqrt(a * a + b * b + d * d) + Math.min(0, Math.max(x, y, z)) - r;
};
/** A dark, shiny eye that looks along z. `turn` faces it sideways. Set `sy` to blink. */
export const eye = (parent, r, x, y, z, turn = 0, up = 0) => {
  const g = group(parent, x, y, z);
  g.ry = turn;
  g.rx = -up;
  add(g, ball(r, 1.2), ink).sz = 0.6;
  add(g, ball(r * 0.34), white, r * 0.32, r * 0.52, r * 0.52);
  return g;
};
/** One side of a round shape, with an inside, so it can open. `side` is 1 for +x and -1 for -x. */
export const half = (s, side, thick = 0.96) => {
  const t = [];
  for (let i = 0; i < s.t.length; i += 3)
    if ((s.p[s.t[i] * 3] + s.p[s.t[i + 1] * 3] + s.p[s.t[i + 2] * 3]) * side > 0)
      t.push(s.t[i], s.t[i + 1], s.t[i + 2]);
  const n = s.p.length / 3;
  return mesh(
    [...s.p, ...s.p.map((v, i) => (i % 3 === 1 ? v : v * thick))],
    [...s.n, ...s.n.map((v) => -v)],
    [...t, ...t.map((i) => i + n)],
  );
};
/** Joins a few shapes with their own softness, for use inside `melt`. */
export const blend =
  (soft, ...parts) =>
  (q) => {
    let d = parts[0](q);
    for (let i = 1; i < parts.length; i++) {
      const e = parts[i](q),
        h = Math.max(soft - Math.abs(d - e), 0) / soft;
      d = Math.min(d, e) - (h * h * soft) / 4;
    }
    return d;
  };
/** How far a point is from an egg, or from a round bar. Negative is inside. */
export const egg = (c, r) => (p) => {
  let a = 0,
    b = 0;
  for (let i = 0; i < 3; i++) {
    const v = (p[i] - c[i]) / r[i];
    a += v * v;
    b += (v * v) / (r[i] * r[i]);
  }
  a = Math.sqrt(a);
  return (a * (a - 1)) / Math.sqrt(b || 1);
};
export const bar = (a, b, r) => {
  const d = b.map((v, i) => v - a[i]),
    l = d[0] * d[0] + d[1] * d[1] + d[2] * d[2];
  return (p) => {
    const h = Math.min(
      1,
      Math.max(0, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / l),
    );
    const x = p[0] - a[0] - d[0] * h,
      y = p[1] - a[1] - d[1] * h,
      z = p[2] - a[2] - d[2] * h;
    return Math.sqrt(x * x + y * y + z * z) - r;
  };
};
/** Joins shapes as if they were clay. `soft` is how wide the joins are. Every bit has to be in sight of `from`. It sits flat on y = 0. */
export const melt = (parts, soft, from, far = 1.6, rows = 60, cols = 92) => {
  const at = (q) => {
      let d = parts[0](q);
      for (let i = 1; i < parts.length; i++) {
        const e = parts[i](q),
          h = Math.max(soft - Math.abs(d - e), 0) / soft;
        d = Math.min(d, e) - (h * h * soft) / 4;
      }
      const g = 0.012 - q[1],
        h = Math.max(0.07 - Math.abs(d - g), 0) / 0.07;
      return Math.max(d, g) + h * h * 0.0175;
    },
    p = [],
    n = [],
    t = [];
  let near = far; // The point next door is a good first guess.
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      const a = (i / rows - 0.5) * Math.PI,
        b = (j / cols) * Math.PI * 2,
        u = [Math.cos(a) * Math.cos(b), Math.sin(a), Math.cos(a) * Math.sin(b)];
      let r = near,
        q;
      for (let k = 0; k < 40; k++) {
        q = u.map((v, z) => from[z] + v * r);
        const d = at(q);
        r -= d * 0.8;
        if (Math.abs(d) < 0.0002) break;
      }
      const e = 0.004,
        d = at(q),
        m = [0, 1, 2].map((z) => {
          const v = q[z];
          q[z] += e;
          const x = at(q) - d;
          q[z] = v;
          return x;
        }),
        l = Math.hypot(...m) || 1;
      near = r;
      p.push(...q);
      n.push(...m.map((x) => x / l));
      if (i < rows && j < cols)
        t.push(...[0, cols + 1, cols + 2, 0, cols + 2, 1].map((v) => i * (cols + 1) + j + v));
    }
  return mesh(p, n, t);
};

/** A leaf that grows along x and faces up: folded along its middle, pointed, and bent down by `droop`. */
export const leaf = (long, wide, { fold = 0.35, droop = 0.3, thick = 0.018 } = {}) => {
  const U = 28,
    V = 28,
    spot = (u, a) => {
      const w = wide * 1.94 * u ** 0.62 * (1 - u) ** 0.86,
        z = Math.cos(a) * w,
        e = thick * Math.min(1, w / (wide * 0.3));
      return [
        long * u,
        long * (0.5 * u - 0.5 * u * u - droop * u * u) +
          fold * (Math.sqrt(z * z + 0.0006) - 0.0245) +
          Math.sin(a) * e,
        z,
      ];
    },
    p = [],
    n = [],
    t = [];
  for (let i = 0; i <= U; i++)
    for (let j = 0; j <= V; j++) {
      const u = Math.min(0.996, Math.max(0.004, i / U)),
        a = (j / V) * Math.PI * 2,
        q = spot(u, a),
        x = spot(u + 0.002, a).map((v, k) => v - q[k]),
        y = spot(u, a + 0.01).map((v, k) => v - q[k]),
        m = [x[2] * y[1] - x[1] * y[2], x[0] * y[2] - x[2] * y[0], x[1] * y[0] - x[0] * y[1]],
        l = Math.hypot(...m) || 1,
        // The top looks up and the underside looks down.
        g = m[1] * Math.sin(a) < 0 ? -1 : 1;
      p.push(...q);
      n.push(...m.map((v) => (v / l) * g));
      if (i < U && j < V) t.push(...[0, V + 1, V + 2, 0, V + 2, 1].map((v) => i * (V + 1) + j + v));
    }
  return mesh(p, n, t);
};
/**
 * A wing of overlapping feathers, hanging from the shoulder. `side` is 1 for +x and -1 for -x.
 * Each row: [paint, how many, longest, shortest, width, how far out, folded from, to, open from, to], angles from straight down to straight back.
 * `spread(0)` folds it and `spread(1)` fans it out.
 */
export const wing = (parent, side, rows) => {
  const g = group(parent),
    s = group(g),
    all = [];
  s.ry = (side * Math.PI) / 2;
  for (const [mat, count, long, short, wide, out, a, b, c, d] of rows)
    for (let i = 0; i < count; i++) {
      const k = count > 1 ? i / (count - 1) : 0,
        l = long + (short - long) * k,
        f = group(s, side * (0.05 - k * 0.1), 0, out + i * 0.009),
        o = add(f, ball(l / 2, 1), mat, 0, -l / 2 + 0.03);
      o.sx = wide / l;
      o.sz = 0.075 / l;
      all.push([f, a + (b - a) * k, c + (d - c) * k]);
    }
  g.spread = (k) => {
    for (const [f, from, to] of all) f.rz = side * (from + (to - from) * k);
  };
  g.spread(0);
  return g;
};
