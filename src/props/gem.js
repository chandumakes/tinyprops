import { add, group, diamond, matte, ease, toss, wobble } from "../engine.js";
import { facets, puff } from "../parts.js";

export const gem = {
  name: "gem",
  title: "Diamond",
  use: "Premium",
  action: "Turns slowly and throws light everywhere.",
  yaw: 0.15,
  length: 2.8,
  hold: 1.1,
  make(root) {
    const all = group(root, 0, 0.16),
      N = 8,
      ring = (r, y, o) =>
        Array.from({ length: N }, (_, i) => {
          const a = ((i + o) / N) * Math.PI * 2;
          return [Math.cos(a) * r, y, Math.sin(a) * r];
        });
    all.sx = all.sy = all.sz = 1.06;
    // A proper cut: flat top, stars, kites, then two rows down to the point. `facet` in the engine knows the same faces.
    const pts = [
        ...ring(0.52, 1.62, 0.5),
        ...ring(0.8, 1.45, 0),
        ...ring(1, 1.2, 0.5),
        ...ring(1, 1.13, 0.5),
        ...ring(0.56, 0.66, 0),
        [0, 0.06, 0],
        [0, 1.62, 0],
      ],
      f = [];
    for (let i = 0; i < N; i++) {
      const p = (i + N - 1) % N,
        q = (i + 1) % N,
        a = (k) => k * N + i,
        b = (k) => k * N + p,
        c = (k) => k * N + q;
      f.push(
        [i, p, a(1)],
        [i, a(1), a(2)],
        [i, c(1), a(2)],
        [a(1), a(2), b(2)],
        [a(2), b(2), b(3)],
        [a(2), b(3), a(3)],
        [a(3), b(3), a(4)],
        [a(3), a(4), c(4)],
        [a(4), c(4), 5 * N],
        [i, q, 5 * N + 1],
      );
    }
    const cut = diamond("#a4e6ff");
    add(all, facets(pts, f, [0, 0.95, 0]), cut);
    const glint = matte("#ffffff");
    glint.glow = [1.2, 1.2, 1.2];
    const shine = [
      [-0.5, 1.62, 0.85, 0.3],
      [0.62, 1.34, 0.95, 0.24],
      [-0.12, 0.82, 0.95, 0.2],
      [0.2, 1.72, 0.7, 0.22],
    ].map(([x, y, z, r]) => {
      const o = add(
        root,
        puff(
          Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2,
              q = i % 2 ? r * 0.15 : r;
            return [Math.cos(a) * q, Math.sin(a) * q, 0.006];
          }),
          0.05,
          2,
        ),
        glint,
        x,
        y,
        z,
      );
      o.noShadow = true;
      return o;
    });
    return (t) => {
      const calm = 1 - ease(t, 2.1, 2.75);
      all.ry = ease(t, 0.05, 2.1) * Math.PI * 2;
      all.y = 0.16 + toss(t, 0.05, 2) * 0.16;
      all.rz = t < 0 ? 0 : Math.sin(t * 3.2) * 0.07 * ease(t, 0, 0.4) * (1 - ease(t, 1.6, 2.1));
      const flash = toss(t, 0.1, 0.6) + toss(t, 0.85, 1.35) + toss(t, 1.5, 2.1);
      cut.glow = [flash * 0.05, flash * 0.06, flash * 0.08];
      shine.forEach((o, i) => {
        const a = i
          ? toss(t, 0.3 + i * 0.36, 0.85 + i * 0.36)
          : t < 0
            ? 1
            : 1 -
              ease(t, 0, 0.15) +
              toss(t, 0.28, 0.72) +
              ease(t, 1.95, 2.2) +
              wobble(t, 2.2, 9, 5) * 0.2 * calm;
        o.sx = o.sy = o.sz = Math.max(0.001, a);
        o.show = a > 0.01;
        o.rz = t < 0 ? 0 : (1 - Math.min(1, a)) * 1.1;
      });
    };
  },
  sound(s) {
    [1568, 2093, 2637, 3136, 3951].forEach((n, i) =>
      s.tone(n, n, 0.6, 0.042, 0.1 + i * 0.3, "sine", 0.01),
    );
    s.hiss(6000, 1.3, 0.012, 0.2, 8500, 0.3);
    [1047, 1319, 1568].forEach((n) => s.tone(n, n, 0.8, 0.035, 1.95, "sine", 0.02));
  },
};
