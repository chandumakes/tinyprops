// The homepage: the grid, search and asking for a prop. The build writes the tiles into the page.
import { props as objects } from "../../src/all.js";
import { GPT, slug } from "./address.js";
import { ask, lump } from "./ask.js";
import { snippet } from "./code.js";
import { makers, save, still } from "./download.js";
import { fresh } from "./facts.js";
import groups from "./groups.json";
import { $, count, copy, make, mark, plain, say, star, wait } from "./kit.js";
import { find, leave, now, open } from "./page.js";
import { loud } from "./sound.js";
import { calm } from "./spring.js";
import { toast } from "./toast.js";
import { also } from "./words.js";

/** A tile plays when pointed at and opens its page when pressed. Copy for an AI and Download wait in its corner. */
const wire = (tile) => {
  const o = objects.find((o) => o.name === tile.dataset.name),
    p = tile.querySelector("tiny-prop"),
    [copies, saves] = tile.querySelectorAll("button"),
    tick = (b) => {
      b.classList.add("done");
      clearTimeout(b.timer);
      b.timer = setTimeout(() => b.classList.remove("done"), 1400);
    };
  p.toggleAttribute("sound", loud);
  // A short pause first, so sweeping across the page doesn't set everything off. Leaving fades the sound.
  let rest;
  tile.onpointerenter = (e) => {
    if (e.pointerType === "mouse" && !calm && !p.hasAttribute("hold"))
      rest = setTimeout(() => p.play({ volume: 0.5 }), 110);
  };
  tile.onpointerleave = () => {
    clearTimeout(rest);
    p.hush();
  };
  tile.querySelector("a").onclick = (e) => {
    clearTimeout(rest);
    if (!plain(e)) return;
    e.preventDefault();
    p.hush();
    open(o);
  };
  copies.onclick = async () => {
    if (!(await copy(snippet(o, { kind: 2 }), "stamp", "Copied. Paste it to your AI"))) return;
    tick(copies);
    count("code", o.name);
    star();
  };
  saves.onclick = async () => {
    if (saves.ariaBusy === "true") return;
    saves.ariaBusy = "true";
    try {
      const look = o.name === "pencil" ? { text: "tinyprops" } : {},
        file = p.hasAttribute("failed")
          ? { type: "png", make: still }
          : { type: "gif", make: makers.gif };
      save(
        await file.make({ name: o.name, look, size: 512, back: "clear", told() {} }),
        `tinyprops-${o.name}.${file.type}`,
      );
      tick(saves);
      toast("chest", "Downloaded");
      count(file.type, o.name);
      star();
    } catch (e) {
      console.error(e);
    }
    saves.ariaBusy = "false";
  };
};

