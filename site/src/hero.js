// The word 3D in the headline is a prop. It leans towards the pointer, and every tap makes it out of something else.
import { register } from "../../src/element.js";
import { COUNT, made, three } from "./props/three.js";
import { $ } from "./kit.js";

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const hero = () => {
  const button = $("h1 .three"),
    prop = button.querySelector("tiny-prop");
  // It starts as steel, close to the black words, and turns into candy by itself once.
  if (!calm) made.now = COUNT - 1;
  register(three);
  const next = (o) => {
    if (prop.t >= 0 && prop.t < 0.8) return;
    made.was = made.now;
    made.now = (made.now + 1) % COUNT;
    if (prop.t >= 0) prop.t = 0;
    if (calm) {
      prop.pose?.(-1);
      prop.setAttribute("color", "1");
    }
    prop.play(o);
  };
  button.onclick = () => next();
  if (calm) return shown();
  const lean = (kind, e) =>
    prop.dispatchEvent(new PointerEvent(kind, { pointerType: "mouse", ...e }));
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" || !prop.seen) return;
      const b = prop.getBoundingClientRect(),
        near = (v, from, size) =>
          from + size / 2 + Math.max(-1, Math.min(1, (v - from - size / 2) / 420)) * size * 0.45;
      lean("pointermove", {
        clientX: near(e.clientX, b.left, b.width),
        clientY: near(e.clientY, b.top, b.height),
      });
    },
    { passive: true },
  );
  document.documentElement.addEventListener("pointerleave", () => lean("pointerleave"));
  shown(() => setTimeout(() => next({ silent: true }), 900));

  // The flat word goes once the 3D one has really been drawn. Without 3D it stays.
  function shown(then) {
    if (prop.hasAttribute("failed")) return;
    if (!prop.root || !prop.seen || prop.dirty) return requestAnimationFrame(() => shown(then));
    button.classList.add("made");
    then?.();
  }
};
