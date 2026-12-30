// Some browsers can't draw 3D. There, and only there, each prop gets a picture of itself.
let told;
const still = (e) => {
  if (!e.hasAttribute("failed") || !e.name || ["logo", "three"].includes(e.name)) return;
  const img = e.querySelector("img") ?? e.appendChild(new Image());
  img.alt = "";
  const src = `/stills/${e.name}.webp`;
  if (img.getAttribute("src") !== src) img.src = src;
  told?.();
  told = null;
};
/** Watches the page for props that couldn't be drawn, and says so the first time. */
export const stills = (tell) => {
  told = tell;
  new MutationObserver((all) =>
    all.forEach((m) => m.target.localName === "tiny-prop" && still(m.target)),
  ).observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ["failed", "name"],
  });
  document.querySelectorAll("tiny-prop[failed]").forEach(still);
};
