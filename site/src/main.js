import { register } from "../../src/element.js";
import { hero } from "./hero.js";
import { seek, start } from "./home.js";
import { $ } from "./kit.js";
import { clay } from "./props/clay.js";
import { signature } from "./props/signature.js";
import { loud, setSound } from "./sound.js";
import { now } from "./page.js";
import { stills } from "./stills.js";
import { theme } from "./theme.js";
register(signature, clay);
if ($("#home")) {
  start($("#home"));
  hero();
}
setSound(loud);
theme();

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

stills(() => {
  const other = matchMedia("(pointer: coarse)").matches ? "another browser" : "your phone",
    line = $("#home p");
  if (line)
    line.textContent = `Your browser can’t show 3D, so these are pictures. Try ${other} to see them move.`;
  $("#type").hidden = true;
});
