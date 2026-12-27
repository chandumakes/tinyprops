import { add, group, cyl, lathe, wood, sand, brass, glass, ease, wobble } from "../engine.js";

export const hourglass = {
  name: "hourglass",
  title: "Hourglass",
  use: "Loading",
  action: "Flips over and lets the sand run.",
  yaw: 0.35,
  length: 3.6,
  hold: 2.2,
  make(root) {
    const all = group(root, 0, 1),
      oak = wood("#b97342"),
      grit = sand("#e8b765"),
      clear = glass("#eaf4ff", 0.07);
    for (const g of [-1, 1]) {
      const end = group(all);
      if (g < 0) end.rx = Math.PI;
      add(
        end,
        lathe([
          [0, 0.84],
          [0.66, 0.84, 0.02],
          [0.68, 0.88, 0.02],
          [0.75, 0.9, 0.03],
          [0.75, 0.98, 0.04],
          [0.66, 1, 0.02],
          [0, 1],
        ]),
        oak,
      );
      add(
        end,
        lathe([
          [0, 0.76],
          [0.5, 0.76, 0.01],
          [0.56, 0.85, 0.02],
          [0, 0.85],
        ]),
        brass,
      );
    }
    const post = cyl(0.05, 0.05, 1.72);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      add(all, post, oak, Math.cos(a) * 0.63, 0, Math.sin(a) * 0.63);
    }
    const bulb = (d) => [
      [0.3 - d, -0.78 + d, 0.1],
      [0.5 - d, -0.7, 0.16],
      [0.5 - d, -0.4, 0.3],
      [0.055 - d * 0.8, -0.03, 0.1],
      [0.055 - d * 0.8, 0.03, 0.1],
      [0.5 - d, 0.4, 0.3],
      [0.5 - d, 0.7, 0.16],
      [0.3 - d, 0.78 - d, 0.1],
    ];
    add(all, lathe(bulb(0)), clear);
    const half = (g) => {
        const h = group(all);
        if (g < 0) h.rz = Math.PI;
        const funnel = add(
            h,
            lathe([
              [0, 0.03],
              [0.035, 0.05],
              [0.44, 0.4, 0.12],
              [0.44, 0.56, 0.01],
              [0.2, 0.52, 0.1],
              [0, 0.47],
            ]),
            grit,
          ),
          mound = add(
            h,
            lathe([
              [0, 0],
              [0.44, 0, 0.06],
              [0.45, 0.14, 0.1],
              [0.2, 0.27, 0.2],
              [0, 0.36],
            ]),
            grit,
            0,
            0.77,
          );
        mound.rx = Math.PI;
        return { funnel, mound };
      },
      top = half(1),
      low = half(-1),
      stream = add(all, cyl(0.014, 0.02, 0.62, 0.005), grit, 0, -0.36);
    const size = (o, k) => {
        o.show = k > 0.01;
        o.sx = o.sy = o.sz = Math.cbrt(k);
      },
      heap = (o, k) => {
        o.show = k > 0.01;
        o.sx = o.sz = Math.min(1, 0.35 + k * 0.75);
        o.sy = k;
      };
    return (t) => {
      const flip = ease(t, 0, 0.75),
        run = ease(t, 0.85, 3.3),
        slide = ease(t, 0.3, 0.62),
        turned = t >= 0.75;
      all.rz = turned ? wobble(t, 0.75, 22, 8) * 0.06 : Math.PI * flip;
      all.y = 1 + Math.sin(Math.PI * flip) * 0.3;
      if (turned) {
        size(top.funnel, 1 - run);
        heap(low.mound, run);
        size(low.funnel, 0);
        heap(top.mound, 0);
      } else {
        size(top.funnel, 0);
        heap(top.mound, 0);
        size(low.funnel, slide);
        heap(low.mound, 1 - slide);
      }
      stream.show = t > 0.85 && t < 3.15;
    };
  },
  sound(s) {
    s.hiss(500, 0.35, 0.06, 0.1, 900);
    s.tone(190, 110, 0.08, 0.14, 0.75, "triangle");
    s.hiss(5200, 2.2, 0.018, 0.9);
  },
};
