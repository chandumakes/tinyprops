import { gif, palette } from "./gif.js";
import { FPS, mp4 } from "./mp4.js";

// Pictures are made here in the browser from the real prop, with the colours someone picked.
const breathe = () => new Promise((r) => setTimeout(r));
const canvas = (size) => {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return c.getContext("2d", { willReadFrequently: true });
};
const BACK = { clear: null, light: "#ffffff", dark: "#1e1e1e" };

const actor = (name, look, back) => {
  const e = document.createElement("tiny-prop");
  e.setAttribute("name", name);
  for (const [k, v] of Object.entries(look)) if (v !== undefined) e.setAttribute(k, v);
  e.setup();
  e.build();
  e.night = e.dark = +(back === "dark");
  return {
    at(t, px) {
      const c = e.ctx.canvas;
      if (c.width !== px) c.width = c.height = px;
      e.show(t);
      return c;
    },
    length: e.object.length,
  };
};
/** Where a prop is drawn, as parts of its canvas: left, top, right and bottom. */
const bounds = (prop, times) => {
  const S = 160,
    c = canvas(S);
  let l = S,
    t = S,
    r = 0,
    b = 0;
  for (const at of times) {
    c.clearRect(0, 0, S, S);
    c.drawImage(prop.at(at, S), 0, 0);
    const d = c.getImageData(0, 0, S, S).data;
    for (let y = 0, i = 3; y < S; y++)
      for (let x = 0; x < S; x++, i += 4)
        if (d[i] > 6) {
          if (x < l) l = x;
          if (x > r) r = x;
          if (y < t) t = y;
          if (y > b) b = y;
        }
  }
  return [l / S, t / S, (r + 1) / S, (b + 1) / S];
};
/** A square with the resting prop in the middle, filling at least 62% of it. When the motion needs more room than that, the square slides towards it, and only what flies far is cut. */
const frame = (prop, times) => {
  const [l, t, r, b] = bounds(prop, [-1]),
    [ml, mt, mr, mb] = bounds(prop, times),
    x = (l + r) / 2,
    y = (t + b) / 2,
    all = 2 * Math.max(x - ml, mr - x, y - mt, mb - y) + 0.04,
    side = Math.min(all, Math.max(r - l, b - t) / 0.62),
    half = side / 2 - 0.015,
    slide = (mid, from, to, rest, end) => {
      const low = to - half,
        high = from + half,
        best = low > high ? (low + high) / 2 : Math.min(high, Math.max(low, mid));
      return Math.min(rest + half, Math.max(end - half, best)) - side / 2;
    };
  return { side, x: slide(x, ml, mr, l, r), y: slide(y, mt, mb, t, b) };
};
const shoot = (prop, at, f, size, back, to) => {
  const px = Math.min(4096, Math.round(size / f.side));
  to.clearRect(0, 0, size, size);
  if (BACK[back]) {
    to.fillStyle = BACK[back];
    to.fillRect(0, 0, size, size);
  }
  const k = size / f.side;
  to.drawImage(prop.at(at, px), -f.x * k, -f.y * k, k, k);
};

const blob = (to) => new Promise((r) => to.canvas.toBlob(r, "image/png"));
const REST = 0.9, // Seconds it rests before it starts over.
  STEP = 4; // A GIF counts in hundredths of a second: this is 25 frames a second.
const every = (length, step) =>
  Array.from({ length: Math.ceil(length / step) }, (_, i) => i * step);

/** Each makes a file. `told` hears how far it is, and stops the work by answering false. */
export const makers = {
  async png({ name, look, size, back }) {
    const prop = actor(name, look, back),
      to = canvas(size);
    shoot(prop, -1, frame(prop, [-1]), size, back, to);
    return blob(to);
  },
  async gif({ name, look, size, back, told }) {
    const prop = actor(name, look, back),
      times = every(prop.length, STEP / 100),
      f = frame(prop, every(prop.length, 0.08)),
      to = canvas(size),
      small = canvas(160),
      samples = [];
    for (let i = 0; i < times.length; i += Math.ceil(times.length / 14)) {
      shoot(prop, times[i], f, 160, back, small);
      samples.push(small.getImageData(0, 0, 160, 160).data);
    }
    const file = gif(size, palette(samples), back === "clear");
    for (let i = 0; i < times.length; i++) {
      shoot(prop, times[i], f, size, back, to);
      file.add(to.getImageData(0, 0, size, size).data, STEP);
      await breathe();
      if (told((i + 1) / times.length) === false) return;
    }
    shoot(prop, -1, f, size, back, to);
    file.add(to.getImageData(0, 0, size, size).data, REST * 100);
    return file.end();
  },
  async mp4({ name, look, size, back, told }) {
    const prop = actor(name, look, back),
      times = [...every(prop.length, 1 / FPS), ...Array(Math.round(REST * FPS)).fill(-1)],
      f = frame(prop, every(prop.length, 0.08)),
      to = canvas(size),
      file = mp4(size);
    for (let i = 0; i < times.length; i++) {
      if (times[i] !== times[i - 1]) shoot(prop, times[i], f, size, back, to);
      await file.add(to.canvas);
      if (i % 3 === 0) await breathe();
      if (told((i + 1) / times.length) === false) return file.stop();
    }
    return file.end();
  },
};

/** For browsers without 3D: the still picture, as a PNG. */
export const still = async ({ name, size, back }) => {
  const img = new Image(),
    to = canvas(size);
  img.src = `/stills/${name}.webp`;
  await img.decode();
  if (BACK[back]) {
    to.fillStyle = BACK[back];
    to.fillRect(0, 0, size, size);
  }
  to.drawImage(img, 0, 0, size, size);
  return blob(to);
};

export const save = (blob, name) => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