/** Goes to the search field, from any page. */
export const seek = async () => {
  if (!$("#home")) return location.assign("/#find");
  if (now) await leave();
  const input = $("#search input");
  input.focus({ preventScroll: true });
  input.select();
};
export const start = (home) => {
  // The older addresses: /#done, /#bin.
  const old = find(location.hash.slice(1).toLowerCase());
  if (old) return location.replace(`/${slug(old)}`);

  if (location.hash === "#find") {
    history.replaceState(null, "", "/");
    seek();
  }

  const field = $("#field"),
    cells = [...field.children],
    props = cells.map((a) => a.querySelector("tiny-prop"));
  cells.forEach(wire);
  field.classList.add("arrives");
  setTimeout(() => field.classList.remove("arrives"), 1500);
  $(".command").onclick = async (e) => {
    const b = e.currentTarget;
    if (!(await copy(b.dataset.copy))) return;
    say(b.querySelector("span"), "Copied");
    count("install");
    star();
  };

  // ── Search and kinds ──
  const input = $("#search input"),
    none = $("#none"),
    kinds = $("#kinds"),
    pills = [...kinds.querySelectorAll("button")];
  let kind = "All";
  const about = objects.map((o) =>
    [
      o.name,
      o.title,
      o.use,
      also[o.name],
      fresh.includes(o.name) ? "new" : "",
      Object.keys(groups).find((g) => groups[g].includes(o.name)),
    ]
      .join(" ")
      .toLowerCase()
      .split(/\W+/),
  );
  const clear = () => {
    input.value = "";
    filter();
  };
  const filter = () => {
    // Typing looks through everything, whatever kind was picked before.
    const asked = input.value.toLowerCase().split(/\W+/).filter(Boolean);
    if (asked.length) kind = "All";
    for (const b of pills) {
      b.setAttribute("aria-pressed", b.value === kind);
      if (b.value === kind) mark(kinds, b);
    }
    const keepers = cells.map((b, i) =>
        asked.length
          ? asked.every((w) => about[i].some((a) => a.startsWith(w)))
          : kind === "All" || groups[kind].includes(b.dataset.name),
      ),
      was = cells.map((b) => (b.hidden ? null : b.getBoundingClientRect()));
    if (cells.every((b, i) => b.hidden !== keepers[i])) return;
    field.classList.remove("arrives");
    cells.forEach((b, i) => (b.hidden = !keepers[i]));
    const any = keepers.some(Boolean);
    none.hidden = any;
    if (!any) {
      none.textContent = `Nothing called “${input.value.trim()}” yet. `;
      const button = (text, onclick) => make("button", { type: "button", onclick }, text);
      none.append(
        button("Show all", () => {
          clear();
          input.focus();
        }),
        " or ",
        button("ask for it", () => ask(input.value.trim())),
        ", or ",
        make("a", { href: GPT }, "ask ChatGPT what fits"),
      );
    }
    if (home.hidden) return;
    // Keep the results in view when the list gets shorter.
    const top = field.getBoundingClientRect().top;
    if (top < 84) scrollTo({ top: scrollY + top - 88 });
    if (!calm)
      cells.forEach((b, i) => {
        if (b.hidden) return;
        const a = was[i],
          c = b.getBoundingClientRect();
        if (c.top > innerHeight && (!a || a.top > innerHeight)) return;
        b.animate(
          a
            ? [{ transform: `translate(${a.x - c.x}px,${a.y - c.y}px)` }, { transform: "none" }]
            : [
                { opacity: 0, transform: "scale(.94)" },
                { opacity: 1, transform: "none" },
              ],
          { duration: 260, easing: "cubic-bezier(.2,0,0,1)" },
        );
      });
  };
  const only = (k) => {
    kind = k;
    clear();
  };
  // Pressing the picked one again shows everything.
  for (const b of pills) b.onclick = () => only(b.value === kind ? "All" : b.value);
  input.oninput = filter;
  $("#search button").onclick = () => {
    clear();
    input.focus();
  };
  input.onkeydown = (e) => {
    if (e.key === "Escape" && input.value) {
      e.preventDefault();
      clear();
    } else if (e.key === "Enter") input.blur();
  };
  new ResizeObserver(() => {
    if (kinds.offsetWidth)
      mark(
        kinds,
        pills.find((b) => b.value === kind),
      );
  }).observe(pills[0]);
  if (input.value) clear(); // Some browsers fill in the last search after a refresh.

  // Every model is made in a quiet moment, one at a time, so a whole new kind can appear without a hitch.
  (async () => {
    await wait(1200);
    for (const p of [...props, lump, $("#signed")]) {
      await new Promise((r) =>
        window.requestIdleCallback ? requestIdleCallback(r) : setTimeout(r, 60),
      );
      p.build();
    }
  })();
  // Now and then one of them moves by itself.
  if (!calm)
    (async () => {
      let was;
      for (await wait(1500); ; await wait(1300)) {
        const free = props.filter((p) => p.seen && p !== was && !p.hasAttribute("hold"));
        if (!now && !document.hidden && free.length)
          await (was = free[(Math.random() * free.length) | 0]).play({ silent: true });
      }
    })();
};
