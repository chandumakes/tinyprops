import { add, group, box, matte, paint, glow, ease, clamp, squash, wobble } from "../engine.js";

export const printer = {
  name: "printer",
  title: "Printer",
  use: "Exported",
  action: "Prints a page, line by line.",
  yaw: -0.45,
  length: 3,
  hold: 1.75,
  make(root) {
    const all = group(root),
      body = paint("#5b6ee0"),
      dark = paint("#2c3568"),
      paper = matte("#fffaf0"),
      ink = matte("#8f97b8");
    add(all, box(1.7, 0.74, 1.15, 0.17), body, 0, 0.43);
    add(all, box(1.42, 0.16, 0.92, 0.07), dark, 0, 0.79);
    add(all, box(1.34, 0.22, 0.1, 0.045), dark, 0, 0.4, 0.55);
    add(all, box(1.3, 0.05, 0.5, 0.02), dark, 0, 0.1, 0.66);
    const lit = glow("#5be08a", 0.35);
    add(all, box(0.12, 0.07, 0.04, 0.015), lit, 0.62, 0.66, 0.565);
    const feed = group(all, 0, 0.72, -0.24);
    feed.rx = -0.3;
    const sheet = add(feed, box(1.06, 1.1, 0.03, 0.012), matte("#d3e2ff"), 0, 0.55);
    add(all, box(1.2, 0.5, 0.05, 0.02), dark, 0, 0.95, -0.4).rx = -0.3;
    const out = group(all, 0, 0.38, 0);
    add(out, box(1.06, 0.022, 0.95, 0.008), paper);
    for (let i = 0; i < 4; i++)
      add(
        out,
        box(i ? 0.8 : 0.42, 0.008, 0.055, 0.003),
        i ? ink : paint("#f0692a"),
        i ? 0 : -0.19,
        0.013,
        0.33 - i * 0.17,
      );
    return (t) => {
      // Four pushes, a short rest between each.
      const step =
          [0, 1, 2, 3].reduce((q, i) => q + ease(t, 0.25 + i * 0.33, 0.46 + i * 0.33), 0) / 4,
        take = ease(t, 2.05, 2.5),
        busy = t > 0.2 && t < 1.55;
      out.show = t > 0.24 && take < 0.98;
      out.z = 0.2 + step * 0.72;
      out.y = 0.38 - step * 0.1 + take * 1.5;
      out.rx = step * 0.14 - take * 0.5;
      out.sx = out.sy = out.sz = Math.max(0.001, 1 - ease(t, 2.25, 2.5));
      sheet.y = 0.55 - step * 0.62 + 0.62 * ease(t, 2.35, 2.75);
      lit.glow = [0.12, 0.75, 0.3].map(
        (x) => x * (busy ? 0.3 + 0.7 * Math.abs(Math.sin(t * 14)) : 0.3),
      );
      all.x = busy ? Math.sin(t * 70) * 0.006 : 0;
      squash(all, (busy ? Math.sin(t * 19) * 0.012 : 0) - wobble(t, 1.46, 24, 8) * 0.05);
    };
  },
  sound(s) {
    for (let i = 0; i < 4; i++) {
      s.hiss(1700 + (i % 2) * 500, 0.2, 0.09, 0.25 + i * 0.33, 1300);
      s.tone(150, 165, 0.19, 0.05, 0.25 + i * 0.33, "square");
    }
    s.tone(1175, 1175, 0.22, 0.08, 1.52);
    s.hiss(1800, 0.3, 0.06, 2.08, 3400);
  },
};
