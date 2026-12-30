// The light and dark button. The whole page fades as one picture.
import { repaint } from "./brand.js";
import { $, keep, root } from "./kit.js";
import { calm } from "./spring.js";

const turn = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  keep("theme", root.dataset.theme);
  repaint();
};
/** Called by every page. A file that is only imported by name is left out of the build (package.json). */
export const theme = () => ($("#theme").onclick = change);
const change = async () => {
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
