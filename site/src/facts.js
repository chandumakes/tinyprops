// Everything a prop's page says, for the build (which writes the pages) and the browser (which moves between them).
import { about } from "./about.js";
import { slug } from "./address.js";
import tints from "./tints.json" with { type: "json" };
import { words } from "./words.js";

// Marked "New" on the homepage. Swap these for the next ones.
export const fresh = `dog goats cards undo butterfly castle combo doorbell cctv boomerang jar gauge
  typewriter pigeon parrot bouquet sorter gavel`.split(/\s+/);
// These two stay as they are until the next press, so they say something else while they're open or on.
export const stays = ["padlock", "lamp"];
const other = {
  padlock: ["It’s open", "Lock it again when you’re done."],
  lamp: ["Focus mode is off", "Turn on the lamp to begin."],
};
/** `on`: the padlock is open, or the lamp is lit. */
export const facts = (o, on = false) => {
  const [where, ...message] = about[o.name],
    [act, done] = words[o.name],
    [head, line] = on === (o.name === "padlock") && other[o.name] ? other[o.name] : message;
  return { title: o.title, about: `${o.action} ${where}`, act, done, ask: `${act}?`, head, line };
};
/** A pale tint of its own colour. */
export const tint = (o) => `--tint:${tints[o.name]}`;

const prop = (o) =>
    `<tiny-prop name="${o.name}"${o.name === "pencil" ? ' text="tinyprops"' : ""} play="none" aria-hidden="true"></tiny-prop>`,
  icon = (label, name, shape) =>
    `<button type="button" class="${name}" aria-label="${label}" title="${label}"><svg viewBox="0 0 20 20">${shape}<path class="tick" d="M5 10.600 8.500 14 15 6.500"/></svg></button>`,
  // Two solid sparkles, and an arrow that drops into its tray.
  icons = `<div class="icons">${icon("Copy for your AI", "ai", '<path d="M8.200 3.100c.8 4 2.100 5.300 6.100 6.100-4 .8-5.300 2.100-6.100 6.100-.8-4-2.100-5.300-6.100-6.100 4-.8 5.300-2.100 6.100-6.100Z"/><path class="pale" d="M15.200 11.700c.4 2 1 2.600 3 3-2 .4-2.600 1-3 3-.4-2-1-2.600-3-3 2-.4 2.600-1 3-3Z"/>')}${icon("Download a GIF", "get", '<path class="pale" d="M3.200 12.600v1.800a2.200 2.200 0 0 0 2.200 2.200h9.200a2.200 2.200 0 0 0 2.200-2.200v-1.800"/><path d="M8.700 3.400h2.600v4.700h2.500L10 12.300 6.200 8.100h2.500Z"/>')}</div>`;
/** One prop in the grid, leading to its page. */
export const tile = (o, i) =>
  `<div class="tile" data-name="${o.name}" style="${tint(o)}${i ? `;--i:${Math.min(i, 24)}` : ""}"><a href="/${slug(o)}" draggable="false" aria-label="${o.title}, for ${o.use}${fresh.includes(o.name) ? ", new" : ""}"></a>${prop(o)}<span>${o.use}</span>${fresh.includes(o.name) ? "<i>New</i>" : ""}${icons}</div>`;
/** The prop with its neighbours, two on each side. */
export const near = (list, o) => {
  const at = Math.max(0, list.indexOf(o)),
    by = (n) => list[(at + n + list.length * 2) % list.length];
  return {
    prev: by(-1),
    next: by(1),
    html: (list.length < 5 ? list : [-2, -1, 0, 1, 2].map(by))
      .map(
        (n) =>
          `<a href="/${slug(n)}" data-name="${n.name}" aria-label="${n.title}"${n === o ? ' aria-current="page"' : ""}>${prop(n)}</a>`,
      )
      .join(""),
  };
};
