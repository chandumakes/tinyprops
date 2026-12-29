import { register } from "../../src/element.js";
import { ghost } from "../../src/props/ghost.js";
import { repaint } from "./brand.js";
import { stills } from "./stills.js";

// Using something from brand.js keeps it in the build (package.json says files have no side effects).
repaint();
// A prop's short name works too: /check goes to /done.
const asked = location.pathname.replace(/\//g, "").toLowerCase(),
  page = Object.hasOwn(PAGES, asked) ? PAGES[asked] : Object.values(PAGES).find((p) => p === asked);
if (page && location.pathname !== `/${page}`) location.replace(`/${page}`);
register(ghost);
stills();
const boo = document.querySelector("#lost tiny-prop");
let sound;
try {
  sound = localStorage.sound;
} catch {}
boo.toggleAttribute("sound", sound !== "off");
setTimeout(() => boo.play({ silent: true }), 900);
