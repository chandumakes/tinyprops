// Asking for a prop, from the corner of every page. The round button grows into the form, and the clay hops on top of it.
import { $, swap } from "./kit.js";
import { calm } from "./spring.js";
import { toast } from "./toast.js";

const box = $("#ask"),
  form = $("#ask form"),
  opener = $("#ask > button"),
  wish = form.elements.wish,
  sent = $("#ask p");
export const lump = $("#ask tiny-prop");
// It keeps changing shape until someone wonders what it wants.
const loop = () => lump.play({ silent: true });
if (!calm) {
  lump.addEventListener("played", loop);
  setTimeout(loop, 1500);
}
new ResizeObserver(() => {
  box.style.setProperty("--w", `${form.offsetWidth}px`);
  box.style.setProperty("--h", `${form.offsetHeight}px`);
}).observe(form);

const isOpen = () => box.classList.contains("open");
const show = (on) => {
  box.classList.toggle("open", on);
  form.inert = !on;
  opener.inert = on;
  opener.setAttribute("aria-expanded", on);
  if (on) {
    sent.hidden = true;
    wish.focus({ preventScroll: true });
  }
};
/** Opens it with something already written. */
export const ask = (text) => {
  wish.value = text;
  show(true);
};
opener.onclick = () => show(true);
$("#ask .shut").onclick = (e) => {
  show(false);
  if (!e.detail) opener.focus(); // Only for the keyboard.
};
addEventListener("pointerdown", (e) => {
  if (isOpen() && !box.contains(e.target)) show(false);
});
addEventListener(
  "keydown",
  (e) => {
    if (e.key !== "Escape" || !isOpen()) return;
    e.preventDefault();
    show(false);
    opener.focus();
  },
  true,
);

form.onsubmit = async (e) => {
  e.preventDefault();
  const b = $(".wish button");
  if (b.ariaBusy === "true") return;
  b.ariaBusy = "true";
  sent.hidden = true;
  let status = 0;
  try {
    status = (
      await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wish: wish.value, website: form.elements.website.value }),
      })
    ).status;
  } catch {}
  b.ariaBusy = "false";
  sent.hidden = status === 200;
  if (status !== 200)
    return swap(
      sent,
      status === 429
        ? "That’s plenty for now. Try again in a minute."
        : "That didn’t send. Try again.",
    );
  wish.value = "";
  show(false);
  toast("plane", "Got it, thank you");
};
