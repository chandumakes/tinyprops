import { bake, draw, scene, soundLag, speak, wakeSound, ROOM } from "./engine.js";

const objects = {},
  live = new Set();
let running = false,
  last = 0,
  pace = 0;
/** Makes objects available to <tiny-prop name="…">. */
export const register = (...list) =>
  list.forEach((o) => {
    objects[o.name] = o;
    live.forEach((e) => e.name === o.name && e.setup());
  });
let load;
const asked = {};
/** Says where to get props that aren't registered yet. */
export const loader = (f) => {
  load = f;
  live.forEach((e) => !e.object && e.setup());
};
const missed = {};
const lose = (e) => e.toggleAttribute("failed", true);
/** Nothing has this name. Your own props may be registered a little later, so wait before saying so. */
const miss = (name) => {
  if (missed[name] === true) return live.forEach((e) => e.name === name && !e.object && lose(e));
  missed[name] ??= setTimeout(() => {
    const stuck = [...live].filter((e) => e.name === name && !e.object);
    missed[name] = stuck.length ? true : undefined;
    if (!stuck.length) return;
    stuck.forEach(lose);
    console.warn(
      `Tinyprops has no prop called "${name}". Check the name at https://tinyprops.dev, or register your own.`,
    );
  }, 2000);
};
const want = (name) =>
  (asked[name] ??= Promise.resolve(load?.(name))
    .then((m) => (m ? register(...Object.values(m)) : miss(name)))
    .catch(() => {
      delete asked[name];
      live.forEach((e) => e.name === name && !e.object && lose(e));
    }));
/** Any CSS colour as red, green, blue and alpha, 0 to 255. Newer kinds like oklch() are painted once to find out. */
const seenColours = {};
let paint;
const rgba = (c) => {
  if (c.startsWith("rgb")) {
    const [r, g, b, a = 1] = c.match(/[\d.]+/g).map(Number);
    return [r, g, b, a * 255];
  }
  if (!seenColours[c]) {
    if (!paint) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      paint = canvas.getContext("2d", { willReadFrequently: true });
    }
    paint.clearRect(0, 0, 1, 1);
    paint.fillStyle = c;
    paint.fillRect(0, 0, 1, 1);
    seenColours[c] = paint.getImageData(0, 0, 1, 1).data;
  }
  return seenColours[c];
};
/** 1 when the page behind an element is dark. Shadows have to be stronger to show there. */
const night = (e) => {
  for (; e; e = e.parentElement ?? e.getRootNode().host) {
    const [r, g, b, a] = rgba(getComputedStyle(e).backgroundColor);
    if (a > 127) return r * 0.3 + g * 0.6 + b * 0.1 < 90 ? 1 : 0;
  }
  return 0;
};
// Themes are switched on <html> or <body>, or by the system. Look again right away, and after a slow fade.
if (typeof MutationObserver !== "undefined") {
  let later = [];
  const again = () => {
      later.forEach(clearTimeout);
      later = [40, 300, 900].map((ms) => setTimeout(() => live.forEach((e) => e.look()), ms));
    },
    m = new MutationObserver(again);
  for (const e of [document.documentElement, document.body])
    if (e)
      m.observe(e, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme", "data-mode", "data-color-scheme"],
      });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", again);
}
const defaults = { color: 1, contrast: 1 };
/** Sets the colour and contrast (0 to 2, 1 is normal) of every prop that doesn't set its own. */
export const setLook = (look) => {
  Object.assign(defaults, look);
  live.forEach((e) => (e.dirty = true));
  wake();
};
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const wake = () => {
  if (!running) {
    running = true;
    last = performance.now();
    pace = 0;
    requestAnimationFrame(tick);
  }
};
const tick = (now) => {
  // One slow frame doesn't make a prop jump ahead. A device that's always slow keeps real time.
  const gap = Math.max(0, now - last) / 1000,
    dt = Math.min(gap, Math.max(0.04, Math.min(0.25, pace * 1.5)));
  last = now;
  pace = gap;
  let busy = false;
  live.forEach((e) => {
    if (e.step(dt)) busy = true;
  });
  if (busy) requestAnimationFrame(tick);
  else running = false;
};
// Sound needs a moment to start up, so do it on the way down of a tap, not after it. One prop is heard at a time.
let speaker;
if (typeof addEventListener !== "undefined")
  for (const k of ["pointerdown", "keydown"])
    addEventListener(
      k,
      () => {
        for (const e of live) if (e.hasAttribute("sound")) return void wakeSound();
      },
      { capture: true, passive: true },
    );
const Base = typeof HTMLElement === "undefined" ? class {} : HTMLElement;

