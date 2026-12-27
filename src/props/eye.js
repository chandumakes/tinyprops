import { add, group, ball, lathe, tube, paint, ink, ease, wobble, squash } from "../engine.js";

export const eye = {
  name: "eye",
  title: "Eye",
  use: "Password shown",
  action: "Blinks, then looks around.",
  yaw: 0,
  length: 2.4,
  hold: 1,
  make(root) {
    const all = group(root, 0, 0.98),
      look = group(all),
      R = 0.86;
    add(look, ball(R), paint("#ffffff", 0.22));
    const cap = (r, z, m, k = 0.16) => {
      const o = add(look, ball(r), m, 0, 0, z);
      o.sz = k;
      return o;
    };
    cap(0.46, 0.695, paint("#2f8cf5", 0.25), 0.4);
    cap(0.36, 0.755, paint("#62b8ff", 0.25), 0.4);
    const dot = cap(0.21, 0.855, ink, 0.3);
    const shine = add(look, ball(0.075), paint("#ffffff", 0.3), -0.12, 0.13, 0.885);
    shine.sz = 0.5;
    shine.noShadow = true;
    const half = lathe(
        [
          ...Array.from({ length: 25 }, (_, i) => {
            const a = ((i / 24) * Math.PI) / 2;
            return [Math.cos(a) * 0.99, Math.sin(a) * 0.99];
          }),
        ],
        72,
      ),
      skin = paint("#ff8a7a", 0.45),
      lids = [1, -1].map((g) => {
        const h = group(all);
        const o = add(h, half, skin);
        if (g < 0) o.rx = Math.PI;
        add(
          h,
          tube(
            Array.from({ length: 41 }, (_, i) => {
              const a = (i / 40) * Math.PI * 2;
              return [Math.cos(a) * 0.975, 0, Math.sin(a) * 0.975];
            }),
            0.045,
            12,
          ),
          skin,
        );
        return h;
      });
    return (t) => {
      const blink = (a) => ease(t, a, a + 0.09) * (1 - ease(t, a + 0.11, a + 0.24)),
        b = Math.max(blink(0.05), blink(0.36), blink(1.75));
      lids[0].rx = -0.62 + b * 0.74;
      lids[1].rx = 0.72 - b * 0.6;
      look.ry =
        (ease(t, 0.68, 0.8) * -1.5 + ease(t, 1.12, 1.28) * 3 - ease(t, 1.72, 1.86) * 1.5) * 0.3;
      look.rx = (ease(t, 0.68, 0.8) - ease(t, 1.72, 1.86)) * -0.1;
      const w = 1 + (ease(t, 0.6, 0.72) - ease(t, 1.75, 1.9)) * 0.12;
      dot.sx = dot.sy = w;
      squash(all, -b * 0.05 + wobble(t, 0.6, 16, 6) * 0.03);
    };
  },
  sound(s) {
    for (const a of [0.05, 0.36, 1.75]) {
      s.tone(520, 260, 0.06, 0.1, a + 0.03, "triangle");
      s.tone(300, 620, 0.06, 0.08, a + 0.13, "triangle");
    }
    s.tone(700, 900, 0.08, 0.06, 0.7, "sine", 0.01);
    s.tone(900, 660, 0.1, 0.06, 1.16, "sine", 0.01);
  },
};
