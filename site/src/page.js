// The page of one prop: big on its own colour, and in the places an app would use it. They all play together.
import { props as objects } from "../../src/all.js";
import { writes } from "../../src/writing.js";
import { heading, slug } from "./address.js";
import { facts, near, stays, tint } from "./facts.js";
import { $, count, make, mark, plain, root, wait } from "./kit.js";
import { loud } from "./sound.js";
import { calm } from "./spring.js";
import { taking } from "./take.js";

const HOME = "Tinyprops: animated 3D icons for your app",
  NAME = "tinyprops";
/** The prop whose page is open. */
export let now = null;
const home = $("#home"), // Only on the homepage.
  page = $("#page"),
  stage = $("#show"),
  big = $("#big"),
  all = [...page.querySelectorAll(".p")], // The big one first.
  pen = $("#name input");
let homeY = 0,
  turn = 0; // Goes up with everything that happens, so older things know to stop.

// Every prop has its own page: /done, /payment-failed. The older /#done and the short name /#check work too.
const called = (n) => objects.find((o) => o.name === n);
export const find = (n) => objects.find((o) => slug(o) === n) ?? called(n);
const here = () => find(location.pathname.replace(/\//g, "")) ?? null,
  tileOf = (o) => $(`#field [data-name="${o.name}"]`),
  propOf = (o) => tileOf(o)?.querySelector("tiny-prop"),
  text = () => (now.name === "pencil" ? pen.value.trim() : ""),
  // A name for the pencil travels in the address, so a signature can be shared.
  address = (o) => {
    const name = o.name === "pencil" ? pen.value.trim() : "";
    return `/${slug(o)}${name && name !== NAME ? `?${new URLSearchParams({ name })}` : ""}`;
  };
const changed = taking(
  () => now && { o: now, text: text() },
  () => location.origin + address(now),
);

/** Draws a prop right away, so it's there in the same picture as everything else. */
const draw = (p) => {
  p.build();
  p.fit();
  p.seen = p.dirty = true;
  p.step(0);
};

// ── Going to a page, and back ──
const words = () => {
  const f = facts(now, big.hasAttribute("hold"));
  for (const e of page.querySelectorAll("[data-fill]"))
    if (e.textContent !== f[e.dataset.fill]) e.textContent = f[e.dataset.fill];
  widths();
};
// A button is as wide as the word on it, and eases to the next one.
const widths = () => {
  for (const t of page.querySelectorAll(".act .turn"))
    [...t.children].forEach((s, i) =>
      t.style.setProperty(
        i ? "--said" : "--ask",
        `${Math.ceil(s.getBoundingClientRect().width)}px`,
      ),
    );
};
document.fonts.ready.then(() => now && widths());
// What someone searched for on the homepage is also what they go through here.
const list = () => {
  const found = [...document.querySelectorAll("#field .tile:not([hidden])")];
  return found.length ? found.map((t) => called(t.dataset.name)) : objects;
};
let beside;
const dress = (p, o) => {
  const on = !!propOf(o)?.hasAttribute("hold");
  p.hush();
  p.removeAttribute("hold");
  p.t = -1;
  p.setAttribute("name", o.name);
  if (o.name === "pencil") p.setAttribute("text", pen.value.trim());
  else p.removeAttribute("text");
  if (!on) return;
  p.setAttribute("hold", "");
  p.hush();
  p.t = o.hold - 0.001;
};
/** Everything you see first. */
const fill = (o) => {
  now = o;
  turn++;
  document.title = heading(o);
  stage.style.cssText = tint(o);
  const pencil = o.name === "pencil",
    name = pencil && new URLSearchParams(location.search).get("name");
  if (typeof name === "string") pen.value = name.slice(0, pen.maxLength);
  $("#name").hidden = !pencil;
  $("#cant").hidden = !pencil || !pen.value.trim() || writes(pen.value.trim());
  dress(big, o);
  page.classList.toggle("done", big.hasAttribute("hold"));
  words();
  beside = near(list(), o);
  $("#prev").href = `/${slug(beside.prev)}`;
  $("#next").href = `/${slug(beside.next)}`;
  changed();
};
/** The row slides along, and the ones that stay are kept. */
const pass = (o) => {
  const row = $("#near span"),
    was = new Map([...row.querySelectorAll("a")].map((a) => [a.dataset.name, [a, a.offsetLeft]]));
  // A page that was opened directly already has the right ones.
  if (row.querySelector("[aria-current]")?.dataset.name !== o.name) {
    const next = [...make("div", {}, beside.html).children].map((a) => {
      const kept = was.get(a.dataset.name)?.[0];
      if (!kept) return a;
      if (a.hasAttribute("aria-current")) kept.setAttribute("aria-current", "page");
      else kept.removeAttribute("aria-current");
      return kept;
    });
    row.replaceChildren(row.firstElementChild, ...next);
    if (!calm && !page.classList.contains("settling")) {
      const from = next.map((a) => (was.get(a.dataset.name)?.[1] ?? NaN) - a.offsetLeft),
        way = from.find((x) => Math.abs(x) < row.offsetWidth * 0.7) ?? 0;
      next.forEach((a, i) => {
        const near = Math.abs(from[i]) < row.offsetWidth * 0.7;
        a.animate([{ translate: `${near ? from[i] : way}px`, opacity: near ? 1 : 0 }, {}], {
          duration: 320,
          easing: "cubic-bezier(.4,0,.2,1)",
        });
      });
    }
  }
  mark(row, row.querySelector("[aria-current]"));
};
/** The small ones: in an app, and the row to go through. */
const rest = (o) => {
  for (const p of all.slice(1)) dress(p, o);
  if (o.name === "pencil") signs();
  pass(o);
  page.classList.remove("settling");
};
/** It plays once by itself, so people see what it does. */
const show = async (ms) => {
  const me = turn;
  await wait(ms);
  if (me === turn && !stays.includes(now.name)) press();
};
/** Goes to a prop's page, or home without one. The prop itself flies from one to the other. */
const travel = async (o) => {
  const was = now;
  if (o === was) return;
  if (o) count("open", o.name);
  // From one prop to the next only the prop changes.
  if (o && was) {
    fill(o);
    rest(o);
    if (!calm) for (const p of all) p.animate([{ opacity: 0 }, { opacity: 1 }], 240);
    return show(160);
  }
  const tile = tileOf(o ?? was),
    small = tile.querySelector("tiny-prop"),
    // The tile grows into the page, and the prop with it.
    names = (box, p, on) => {
      box.style.viewTransitionName = on ? "tile" : "";
      p.style.viewTransitionName = on ? "prop" : "";
    };
  const change = () => {
    if (o) {
      names(tile, small, false);
      homeY = scrollY;
      home.hidden = true;
      page.hidden = false;
      // The small ones wait until the move is over, so nothing is built while it runs.
      page.classList.add("settling");
      fill(o);
      scrollTo(0, 0);
      draw(big);
      names(stage, big, true);
    } else {
      now = null;
      turn++;
      big.hush();
      names(stage, big, false);
      home.hidden = false;
      page.hidden = true;
      document.title = HOME;
      scrollTo(0, homeY);
      draw(small);
      names(tile, small, true);
    }
  };
  if (calm || !document.startViewTransition) change();
  else {
    root.style.setProperty(
      "--going",
      getComputedStyle(o ? tile : stage).getPropertyValue("background-color"),
    );
    o ? names(tile, small, true) : names(stage, big, true);
    root.classList.add("travels", o ? "in" : "out");
    const move = document.startViewTransition(change);
    await move.updateCallbackDone.catch(() => {});
    await move.finished.catch(() => {});
    root.classList.remove("travels", "in", "out");
  }
  names(tile, small, false);
  names(stage, big, false);
  if (now !== o) return;
  if (o) {
    rest(o);
    $("#title").focus({ preventScroll: true });
    show(120);
  } else tile.querySelector("a").focus({ preventScroll: true });
};
/** Opens a prop's page from the grid. */
export const open = (o) => {
  if (o === now) return;
  history.scrollRestoration = "manual";
  history.pushState(null, "", address(o));
  travel(o);
};
export const leave = () => {
  if (!now) return;
  if (!home) return location.assign("/");
  history.pushState(null, "", "/");
  return travel(null);
};
// Going through the props is one step in the history, so Back always leads to where you came from.
const step = (o) => {
  if (o === now) return press();
  history.replaceState(null, "", address(o));
  travel(o);
};
addEventListener("popstate", () => {
  const o = here();
  // Someone who came straight to a prop has no grid to go back to yet.
  if (!home) return o ? travel(o) : location.reload();
  history.scrollRestoration = "manual";
  travel(o);
});
for (const [id, f] of [
  [".all", leave],
  ["#prev", () => step(beside.prev)],
  ["#next", () => step(beside.next)],
])
  $(id).onclick = (e) => {
    if (!plain(e)) return;
    e.preventDefault();
    f();
  };
$("#near span").onclick = (e) => {
  const a = e.target.closest("a");
  if (!a || !plain(e)) return;
  e.preventDefault();
  step(called(a.dataset.name));
};
addEventListener("keydown", (e) => {
  if (!now || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
  if (e.target.matches("input[type=text], select")) return;
  if (e.key === "Escape") leave();
  if (e.target.matches("input")) return;
  if (e.key === "ArrowLeft") step(beside.prev);
  if (e.key === "ArrowRight") step(beside.next);
});

// ── Pressing the prop, or any of the buttons. One of them is heard. ──
const press = async () => {
  const o = now,
    me = ++turn;
  if (stays.includes(o.name)) {
    const on = !big.hasAttribute("hold");
    for (const p of [...all.slice(1), propOf(o)]) {
      p?.removeAttribute("sound");
      p?.toggleAttribute("hold", on);
      p?.toggleAttribute("sound", loud);
    }
    big.toggleAttribute("hold", on);
    words();
    page.classList.toggle("done", on);
    return;
  }
  if (!calm && big.hasAttribute("failed"))
    big
      .querySelector("img")
      ?.animate([{}, { scale: 1.05 }, {}], { duration: 380, easing: "ease-in-out" });
  for (const p of all.slice(1)) p.play({ silent: true });
  const done = big.play();
  await wait(calm ? 0 : Math.min(600, o.hold * 700));
  if (me !== turn) return;
  page.classList.add("done");
  await done;
  await wait(1300);
  if (me === turn) page.classList.remove("done");
};
for (const b of page.querySelectorAll("#play, .act")) b.onclick = press;

// ── The pencil signs whatever you type, once you stop typing ──
const signs = () => {
  const name = pen.value.trim();
  for (const p of [...all, propOf({ name: "pencil" })]) p?.setAttribute("text", name);
  $("#cant").hidden = !name || writes(name);
};
let typed;
pen.oninput = () => {
  turn++;
  signs();
  changed();
  clearTimeout(typed);
  typed = setTimeout(() => {
    if (now?.name !== "pencil") return;
    history.replaceState(null, "", address(now));
    press();
  }, 700);
};
pen.onkeydown = (e) => {
  if (e.key === "Enter" || e.key === "Escape") pen.blur();
};

// ── Where to start ──
const first = here();
if (first) {
  fill(first);
  rest(first);
  count("open", first.name);
  show(700);
}
