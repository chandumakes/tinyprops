// Sliders: drag anywhere on the bar. They give a little past the ends and catch at normal.
import { clamp, make } from "./kit.js";
import { spring } from "./spring.js";

const hold = (grip, x, wide, out) => {
  const at = clamp(x * wide - 10, 6, wide - 10),
    name = out.previousElementSibling;
  grip.style.transform = `translateX(${at}px)`;
  // It fades where it passes over the words.
  const over =
    (at > wide - 24 - (out.w ??= out.offsetWidth) && at < wide - 16) ||
    (at > 10 && at < 22 + (name.w ??= name.offsetWidth));
  grip.style.setProperty("--clear", over ? 0.15 : 1);
};
/** `live` runs while the bar moves, `set` when the value changes. */
export const dial = (box, { name, min, max, step, home, dot = true, say, live, set: tell }) => {
  const el = make(
      "label",
      { className: "dial" },
      `<input type="range" min="${min}" max="${max}" step="${step}" value="${home}" aria-label="${name}"><i class="level"></i><i class="home"${dot ? "" : " hidden"}></i><span>${name}</span><output></output><i class="grip"></i>`,
    ),
    [input, level, mark, , out, grip] = el.children;
  const at = (v) => (v - min) / (max - min);
  let wide = 380,
    value = home;
  const fill = spring(
    at(home),
    (p) => {
      const x = clamp(p, 0, 1);
      level.style.transform = `scaleX(${x})`;
      hold(grip, x, wide, out);
      live(min + x * (max - min));
    },
    520,
    46,
  );
  const pull = spring(
    0,
    (v) => {
      el.style.transform = v ? `scale(${1 + Math.abs(v) / wide},${1 - Math.abs(v) / 500})` : "";
      el.style.transformOrigin = v < 0 ? "100% 50%" : "0 50%";
    },
    420,
    41,
  );
  const set = (v) => {
    v = clamp(Math.round(v / step) * step, min, max);
    if (v === home && value !== home) navigator.vibrate?.(6);
    value = +v.toFixed(2);
    input.value = v;
    out.textContent = say(v);
    out.w = null;
    input.setAttribute("aria-valuetext", say(v));
    fill.go(at(v));
    tell(value);
  };
  const drag = (e) => {
    const r = el.held;
    if (!r) return;
    const x = e.clientX - r.left,
      over = x < 0 ? x : x > r.width ? x - r.width : 0;
    let v = min + clamp(x / r.width, 0, 1) * (max - min);
    if (Math.abs(v - home) < (max - min) * 0.025) v = home;
    set(v);
    pull.go(Math.sign(over) * 6 * (1 - Math.exp(-Math.abs(over) / 90)));
  };
  input.oninput = () => set(+input.value);
  el.onpointerdown = (e) => {
    if (e.button) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    input.focus({ preventScroll: true });
    el.held = el.getBoundingClientRect();
    drag(e);
  };
  el.onpointermove = drag;
  el.onpointerup = el.onpointercancel = () => {
    el.held = null;
    pull.go(0);
  };
  el.onclick = (e) => e.preventDefault();
  new ResizeObserver(() => {
    wide = el.offsetWidth || wide;
    out.w = null;
    mark.style.left = `${at(home) * wide - 2}px`;
    fill.set(fill.to);
  }).observe(el);
  box.append(el);
  out.textContent = say(home);
};
/** The same bar with two stops. Gives back a function that moves it. */
export const lever = (box, name, on, press) => {
  const el = make(
      "button",
      { type: "button", className: "dial", onclick: press },
      `<i class="level"></i><span>${name}</span><output></output><i class="grip"></i>`,
    ),
    [level, , out, grip] = el.children;
  let wide = 380;
  el.setAttribute("role", "switch");
  const fill = spring(
    +on,
    (p) => {
      const x = clamp(p, 0, 1);
      level.style.transform = `scaleX(${x})`;
      hold(grip, x, wide, out);
    },
    420,
    41,
  );
  new ResizeObserver(() => {
    wide = el.offsetWidth || wide;
    out.w = null;
    fill.set(fill.to);
  }).observe(el);
  box.append(el);
  return (on) => {
    out.textContent = on ? "On" : "Off";
    out.w = null;
    el.setAttribute("aria-checked", on);
    fill.go(+on);
  };
};
/** A row of choices, with one picked. Gives back a function that picks another. */
export const choices = (el, first, chosen) => {
  const all = [...el.querySelectorAll("button")],
    choose = (value) => {
      const seen = all.filter((b) => !b.hidden);
      el.style.setProperty(
        "--at",
        seen.findIndex((b) => b.value === value),
      );
      el.style.setProperty("--of", seen.length);
      all.forEach((b) => b.setAttribute("aria-pressed", b.value === value));
      chosen(value);
    };
  all.forEach((b) => (b.onclick = () => choose(b.value)));
  choose(first);
  return choose;
};
