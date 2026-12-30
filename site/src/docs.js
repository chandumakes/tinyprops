// The docs: copying code, switching between languages, and the two props to try.
import { bin } from "../../src/props/bin.js";
import { padlock } from "../../src/props/padlock.js";
import { $, copy, say, star, wait } from "./kit.js";
import { side } from "./side.js";

side(bin, padlock);

for (const b of document.querySelectorAll(".code button"))
  b.onclick = async () => {
    if (!(await copy(b.previousElementSibling.textContent))) return;
    say(b, "Copied");
    star();
  };

const tabs = [...document.querySelectorAll(".tabs .pick button")],
  codes = document.querySelectorAll(".tabs .code");
tabs.forEach((b, i) => {
  b.onclick = () => {
    tabs.forEach((t, j) => {
      t.setAttribute("aria-pressed", i === j);
      codes[j].hidden = i !== j;
    });
    b.parentElement.style.setProperty("--at", i);
  };
});

$("#delete").onclick = async () => {
  await wait(250); // As if the file is really being deleted.
  $("#delete tiny-prop").play();
};
$("#hold").onclick = (e) => {
  const on = $("#settings tiny-prop").toggleAttribute("hold");
  e.currentTarget.setAttribute("aria-pressed", on);
  e.currentTarget.textContent = on ? "Remove hold" : "Add hold";
};

// The list beside the page follows along.
const links = [...document.querySelectorAll("#toc a")],
  parts = links.map((a) => $(a.hash)),
  follow = () => {
    const end = scrollY + innerHeight > document.documentElement.scrollHeight - 4,
      at = end ? parts.length - 1 : parts.findLastIndex((p) => p.getBoundingClientRect().top < 140);
    links.forEach((a, i) =>
      i === Math.max(0, at)
        ? a.setAttribute("aria-current", "true")
        : a.removeAttribute("aria-current"),
    );
  };
addEventListener("scroll", follow, { passive: true });
follow();
