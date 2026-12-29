// The code someone copies, for the build (which writes it into every page) and the browser (which keeps it up to date).
const quoted = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** `kind`: 0 is HTML, 1 is React, 2 is a request for an AI. Only what differs from normal is written out. */
export const snippet = (o, { kind = 0, text = "", size = 160, look = {}, sound = true } = {}) => {
  const sign = text && ` text="${quoted(text)}"`,
    changed = [
      ...(size === 160 ? [] : [["size", size]]),
      ...Object.entries(look).filter(([, v]) => v !== 1),
    ],
    loud = sound ? " sound" : "";
  return [
    `<tiny-prop name="${o.name}"${sign}${changed.map(([k, v]) => ` ${k}="${v}"`).join("")}${loud}></tiny-prop>\ndocument.querySelector("tiny-prop").play()`,
    `<tiny-prop ref={prop} name="${o.name}"${sign}${changed.map(([k, v]) => ` ${k}={${v}}`).join("")}${loud} />\nprop.current.play()`,
    `Install tinyprops (github.com/chandumakes/tinyprops). For "${o.use}" in my app, play its "${o.name}" prop${text && `, signing "${text}"`}${changed.map(([k, v]) => `, ${k} ${v}`).join("")}, sound ${sound ? "on" : "off"}.`,
  ][kind];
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
