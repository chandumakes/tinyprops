// What the pages beside the grid share: the docs, and why Tinyprops exists.
import { register } from "../../src/element.js";
import { stamp } from "../../src/props/stamp.js";
import { warning } from "../../src/props/warning.js";
import { lump } from "./ask.js";
import { $ } from "./kit.js";
import { clay } from "./props/clay.js";
import { signature } from "./props/signature.js";
import { loud, setSound } from "./sound.js";
import { stills } from "./stills.js";
import { theme } from "./theme.js";

export const side = (...props) => {
  register(stamp, warning, signature, clay, ...props);
  setSound(loud);
  theme();
  lump.build();
  stills();
  // The search belongs to the grid, so it leads there.
  $("#search input").onfocus = () => location.assign("/#find");
  $("#search kbd").textContent = /Mac|iP/.test(navigator.platform) ? "⌘K" : "Ctrl K";
  const float = () => $("#search").classList.toggle("floats", scrollY > 40);
  addEventListener("scroll", float, { passive: true });
  float();
  addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey);
    if (!k && (e.key !== "/" || document.activeElement.matches("input"))) return;
    e.preventDefault();
    location.assign("/#find");
  });
};
