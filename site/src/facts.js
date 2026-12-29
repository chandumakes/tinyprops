// Everything a prop's page says, for the build (which writes the pages) and the browser (which moves between them).
import { about } from "./about.js";
import { slug } from "./address.js";
import tints from "./tints.json" with { type: "json" };
import { words } from "./words.js";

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
  icon = (label, shape) =>
    `<button type="button" aria-label="${label}" title="${label}"><svg viewBox="0 0 16 16">${shape}<path class="tick" d="M4 8.500 7 11.300 12.200 5"/></svg></button>`,
  icons = `<div class="icons">${icon("Copy the code", '<rect x="5.500" y="5.500" width="7.500" height="7.500" rx="2.200"/><path d="M10.500 3.200A2.200 2.200 0 0 0 8.800 2.500H4.700a2.200 2.200 0 0 0-2.200 2.200v4.100c0 .7.300 1.300.7 1.700"/>')}${icon("Download a GIF", '<path d="M8 2.500v7.200M4.900 6.800 8 9.900l3.100-3.100M3 13.300h10"/>')}</div>`;
/** One prop in the grid, leading to its page. */
export const tile = (o, i) =>
  `<div class="tile" data-name="${o.name}" style="${tint(o)}${i ? `;--i:${Math.min(i, 24)}` : ""}"><a href="/${slug(o)}" draggable="false" aria-label="${o.title}, for ${o.use}"></a>${prop(o)}<span>${o.use}</span>${icons}</div>`;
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
