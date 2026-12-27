// Motion as plain functions of time, so a prop looks the same at a given moment however it got there.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** 0 before a, 1 after b, smooth between. */
export const ease = (t, a, b) => {
  const k = clamp((t - a) / (b - a));
  return k * k * (3 - 2 * k);
};
/** A shake that starts at a and dies out. */
export const wobble = (t, a, speed = 24, fade = 7) =>
  t < a ? 0 : Math.exp(-(t - a) * fade) * Math.sin((t - a) * speed);
/** Goes from 0 to 1 at a, overshooting like a spring. */
export const spring = (t, a, speed = 20, fade = 8) =>
  t < a ? 0 : 1 - Math.exp(-(t - a) * fade) * Math.cos((t - a) * speed);
/** 0, up to 1, back to 0, like something thrown between a and b. */
export const toss = (t, a, b) => {
  const k = clamp((t - a) / (b - a));
  return 4 * k * (1 - k);
};
/** Stretches (q > 0) or squashes (q < 0) while keeping the volume. */
export const squash = (o, q) => {
  o.sx = o.sz = 1 - q / 2;
  o.sy = 1 + q;
};
/** Leans an object over its own edge, `half` away from the middle. */
export const tip = (o, a, half) => {
  const e = a > 0 ? -half : half;
  o.rz = a;
  o.x = e - Math.cos(a) * e;
  o.y = -Math.sin(a) * e;
};
