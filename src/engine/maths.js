// Vectors and 4x4 matrices, stored column by column the way WebGL wants them.
export const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};
export const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const lookAt = (e, t) => {
  const z = norm(e.map((v, i) => v - t[i])),
    x = norm(cross([0, 1, 0], z)),
    y = cross(z, x);
  // prettier-ignore
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    -dot(x, e), -dot(y, e), -dot(z, e), 1,
  ]);
};
export const lens = (size, dist, n, f) => {
  const k = dist / size;
  // prettier-ignore
  return new Float32Array([
    k, 0, 0, 0,
    0, k, 0, 0,
    0, 0, (f + n) / (n - f), -1,
    0, 0, (2 * f * n) / (n - f), 0,
  ]);
};
// prettier-ignore
export const flat = (s, n, f) =>
  new Float32Array([
    1 / s, 0, 0, 0,
    0, 1 / s, 0, 0,
    0, 0, 2 / (n - f), 0,
    0, 0, (f + n) / (n - f), 1,
  ]);
export const local = (o) => {
  const [a, b, c, d, e, f] = [
    Math.cos(o.rx),
    Math.sin(o.rx),
    Math.cos(o.ry),
    Math.sin(o.ry),
    Math.cos(o.rz),
    Math.sin(o.rz),
  ];
  // prettier-ignore
  return new Float32Array([
    c * e * o.sx, (a * f + b * e * d) * o.sx, (b * f - a * e * d) * o.sx, 0,
    -c * f * o.sy, (a * e - b * f * d) * o.sy, (b * e + a * f * d) * o.sy, 0,
    d * o.sz, -b * c * o.sz, a * c * o.sz, 0,
    o.x, o.y, o.z, 1,
  ]);
};

/** The matrix that changes nothing. */
// prettier-ignore
export const ID = new Float32Array([
  1, 0, 0, 0,
  0, 1, 0, 0,
  0, 0, 1, 0,
  0, 0, 0, 1,
]);
