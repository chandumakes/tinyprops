// The code someone copies, for the build (which writes it into every page) and the browser (which keeps it up to date).
const quoted = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** What each setting is when nobody changes it, so only what differs is written out. */
const NORMAL = { size: 160, color: 1, contrast: 1 };
/** `kind`: 0 is HTML, 1 is React, 2 is a request for an AI. Apps stay quiet unless someone turns `sound` on. */
export const snippet = (o, { kind = 0, text = "", size = 160, look = {}, sound = false } = {}) => {
  const sign = text && ` text="${quoted(text)}"`,
    changed = Object.entries({ size, ...look }).filter(([k, v]) => v !== NORMAL[k]),
    loud = sound ? " sound" : "",
    html = `<tiny-prop name="${o.name}"${sign}${changed.map(([k, v]) => ` ${k}="${v}"`).join("")}${loud}></tiny-prop>`;
  return [
    `${html}\ndocument.querySelector("tiny-prop").play()`,
    `<tiny-prop ref={prop} name="${o.name}"${sign}${changed.map(([k, v]) => ` ${k}={${v}}`).join("")}${loud} />\nprop.current.play()`,
    `Add the animated 3D “${o.title}” from Tinyprops to my app, for this moment: ${o.use}. Install the npm package tinyprops, import it, and put ${html.replace("></", ' play="none"></')} where it fits. Call play() on it when that moment really happens. ${sound ? "Its sound is on." : "Keep it silent."} Docs: tinyprops.dev/docs`,
  ][kind];
};

/** Any other code, for the docs. */
export const painted = (code, kind) => {
  const safe = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  if (kind === "sh") return safe(code);
  return code.replace(
    /("[^"]*")|(<\/?[a-z-]+|\/?>)|(\b(?:import|from|export|const|let|await|async|return|function)\b)|(\w+(?=\())|[\w-]+|./gs,
    (all, text, tag, word, call) => {
      const k = text ? "s" : tag && all !== ">" ? "t" : word ? "n" : call ? "f" : "";
      return k ? `<b class="${k}">${safe(all)}</b>` : safe(all);
    },
  );
};

/** The same code with its parts coloured, as HTML. A request for an AI stays plain. */
export const coloured = (code, kind = 0) => {
  const safe = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  if (kind === 2) return safe(code);
  return code.replace(
    /("[^"]*")|(<\/?tiny-prop|\/?>)|(\b[a-z]+(?==|(?=>)|(?= \/>)))|(\.\w+(?=\())|[^"<>/.\w]+|\w+|./g,
    (all, text, tag, name, call) => {
      const k = text ? "s" : tag ? "t" : name ? "n" : call ? "f" : "";
      return k ? `<b class="${k}">${safe(all)}</b>` : safe(all);
    },
  );
};
