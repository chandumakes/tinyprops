import { register } from "../../src/element.js";
import { logo, look } from "./props/logo.js";
register(logo);

const root = document.documentElement,
  calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
// The name is black or white. Point at it and the letters hop into colour, one after another. It does that once by itself, for phones.
const home = document.querySelector(".logo");
export const brand = home.querySelector("tiny-prop");
const lit = Array(9).fill(0);
let colour = false,
  since = 0,
  going = false;
look.lit = (i) => lit[i];
look.dark = root.dataset.theme === "dark";
const mix = (now) => {
  let busy = false;
  lit.forEach((v, i) => {
    const to = +colour,
      d = to - v;
    if (Math.abs(d) < 0.004) lit[i] = to;
    else {
      busy = true;
      if (now - since > i * 55) lit[i] += d * 0.16;
    }
  });
  if (brand.t < 0) brand.pose?.(-1);
  brand.setAttribute("color", "1");
  if ((going = busy)) requestAnimationFrame(mix);
};
const colourful = (on) => {
  colour = on;
  since = performance.now();
  if (!going) {
    going = true;
    requestAnimationFrame(mix);
  }
  if (on) brand.play({ silent: true });
};
home.onpointerenter = (e) => e.pointerType === "mouse" && colourful(true);
home.onpointerleave = () => colourful(false);
home.onfocus = () => home.matches(":focus-visible") && colourful(true);
home.onblur = () => colourful(false);
// The flat name goes once the 3D one has really been drawn. Without 3D it stays.
const arrived = () => {
  if (brand.hasAttribute("failed")) return;
  if (brand.root && brand.seen && !brand.dirty) home.classList.add("made");
  else requestAnimationFrame(arrived);
};
requestAnimationFrame(arrived);
if (!calm)
  setTimeout(() => {
    colourful(true);
    setTimeout(() => home.matches(":hover") || colourful(false), 1500);
  }, 700);
/** Call it when the theme changes. */
export const repaint = () => {
  look.dark = root.dataset.theme === "dark";
  brand.pose?.(brand.t);
  brand.dirty = true;
};