export class TinyProp extends Base {
  static observedAttributes = ["name", "size", "hold", "label", "color", "contrast", "text"];
  t = -1;
  cues = [];
  dirty = true;
  seen = false;
  night = 0;
  dark = 0;
  lean = [0, 0];
  aim = [0, 0];
  constructor() {
    super();
    const r = this.attachShadow({ mode: "open" });
    r.innerHTML = `<style>:host{display:inline-block;position:relative;width:var(--s,160px);height:var(--s,160px);cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}:host(:focus-visible){outline:2px solid currentColor;outline-offset:2px;border-radius:12px}canvas{position:absolute;left:${(1 - ROOM) * 50}%;top:${(1 - ROOM) * 50}%;width:${ROOM * 100}%;height:${ROOM * 100}%;pointer-events:none}:host([failed]) canvas{display:none}slot{display:none}:host([failed]) slot{display:block}</style><canvas></canvas><slot></slot>`;
    this.ctx = r.querySelector("canvas").getContext("2d");
    this.addEventListener("click", () => this.trigger !== "none" && this.play());
    this.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        this.click();
      }
    });
    this.addEventListener(
      "pointerenter",
      (e) => this.trigger === "hover" && e.pointerType === "mouse" && this.play(),
    );
    this.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || calm()) return;
      const b = this.getBoundingClientRect();
      this.aim = [
        ((e.clientY - b.top) / b.height - 0.5) * 0.3,
        ((e.clientX - b.left) / b.width - 0.5) * 0.9,
      ];
      wake();
    });
    this.addEventListener("pointerleave", () => {
      this.aim = [0, 0];
      wake();
    });
  }
  get name() {
    return this.getAttribute("name");
  }
  // React and Vue write to a property when one exists, so these pass it on to the attribute.
  set name(v) {
    this.setAttribute("name", v);
  }
  get play() {
    return this.start;
  }
  set play(v) {
    this.setAttribute("play", v);
  }
  /** click (default), hover, view or none. */
  get trigger() {
    return this.getAttribute("play") ?? "click";
  }
  connectedCallback() {
    live.add(this);
    this.setup();
    this.sizes = new ResizeObserver(() => this.fit());
    this.sizes.observe(this);
    this.views = new IntersectionObserver(
      ([e]) => {
        const first = e.isIntersecting && !this.met;
        this.seen = e.isIntersecting;
        if (this.seen) {
          this.build();
          this.fit();
        }
        // Out of view, it gives its picture's memory back. On a long page that adds up.
        else this.ctx.canvas.width = 0;
        if (first && e.intersectionRatio > 0.5) {
          this.met = true;
          if (this.trigger === "view") this.play({ silent: true });
        }
      },
      { threshold: [0, 0.6], rootMargin: "80px" },
    );
    this.views.observe(this);
    this.ready = true;
  }
  disconnectedCallback() {
    live.delete(this);
    this.ready = false;
    this.hush();
    this.sizes.disconnect();
    this.views.disconnect();
    // Being moved to another place on the page also ends up here, and that carries on playing.
    queueMicrotask(() => this.isConnected || this.settle());
  }
  attributeChangedCallback(k, was, now) {
    if (k === "size") this.style.setProperty("--s", /\D/.test(now ?? "") ? now : `${now}px`);
    else if (k === "hold") {
      if (now !== null ? this.t < 0 : this.held) this.start({ silent: !this.ready });
    } else if (k === "color" || k === "contrast") {
      this.dirty = true;
      if (this.isConnected) wake();
    } else if (k === "text") {
      if (this.root && was !== now) {
        this.root = null;
        this.build();
        if (this.t >= 0) this.pose(this.t);
      }
    } else if (this.isConnected) this.setup();
  }
  setup() {
    const o = objects[this.name];
    if (!o) {
      this.hush();
      this.settle();
      this.object = this.root = null;
      this.t = -1;
      this.held = false;
      if (this.name) {
        this.a11y({ title: this.name });
        if (load) want(this.name);
        else miss(this.name);
      }
      return;
    }
    this.a11y(o);
    if (this.object !== o) {
      this.hush();
      this.settle();
      this.object = o;
      this.root = null;
      this.t = -1;
      this.held = false;
      if (this.seen) this.build();
    }
    if (this.hasAttribute("hold") && this.t < 0) this.play({ silent: true });
  }
  /** The model is made the first time it's needed, so props further down the page cost nothing yet. */
  build() {
    const o = this.object;
    if (!o || this.root) return;
    this.root = scene();
    this.body = scene();
    this.root.kids.push(this.body);
    this.lamp = { at: [0, 0, 0], power: 0, c: [1, 0.5, 0.18] };
    this.pose = o.make(this.body, this.lamp, this.getAttribute("text"));
    bake(this.body, this.pose, o.length);
    this.fit();
  }
  look() {
    const d = night(this);
    if (d !== this.dark) {
      this.dark = d;
      wake();
    }
  }
  a11y(o) {
    const n = this.trigger === "none";
    this.setAttribute("role", n ? "img" : "button");
    if (!n && !this.hasAttribute("tabindex")) this.tabIndex = 0;
    this.setAttribute("aria-label", this.getAttribute("label") ?? o.title);
  }
  fit() {
    const w = Math.round(
      this.clientWidth * ROOM * (this.clientWidth < 120 ? 3 : Math.min(devicePixelRatio || 1, 2)),
    );
    const wiped = w && this.ctx.canvas.width !== w;
    if (wiped) this.ctx.canvas.width = this.ctx.canvas.height = w;
    if (!this.lit) {
      this.lit = true;
      this.look();
      this.night = this.dark;
    }
    this.dirty = true;
    // Resizing wipes the picture. Draw it again right away, or it blinks.
    if (wiped && this.root && this.seen) this.step(0);
    wake();
  }
  /** Plays the action once. Resolves when it has finished, reached its hold point, or was taken off the page. */
  start({ silent, volume = 1 } = {}) {
    if (!this.object) {
      const n = this.name;
      return n && load
        ? want(n).then(() => {
            if (this.object && this.name === n) return this.start({ silent, volume });
          })
        : Promise.resolve();
    }
    if (!this.isConnected) return Promise.resolve();
    this.build();
    if (this.t < 0 || this.held) {
      this.t = this.held ? (this.object.back ?? this.object.hold) : 0;
      this.held = false;
      this.hush();
      if (!silent && this.hasAttribute("sound")) this.listen(volume);
    } else if (!silent && !this.voice && this.hasAttribute("sound")) this.listen(volume);
    this.done ??= new Promise((r) => (this.finish = r));
    wake();
    return this.done;
  }
  /** Lines up the sounds. Each one is played when the motion reaches it, so they can't drift apart. */
  listen(volume) {
    if (!this.object.sound || !(this.voice = speak(volume))) return;
    if (speaker !== this) speaker?.hush();
    speaker = this;
    const add = (kind, at, a) => at > this.t - 0.05 && this.cues.push({ kind, at, a });
    this.object.sound(
      { tone: (...a) => add("tone", a[4] ?? 0, a), hiss: (...a) => add("hiss", a[3] ?? 0, a) },
      this.getAttribute("text"),
    );
    this.cues.sort((a, b) => a.at - b.at);
    this.cue();
  }
  cue(dt = 0) {
    const lag = soundLag(),
      stop = this.hasAttribute("hold") && this.t <= this.object.hold ? this.object.hold : 1e9;
    while (
      this.cues.length &&
      this.cues[0].at <= Math.min(stop, this.t + lag + Math.max(0.05, dt))
    ) {
      const { kind, at, a } = this.cues.shift();
      if (at < this.t - 0.1) continue;
      a[kind === "tone" ? 4 : 3] = Math.max(0, at - this.t - lag);
      this.voice[kind](...a);
    }
  }
  /** Fades out its sound. The motion carries on. */
  hush() {
    this.cues = [];
    this.voice?.stop();
    this.voice = null;
    if (speaker === this) speaker = null;
  }
  /** Lets go of whoever is waiting for play(). */
  settle() {
    this.finish?.();
    this.done = this.finish = null;
  }
  end() {
    this.settle();
    this.dispatchEvent(new Event("played", { bubbles: true }));
  }
  step(dt) {
    const o = this.object;
    if (!o || !this.root) return false;
    if (this.t >= 0 && !this.held) {
      const hold = this.hasAttribute("hold"),
        was = this.t;
      this.t += dt;
      if (this.cues.length) this.cue(dt);
      if (hold && was <= o.hold && this.t >= o.hold) {
        this.t = o.hold;
        this.held = true;
        this.end();
      } else if (this.t >= o.length) {
        this.t = -1;
        this.end();
      }
      // Reduced motion: show the key moment as a still, then go back.
      this.pose(calm() && this.t >= 0 ? o.hold : this.t);
      this.dirty = true;
    }
    const k = 1 - Math.exp(-dt * 9);
    let turning = false;
    [0, 1].forEach((i) => {
      const d = this.aim[i] - this.lean[i];
      if (Math.abs(d) > 0.001) {
        this.lean[i] += d * k;
        turning = this.dirty = true;
      }
    });
    if (this.night !== this.dark) {
      this.night += (this.dark - this.night) * k;
      if (Math.abs(this.dark - this.night) < 0.01) this.night = this.dark;
      turning = this.dirty = true;
    }
    if (this.dirty && this.seen) {
      this.root.rx = this.lean[0];
      this.root.ry = o.yaw + this.lean[1];
      const l = this.lamp,
        c = Math.cos(this.root.ry),
        s = Math.sin(this.root.ry),
        at = [l.at[0] * c + l.at[2] * s, l.at[1], l.at[2] * c - l.at[0] * s];
      this.toggleAttribute(
        "failed",
        !draw(
          this.root,
          this.ctx,
          { ...l, at },
          ["color", "contrast"].map((k) => {
            const v = parseFloat(this.getAttribute(k) ?? defaults[k]);
            return Number.isFinite(v) ? Math.min(2, Math.max(0, v)) : 1;
          }),
          this.night,
        ),
      );
      this.dirty = false;
    }
    return (this.t >= 0 && !this.held) || turning;
  }
  /** Shows one exact moment, for previews and tests. */
  show(t) {
    this.build();
    this.t = -1;
    this.pose(t);
    this.dirty = this.seen = true;
    this.step(0);
  }
}
if (typeof customElements !== "undefined" && !customElements.get("tiny-prop"))
  customElements.define("tiny-prop", TinyProp);
