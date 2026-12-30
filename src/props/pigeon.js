import {
  add,
  group,
  ball,
  box,
  lathe,
  plate,
  tube,
  paint,
  brass,
  clamp,
  ease,
  squash,
  toss,
  wobble,
} from "../engine.js";
import { bar, egg, eye, heart, melt, slab, wing } from "../parts.js";

const DROP = 0.98;
export const pigeon = {
  name: "pigeon",
  title: "Carrier pigeon",
  use: "Not delivered",
  action: "Flaps, drops your letter, and looks sorry about it.",
  yaw: -0.5,
  length: 3.5,
  hold: 1.72,
  make(root) {
    const all = group(root, -0.08),
      grey = paint("#9fb0cc", 0.45),
      pale = paint("#dbe4f3", 0.45),
      mid = paint("#8598c0", 0.45),
      deep = paint("#5f719c", 0.45),
      shine = paint("#3fae9b", 0.22),
      violet = paint("#9a6bd6", 0.22),
      orange = paint("#ff9446", 0.4),
      blue = paint("#2f62d9", 0.38),
      paper = paint("#fff8ea", 0.5),
      fold = paint("#efe0c4", 0.55),
      red = paint("#ef4455", 0.35),
      black = paint("#26283f", 0.3);
    const bird = group(all);
    // Two pink feet that stay on the ground.
    const feet = [-1, 1].map((g) => {
      const f = group(all, g * 0.15, 0, 0.04);
      add(
        f,
        tube(
          [
            [0, 0.3, 0],
            [0, 0.05, 0],
          ],
          0.034,
          10,
        ),
        orange,
      );
      for (const a of [-0.5, 0, 0.5])
        add(
          f,
          tube(
            [
              [0, 0.034, 0],
              [Math.sin(a) * 0.17, 0.028, Math.cos(a) * 0.17],
            ],
            0.028,
            10,
          ),
          orange,
        );
      return f;
    });
    const body = group(bird, 0, 0.24);
    add(
      body,
      melt(
        [
          egg([0, 0.42, -0.04], [0.4, 0.4, 0.46]),
          bar([0, 0.6, 0.12], [0, 0.98, 0.14], 0.19),
          bar([0, 0.36, -0.3], [0, 0.42, -0.72], 0.12),
        ],
        0.2,
        [0, 0.46, 0],
        1.3,
        72,
        100,
      ),
      grey,
      0,
      -0.02,
    );
    const chest = add(body, ball(0.32, 1), pale, 0, 0.38, 0.17);
    chest.sx = 0.98;
    // The bit of neck that shines green and purple.
    for (const [y, r, m] of [
      [0.76, 0.215, violet],
      [0.86, 0.205, shine],
    ]) {
      const n = add(body, ball(r, 0.42), m, 0, y, 0.13);
      n.rx = 0.12;
    }
    for (const x of [-0.09, 0, 0.09]) {
      const f = add(
        body,
        box(0.1, 0.04, 0.34, 0.018),
        x ? deep : grey,
        x,
        0.42 + (x ? 0 : 0.012),
        -0.76,
      );
      f.ry = -x * 1.4;
    }
    const head = group(body, 0, 1.06, 0.15);
    add(head, ball(0.24, 0.95), grey);
    const beak = group(head, 0, -0.03, 0.215);
    const upper = add(
      beak,
      lathe([
        [0, 0.17],
        [0.03, 0.13, 0.02],
        [0.07, 0, 0.02],
        [0, -0.02],
      ]),
      orange,
    );
    upper.rx = Math.PI / 2 + 0.12;
    upper.sz = 0.7;
    add(head, ball(0.045, 0.7), pale, 0, 0.018, 0.232);
    const eyes = [-1, 1].map((g) => eye(head, 0.048, g * 0.145, 0.045, 0.17, g * 0.62));
    const brows = [-1, 1].map((g) => {
      const b = group(head, g * 0.135, 0.13, 0.2);
      add(b, box(0.1, 0.024, 0.03, 0.01), deep);
      b.ry = g * 0.5;
      return b;
    });
    // A postman's cap.
    const cap = group(head, 0, 0.17, -0.01);
    cap.rx = -0.1;
    add(
      cap,
      lathe([
        [0, -0.02],
        [0.215, -0.02, 0.02],
        [0.215, 0.07, 0.02],
        [0.265, 0.15, 0.05],
        [0.2, 0.2, 0.05],
        [0, 0.205],
      ]),
      blue,
    );
    add(
      cap,
      lathe([
        [0.2, 0],
        [0.224, 0, 0.005],
        [0.224, 0.05, 0.005],
        [0.2, 0.05],
      ]),
      black,
    );
    const peak = add(cap, ball(0.17, 0.2), black, 0, 0, 0.16);
    peak.sz = 0.95;
    peak.rx = 0.25;
    add(cap, ball(0.035, 1), brass, 0, 0.085, 0.235).sz = 0.5;
    const wings = [-1, 1].map((g) => {
      const w = wing(body, g, [
        [deep, 6, 0.66, 0.36, 0.17, 0.0, 1.22, 0.5, 1.75, -0.15],
        [mid, 5, 0.42, 0.26, 0.165, 0.045, 1.16, 0.34, 1.6, -0.2],
        [grey, 4, 0.27, 0.2, 0.17, 0.085, 1.1, 0.2, 1.5, -0.25],
      ]);
      w.x = g * 0.335;
      w.y = 0.6;
      w.z = 0.1;
      return w;
    });
    // The letter nobody was in for.
    const mail = group(all),
      env = group(mail);
    add(env, plate(slab(0.56, 0.38, 0.04), 0.05, { bevel: 0.018 }), paper);
    add(
      env,
      plate(
        [
          [-0.26, 0.17, 0.02],
          [0, -0.05, 0.05],
          [0.26, 0.17, 0.02],
        ],
        0.02,
        { bevel: 0.007 },
      ),
      fold,
      0,
      0,
      0.026,
    );
    add(env, plate(heart(0.062), 0.03, { bevel: 0.01 }), red, 0, -0.03, 0.038);
    return (t) => {
      const flapping = ease(t, 0.12, 0.24) * (1 - ease(t, 0.92, 1.06)),
        beat = t < 0 ? 0 : (0.5 - Math.cos((t - 0.12) * 30) * 0.5) * flapping,
        up = toss(t, 0.22, 1.08),
        shrug = ease(t, 1.62, 1.8) * (1 - ease(t, 2.05, 2.25)),
        look = ease(t, 1.18, 1.32) * (1 - ease(t, 1.5, 1.64)),
        sorry = ease(t, 1.56, 1.72) * (1 - ease(t, 2.5, 2.7)),
        pick = ease(t, 2.42, 2.66) * (1 - ease(t, 2.74, 3)),
        land = wobble(t, 1.08, 24, 8);
      bird.y = up * 0.34;
      bird.rx = pick * 0.62 + look * 0.12;
      bird.rz = flapping * Math.sin(t * 15) * 0.04;
      squash(body, -land * 0.09 + shrug * 0.03);
      feet.forEach((f, i) => {
        f.y = up * 0.32;
        f.rx = flapping * 0.4 * (i ? 1 : 0.7);
      });
      wings.forEach((w, i) => {
        const g = i ? 1 : -1;
        w.rz = g * (0.1 + beat * 1.6 + shrug * 0.8 + pick * 0.25);
        w.spread(Math.max(beat, flapping * 0.55, shrug * 0.7));
      });
      head.rx = look * 0.5 - sorry * 0.05 + (t < 0 ? 0 : Math.sin(t * 30) * 0.06 * flapping);
      head.rz = sorry * 0.24;
      head.z = 0.15 + pick * 0.12;
      brows.forEach((b, i) => {
        b.show = sorry > 0.05;
        b.rz = (i ? -1 : 1) * 0.45 * sorry;
        b.y = 0.13 + sorry * 0.02;
      });
      const blink =
        1 -
        0.9 *
          (ease(t, 2.14, 2.18) * (1 - ease(t, 2.2, 2.27)) +
            ease(t, 1.4, 1.44) * (1 - ease(t, 1.46, 1.52)));
      eyes.forEach((e) => (e.sy = blink));
      // In its beak, on the floor, and in its beak again.
      const grab = 2.7,
        fall = clamp((t - DROP) / 0.24),
        hx = 0,
        lift = up * 0.34,
        c = Math.cos(bird.rx),
        q = Math.sin(bird.rx),
        by = 1.18 + 0.03,
        bz = 0.52 + (head.z - 0.15),
        beakY = lift + by * c - bz * q,
        beakZ = by * q + bz * c;
      const floor = [0.02, 0.05, 0.86];
      if (t < DROP || t > grab) {
        mail.x = hx;
        mail.y = beakY - 0.2 * c;
        mail.z = beakZ + 0.03;
        mail.rx =
          bird.rx +
          (t < 0 ? 0 : Math.sin(t * 15) * 0.12 * flapping) +
          wobble(t, grab, 16, 5) * 0.25;
        mail.rz = flapping * Math.sin(t * 12) * 0.1;
      } else {
        const f = fall * fall;
        mail.x = floor[0] * f;
        mail.y = 1.05 + (floor[1] - 1.05) * f + Math.abs(wobble(t, DROP + 0.24, 20, 9)) * 0.06;
        mail.z = 0.55 + (floor[2] - 0.55) * f;
        mail.rx = -1.3 * f;
        const reach = ease(t, 2.5, grab);
        mail.y += (beakY - 0.2 * c - mail.y) * reach;
        mail.z += (beakZ + 0.03 - mail.z) * reach;
        mail.rx += (bird.rx - mail.rx) * reach;
        mail.rz = 0.1 * f * (1 - reach);
      }
    };
  },
  sound(s) {
    for (let a = 0.2; a < 1; a += 0.21) s.hiss(620, 0.12, 0.1, a, 320, 0.03);
    s.hiss(2100, 0.05, 0.09, DROP + 0.24, 1100);
    s.tone(180, 120, 0.05, 0.1, 1.08, "triangle");
    for (const [a, f, d] of [
      [1.66, 430, 0.14],
      [1.84, 500, 0.22],
    ]) {
      s.tone(f, f * 0.86, d, 0.09, a, "sine", 0.03);
      s.tone(f * 1.5, f * 1.3, d, 0.025, a, "triangle", 0.03);
    }
    s.hiss(2300, 0.05, 0.05, 2.7, 1400);
    s.tone(400, 460, 0.1, 0.06, 2.9, "sine", 0.03);
  },
};
