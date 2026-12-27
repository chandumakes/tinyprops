import { props as objects } from "../../src/all.js";
import groups from "./groups.json";
import { register } from "../../src/element.js";
import { signature } from "./props/signature.js";
import { clay } from "./props/clay.js";
import { brand, repaint } from "./brand.js";
import { calm, spring } from "./spring.js";
import { also, words } from "./words.js";
register(signature, clay);

const $ = (s) => document.querySelector(s),
  root = document.documentElement,
  clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  wait = (ms) => new Promise((r) => setTimeout(r, ms));
const make = (tag, props, inner = "") =>
  Object.assign(document.createElement(tag), { innerHTML: inner }, props);

const swap = (el, text) => {
  if (el.textContent === text) return;
  el.textContent = text;
  if (!calm)
    el.animate(
      [
        { opacity: 0, transform: "translateY(9px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 260, easing: "cubic-bezier(.2,.9,.3,1)" },
    );
};
// Adds one to today's total, at most once per visit for each thing. Nothing about the visitor is sent.
const counted = new Set(),
  count = (what, prop) => {
    const key = `${what} ${prop}`;
    if (counted.has(key) || navigator.webdriver) return;
    counted.add(key);
    navigator.sendBeacon?.("/api/count", JSON.stringify({ what, prop }));
  };
const copy = async (text, el, what, prop) => {
  let ok = true;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    ok = false;
  }
  if (ok) count(what, prop);
  swap(el, ok ? "Copied" : "Try again");
  clearTimeout(el.timer);
  el.timer = setTimeout(() => swap(el, "Copy"), 1500);
};
document
  .querySelectorAll("[data-copy]")
  .forEach((b) => (b.onclick = () => copy(b.dataset.copy, b.querySelector("span"), "install")));
$(".star").onclick = () => count("github");

const keep = (k, v) => {
    try {
      localStorage[k] = v;
    } catch {}
  },
  kept = (k) => {
    try {
      return localStorage[k];
    } catch {}
  };

// These two stay as they are until the next press.
const stays = ["padlock", "lamp"];

// ── The field ──
let now,
  from,
  tab = 0;
const field = $("#field"),
  props = objects.map((o, i) => {
    const b = make(
        "button",
        { type: "button" },
        `<tiny-prop name="${o.name}" play="none" aria-hidden="true"></tiny-prop>${o.use}`,
      ),
      p = b.firstChild;
    if (o.name === "pencil") p.setAttribute("text", "tinyprops");
    b.dataset.name = o.name;
    b.style.setProperty("--i", Math.min(i, 24));
    b.setAttribute("aria-label", `${o.title}, for ${o.use}`);
    // A short pause first, so sweeping across the page doesn't set everything off. Leaving fades the sound.
    let rest;
    b.onpointerenter = (e) => {
      if (e.pointerType === "mouse" && !calm && !p.hasAttribute("hold"))
        rest = setTimeout(() => card.open || p.play({ volume: 0.5 }), 110);
    };
    b.onpointerleave = () => {
      clearTimeout(rest);
      p.hush();
    };
    b.onclick = () => open(o, p);
    field.append(b);
    return p;
  });
// ── Search and kinds ──
const kinds = ["All", ...Object.keys(groups)],
  cells = [...field.children],
  input = $("#search input"),
  none = $("#none"),
  pick = $("#kind");
let kind = "All";
const about = objects.map((o) =>
  [
    o.name,
    o.title,
    o.use,
    also[o.name],
    Object.keys(groups).find((g) => groups[g].includes(o.name)),
  ]
    .join(" ")
    .toLowerCase()
    .split(/\W+/),
);
pick.innerHTML = kinds.map((k) => `<option>${k}</option>`).join("");
const filter = () => {
  // Typing looks through everything, whatever kind was picked before.
  const asked = input.value.toLowerCase().split(/\W+/).filter(Boolean);
  if (asked.length) kind = "All";
  pick.value = kind;
  const keepers = cells.map((b, i) =>
      asked.length
        ? asked.every((w) => about[i].some((a) => a.startsWith(w)))
        : kind === "All" || groups[kind].includes(b.dataset.name),
    ),
    was = cells.map((b) => (b.hidden ? null : b.getBoundingClientRect())),
    top = $("#find").getBoundingClientRect().top;
  if (cells.every((b, i) => b.hidden !== keepers[i])) return;
  cells.forEach((b, i) => (b.hidden = !keepers[i]));
  const any = keepers.some(Boolean);
  none.hidden = any;
  if (!any) {
    none.textContent = `Nothing called “${input.value.trim()}” yet. `;
    none.append(
      make(
        "button",
        {
          type: "button",
          onclick: () => {
            input.value = "";
            filter();
            input.focus();
          },
        },
        "Show all",
      ),
      " or ",
      make(
        "button",
        {
          type: "button",
          onclick: () => {
            wish.value = input.value.trim();
            ask.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
            wish.focus({ preventScroll: true });
          },
        },
        "ask for it",
      ),
    );
  }
  // Keep the results in view when the list gets shorter.
  if (top <= 0)
    scrollTo({
      top: scrollY + $("#field").getBoundingClientRect().top - $("#find").offsetHeight - 6,
    });
  if (!calm)
    cells.forEach((b, i) => {
      b.style.animation = "none";
      if (b.hidden) return;
      const a = was[i],
        c = b.getBoundingClientRect();
      if (c.top > innerHeight && (!a || a.top > innerHeight)) return;
      b.animate(
        a
          ? [{ transform: `translate(${a.x - c.x}px,${a.y - c.y}px)` }, { transform: "none" }]
          : [
              { opacity: 0, transform: "scale(.7)" },
              { opacity: 1, transform: "none" },
            ],
        { duration: 520, easing: getComputedStyle(root).getPropertyValue("--spring") },
      );
    });
};
pick.onchange = () => {
  kind = pick.value;
  input.value = "";
  filter();
};
input.oninput = () => filter();
input.onkeydown = (e) => {
  if (e.key === "Escape" && input.value) {
    e.preventDefault();
    input.value = "";
    filter();
  } else if (e.key === "Enter") input.blur();
};
addEventListener("keydown", (e) => {
  if (e.key === "/" && !card.open && !document.activeElement.matches("input")) {
    e.preventDefault();
    input.focus();
  }
});

// The search bar lifts once it sticks to the top.
new IntersectionObserver(
  ([e]) =>
    $("#find").classList.toggle("stuck", e.boundingClientRect.top < 1 && e.intersectionRatio < 1),
  { threshold: [1], rootMargin: "-1px 0px 0px 0px" },
).observe($("#find"));

// ── Asking for a prop ──
const ask = $("#ask"),
  wish = ask.elements.wish,
  sent = $("#ask p"),
  lump = $("#ask tiny-prop"),
  others = [lump, $("#signed")];
// Every model is made in a quiet moment, one at a time, so a whole new kind can appear without a hitch.
(async () => {
  await wait(1200);
  for (const p of [...props, ...others]) {
    await new Promise((r) =>
      window.requestIdleCallback ? requestIdleCallback(r) : setTimeout(r, 60),
    );
    p.build();
  }
})();
lump.onclick = () => wish.focus({ preventScroll: true });
ask.onsubmit = async (e) => {
  e.preventDefault();
  const b = $(".wish button"),
    text = b.firstChild;
  if (b.ariaBusy === "true") return;
  b.ariaBusy = "true";
  sent.textContent = "";
  let status = 0;
  try {
    status = (
      await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wish: wish.value, website: ask.elements.website.value }),
      })
    ).status;
  } catch {}
  b.ariaBusy = "false";
  if (status !== 200)
    return swap(
      sent,
      status === 429
        ? "That’s plenty for now. Try again in a minute."
        : "That didn’t send. Try again.",
    );
  lump.play();
  wish.value = "";
  swap(text, "Sent");
  swap(sent, "Got it, thank you.");
  setTimeout(() => swap(text, "Send"), 2200);
};

