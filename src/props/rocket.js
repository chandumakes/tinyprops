import {
  add,
  group,
  cyl,
  lathe,
  ball,
  plate,
  paint,
  steel,
  ink,
  flame as fire,
  smoke as puff,
  ease,
  wobble,
  squash,
} from "../engine.js";

export const rocket = {
  name: "rocket",
  title: "Rocket",
  use: "Launch",
  action: "Shakes, lifts off, then lands again.",
  yaw: 0.3,
  length: 4.3,
  hold: 1.5,
  make(root, light) {
    const ship = group(root),
      white = paint("#f4efe4"),
      red = paint("#e6483f");
    const side = (a, b) =>
      Array.from({ length: 23 }, (_, i) => {
        const k = a + ((b - a) * i) / 22;
        return [
          0.44 *
            Math.pow(Math.cos(((Math.max(0, k - 0.22) / 0.78) * Math.PI) / 2), 0.72) *
            (k < 0.22 ? 0.84 + 0.16 * Math.sin(((k / 0.22) * Math.PI) / 2) : 1),
          0.42 + k * 1.55,
        ];
      });
    add(ship, lathe([[0, 0.42], ...side(0, 0.7)]), white);
    add(ship, lathe([...side(0.7, 0.995), [0, 1.972]]), red);
    add(
      ship,
      lathe([
        [0.375, 0.5],
        [0.4, 0.5, 0.01],
        [0.44, 0.62, 0.01],
        [0.42, 0.62],
      ]),
      red,
    );
    add(
      ship,
      lathe([
        [0.2, 0.26],
        [0.26, 0.26, 0.02],
        [0.2, 0.42],
        [0, 0.42],
        [0, 0.4],
        [0.15, 0.4],
      ]),
      ink,
    );
    const port = group(ship, 0, 1.24, 0.4);
    port.rx = Math.PI / 2 - 0.08;
    add(port, cyl(0.2, 0.2, 0.1, 0.035), steel);
    add(port, ball(0.145, 0.4), paint("#3b6fd4", 0.15), 0, 0.04);
    for (let i = 0; i < 3; i++) {
      const f = group(ship);
      f.ry = (i / 3) * Math.PI * 2 + 0.52;
      add(
        f,
        plate(
          [
            [0.34, 0.5, 0.04],
            [0.36, 1.02, 0.05],
            [0.76, 0.46, 0.14],
            [0.76, 0, 0.06],
            [0.62, 0, 0.05],
          ],
          0.09,
          { bevel: 0.035 },
        ),
        red,
      );
    }
    const jet = group(ship, 0, 0.34);
    jet.rx = Math.PI;
    const burn = add(
      jet,
      lathe([
        [0, 0],
        [0.06, 0.01, 0.03],
        [0.155, 0.17, 0.14],
        [0.09, 0.38, 0.3],
        [0, 0.62],
      ]),
      fire(),
    );
    const cloud = Array.from({ length: 13 }, (_, i) => {
      const m = puff("#ffffff");
      return { o: add(root, ball(0.3), m), m, a: i * 2.4, s: 0.8 + ((i * 37) % 10) / 14 };
    });
    root.sx = root.sy = root.sz = 0.96;
    return (t) => {
      const up = ease(t, 0.55, 1.6) * (1 - ease(t, 2.1, 3.1)),
        on = ease(t, 0.15, 0.4) * (1 - ease(t, 3.05, 3.2)),
        f = Math.sin(t * 47) * 0.5 + Math.sin(t * 31) * 0.5;
      ship.y = up * 1.3;
      const shake = on * (1 - up);
      ship.x = shake * Math.sin(t * 80) * 0.012;
      ship.rz = shake * Math.sin(t * 63) * 0.012 + Math.sin(t * 3) * 0.05 * up;
      burn.show = on > 0.02;
      jet.sx = jet.sz = Math.max(0.001, on * (1.15 + f * 0.06));
      jet.sy = Math.max(0.001, on * (0.5 + up * 0.75 + f * 0.12));
      light.at = [0, 0.15 + ship.y, 0];
      light.power = on * 0.5;
      light.c = [1, 0.5, 0.16];
      cloud.forEach(({ o, m, a, s }, i) => {
        const k = t < 1.9 ? (t - 0.3 - i * 0.03) / 1.5 : (t - 2.65 - i * 0.03) / 1.1;
        o.show = k > 0 && k < 1;
        const d = 0.3 + (1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 2)) * 0.85 * s;
        o.x = Math.cos(a) * d;
        o.z = Math.sin(a) * d * 0.8;
        o.y = 0.14 + k * 0.22;
        o.sx = o.sy = o.sz = Math.max(0.001, (0.45 + k * 0.75) * s);
        m.q[3] = 0.9 * Math.max(0, 1 - k);
      });
      squash(ship, -wobble(t, 3.08, 22, 7) * 0.06);
    };
  },
  sound(s) {
    s.hiss(260, 1.7, 0.3, 0.15, 900);
    s.hiss(700, 1.1, 0.16, 2.05, 220);
    s.tone(120, 60, 0.12, 0.2, 3.08, "triangle");
  },
};
