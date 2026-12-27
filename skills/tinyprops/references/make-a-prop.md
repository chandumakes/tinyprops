# Make a new prop

## Choose the object and its action first

- A thing people already know by its outline. If it needs explaining, pick another.
- **One** action it does in real life, with a start, a peak and an end, that means the moment. A stapler staples. It doesn't glow and spin.
- It finishes exactly how it started, in 1.5 to 4 seconds.

## The look

- Simple, slightly chunky toy shapes with rounded edges. Three to five colours, with one doing most of the work.
- Include parts that explain the action (a slot, a hinge, a keyhole). Leave out screws, labels, scratches and small text: they turn to dirt at 48px.
- Real joins. If something opens, it must be hollow inside. Nothing may poke through anything else at any moment.

## The file

Units are roughly: the object stands on `y = 0`, is about 1.9 tall and at most 2.1 wide. `+z` faces the viewer.

```js
import { add, group, box, cyl, paint, steel, ease, spring, wobble, squash } from "tinyprops/engine"

export const lever = {
  name: "lever", title: "Lever", use: "Switched on", action: "Flips over with a clunk.",
  yaw: -0.4,      // resting turn
  length: 1.8,    // seconds
  hold: 0.6,      // the key moment, used by `hold` and for reduced motion
  back: 1.2,      // where it carries on when `hold` is taken away, just before it moves again
  make(root, light) {
    const all = group(root)
    add(all, box(1.5, 0.4, 1, 0.12), paint("#3b6fd4"), 0, 0.2)
    const arm = group(all, 0, 0.4)                       // turns around its own origin
    add(arm, cyl(0.07, 0.07, 1), steel, 0, 0.5)
    add(arm, box(0.34, 0.34, 0.34, 0.15), paint("#e6483f"), 0, 1.05)
    return t => {                                        // t is -1 at rest
      arm.rz = 0.6 - 1.2 * spring(t, 0.1, 18, 8) * (1 - ease(t, 1.2, 1.5))
      squash(all, -wobble(t, 0.25, 28, 9) * 0.05)
    }
  },
  sound(s) { s.tone(300, 120, 0.08, 0.15, 0.2, "triangle") }
}
```

```js
import { register } from "tinyprops"
register(lever)   // then <tiny-prop name="lever">
```

## The kit

**Parts.** `group(parent, x, y, z)` and `add(parent, shape, material, x, y, z)` return a part. In the pose function change its `x y z`, `rx ry rz` (radians), `sx sy sz`, `show`. Never add or remove parts while it plays.

**Shapes.** `box(w, h, d, r)`, `cyl(top, bottom, h, r)`, `ball(r, squash)`, `lathe([[radius, y, corner], …])` spun round y and listed bottom to top, `tube([[x, y, z], …], r)`, `plate([[x, y, corner], …], depth, { bevel, wall })` cut from an outline (`wall` makes it a hollow frame), `crumple(r, seed)`. For holes: `add(parent, pit(a, b), hollow(color, a, b, depth))`, leaving out `b` (use 0 in `hollow`) for a round one.

**Materials.** `paint`, `matte`, `metal`, `wood`, `card`, `rubber`, `wax`, `sand`, `foil`, `glass`, `smoke`, `flame()`, `beam` and `pool` for light you can see, and ready-made `steel`, `brass`, `ink`. To light something up, change `material.glow = [r, g, b]`. To light what's around it, set `light.at`, `light.power` and `light.c`.

**Motion.** `ease(t, from, to)` goes 0 to 1. `spring` overshoots. `wobble` shakes and dies out. `toss` goes up and back like a throw. `squash(part, amount)` stretches or squashes. `tip(part, angle, half)` leans it over its edge.

Make it feel heavy: a small dip before the action, a fast middle, then a squash and wobble when something lands. Smaller parts settle later than big ones.

**Sound.** `s.tone(from, to, seconds, volume, at, type)` and `s.hiss(pitch, seconds, volume, at, toPitch)`. `at` is a second in the action. Line it up with the moment things touch, and it stays in time by itself.

## Check it by looking

Render the prop and call `element.show(t)` for rest, just before the peak, the peak, the landing and `length`. Take a picture of each, then look at them:

1. Can you name it at 48px?
2. Does anything float, clip or poke through?
3. Is `show(length)` the same picture as `show(-1)`?
4. Does the still at `hold` explain the moment without motion?

Fix what you see and look again.