const turn = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  keep("theme", root.dataset.theme);
  repaint();
};
$("#theme").onclick = async () => {
  if (!document.startViewTransition || calm) return turn();
  root.classList.add("switching");
  const all = [...props, ...others, big, brand];
  try {
    await document.startViewTransition(() => {
      turn();
      for (const p of all) {
        p.look();
        if (p.night !== p.dark) {
          p.night = p.dark;
          p.dirty = true;
        }
      }
    }).finished;
  } catch {}
  root.classList.remove("switching");
};
// Now and then one of them moves by itself.
if (!calm)
  (async () => {
    let was;
    for (await wait(1500); ; await wait(1300)) {
      const free = props.filter((p) => p.seen && p !== was && !p.hasAttribute("hold"));
      if (!card.open && !document.hidden && free.length)
        await (was = free[(Math.random() * free.length) | 0]).play({ silent: true });
    }
  })();

// ── The card ──
const card = $("#card"),
  sheet = $(".sheet"),
  back = $(".back"),
  body = $(".body"),
  veil = $(".veil"),
  stage = $(".stage"),
  handle = $(".handle"),
  narrow = matchMedia("(max-width: 759px)"),
  FULL = 320;
let tall = 600,
  room = 1,
  start = { x: 0, y: 0, s: 1 };
