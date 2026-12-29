// Small helpers every page uses.
import { calm } from "./spring.js";
import { nudge, toast } from "./toast.js";

export const $ = (s) => document.querySelector(s),
  root = document.documentElement,
  clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const make = (tag, props, inner = "") =>
  Object.assign(document.createElement(tag), { innerHTML: inner }, props);
// The homepage carries the page of one prop folded up, so it's ready before the first tap.
const folded = $("main template");
folded?.replaceWith(folded.content);

/** Slides a box's marker to the picked one. */
export const mark = (box, el) => {
  box.style.setProperty("--x", `${el.offsetLeft}px`);
  box.style.setProperty("--w", `${el.offsetWidth}px`);
};

export const keep = (k, v) => {
    try {
      localStorage[k] = v;
    } catch {}
  },
  kept = (k) => {
    try {
      return localStorage[k];
    } catch {}
  };
// New tabs still work the usual way.
export const plain = (e) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button);
export const swap = (el, text) => {
  if (el.textContent === text) return;
  el.textContent = text;
  // Only the word fades in. Fading the whole button would make it flash.
  if (!calm) el.animate([{ color: "transparent" }, {}], 200);
};

// Adds one to today's total, at most once per visit for each thing. Nothing about the visitor is sent.
const counted = new Set();
export const count = (what, prop) => {
  const key = `${what} ${prop}`;
  if (counted.has(key) || navigator.webdriver) return;
  counted.add(key);
  navigator.sendBeacon?.("/api/count", JSON.stringify({ what, prop }));
};

// After someone takes something, a handwritten note points at the GitHub button. Never again once they've pressed it.
const thanks = $("#thanks");
let asked = false;
export const star = () => {
  if (kept("starred")) return;
  // Further down the page the button is out of sight, so the message asks, once.
  if (scrollY > 40) {
    if (!asked) nudge();
    asked = true;
    return;
  }
  clearTimeout(thanks.timer);
  thanks.hidden = false;
  thanks.timer = setTimeout(() => (thanks.hidden = true), 7000);
};
document.querySelectorAll('[href$="/tinyprops"]').forEach(
  (a) =>
    (a.onclick = () => {
      count("github");
      keep("starred", "yes");
      thanks.hidden = true;
    }),
);
/** Says something on a button for a moment. At once, so nothing flashes. */
export const say = (el, text) => {
  el.said ??= el.textContent;
  el.textContent = text;
  clearTimeout(el.timer);
  el.timer = setTimeout(() => (el.textContent = el.said), 1600);
};
/** Copies, and a prop says so. */
export const copy = async (text, name = "stamp", words = "Copied") => {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    toast("warning", "That didn’t copy. Try again.");
    return false;
  }
  toast(name, words);
  return true;
};
