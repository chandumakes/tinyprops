// Rounded shapes. Each one returns { p: points, n: normals, t: triangles }.
import { cross, dot, norm } from "./maths.js";

export const mesh = (p, n, t) => {
  // Turn every triangle to face the way its normals point.
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [t[i] * 3, t[i + 1] * 3, t[i + 2] * 3],
      u = [0, 1, 2].map((k) => p[b + k] - p[a + k]),
      v = [0, 1, 2].map((k) => p[c + k] - p[a + k]);
    if (
      dot(
        cross(u, v),
        [0, 1, 2].map((k) => n[a + k] + n[b + k] + n[c + k]),
      ) < 0
    )
      [t[i + 1], t[i + 2]] = [t[i + 2], t[i + 1]];
  }
  return { p, n, t };
};
const quads = (t, row, i, j) =>
  t.push(
    i * row + j,
    (i + 1) * row + j,
    (i + 1) * row + j + 1,
    i * row + j,
    (i + 1) * row + j + 1,
    i * row + j + 1,
  );

/** Points of a line or outline, each [x, y, cornerRadius]. */
export const round = (pts, closed) => {
  const out = [],
    L = pts.length;
  pts.forEach(([x, y, r = 0], i) => {
    if (!r || (!closed && (i === 0 || i === L - 1))) return out.push([x, y]);
    const a = pts[(i + L - 1) % L],
      b = pts[(i + 1) % L],
      la = Math.hypot(a[0] - x, a[1] - y),
      lb = Math.hypot(b[0] - x, b[1] - y);
    const u = [(a[0] - x) / la, (a[1] - y) / la],
      v = [(b[0] - x) / lb, (b[1] - y) / lb],
      half = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) / 2;
    if (half > 1.55) return out.push([x, y]);
    // A curve that eases into its edges, like the corners of an iPhone, instead of a plain arc.
    const d = Math.min((r * 1.22) / Math.tan(half), la * (a[2] ? 0.5 : 1), lb * (b[2] ? 0.5 : 1)),
      k = Math.max(5, Math.ceil((Math.PI - half * 2) * (d > 0.3 ? 15 : 8)));
    for (let j = 0; j <= k; j++) {
      const w = ((j / k) * Math.PI) / 2,
        f = d * (1 - Math.sin(w) ** 0.8),
        g = d * (1 - Math.cos(w) ** 0.8);
      out.push([x + u[0] * f + v[0] * g, y + u[1] * f + v[1] * g]);
    }
  });
  return out.filter((p, i) => !i || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-5);
};
export const box = (w, h, d, r = 0.06, s) => {
  r = Math.min(r * 1.22, w / 2, h / 2, d / 2);
  s ??= r < 0.025 ? 2 : r < 0.08 ? 3 : r < 0.15 ? 5 : 8;
  const p = [],
    n = [],
    t = [],
    H = [w / 2 - r, h / 2 - r, d / 2 - r],
    row = 2 * s + 2;
  for (let f = 0; f < 6; f++) {
    const a = f >> 1,
      g = f & 1 ? 1 : -1,
      b = (a + 1) % 3,
      c = (a + 2) % 3,
      base = p.length / 3,
      k = (i) => [
        Math.tan(((i <= s ? i / s - 1 : (i - s - 1) / s) * Math.PI) / 4),
        i <= s ? -1 : 1,
      ];
    for (let i = 0; i < row; i++)
      for (let j = 0; j < row; j++) {
        const [u, su] = k(i),
          [v, sv] = k(j),
          q = [0, 0, 0];
        q[a] = g;
        q[b] = u;
        q[c] = v;
        const c0 = norm(q),
          z0 = c0.reduce((e, x) => e + Math.abs(x) ** 2.5, 0) ** -0.4,
          e = c0.map((x) => x * z0),
          m = norm(e.map((x) => Math.sign(x) * Math.abs(x) ** 1.5)),
          o = [0, 0, 0];
        o[a] = g * H[a];
        o[b] = su * H[b];
        o[c] = sv * H[c];
        p.push(...o.map((x, z) => x + e[z] * r));
        n.push(...m);
        if (i < row - 1 && j < row - 1)
          t.push(...[0, row, row + 1, 0, row + 1, 1].map((x) => base + i * row + j + x));
      }
  }
  return mesh(p, n, t);
};
/** Spins a profile of [radius, y, cornerRadius] points, listed bottom to top, around the y axis. */
export const lathe = (pts, seg) => {
  const wide = Math.max(...pts.map((q) => q[0]));
  seg ??= wide < 0.08 ? 16 : wide < 0.25 ? 32 : wide < 0.5 ? 52 : 80;
  const l = round(pts),
    p = [],
    n = [],
    t = [],
    rows = [],
    N = l.slice(1).map((b, i) => {
      const a = l[i],
        d = [b[1] - a[1], a[0] - b[0]],
        q = Math.hypot(...d) || 1;
      return [d[0] / q, d[1] / q, q];
    });
  l.forEach((q, i) => {
    const a = N[i - 1],
      b = N[i];
    if (a && b && a[0] * b[0] + a[1] * b[1] < 0.8) rows.push([q, a, 1], [q, b]);
    else {
      const m = norm([
        (a ? a[0] * a[2] : 0) + (b ? b[0] * b[2] : 0),
        (a ? a[1] * a[2] : 0) + (b ? b[1] * b[2] : 0),
      ]);
      rows.push([q, m]);
    }
  });
  rows.forEach(([q, m, cut], i) => {
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * Math.PI * 2,
        c = Math.cos(a),
        s = Math.sin(a);
      p.push(q[0] * c, q[1], q[0] * s);
      n.push(m[0] * c, m[1], m[0] * s);
      if (j < seg && i < rows.length - 1 && !cut) quads(t, seg + 1, i, j);
    }
  });
  return mesh(p, n, t);
};
export const cyl = (top, bottom, h, r = 0.02) =>
  lathe([
    [0, -h / 2],
    [bottom, -h / 2, r],
    [top, h / 2, r],
    [0, h / 2],
  ]);
