import { add, group, ball, lathe, paint, ease, clamp, squash, toss, wobble } from "../engine.js";
import { bar, curve, egg, eye, melt, star, puff, taper } from "../parts.js";

const HIT = 0.72;
export const goats = {
  name: "goats",
  title: "Two goats",
  use: "Merge conflict",
  action: "Back up, charge and bump heads. Neither gives way.",
  yaw: -0.2,
  length: 2.8,
  hold: HIT + 0.03,
  make(root) {
    const all = group(root);
    all.sx = all.sy = all.sz = 1.04;
    const horn = paint("#e2b980", 0.45),
      hoof = paint("#5a4236", 0.5),
      pink = paint("#ff9aa8", 0.5),
      spark = paint("#ffc531", 0.35);
    const goat = (g, coat, soft) => {
      const at = group(all),
        me = group(at),
        fur = paint(coat, 0.55),
        pale = paint(soft, 0.55);
      me.ry = g > 0 ? 0 : Math.PI;
      const body = group(me);
      add(
        body,
        melt(
          [egg([-0.04, 0.55, 0], [0.36, 0.25, 0.24]), bar([0.17, 0.62, 0], [0.34, 0.84, 0], 0.125)],
          0.09,
          [0, 0.52, 0],
          1.2,
          80,
          120,
        ),
        fur,
      );
      // Straight in front, bent at the back, and each on its own hip.
      const legs = [0, 1].flatMap((back) =>
        [-1, 1].map((z) => {
          const l = group(body, back ? -0.24 : 0.19, 0.5, z * 0.11);
          add(
            l,
            taper(
              curve(
                back
                  ? [
                      [0.05, 0.1, 0.05],
                      [0.02, -0.01, 0.118],
                      [-0.01, -0.16, 0.09],
                      [-0.055, -0.27, 0.056],
                      [-0.02, -0.42, 0.05],
                    ]
                  : [
                      [-0.02, 0.1, 0.05],
                      [0, -0.01, 0.1],
                      [0.005, -0.16, 0.074],
                      [0.012, -0.27, 0.056],
                      [0.01, -0.42, 0.05],
                    ],
                8,
              ),
              22,
            ),
            fur,
          );
          const h = group(l, back ? -0.018 : 0.012, -0.5);
          add(
            h,
            lathe([
              [0, 0],
              [0.073, 0, 0.016],
              [0.056, 0.115, 0.016],
              [0, 0.115],
            ]),
            hoof,
          ).sx = 1.12;
          return l;
        }),
      );
      const tail = group(body, -0.37, 0.66);
      add(tail, ball(0.07, 1.5), pale, -0.035, 0.07).rz = 0.5;
      const head = group(body, 0.36, 0.92);
      add(
        head,
        melt(
          [egg([0, 0.5, 0], [0.175, 0.17, 0.165]), egg([0.17, 0.43, 0], [0.145, 0.105, 0.115])],
          0.1,
          [0.07, 0.47, 0],
          0.6,
          40,
          60,
        ),
        fur,
        0,
        -0.5,
      );
      add(head, ball(0.1, 0.72), pale, 0.245, -0.085).sx = 0.85;
      for (const z of [-1, 1]) add(head, ball(0.016), hoof, 0.318, -0.06, z * 0.034);
      const beard = add(
        head,
        lathe([
          [0, -0.17],
          [0.018, -0.16, 0.01],
          [0.055, 0, 0.02],
          [0, 0.02],
        ]),
        pale,
        0.18,
        -0.14,
      );
      beard.rz = -0.15;
      const ears = [-1, 1].map((z) => {
        const h = add(
          head,
          taper(
            Array.from({ length: 17 }, (_, i) => {
              const k = i / 16,
                a = 1.75 + k * 2.3;
              return [
                -0.17 + Math.cos(a - 1.75) * 0.17,
                0.12 + Math.sin(a - 1.75) * 0.2,
                0.056 * (1 - k * 0.72),
              ];
            }),
            18,
          ),
          horn,
          0.02,
          0,
          z * 0.075,
        );
        h.rx = z * 0.2;
        const e = group(head, -0.05, 0.06, z * 0.14);
        e.rx = z * 0.35;
        const o = add(e, ball(0.1, 0.42), fur, -0.02, 0, z * 0.08);
        o.sx = 0.62;
        o.sz = 1.15;
        const i = add(e, ball(0.062, 0.42), pink, 0.012, 0.008, z * 0.085);
        i.sx = 0.6;
        i.sz = 1.15;
        return e;
      });
      const eyes = [-1, 1].map((z) => {
        const e = eye(
          head,
          0.042,
          0.115,
          0.045,
          z * 0.137,
          0.35 * z + (z > 0 ? 0.35 : Math.PI - 0.35),
        );
        return e;
      });
      return { at, body, head, ears, tail, eyes, legs, g };
    };
    const pair = [goat(1, "#fff3e0", "#ffffff"), goat(-1, "#9a6a4a", "#f1dcc0")];
    // What flies off when they meet.
    const bits = [-1.15, -0.6, 0, 0.6, 1.15].map((a, i) => {
      const o = group(all, 0, 1.08, 0.1);
      add(o, puff(star(i % 2 ? 0.085 : 0.12, 0.5, 0.14), 0.07, 3), spark).noShadow = true;
      return { o, a };
    });
    return (t) => {
      const back = ease(t, 0.08, 0.42) * (1 - ease(t, 0.46, HIT)),
        rush =
          t < 0.46 ? 0 : t < HIT ? ((t - 0.46) / (HIT - 0.46)) ** 2 : 1 - ease(t, HIT, HIT + 0.2),
        off = t < HIT ? 0 : toss(t, HIT, HIT + 0.42),
        down = ease(t, 0.14, 0.42) * (1 - ease(t, HIT + 0.02, HIT + 0.24)),
        far = ease(t, HIT, HIT + 0.3) * (1 - ease(t, 2, 2.6)),
        hit = wobble(t, HIT, 26, 6);
      pair.forEach(({ at, body, head, ears, tail, eyes, legs, g }, i) => {
        at.x = -g * (0.73 + back * 0.22 - rush * 0.08 + far * 0.12);
        at.y = off * 0.13;
        at.rz = -g * (off * -0.16);
        squash(body, -Math.max(0, wobble(t, HIT + 0.42, 22, 8)) * 0.1);
        const trot = Math.min(1, back * 1.4 + rush) * (t < HIT ? 1 : 0);
        legs.forEach((l, k) => {
          l.rz =
            (t < 0 ? 0 : Math.sin(t * 34 + (k === 1 || k === 2 ? Math.PI : 0)) * 0.34 * trot) +
            off * (k > 1 ? -0.3 : 0.35);
        });
        // Dazed, each shakes it off in its own time.
        const shake =
          t < 0
            ? 0
            : Math.sin((t - 1.3) * 34) *
              ease(t, 1.3 + i * 0.2, 1.4 + i * 0.2) *
              (1 - ease(t, 1.62 + i * 0.2, 1.8 + i * 0.2));
        head.rz = -down * 1.05 + off * 0.25 + hit * 0.12;
        head.y = 0.92 - down * 0.1;
        head.rx = shake * 0.3;
        ears.forEach((e, k) => (e.rx = (k ? 1 : -1) * (0.35 - down * 0.3 + Math.abs(shake) * 0.4)));
        tail.rz = t < 0 ? 0 : Math.sin(t * 30) * 0.4 * back - hit * 0.5;
        const dizzy = ease(t, HIT, HIT + 0.04) * (1 - ease(t, HIT + 0.3, HIT + 0.45));
        eyes.forEach((e) => (e.sy = Math.max(0.12, 1 - dizzy * 0.88)));
      });
      const k = clamp((t - HIT) / 0.5);
      bits.forEach(({ o, a }) => {
        o.show = k > 0 && k < 1;
        const r = 0.12 + (1 - (1 - k) ** 2) * 0.55;
        o.x = Math.sin(a) * r * 1.1;
        o.y = 0.98 + Math.cos(a) * r - k * k * 0.12;
        o.rz = a + k * 2;
        o.sx = o.sy = o.sz = Math.max(0.01, 1 - k * k);
      });
    };
  },
  sound(s) {
    for (const a of [0.12, 0.24, 0.36]) s.tone(260, 160, 0.03, 0.06, a, "triangle");
    s.hiss(700, 0.2, 0.05, 0.5, 1600, 0.12);
    s.tone(210, 90, 0.12, 0.19, HIT, "triangle");
    s.tone(1450, 1050, 0.05, 0.09, HIT, "triangle");
    s.tone(2100, 1900, 0.22, 0.035, HIT + 0.02, "sine");
    for (const a of [1.14, 1.17]) s.tone(170, 110, 0.04, 0.07, a, "triangle");
    for (let i = 0; i < 5; i++)
      s.tone(430 - i * 8, 400 - i * 8, 0.05, 0.035, 1.42 + i * 0.062, "sawtooth", 0.01);
  },
};
