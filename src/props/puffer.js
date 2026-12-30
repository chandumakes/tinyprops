import {
  add,
  group,
  ball,
  lathe,
  plate,
  tube,
  paint,
  ink,
  clamp,
  ease,
  spring,
  wobble,
} from "../engine.js";
import { file } from "../parts.js";

export const puffer = {
  name: "puffer",
  title: "Pufferfish",
  use: "File too big",
  action: "Chokes on a file, spits it out and tries again.",
  yaw: -0.8,
  length: 2.7,
  hold: 0.72,
  make(root) {
    const all = group(root, -0.12, 1),
      skin = paint("#35bdf0", 0.36),
      cream = paint("#fff3dc", 0.45),
      fin = paint("#ff7d5c", 0.4),
      tip = paint("#1f8fe0", 0.4),
      blush = paint("#ff8f7a", 0.5),
      white = paint("#ffffff", 0.25);
    // Everything on the body grows with it. The spikes grow a little more, so they come out when it's full.
    const body = group(all),
      spikes = group(all),
      N = 58;
    add(body, ball(0.66, 0.96), skin);
    add(body, ball(0.64, 0.86), cream, 0.05, -0.085).sz = 0.97;
    const cone = lathe([
      [0, 0],
      [0.052, 0],
      [0.014, 0.15, 0.01],
      [0, 0.155],
    ]);
    for (let i = 0; i < N; i++) {
      const y = 1 - ((i + 0.5) / N) * 2,
        r = Math.sqrt(1 - y * y),
        a = i * 2.39996,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r;
      if (x > 0.62) continue; // The face stays smooth.
      const turn = group(spikes);
      turn.ry = -Math.atan2(z, x);
      const lean = group(turn);
      lean.rz = -Math.acos(y);
      add(lean, cone, y < -0.12 ? cream : tip, 0, 0.61);
    }
    const eyes = [-1, 1].map((g) => {
      const e = group(body, 0.42, 0.27, g * 0.39);
      e.ry = g * -0.62;
      add(e, ball(0.185), white);
      const roll = group(e),
        p = group(roll, 0.105);
      add(p, ball(0.105), ink);
      add(p, ball(0.033), white, 0.085, 0.045, g * -0.03);
      const c = add(body, ball(0.1, 0.6), blush, 0.49, -0.02, g * 0.41);
      c.sx = 0.45;
      c.ry = g * -0.7;
      return { roll, p };
    });
    // Round lips with a hole for the file.
    const lips = group(body, 0.655, -0.03);
    add(
      lips,
      tube(
        Array.from({ length: 33 }, (_, i) => {
          const a = (i / 32) * Math.PI * 2;
          return [0, Math.cos(a) * 0.105, Math.sin(a) * 0.12];
        }),
        0.05,
        14,
      ),
      fin,
    );
    add(lips, ball(0.1, 1), paint("#9c3b2c"), -0.03).sx = 0.3;
    const wings = [-1, 1].map((g) => {
      const w = group(body, -0.02, -0.02, g * 0.6),
        f = add(w, ball(0.2, 0.75), fin, -0.06, 0, g * 0.13);
      f.sx = 0.75;
      f.sz = 1;
      f.sy = 0.32;
      return w;
    });
    const tail = group(body, -0.62, 0.02);
    add(
      tail,
      plate(
        [
          [0.08, -0.07, 0.03],
          [-0.33, -0.25, 0.1],
          [-0.25, 0, 0.08],
          [-0.33, 0.25, 0.1],
          [0.08, 0.07, 0.03],
        ],
        0.1,
        { bevel: 0.045 },
      ),
      fin,
    );
    const page = group(root);
    file(page, "#ff8a3c", 0, -0.06);
    return (t) => {
      // Holds its breath, spits, goes small and flutters, then gulps the file again and fills up.
      const strain = ease(t, 0.02, 0.34) * (1 - ease(t, 0.4, 0.44)),
        out = ease(t, 0.4, 0.62),
        full = t < 1.55 ? 1 - out : clamp(spring(t, 1.62, 11, 4.6), 0, 1.3),
        done = ease(t, 2.35, 2.68),
        k = t < 0 ? 1 : 0.62 + 0.38 * (full + (1 - full) * done) + strain * 0.1,
        shake = Math.sin(t * 62) * strain * 0.02,
        flutter =
          t > 0.42 && t < 1.2 ? Math.sin((t - 0.42) * 38) * (1 - ease(t, 0.42, 1.15)) * 0.09 : 0;
      body.sx = body.sy = body.sz = k;
      body.sy = k * (1 + flutter * 0.7);
      body.sx = k * (1 - flutter * 0.7);
      const s = Math.max(0.3, 1 + (k - 1) * 1.55);
      spikes.sx = spikes.sy = spikes.sz = s;
      all.x = -0.12 + shake - (t < 0 ? 0 : wobble(t, 0.42, 9, 4) * 0.22);
      all.y = 1 + flutter * 0.5 - (t < 0 ? 0 : out * (1 - ease(t, 1.5, 1.8)) * 0.1);
      all.rz = (t < 0 ? 0 : -wobble(t, 0.42, 10, 4) * 0.2) + strain * 0.08;
      // The file: out in an arc, over, and back between the lips.
      const f = clamp((t - 0.42) / 1.13),
        fly = t > 0.42 && t < 1.55,
        up = 4 * f * (1 - f),
        mouth = all.x + 0.69 * k;
      page.x = mouth + (fly ? up * 0.16 : 0);
      page.y = all.y - 0.03 + (fly ? up * 0.82 : 0) + Math.sin(all.rz) * 0.7;
      page.rz = -Math.PI / 2 + (fly ? Math.PI * 2 * ease(f, 0, 1) : 0) + all.rz + shake * 3;
      page.z = fly ? up * 0.1 : 0;
      page.sx = page.sy = page.sz = 1.12;
      const wide = strain * 0.16 + (t > 0.44 && t < 1.5 ? 0.06 : 0);
      eyes.forEach((e) => {
        e.p.sy = e.p.sz = 1 - wide * 1.6;
        // It watches the file go up.
        e.roll.rz = fly ? up * 0.42 : strain * -0.3;
      });
      const beat = t < 0 ? 0 : Math.sin(t * 34) * (0.1 + 0.4 * out) * (1 - ease(t, 1.7, 2.3));
      wings.forEach((w, i) => (w.rx = (i ? -1 : 1) * (0.25 + beat)));
      tail.ry = t < 0 ? 0 : Math.sin(t * 24) * 0.4 * (1 - ease(t, 1.9, 2.5));
    };
  },
  sound(s) {
    s.tone(210, 330, 0.36, 0.05, 0.03, "triangle", 0.15);
    s.tone(520, 900, 0.07, 0.13, 0.41, "sine");
    s.hiss(900, 0.5, 0.1, 0.43, 300, 0.01);
    s.tone(190, 85, 0.5, 0.05, 0.44, "sawtooth", 0.02);
    s.tone(420, 170, 0.11, 0.12, 1.55, "sine");
    s.tone(180, 420, 0.24, 0.07, 1.64, "triangle", 0.05);
  },
};
