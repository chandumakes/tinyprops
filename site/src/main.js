import { register } from "../../src/element.js";
import { repaint } from "./brand.js";
import { seek, start } from "./home.js";
import { $, keep, root } from "./kit.js";
import { clay } from "./props/clay.js";
import { signature } from "./props/signature.js";
import { loud, setSound } from "./sound.js";
import { now } from "./page.js";
import { calm } from "./spring.js";
import { stills } from "./stills.js";
register(signature, clay);
if ($("#home")) start($("#home"));
setSound(loud);

// Cmd K, Ctrl K or / goes to the search, from any page.
const mac = /Mac|iP/.test(navigator.platform);
$("#search kbd").textContent = mac ? "⌘K" : "Ctrl K";
// On a prop's page the field is only the way back to the grid.
$("#search input").addEventListener("focus", () => {
  if (now || !$("#home")) seek();
});
// The rest of the header scrolls away. The search stays and floats over the page.
const float = () => $("#search").classList.toggle("floats", scrollY > 40);
addEventListener("scroll", float, { passive: true });
float();
addEventListener("keydown", (e) => {
  const k =
    e.key.toLowerCase() === "k" && (mac ? e.metaKey : e.ctrlKey) && !e.shiftKey && !e.altKey;
  if (!k && (e.key !== "/" || document.activeElement.matches("input"))) return;
  e.preventDefault();
  seek();
});

const turn = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  keep("theme", root.dataset.theme);
  repaint();
};
$("#theme").onclick = async () => {
  if (!document.startViewTransition || calm) return turn();
  root.classList.add("switching");
  try {
    await document.startViewTransition(() => {
      turn();
      for (const p of document.querySelectorAll("tiny-prop")) {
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

stills(() => {
  const other = matchMedia("(pointer: coarse)").matches ? "another browser" : "your phone",
    line = $("#home p");
  if (line)
    line.textContent = `Your browser can’t show 3D, so these are pictures. Try ${other} to see them move.`;
  $("#type").hidden = true;
});
