import {
  add,
  group,
  box as block,
  plate,
  ball,
  matte,
  card as kraft,
  ease,
  spring,
  wobble,
  squash,
} from "../engine.js";

export const box = {
  name: "box",
  title: "Empty box",
  use: "No results",
  action: "Opens up and one lonely moth flies out.",
  yaw: 0.5,
  length: 4,
  hold: 0.75,
  make(root) {
    const all = group(root),
      card = kraft("#c98f63"),
      inside = kraft("#b57c52"),
      print = matte("#a9713f"),
      W = 1.7,
      H = 1.1,
      D = 1.3,
      k = 0.05;
    add(all, block(W, k, D, 0.01), card, 0, k / 2);
    for (const g of [-1, 1]) {
      add(all, block(W, H + 0.03, k, 0.015), card, 0, H / 2 + 0.015, g * (D / 2 - k / 2));
      add(all, block(k, H, D, 0.015), card, g * (W / 2 - k / 2), H / 2);
      add(all, block(W - 0.11, H - 0.08, 0.01, 0.004), inside, 0, H / 2, g * (D / 2 - k - 0.004));
      add(all, block(0.01, H - 0.08, D - 0.11, 0.004), inside, g * (W / 2 - k - 0.004), H / 2);
    }
    const label = group(all, -0.36, 0.5, D / 2 + 0.004);
    add(label, block(0.62, 0.4, 0.012, 0.004), matte("#fdf8ec"));
    for (const [w, y] of [
      [0.42, 0.06],
      [0.26, -0.06],
    ])
      add(label, block(w, 0.05, 0.012, 0.004), matte("#8a8379"), (w - 0.42) / 2, y, 0.004);
    // Printed "this way up" arrows on the side, and tape running down the front.
    for (const z of [-0.16, 0.16]) {
      const a = group(all, W / 2 + 0.004, 0.56, z);
      a.ry = Math.PI / 2;
      add(a, block(0.045, 0.26, 0.008, 0.003), print, 0, -0.03);
      for (const g of [-1, 1])
        add(a, block(0.15, 0.04, 0.008, 0.003), print, g * 0.045, 0.09).rz = -g * 0.8;
      add(a, block(0.2, 0.03, 0.008, 0.003), print, 0, -0.21);
    }
    add(all, block(0.2, 0.3, 0.006, 0.002), matte("#e6cfa8"), 0.38, H - 0.15, D / 2 + 0.002);
    add(all, block(0.2, 0.3, 0.006, 0.002), matte("#e6cfa8"), 0.38, 0.15, D / 2 + 0.002);
    const flap = (g, side) => {
        const f = group(
          all,
          side ? g * (W / 2 - 0.02) : 0,
          H + (side ? 0 : 0.04),
          side ? 0 : g * (D / 2 - 0.02),
        );
        add(
          f,
          side ? block(0.6, 0.035, D - 0.04, 0.012) : block(W, 0.035, D / 2, 0.012),
          card,
          side ? -g * 0.3 : 0,
          0.012,
          side ? 0 : (-g * D) / 4,
        );
        if (!side)
          add(
            f,
            block(0.2, 0.006, D / 2 - 0.01, 0.002),
            matte("#e6cfa8"),
            0.38,
            0.032,
            (-g * D) / 4,
          );
        return f;
      },
      sides = [flap(-1, 1), flap(1, 1)],
      ends = [flap(-1), flap(1)];
    const moth = group(root),
      fur = matte("#8b7a69"),
      wing = matte("#ead9bd"),
      spot = matte("#6f5a45");
    add(moth, ball(0.062, 1.9), fur).rx = Math.PI / 2;
    const wings = [-1, 1].map((g) => {
      const w = group(moth, g * 0.03);
      const a = add(
        w,
        plate(
          [
            [0, -0.12, 0.04],
            [g * 0.3, -0.24, 0.1],
            [g * 0.36, 0.1, 0.1],
            [g * 0.1, 0.16, 0.06],
            [0, 0.1, 0.02],
          ],
          0.012,
          { bevel: 0.004 },
        ),
        wing,
      );
      a.rx = -Math.PI / 2;
      add(w, ball(0.045, 0.2), spot, g * 0.23, 0.008, 0.05);
      return w;
    });
    for (const g of [-1, 1]) {
      const a = add(moth, block(0.012, 0.012, 0.13, 0.005), fur, g * 0.035, 0.03, 0.16);
      a.ry = g * 0.4;
      a.rx = -0.4;
    }
    return (t) => {
      const up = spring(t, 0.02, 15, 7) * (1 - ease(t, 3.2, 3.5)),
        late = spring(t, 0.16, 15, 7) * (1 - ease(t, 3.05, 3.35));
      ends.forEach((f, i) => (f.rx = (i ? 1 : -1) * 2.25 * up));
      sides.forEach((f, i) => (f.rz = (i ? -1 : 1) * 2.1 * late));
      // The moth waits until the flaps are open, then rises through the middle with folded wings.
      const born = 0.62,
        f = Math.max(0, (t - born) / 2.4),
        free = ease(t, born + 0.3, born + 0.75);
      moth.show = t > born && t < 3.05;
      const s = Math.min(1, Math.max(0.001, (3.05 - t) / 0.5)) * (0.7 + 0.75 * free);
      Object.assign(moth, {
        x: free * (Math.sin(f * 11) * 0.42 + f * 0.5),
        y: 0.35 + ease(t, born, born + 0.75) * 1.35 + free * (Math.sin(t * 9) * 0.09 + f * 0.45),
        z: free * Math.cos(f * 9) * 0.3,
        ry: Math.sin(f * 11 + 1.6) * 0.9 * free,
        rx: 0.5,
        sx: s,
        sy: s,
        sz: s,
      });
      wings.forEach(
        (w, i) =>
          (w.rz =
            (i ? 1 : -1) * (0.35 + 0.95 * (1 - free) + Math.sin(t * 46) * (0.25 + 0.6 * free))),
      );
      squash(all, wobble(t, 0.02, 24, 8) * 0.04 - wobble(t, 3.5, 26, 9) * 0.05);
    };
  },
  sound(s) {
    s.hiss(1100, 0.16, 0.12, 0.02, 2200);
    s.hiss(1300, 0.14, 0.08, 0.16, 2400);
    for (let i = 0; i < 14; i++) s.hiss(420, 0.05, 0.035, 0.6 + i * 0.14);
    s.hiss(900, 0.12, 0.12, 3.42, 400);
  },
};
