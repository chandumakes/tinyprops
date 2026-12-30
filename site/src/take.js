// Everything you can take from a prop's page: the code, a file, the link, and the colours you picked for them.
import { coloured, snippet } from "./code.js";
import { choices, dial, lever } from "./dials.js";
import { makers, save, still } from "./download.js";
import { $, copy, count, root, say, star, wait } from "./kit.js";
import { able } from "./mp4.js";
import { toast } from "./toast.js";

/** `state` says which prop it is and which name it signs; `address` is the link to share. Gives back what to call when that changes. */
export const taking = (state, address) => {
  const page = $("#page"),
    big = $("#big"),
    all = [...page.querySelectorAll(".p")]; // The big one and every place it's shown in.
  let shown = null; // The menu that's open.

  // ── Code ──
  let kind = 0,
    size = 160,
    sound = false;
  const code = $("#snippet");
  const changed = () => {
    const now = state();
    if (!now) return;
    const s = snippet(now.o, { ...now, kind, size, look, sound });
    if (code.textContent !== s) code.innerHTML = coloured(s, kind);
    prepare();
  };
  $("#copy").onclick = async () => {
    const { o } = state();
    if (!(await copy(code.textContent))) return;
    say($("#copy"), "Copied");
    count("code", o.name);
    star();
  };
  const share = $("#share"),
    phone = navigator.share && matchMedia("(pointer: coarse)").matches;
  share.onclick = async () => {
    if (phone) navigator.share({ title: document.title, url: address() }).catch(() => {});
    else if (await copy(address(), "link", "Link copied")) say(share, "Copied");
  };

  // ── Download opens above its button. It stays open while you go through the props. ──
  const tabs = [...document.querySelectorAll("#page [aria-controls]")],
    menu = (b) => {
      shown = b;
      for (const t of tabs) {
        t.setAttribute("aria-expanded", t === b);
        $(`#${t.getAttribute("aria-controls")}`).hidden = t !== b;
      }
      prepare();
    };
  tabs.forEach((b) => (b.onclick = () => menu(shown === b ? null : b)));
  addEventListener("pointerdown", (e) => {
    if (shown && !e.target.closest(".links, #dials, #show, #uses, header")) menu(null);
  });
  addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Escape" || !shown) return;
      e.preventDefault();
      const b = shown;
      menu(null);
      b.focus();
    },
    true,
  );

  // ── Customise. What you see is what you copy and save. ──
  const look = { color: 1, contrast: 1 },
    dials = $("#dials");
  for (const [key, name] of [
    ["color", "Colour"],
    ["contrast", "Contrast"],
  ])
    dial(dials, {
      name,
      min: 0,
      max: 2,
      step: 0.05,
      home: 1,
      say: (v) => `${Math.round(v * 100)}%`,
      live: (v) => {
        all.forEach((p) => p.setAttribute(key, v.toFixed(3)));
        // The same on a still picture, for browsers without 3D.
        page.style.setProperty(
          "--look",
          `saturate(${look.color}) contrast(${0.6 + look.contrast * 0.4})`,
        );
      },
      set: (v) => {
        look[key] = v;
        changed();
      },
    });
  // The big one is drawn larger than an app would, and grows and shrinks from there.
  dial(dials, {
    name: "Size",
    min: 40,
    max: 240,
    step: 4,
    home: 160,
    say: (v) => `${v}px`,
    live: (v) => big.style.setProperty("--by", v / 160),
    set: (v) => {
      size = v;
      changed();
    },
  });
  // Only for the code. The props on the page are heard anyway.
  const tilt = lever(dials, "Sound", sound, () => {
    sound = !sound;
    tilt(sound);
    changed();
  });
  tilt(sound);

  // ── Download. The file is made as soon as the menu opens, so its real size shows and saving is instant. ──
  const want = { type: "gif", size: 512, back: "clear" },
    line = $("#weight"),
    button = $("#save span");
  let file, // { key, blob } once it's made.
    making, // The key of the one being made.
    hurry = false; // Someone pressed Save before it was ready.
  const weight = (n) => (n < 1e6 ? `${Math.round(n / 1e3)} KB` : `${(n / 1e6).toFixed(1)} MB`);
  const prepare = async () => {
    const now = state();
    if (shown?.id !== "download" || !now) return void (making = null);
    const { o } = now,
      failed = big.hasAttribute("failed"),
      type = failed ? "png" : want.type,
      job = { ...want, type, name: o.name, look: { ...look, text: now.text || undefined } },
      key = JSON.stringify(job);
    if (making === key) return;
    making = key;
    hurry = false;
    button.textContent = "Save";
    const ready = () => (line.textContent = `${type.toUpperCase()}, ${weight(file.blob.size)}`);
    if (file?.key === key) return ready();
    line.textContent = "Getting it ready…";
    // Not while someone is still choosing, and after the prop has played.
    await wait(250);
    const told = (p) => {
      if (making !== key) return false;
      if (hurry) button.textContent = `${Math.round(p * 100)}%`;
    };
    if (told(0) === false) return;
    try {
      const blob = await (failed ? still : makers[type])({ ...job, told });
      if (!blob || making !== key) return;
      file = { key, blob, name: `tinyprops-${o.name}.${type}`, type, prop: o.name };
      ready();
      if (hurry) take();
    } catch (e) {
      console.error(e);
      if (making !== key) return;
      making = null;
      button.textContent = "Save";
      line.textContent = "That didn’t work. Try another size or kind.";
    }
  };
  const take = () => {
    hurry = false;
    save(file.blob, file.name);
    button.textContent = "Save";
    toast("chest", "Downloaded");
    say(button, "Saved");
    count(file.type, file.prop);
    star();
  };
  $("#save").onclick = () => {
    if (file && file.key === making) return take();
    if (!making) prepare();
    hurry = true;
    button.textContent = "0%";
  };
  let before = null; // What was picked before a video, which can't be see-through.
  const clear = $("#back [value=clear]"),
    pickBack = choices($("#back"), want.back, (v) => {
      want.back = v;
      before = null;
      prepare();
    });
  const pickType = choices($("#type"), want.type, (v) => {
    want.type = v;
    clear.disabled = v === "mp4";
    if (v === "mp4" && want.back === "clear") {
      pickBack(root.dataset.theme === "dark" ? "dark" : "light");
      before = "clear";
    } else if (v !== "mp4" && before) pickBack(before);
    prepare();
  });
  choices($("#langs"), "0", (v) => {
    kind = +v;
    changed();
  });
  choices($("#size"), "512", (v) => {
    want.size = +v;
    prepare();
  });
  able().then((yes) => {
    $("#type [value=mp4]").hidden = !yes;
    pickType(want.type);
  });
  return changed;
};
