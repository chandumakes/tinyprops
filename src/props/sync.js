import { add, group, lathe, tube, paint, ease, spring, wobble } from "../engine.js";

export const sync = {
  name: "sync",
  title: "Sync arrows",
  use: "Synced",
  action: "The arrows chase each other round.",
  yaw: -0.3,
  length: 2.3,
  hold: 1,
  make(root) {
    const all = group(root, 0, 0.95),
      R = 0.66;
    [
      ["#2f8bff", 0],
      ["#25c7a4", Math.PI],
    ].forEach(([c, a]) => {
      const g = group(all),
        m = paint(c, 0.36);
      g.rz = a;
      const at = (k) => [Math.cos(k) * R, Math.sin(k) * R, 0],
        from = 0.12,
        to = 2.3;
      add(
        g,
        tube(
          Array.from({ length: 40 }, (_, i) => at(from + ((to - from) * i) / 39)),
          0.135,
          20,
        ),
        m,
      );
      const h = group(g, ...at(to - 0.04));
      h.rz = to;
      add(
        h,
        lathe([
          [0, 0],
          [0.34, 0, 0.06],
          [0, 0.5, 0.07],
        ]),
        m,
      );
    });
    return (t) => {
      const wind = ease(t, 0, 0.2) * (1 - ease(t, 0.2, 0.34)),
        k = t < 0.2 ? 0 : t < 1 ? ease(t, 0.2, 1) : 1,
        calm = 1 - ease(t, 1.6, 2.25);
      all.rz = -wind * 0.24 + k * Math.PI * 2 + wobble(t, 0.97, 12, 4.5) * 0.22 * calm;
      const s = 1 - Math.sin(k * Math.PI) * 0.07 + Math.max(0, wobble(t, 1, 13, 5)) * 0.1 * calm;
      all.sx = all.sy = s;
    };
  },
  sound(s) {
    s.hiss(700, 0.36, 0.07, 0.2, 2200, 0.08);
    s.hiss(2200, 0.34, 0.06, 0.56, 800, 0.04);
    s.tone(880, 880, 0.1, 0.09, 1, "triangle");
    s.tone(1319, 1319, 0.32, 0.08, 1.11, "triangle");
  },
};