export const ball = (r, squash = 1, k = r < 0.12 ? 10 : 24) =>
  lathe(
    Array.from({ length: k + 1 }, (_, i) => {
      const a = (i / k - 0.5) * Math.PI;
      return [Math.cos(a) * r, Math.sin(a) * r * squash];
    }),
  );
/** A flat patch facing up, for `hollow`. Leave out b for a round one. */
export const pit = (a, b) =>
  b
    ? {
        p: [-a, 0, -b, a, 0, -b, a, 0, b, -a, 0, b],
        n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
        t: [0, 2, 1, 0, 3, 2],
      }
    : lathe(
        [
          [a, 0],
          [0, 0],
        ],
        48,
      );
/** A round bar through 3D points, with rounded ends. */
export const tube = (path, r, seg = 20) => {
  const p = [],
    n = [],
    t = [],
    L = path.length,
    dir = path.map((_, i) =>
      norm([0, 1, 2].map((k) => path[Math.min(L - 1, i + 1)][k] - path[Math.max(0, i - 1)][k])),
    );
  let u = norm(cross(dir[0], Math.abs(dir[0][1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  const rings = [];
  const cap = (i, g) =>
    Array.from({ length: 6 }, (_, k) => {
      const a = (((g < 0 ? 5 - k : k) / 5) * Math.PI) / 2;
      return [i, Math.cos(a), Math.sin(a) * g];
    });
  rings.push(...cap(0, -1));
  for (let i = 1; i < L - 1; i++) rings.push([i, 1, 0]);
  rings.push(...cap(L - 1, 1));
  rings.forEach(([i, c, s], q) => {
    const d = dir[i];
    u = norm(u.map((x, k) => x - d[k] * dot(u, d)));
    const v = cross(d, u);
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * Math.PI * 2,
        o = [0, 1, 2].map((k) => (u[k] * Math.cos(a) + v[k] * Math.sin(a)) * c + d[k] * s);
      p.push(...o.map((x, k) => path[i][k] + x * r));
      n.push(...o);
      if (j < seg && q < rings.length - 1) quads(t, seg + 1, q, j);
    }
  });
  return mesh(p, n, t);
};
/** Cuts an outline of [x, y, cornerRadius] points out of a sheet. `wall` hollows it into a frame. */
export const plate = (pts, depth, { bevel = 0.02, wall = 0, ears = false } = {}) => {
  let l = round(pts, true);
  if (Math.hypot(l[0][0] - l.at(-1)[0], l[0][1] - l.at(-1)[1]) < 1e-5) l.pop();
  const area = l.reduce((s, q, i) => {
    const b = l[(i + 1) % l.length];
    return s + q[0] * b[1] - b[0] * q[1];
  }, 0);
  if (area < 0) l.reverse();
  const L = l.length,
    N = l.map((q, i) => {
      const a = l[(i + L - 1) % L],
        b = l[(i + 1) % L];
      return norm([q[1] - a[1] + b[1] - q[1], -(q[0] - a[0]) - (b[0] - q[0])]);
    }),
    p = [],
    n = [],
    t = [],
    h = depth / 2;
  const skin = (inset, g) => {
    const base = p.length / 3,
      rows = [];
    for (let k = 0; k <= 5; k++) {
      const a = ((k / 5) * Math.PI) / 2;
      rows.push([
        bevel * (1 - Math.sin(a)),
        h - bevel * (1 - Math.cos(a)),
        Math.sin(a),
        Math.cos(a),
      ]);
    }
    for (let k = 5; k >= 0; k--) {
      const r = rows[k];
      rows.push([r[0], -r[1], r[2], -r[3]]);
    }
    rows.forEach(([i, z, c, s], q) => {
      for (let j = 0; j <= L; j++) {
        const [x, y] = l[j % L],
          m = N[j % L],
          o = -inset - i * g;
        p.push(x + m[0] * o, y + m[1] * o, z);
        n.push(m[0] * c * g, m[1] * c * g, s);
        if (j < L && q < rows.length - 1)
          t.push(...[0, L + 1, L + 2, 0, L + 2, 1].map((v) => base + q * (L + 1) + j + v));
      }
    });
  };
  skin(0, 1);
  if (wall) skin(wall, -1);
  const mid = [l.reduce((s, q) => s + q[0], 0) / L, l.reduce((s, q) => s + q[1], 0) / L];
  if (ears) {
    // For outlines you can't see all of from the middle: cut off one corner at a time.
    const q = l.map((v, j) => [v[0] - N[j][0] * bevel, v[1] - N[j][1] * bevel]),
      side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]),
      left = q.map((_, j) => j),
      cut = [];
    for (let i = 0, miss = 0; left.length > 2 && miss <= left.length;) {
      const M = left.length,
        [a, b, c] = [left[i % M], left[(i + 1) % M], left[(i + 2) % M]],
        A = l[a],
        B = l[b],
        C = l[c];
      if (
        side(A, B, C) >= 0 &&
        !left.some(
          (j) =>
            j !== a &&
            j !== b &&
            j !== c &&
            side(A, B, l[j]) > 1e-9 &&
            side(B, C, l[j]) > 1e-9 &&
            side(C, A, l[j]) > 1e-9,
        )
      ) {
        cut.push(a, b, c);
        left.splice((i + 1) % M, 1);
        miss = 0;
      } else {
        i = (i + 1) % M;
        miss++;
      }
    }
    for (const g of [1, -1]) {
      const base = p.length / 3;
      q.forEach((v) => {
        p.push(...v, h * g);
        n.push(0, 0, g);
      });
      t.push(...cut.map((j) => base + j));
    }
    return mesh(p, n, t);
  }
  for (const g of [1, -1]) {
    const base = p.length / 3;
    for (let j = 0; j <= L; j++) {
      const [x, y] = l[j % L],
        m = N[j % L];
      p.push(x - m[0] * bevel, y - m[1] * bevel, h * g);
      n.push(0, 0, g);
      if (wall) p.push(x - m[0] * (wall - bevel), y - m[1] * (wall - bevel), h * g);
      else p.push(...mid, h * g);
      n.push(0, 0, g);
      if (j < L)
        t.push(
          base + j * 2,
          base + j * 2 + 2,
          base + j * 2 + 1,
          base + j * 2 + 1,
          base + j * 2 + 2,
          base + j * 2 + 3,
        );
    }
  }
  return mesh(p, n, t);
};
/** A crumpled ball with flat facets. */
export const crumple = (r, seed = 1) => {
  const s = lathe(
      Array.from({ length: 33 }, (_, i) => {
        const a = (i / 32 - 0.5) * Math.PI;
        return [Math.cos(a), Math.sin(a)];
      }),
      72,
    ),
    p = [],
    n = [],
    t = [],
    row = 73,
    pick = (i, j) => {
      i = Math.round((i / 6) * 32);
      j = Math.round(((j % 9) / 9) * 72);
      const k = (i * row + j) * 3,
        h = Math.sin((i * 12.9 + (i % 32 ? j : 0) * 78.2 + seed) * 43.7) * 0.5 + 0.5;
      return [0, 1, 2].map((q) => s.p[k + q] * r * (0.78 + h * 0.34));
    };
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 9; j++)
      for (const f of [
        [pick(i, j), pick(i + 1, j), pick(i + 1, j + 1)],
        [pick(i, j), pick(i + 1, j + 1), pick(i, j + 1)],
      ]) {
        let m = norm(
          cross(
            f[1].map((x, k) => x - f[0][k]),
            f[2].map((x, k) => x - f[0][k]),
          ),
        );
        if (dot(m, f[0]) < 0) m = m.map((x) => -x);
        f.forEach((q) => {
          t.push(p.length / 3);
          p.push(...q);
          n.push(...m);
        });
      }
  return mesh(p, n, t);
};
