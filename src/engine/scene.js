// A prop is a tree of parts. A part can have a shape and a material, and moves with its parent.
import { cross, ID, local, mul } from "./maths.js";

const node = (shape, mat) => ({
  x: 0,
  y: 0,
  z: 0,
  rx: 0,
  ry: 0,
  rz: 0,
  sx: 1,
  sy: 1,
  sz: 1,
  drawn: 1,
  show: true,
  kids: [],
  shape,
  mat,
});
export const group = (parent, x = 0, y = 0, z = 0) => {
  const o = Object.assign(node(), { x, y, z });
  parent.kids.push(o);
  return o;
};
export const add = (parent, shape, mat, x = 0, y = 0, z = 0) => {
  const o = Object.assign(node(shape, mat), { x, y, z });
  parent.kids.push(o);
  return o;
};
/** An empty scene to add parts to. */
export const scene = () => node();

const KEYS = ["x", "y", "z", "rx", "ry", "rz", "sx", "sy", "sz", "drawn", "show"];
/** Joins every part that never moves on its own, so an object takes a few draw calls instead of dozens. */
export const bake = (root, pose, length) => {
  const all = [],
    find = (o) => {
      all.push(o);
      o.kids.forEach(find);
    };
  root.kids.forEach(find);
  pose(-1);
  const first = all.map((o) => KEYS.map((k) => o[k])),
    moving = new Set();
  for (let i = 0; i <= 90; i++) {
    pose((i / 90) * length);
    all.forEach((o, n) => KEYS.some((k, q) => o[k] !== first[n][q]) && moving.add(o));
  }
  pose(-1);
  const join = (top) => {
    const sets = new Map(),
      kept = [],
      take = (o, m) => {
        if (!o.show && !moving.has(o)) return;
        const w = mul(m, local(o)),
          special = o.mat && o.mat.f[0] > 7;
        if (moving.has(o) || special) {
          if (moving.has(o) || o.kids.length) join(o);
          if (m !== ID) {
            const g = Object.assign(node(), { matrix: m, kids: [o] });
            kept.push(g);
          } else kept.push(o);
          return;
        }
        if (o.shape) {
          const key = o.noShadow ? "s" : "",
            list = sets.get(o.mat) ?? sets.set(o.mat, {}).get(o.mat);
          (list[key] ??= []).push([o.shape, w]);
        }
        o.kids.forEach((k) => take(k, w));
      };
    top.kids.forEach((k) => take(k, ID));
    sets.forEach((lists, mat) =>
      Object.entries(lists).forEach(([key, list]) => {
        let p = [],
          n = [],
          t = [];
        const flush = () => {
          if (t.length) kept.push(Object.assign(node({ p, n, t }, mat), { noShadow: !!key }));
          p = [];
          n = [];
          t = [];
        };
        for (const [s, w] of list) {
          if ((p.length + s.p.length) / 3 > 65000) flush();
          const base = p.length / 3,
            a = [w[0], w[1], w[2]],
            b = [w[4], w[5], w[6]],
            c = [w[8], w[9], w[10]],
            A = cross(b, c),
            B = cross(c, a),
            C = cross(a, b);
          for (let i = 0; i < s.p.length; i += 3)
            for (let k = 0; k < 3; k++) {
              p.push(w[k] * s.p[i] + w[4 + k] * s.p[i + 1] + w[8 + k] * s.p[i + 2] + w[12 + k]);
              n.push(A[k] * s.n[i] + B[k] * s.n[i + 1] + C[k] * s.n[i + 2]);
            }
          for (const i of s.t) t.push(base + i);
        }
        flush();
      }),
    );
    top.kids = kept;
  };
  join(root);
};
