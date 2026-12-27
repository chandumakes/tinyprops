import { register } from "../../src/element.js";
import { ghost } from "../../src/props/ghost.js";
import { repaint } from "./brand.js";

// Using something from brand.js keeps it in the build (package.json says files have no side effects).
repaint();
// Someone who typed /done probably meant /#done.
const asked = location.pathname.slice(1).replace(/\/$/, "").toLowerCase();
if (LABELS.includes(asked)) location.replace(`/#${asked}`);
register(ghost);
const boo = document.querySelector("#lost tiny-prop");
let sound;
try {
  sound = localStorage.sound;
} catch {}
boo.toggleAttribute("sound", sound !== "off");
setTimeout(() => boo.play({ silent: true }), 900);
