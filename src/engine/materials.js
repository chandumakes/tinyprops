// What a part is made of. Change a material while a prop plays to fade it or light it up.
const lin = (h) =>
  [1, 3, 5].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
const stuff = (c, metal, rough, coat, glass = 0, f = [0, 0, 0, 0]) => ({
  c: lin(c),
  q: [metal, rough, coat, glass],
  glow: [0, 0, 0],
  f,
});
export const paint = (c, rough = 0.38) => stuff(c, 0, rough, 1);
export const matte = (c) => stuff(c, 0, 0.9, 0);
/** `shine` 1 mirrors the room. Lower keeps more of its own colour. */
export const metal = (c, rough = 0.22, shine = 1) => stuff(c, shine, rough, 0);
export const wood = (c) => stuff(c, 0, 0.5, 0.6, 0, [2, 1, 0, 0]);
export const card = (c) => stuff(c, 0, 0.92, 0, 0, [3, 1, 0, 0]);
export const crumb = (c) => stuff(c, 0, 0.95, 0, 0, [4, 1, 0, 0]);
export const sand = (c) => stuff(c, 0, 0.9, 0, 0, [5, 1, 0, 0]);
export const wax = (c) => stuff(c, 0, 0.5, 0.35, 0, [6, 1, 0, 0]);
/** Shiny coloured foil: half paint, half metal. */
export const foil = (c) => stuff(c, 0.5, 0.3, 0.8);
/** A see-through flame; its shape should be about .6 tall. */
export const flame = () => stuff("#ff9a1f", 0, 0.5, 0, 1, [8, 0, 0, 0]);
/** Soft smoke. Fade it by changing `q[3]`. */
export const smoke = (c) => stuff(c, 0, 1, 0, 0.4, [8.5, 0, 0, 0]);
/** Light you can see. `beam` hangs under a lamp, from height `top` down over `len`. `pool` is where it lands, on a flat `pit`. Fade them by changing `q[3]`. */
export const beam = (c, top, len) => stuff(c, 0, 1, 0, 0.5, [8.8, len, top, 0]),
  pool = (c, r) => stuff(c, 0, 1, 0, 0.5, [8.8, 0, r, 0]);
/** A cut stone. Light bounces around inside it, off the same facets as the `gem` prop. */
export const diamond = (c) => stuff(c, 0, 0.05, 1, 0, [7.2, 0, 0, 0]);
export const rubber = (c) => stuff(c, 0, 0.55, 0.5);
/** The inside of a hole, drawn on a flat `pit` shape: half width, half depth (0 = round), how deep. */
export const hollow = (c, a, b, deep) => stuff(c, 0, 0.8, 0, 0, [b ? 10 : 11, a, b, deep]);
export const glass = (c = "#ffffff", a = 0.1) => stuff(c, 0, 0.05, 0, a);
export const glow = (c, k = 1) => {
  const m = matte(c);
  m.glow = m.c.map((x) => x * k);
  return m;
};
export const steel = metal("#d9dbde"),
  chrome = steel,
  brass = metal("#ffb638", 0.3, 0.55),
  ink = matte("#2a2725");
