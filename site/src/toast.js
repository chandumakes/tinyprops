// A small message at the bottom of the page, said by one of the props.
const box = document.querySelector("#toast"),
  [prop, line, star] = box.children;
let timer;
const leave = (ms) => {
  clearTimeout(timer);
  timer = setTimeout(() => box.classList.remove("up"), ms);
};
/** Shows a prop doing its thing, with a few words beside it. */
export const toast = (name, text) => {
  prop.hush();
  prop.t = -1;
  prop.setAttribute("name", name);
  line.textContent = text;
  star.hidden = true;
  box.classList.add("up");
  prop.play({ volume: 0.4 });
  leave(2600);
};
/** The same message also asks for a star, and stays a little longer. */
export const nudge = () => {
  star.hidden = false;
  leave(5000);
};
box.onpointerenter = () => clearTimeout(timer);
box.onpointerleave = () => leave(1500);
