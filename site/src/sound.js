// Sound on or off, for every prop on the page.
import { $, keep, kept } from "./kit.js";

export let loud = kept("sound") !== "off";
const heard = [];
/** Runs now and after every change. */
export const onSound = (f) => {
  heard.push(f);
  f(loud);
};
export const setSound = (on) => {
  loud = on;
  keep("sound", on ? "on" : "off");
  for (const p of document.querySelectorAll("tiny-prop:not([name=logo])")) {
    p.toggleAttribute("sound", on);
    if (!on) p.hush();
  }
  icon.setAttribute("aria-pressed", on);
  heard.forEach((f) => f(on));
};
// Browsers keep a page silent until the first click, after every refresh too. Until then the icon says so, and pressing it wakes the sound instead of turning it off.
const icon = $("#sound");
let asleep = loud && !navigator.userActivation?.hasBeenActive;
icon.classList.toggle("asleep", asleep);
const wake = (e) => {
  if (e?.target.closest?.("#sound")) return;
  asleep = false;
  icon.classList.remove("asleep");
  for (const k of ["pointerup", "keydown"]) removeEventListener(k, wake, true);
};
if (asleep) for (const k of ["pointerup", "keydown"]) addEventListener(k, wake, true);
icon.onclick = () => (asleep ? wake() : setSound(!loud));
