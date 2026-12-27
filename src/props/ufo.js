import {
  add,
  group,
  ball,
  lathe,
  pit,
  tube,
  paint,
  matte,
  glass,
  beam,
  pool,
  steel,
  clamp,
  ease,
  spring,
  wobble,
} from "../engine.js";
import { file } from "../parts.js";

export const ufo = {
  name: "ufo",
  title: "Flying saucer",
  use: "Upload",
  action: "Beams a file up and away.",
  yaw: -0.25,
  length: 3.6,
  hold: 1.15,
  make(root, light) {
    const ship = group(root, 0, 1.36),
      hull = paint("#a78bfa", 0.3),
      rim = paint("#7c5ce6", 0.35),
      green = paint("#7ddc6f", 0.4),
      dark = paint("#2d2350", 0.3),
      bulbs = [];
    add(
      ship,
      lathe([
        [0, -0.2],
        [0.34, -0.2, 0.04],
        [0.92, -0.02, 0.05],
        [0.92, 0.04, 0.05],
        [0.44, 0.2, 0.08],
        [0, 0.22],
      ]),
      hull,
    );
    add(
      ship,
      lathe([
        [0.86, -0.035],
        [0.95, -0.02, 0.03],
        [0.95, 0.045, 0.03],
        [0.86, 0.06],
      ]),
      rim,
    );
    add(
      ship,
      lathe([
        [0, -0.235],
        [0.3, -0.23, 0.02],
        [0.34, -0.17],
      ]),
      rim,
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2,
        m = matte("#ffd75e");
      add(ship, ball(0.055), m, Math.cos(a) * 0.68, 0.115, Math.sin(a) * 0.68);
      bulbs.push(m);
    }
    // The pilot, waving under the glass.
    const pilot = group(ship, 0, 0.2);
    add(pilot, ball(0.17, 1.05), green, 0, 0.15);
    for (const g of [-1, 1]) {
      const e = add(pilot, ball(0.045, 1.4), dark, g * 0.075, 0.17, 0.14);
      e.sz = 0.6;
      add(
        pilot,
        tube(
          [
            [g * 0.06, 0.28, 0],
            [g * 0.1, 0.39, 0],
          ],
          0.014,
          8,
        ),
        green,
      );
      add(pilot, ball(0.03), green, g * 0.1, 0.4);
    }
    const clear = glass("#dff3ff", 0.13);
    clear.q[1] = 0.7;
    const dome = add(
      ship,
      lathe(
        Array.from({ length: 19 }, (_, i) => {
          const a = ((i / 18) * Math.PI) / 2;
          return [Math.cos(a) * 0.42, Math.sin(a) * 0.47];
        }),
      ),
      clear,
      0,
      0.17,
    );
    dome.noShadow = true;
    const doc = file(root, "#4a9bff", 0, 0, 0);
    doc.kids.forEach((o) => {
      o.mat.glow = o.mat.c.map((v) => v * 0.32);
    });
    const ray = beam("#b9f5a8", 1.12, 1.35),
      spot = pool("#b9f5a8", 0.85),
      shaft = add(
        root,
        lathe(
          [
            [0.27, 1.12],
            [0.52, 0],
          ],
          60,
        ),
        ray,
      ),
      patch = add(root, pit(0.8), spot, 0, 0.006);
    shaft.noShadow = patch.noShadow = true;
    return (t) => {
      const rest = t < 0,
        on = ease(t, 0.25, 0.45) * (1 - ease(t, 1.62, 1.8)),
        k = clamp((t - 0.55) / 1.05),
        rise = k * k * (0.4 + 0.6 * k),
        gulp = Math.max(0, wobble(t, 1.62, 13, 5)),
        hover = rest ? 0 : Math.sin(t * 5) * 0.03 * ease(t, 0, 0.3) * (1 - ease(t, 3, 3.5));
      ship.y = 1.36 + hover - gulp * 0.1 + ease(t, 0, 0.25) * (1 - ease(t, 2.1, 2.6)) * 0.06;
      ship.rz = wobble(t, 0.02, 9, 3) * 0.08 + wobble(t, 1.62, 10, 3) * 0.1;
      ship.ry = (ease(t, 1.7, 2.7) * Math.PI) / 2;
      ship.sx = ship.sz = 1 + gulp * 0.07;
      ship.sy = 1 - gulp * 0.1;
      pilot.rz = rest ? 0 : Math.sin(t * 12) * 0.12 * ease(t, 1.7, 1.9) * (1 - ease(t, 2.6, 2.9));
      pilot.ry = -ship.ry;
      pilot.y =
        0.2 + Math.abs(Math.sin(t * 12)) * 0.05 * ease(t, 1.7, 1.9) * (1 - ease(t, 2.6, 2.9));
      // The file goes up small, and the next one pops up in its place.
      const next = t > 2.35,
        s = next ? spring(t, 2.4, 15, 6.5) : 1 - ease(k, 0.62, 1) * 0.75;
      doc.show = rest || next ? s > 0.01 : k < 1;
      doc.sx = doc.sy = doc.sz = Math.max(0.001, s * 1.2);
      doc.y = next ? 0 : rise * 1.08;
      doc.ry = next || rest ? 0 : Math.sin(rise * Math.PI * 2) * 0.7;
      doc.rz = next || rest ? 0 : Math.sin(t * 26) * 0.05 * ease(t, 0.35, 0.5) * (1 - k);
      ray.q[3] = 0.5 * on;
      spot.q[3] = 0.6 * on;
      shaft.show = patch.show = on > 0.01;
      light.at = [0, 0.75, 0.3];
      light.power = on * 0.5;
      light.c = [0.55, 1, 0.45];
      bulbs.forEach((m, i) => {
        const b = rest
          ? 0
          : Math.max(0, Math.sin(t * 9 - i * 0.8)) * ease(t, 0.1, 0.3) * (1 - ease(t, 2.6, 3));
        m.glow = [b * 0.9, b * 0.7, b * 0.2];
      });
    };
  },
  sound(s) {
    s.tone(220, 520, 0.3, 0.06, 0.04, "sine", 0.08);
    for (let i = 0; i < 6; i++)
      s.tone(420 + i * 70, 560 + i * 80, 0.16, 0.05, 0.4 + i * 0.19, "sine", 0.04);
    s.tone(380, 1250, 0.16, 0.12, 1.6, "sine", 0.02);
    s.tone(260, 240, 0.5, 0.03, 1.75, "sine", 0.15);
    s.tone(520, 880, 0.09, 0.07, 2.42, "sine", 0.01);
  },
};