const place = () => {
  const p = flight.v,
    s = start.s + ((size.v / FULL) * room - start.s) * p;
  big.style.transform = `translate(${start.x * (1 - p)}px,${start.y * (1 - p) + sag.v * p}px) scale(${s})`;
};
// How far a finger has pulled the sheet down.
const sag = spring(0, () => flight.draw(), 320, 30),
  flight = spring(
    0,
    (p) => {
      const q = clamp(p, 0, 1);
      veil.style.opacity = q * 0.82;
      const x = $("#close");
      if (narrow.matches) {
        const y = `translateY(${(1 - p) * tall + sag.v * p}px)`;
        back.style.opacity = body.style.opacity = x.style.opacity = 1;
        for (const e of [back, body, x, handle]) e.style.transform = y;
      } else {
        back.style.opacity = clamp(q * 2, 0, 1);
        back.style.transform = `scale(${0.9 + p * 0.1})`;
        body.style.opacity = x.style.opacity = clamp(q * 2.2 - 1.2, 0, 1);
        body.style.transform = `translateX(${(1 - p) * 26}px)`;
        x.style.transform = "";
      }
      place();
    },
    230,
    24.5,
  );
const size = spring(240, place, 320, 30);
// Every prop has its own address, made from its label: /#done, /#payment-failed. Its short name works too.
const slug = (o) =>
    o.use
      .toLowerCase()
      .replace(/[’']/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, ""),
  named = () => {
    const n = location.hash.slice(1).toLowerCase();
    return objects.find((o) => slug(o) === n) ?? objects.find((o) => o.name === n);
  };
const follow = () => {
  const o = named();
  if (!o) return close();
  if (card.open && now === o && flight.to) return;
  const i = objects.indexOf(o);
  if (cells[i].hidden) {
    kind = "All";
    input.value = "";
    filter();
  }
  if (card.open) from.style.visibility = "";
  cells[i].scrollIntoView({ block: "center" });
  open(o, props[i]);
};
addEventListener("popstate", follow);
const open = (o, p) => {
  now = o;
  from = p;
  count("open", o.name);
  big.removeAttribute("hold");
  big.setAttribute("name", o.name);
  $("#name").hidden = o.name !== "pencil";
  if (p.hasAttribute("hold")) {
    big.setAttribute("hold", "");
    big.hush();
    big.t = o.hold - 0.001;
  }
  $("#title").textContent = o.title;
  $("#action").textContent = `${o.action} ${SIZES[o.name]} KB.`;
  label();
  code();
  if (!card.open) card.showModal();
  card.scrollTop = 0;
  $("#go").focus({ preventScroll: true });
  const a = p.getBoundingClientRect(),
    b = stage.getBoundingClientRect();
  room = Math.min(1, b.height / 265, b.width / 330);
  tall = sheet.offsetHeight + 20;
  start = {
    x: a.x + a.width / 2 - b.x - b.width / 2,
    y: a.y + a.height / 2 - b.y - b.height / 2,
    s: p.offsetWidth / FULL,
  };
  p.style.visibility = "hidden";
  if (named() !== o) history.pushState({ card: true }, "", `#${slug(o)}`);
  flight.done = null;
  sag.hold(0);
  flight.set(0);
  flight.go(1);
  if (!p.hasAttribute("hold"))
    setTimeout(() => card.open && now === o && flight.to === 1 && press(true), 420);
};
const close = () => {
  if (!card.open || flight.to === 0) return;
  big.hush();
  flight.done = () => {
    if (flight.to) return;
    flight.done = null;
    from.style.visibility = "";
    if (big.t >= 0 && !big.held) {
      from.play({ silent: true });
      from.t = big.t;
    }
    card.close();
  };
  flight.go(0);
  if (history.state?.card) history.back();
  else if (location.hash) history.replaceState(null, "", location.pathname + location.search);
};
card.oncancel = (e) => {
  e.preventDefault();
  close();
};
card.onclose = () => {
  from.style.visibility = "";
  flight.v = flight.to = 0;
};
$("#close").onclick = close;
card.onclick = (e) => (e.target === card || e.target === veil) && close();

const label = () => swap($("#go span"), words[now.name][+big.hasAttribute("hold")]);
const press = async (demo) => {
  const o = now,
    stay = stays.includes(o.name);
  if (stay && demo) return;
  if (stay) {
    const on = !big.hasAttribute("hold");
    for (const e of [from, big]) {
      if (e === from) e.removeAttribute("sound");
      e.toggleAttribute("hold", on);
    }
    from.toggleAttribute("sound", loud);
    label();
    return;
  }
  const done = big.play();
  await wait(calm ? 0 : Math.min(600, o.hold * 700));
  if (now !== o) return;
  swap($("#go span"), words[o.name][1]);
  await done;
  await wait(500);
  if (now === o && big.t < 0) label();
};
$("#go").onclick = () => press();
// Tapping the prop plays it. On a phone, pulling it down takes the sheet with it.
{
  let y, was, speed, at, pulled;
  stage.onpointerdown = (e) => {
    y = was = e.clientY;
    at = e.timeStamp;
    speed = 0;
    pulled = false;
    if (narrow.matches) stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove = (e) => {
    if (y === undefined || !narrow.matches) return;
    const d = e.clientY - y;
    if (!pulled && Math.abs(d) < 6) return;
    pulled = true;
    speed = ((e.clientY - was) / Math.max(1, e.timeStamp - at)) * 0.6 + speed * 0.4;
    was = e.clientY;
    at = e.timeStamp;
    sag.hold(d > 0 ? d : d * 0.12);
  };
  stage.onpointerup = stage.onpointercancel = (e) => {
    if (y === undefined) return;
    const d = e.clientY - y;
    y = undefined;
    if (!pulled) {
      if (e.type === "pointerup") press();
      return;
    }
    if (e.type === "pointerup" && (d > 130 || (d > 30 && speed > 0.4))) {
      flight.speed = (-speed * 1000) / tall;
      close();
    } else sag.go(0);
  };
}
// The pencil signs whatever you type, once you stop typing.
const pen = $("#name input");
let typed;
big.setAttribute("text", pen.value);
pen.oninput = () => {
  for (const p of [big, props.find((p) => p.name === "pencil")]) p.setAttribute("text", pen.value);
  code();
  clearTimeout(typed);
  typed = setTimeout(() => card.open && now.name === "pencil" && press(), 700);
};
pen.onkeydown = (e) => {
  if (e.key === "Enter") pen.blur();
};

// ── Sliders: drag anywhere on the bar. They stretch a little past the ends and catch at normal. ──
let loud = kept("sound") !== "off";
const values = { size: 240, color: 1, contrast: 1 };
const hold = (grip, x, wide, el, out) => {
  const at = clamp(x * wide - 10, 6, wide - 10);
  grip.style.transform = `translateX(${at}px)`;
  grip.style.opacity = at > wide - 24 - (out.w ??= out.offsetWidth) && at < wide - 16 ? 0.15 : 1;
};
const dial = (key, name, min, max, step, home, say, live) => {
  const el = make(
      "label",
      { className: "dial" },
      `<input type="range" min="${min}" max="${max}" step="${step}" value="${home}" aria-label="${name}"><i class="level"></i><i class="home"${key === "size" ? " hidden" : ""}></i><span>${name}</span><output></output><i class="grip"></i>`,
    ),
    [input, level, dot, , out, grip] = el.children;
  const at = (v) => (v - min) / (max - min);
  let wide = 380;
  const fill = spring(
    at(home),
    (p) => {
      const x = clamp(p, 0, 1);
      level.style.transform = `scaleX(${x})`;
      hold(grip, x, wide, el, out);
      live(min + x * (max - min));
    },
    520,
    40,
  );
  const pull = spring(
    0,
    (v) => {
      el.style.transform = v ? `scale(${1 + Math.abs(v) / wide},${1 - Math.abs(v) / 500})` : "";
      el.style.transformOrigin = v < 0 ? "100% 50%" : "0 50%";
    },
    420,
    24,
  );
  const set = (v) => {
    v = clamp(Math.round(v / step) * step, min, max);
    if (v === home && values[key] !== home) navigator.vibrate?.(6);
    values[key] = +v.toFixed(2);
    input.value = v;
    out.textContent = say(v);
    out.w = null;
    input.setAttribute("aria-valuetext", say(v));
    fill.go(at(v));
    code();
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
  const drag = (e) => {
    const r = el.held;
    if (!r) return;
    const x = e.clientX - r.left,
      over = x < 0 ? x : x > r.width ? x - r.width : 0;
    let v = min + clamp(x / r.width, 0, 1) * (max - min);
    if (Math.abs(v - home) < (max - min) * 0.025) v = home;
    set(v);
    pull.go(Math.sign(over) * 14 * (1 - Math.exp(-Math.abs(over) / 90)));
  };
  el.onpointermove = drag;
  el.onpointerup = el.onpointercancel = () => {
    el.held = null;
    pull.go(0);
  };
  el.onclick = (e) => e.preventDefault();
  new ResizeObserver(() => {
    wide = el.offsetWidth || wide;
    dot.style.left = `${at(home) * wide - 2}px`;
    fill.set(fill.to);
  }).observe(el);
  $("#dials").append(el);
  out.textContent = say(home);
};
const code = () => {
  if (!now) return;
  const n = now.name,
    name = n === "pencil" ? pen.value.trim() : "",
    sign =
      name &&
      ` text="${name.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}"`,
    x = ["color", "contrast"].filter((k) => values[k] !== 1),
    s = values.size,
    text = [
      `<tiny-prop name="${n}"${sign} size="${s}"${x.map((k) => ` ${k}="${values[k]}"`).join("")}${loud ? " sound" : ""}></tiny-prop>\ndocument.querySelector("tiny-prop").play()`,
      `<tiny-prop ref={prop} name="${n}"${sign} size={${s}}${x.map((k) => ` ${k}={${values[k]}}`).join("")}${loud ? " sound" : ""} />\nprop.current.play()`,
      `Install tinyprops (github.com/chandumakes/tinyprops). For "${now.use}" in my app, play its "${n}" prop at ${s}px${name && `, signing "${name}"`}${x.map((k) => `, ${k} ${values[k]}`).join("")}, sound ${loud ? "on" : "off"}.`,
    ][tab];
  if ($("#snippet").textContent !== text) $("#snippet").textContent = text;
};
const percent = (v) => `${Math.round(v * 100)}%`,
  look = (k) => (v) => big.setAttribute(k, v.toFixed(3));
dial(
  "size",
  "Size",
  48,
  FULL,
  4,
  240,
  (v) => `${v}px`,
  (v) => {
    size.set(v);
  },
);
dial("color", "Colour", 0, 2, 0.05, 1, percent, look("color"));
dial("contrast", "Contrast", 0, 2, 0.05, 1, percent, look("contrast"));
// Sound is the same bar with two stops. What you hear is what you copy.
{
  const el = make(
      "button",
      { type: "button", className: "dial" },
      `<i class="level"></i><span>Sound</span><output></output><i class="grip"></i>`,
    ),
    [level, , out, grip] = el.children;
  let wide = 180;
  el.setAttribute("role", "switch");
  const fill = spring(
    +loud,
    (p) => {
      const x = clamp(p, 0, 1);
      level.style.transform = `scaleX(${x})`;
      hold(grip, x, wide, el, out);
    },
    420,
    32,
  );
  const set = (on) => {
    loud = on;
    keep("sound", on ? "on" : "off");
    for (const p of [big, ...props, ...others]) {
      p.toggleAttribute("sound", on);
      if (!on) p.hush();
    }
    out.textContent = on ? "On" : "Off";
    out.w = null;
    el.setAttribute("aria-checked", on);
    $("#sound").setAttribute("aria-pressed", on);
    fill.go(+on);
    code();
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
  el.onclick = () => set(!loud);
  icon.onclick = () => (asleep ? wake() : set(!loud));
  new ResizeObserver(() => {
    wide = el.offsetWidth || wide;
    out.w = null;
    fill.set(fill.to);
  }).observe(el);
  $("#dials").append(el);
  set(loud);
}

const tabs = [...document.querySelectorAll(".tabs button")],
  choose = (i) => {
    tab = i;
    $(".tabs").style.setProperty("--at", i);
    tabs.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    code();
  };
tabs.forEach((b, i) => (b.onclick = () => choose(i)));
choose(0);
$("#copy").onclick = () => copy($("#snippet").textContent, $("#copy"), "code", now.name);
if (named()) setTimeout(follow, 250);
