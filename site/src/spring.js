export const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// One spring for everything that moves by hand. It can be caught and sent elsewhere halfway, and keeps its speed.
const moving = new Set();
let last = 0;
const tick = (now) => {
  const dt = Math.min(0.032, (now - last) / 1000);
  last = now;
  for (const s of moving) s.step(dt);
  if (moving.size) requestAnimationFrame(tick);
};
export const spring = (v, draw, stiff = 260, damp = 26) => {
  const s = {
    v,
    to: v,
    speed: 0,
    draw: () => draw(s.v),
    hold(v) {
      moving.delete(s);
      s.v = v;
      s.speed = 0;
      draw(v);
    },
    go(to) {
      s.to = to;
      if (calm) return s.set(to);
      if (!moving.size) {
        last = performance.now();
        requestAnimationFrame(tick);
      }
      moving.add(s);
    },
    set(to) {
      s.v = s.to = to;
      s.speed = 0;
      moving.delete(s);
      draw(to);
      s.done?.();
    },
    step(dt) {
      for (let i = 0; i < 4; i++) {
        s.speed += (((s.to - s.v) * stiff - s.speed * damp) * dt) / 4;
        s.v += (s.speed * dt) / 4;
      }
      if (Math.abs(s.to - s.v) < 0.0005 && Math.abs(s.speed) < 0.005) s.set(s.to);
      else draw(s.v);
    },
  };
  return s;
};
