import { build, context } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
const serve = process.argv.includes("--serve"),
  props = fs.readdirSync("src/props").map((f) => f.replace(".js", ""));

// The package
fs.rmSync("dist", { recursive: true, force: true });
await build({
  entryPoints: [
    "src/index.js",
    "src/all.js",
    "src/element.js",
    "src/engine.js",
    ...props.map((p) => `src/props/${p}.js`),
  ],
  outdir: "dist",
  bundle: true,
  splitting: true,
  minify: true,
  format: "esm",
  target: "es2022",
  chunkNames: "chunks/[hash]",
});
fs.cpSync("types", "dist", { recursive: true });
for (const p of props)
  fs.writeFileSync(
    `dist/props/${p}.d.ts`,
    `import type { Prop } from "../index.js";\nexport const ${p}: Prop;\n`,
  );

// The website
fs.rmSync("site/dist", { recursive: true, force: true });
fs.cpSync("site/public", "site/dist", { recursive: true });
const {
  metafile: { outputs },
} = await build({
  entryPoints: { tinyprops: "src/index.js" },
  outdir: "site/dist",
  bundle: true,
  splitting: true,
  metafile: true,
  minify: true,
  format: "esm",
  target: "es2022",
  chunkNames: "props/[name]-[hash]",
});
// What a page downloads before any prop: the script and what it always needs.
const always = new Set(),
  follow = (f) => {
    if (always.has(f)) return;
    always.add(f);
    outputs[f].imports.forEach((i) => i.kind === "import-statement" && follow(i.path));
  };
follow("site/dist/tinyprops.js");
const size = Math.round(
  [...always].reduce((n, f) => n + zlib.brotliCompressSync(fs.readFileSync(f)).length, 0) / 1024,
);
// What each prop adds on its own, shown on its card.
const weigh = (b) => zlib.brotliCompressSync(b).length / 1024,
  SIZES = {};
await Promise.all(
  props.map(async (p) => {
    const {
      outputFiles: [f],
    } = await build({
      entryPoints: [`src/props/${p}.js`],
      bundle: true,
      minify: true,
      write: false,
      format: "esm",
      target: "es2022",
      external: ["../engine.js"],
    });
    SIZES[p] = weigh(f.contents).toFixed(1);
  }),
);
const each = (Object.values(SIZES).reduce((a, b) => a + +b, 0) / props.length).toFixed(1);
// Every prop gets a page of its own, so a shared link shows that prop.
const { props: all } = await import("../src/all.js"),
  { GPT, heading, slug } = await import("../site/src/address.js"),
  { facts, near, tile, tint } = await import("../site/src/facts.js"),
  { coloured, painted, snippet } = await import("../site/src/code.js"),
  { line } = await import("../site/src/lines.js"),
  groups = JSON.parse(fs.readFileSync("site/src/groups.json", "utf8")),
  choice = (all) =>
    all
      .map((k, i) => `<button type="button" value="${k}" aria-pressed="${!i}">${k}</button>`)
      .join(""),
  PAGES = Object.fromEntries(all.map((o) => [o.name, slug(o)])),
  HOST = "https://tinyprops.dev",
  safe = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const page = () => {
  fs.copyFileSync("site/src/404.html", "site/dist/404.html");
  const source = fs
      .readFileSync("site/src/index.html", "utf8")
      .replaceAll("{{size}}", size)
      .replaceAll("{{count}}", props.length)
      .replaceAll("{{each}}", each)
      .replace("{{kinds}}", choice(["All", ...Object.keys(groups)]))
      .replace("{{gpt}}", safe(GPT)),
    // The homepage carries a folded page of one prop. A prop's own page has no grid.
    home = source.replace(/<!--.*?-->/g, "").replace("{{tiles}}", all.map(tile).join("")),
    alone = source.replace(/<!--(home|fold)-->.*?<!--\/\1-->/gs, "").replace(/<!--.*?-->/g, "");
  fs.writeFileSync("site/dist/index.html", home);
  // The docs share the header and footer. Every heading gets an address and a place in the list beside them.
  const toc = [],
    id = (s) => s.toLowerCase().replace(/[^a-z]+/g, "-"),
    plain = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"),
    docs = fs
      .readFileSync("site/src/docs.html", "utf8")
      .replaceAll("{{size}}", size)
      .replaceAll("{{each}}", each)
      .replace(/<section>\s*<h2>(.*?)<\/h2>/g, (_, h) => {
        toc.push(`<a href="#${id(h)}">${h}</a>`);
        return `<section id="${id(h)}"><h2>${h}</h2>`;
      })
      .replace(
        /<pre data-code="(\w+)"( hidden)?>(.*?)<\/pre>/gs,
        (_, kind, hidden = "", code) =>
          `<div class="code"${hidden}><pre>${painted(plain(code), kind)}</pre><button type="button">Copy</button></div>`,
      )
      .replace("{{toc}}", () => toc.join(""));
  const beside = (path, title, about, body) => {
    let html = alone.replace(/<main>.*<\/main>/s, () => `<main>${body}</main>`);
    for (const [was, now] of [
      [/<title>.*<\/title>/, `<title>${title} | Tinyprops</title>`],
      [/(name="description" content=")[^"]*/, `$1${about}`],
      [/(rel="canonical" href=")[^"]*/, `$1${HOST}/${path}`],
      [/(og:title" content=")[^"]*/, `$1${title} | Tinyprops`],
      [/(og:url" content=")[^"]*/, `$1${HOST}/${path}`],
      ["/main.js", `/${path}.js`],
      [`class="${path}" href="/${path}"`, '$& aria-current="page"'],
    ])
      html = html.replace(was, now);
    if (serve) fs.mkdirSync(`site/dist/${path}`, { recursive: true });
    fs.writeFileSync(`site/dist/${path}${serve ? "/index" : ""}.html`, html);
  };
  beside(
    "docs",
    "Docs",
    "How to add animated 3D icons to HTML, React, Vue, Svelte or Next.js, and play them when something happens.",
    docs,
  );
  beside(
    "why",
    "Why I made this",
    "It all started with an empty screen.",
    fs.readFileSync("site/src/why.html", "utf8"),
  );
  for (const o of all) {
    const address = `${HOST}/${PAGES[o.name]}`,
      f = facts(o),
      { prev, next, html: beside } = near(all, o);
    let html = alone;
    for (const [was, now] of [
      [/<title>.*<\/title>/, `<title>${safe(heading(o))}</title>`],
      [
        /(name="description" content=")[^"]*/,
        `$1${safe(line(o))} Free: copy it for HTML or React, or download a GIF, MP4 or PNG.`,
      ],
      [/(rel="canonical" href=")[^"]*/, `$1${address}`],
      [/(og:title" content=")[^"]*/, `$1${safe(o.title)} | Tinyprops`],
      [/(og:description" content=")[^"]*/, `$1${safe(line(o))}`],
      [/(og:image" content=")[^"]*/, `$1${HOST}/share/${o.name}.jpg`],
      [/(og:url" content=")[^"]*/, `$1${address}`],
      [/<html lang="en">/, `<html lang="en" data-view="page">`],
      [/<article id="page" hidden>/, `<article id="page" data-name="${o.name}">`],
      [/id="prev" href="\//, `$&${slug(prev)}`],
      [/id="next" href="\//, `$&${slug(next)}`],
      [/<div id="show"/, `$& style="${tint(o)}"`],
      [/(id="prev".*?<\/a><span><i><\/i>)/, `$1${beside}`],
      [
        /<pre id="snippet">/,
        `$&${coloured(snippet(o, { text: o.name === "pencil" ? "tinyprops" : "" }))}`,
      ],
    ]) {
      if (!was.test(html)) throw Error(`index.html has nothing like ${was}`);
      html = html.replace(was, now);
    }
    html = html.replace(/<tiny-prop (id="big" )?class="p"/g, `$& name="${o.name}"`);
    html = html.replace(/(data-fill="(\w+)"[^>]*>)/g, (tag, _, key) => tag + safe(f[key]));
    if (o.name === "pencil")
      html = html
        .replace(/(id="name"[^>]*) hidden/, "$1")
        .replace(/class="p" name="pencil"/g, '$& text="tinyprops"');
    // Cloudflare serves done.html as /done. The preview needs a folder for that.
    const file = `site/dist/${PAGES[o.name]}${serve ? "/index" : ""}.html`;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
  }
  // A short name works too: /bin goes to /deleted, unless that's already another prop's page.
  fs.writeFileSync(
    "site/dist/_redirects",
    Object.entries(PAGES)
      .filter(([n]) => !Object.values(PAGES).includes(n))
      .map(([n, p]) => `/${n} /${p} 301\n`)
      .join(""),
  );
  // What ChatGPT and other AIs read to pick a prop for someone's app.
  fs.writeFileSync(
    "site/dist/llms.txt",
    `# Tinyprops

> Animated 3D icons for the moments in an app. Each one is a small web component that plays its action when the app calls play(). Free, MIT licence.

Install: npm install tinyprops, then import "tinyprops". Without a build step: <script type="module" src="${HOST}/tinyprops.js"></script>
Show one: <tiny-prop name="bin" size="120" play="none"></tiny-prop>
Play it when the moment happens: document.querySelector("tiny-prop").play()
It is silent. Only add the sound attribute if the person asks for sound.
Docs: ${HOST}/docs
Source: https://github.com/chandumakes/tinyprops

When someone asks which props fit their app, ask what the app does, then suggest a prop for each moment people will notice: something finished, sent, paid, failed or empty. A few well placed ones beat many. Use only the names below.

## Props

${all.map((o) => `- [${o.name}](${HOST}/${PAGES[o.name]}): ${o.use}. ${facts(o).about}`).join("\n")}
`,
  );
  const urls = ["", "docs", "why", ...Object.values(PAGES)].map(
    (p) => `<url><loc>${HOST}/${p}</loc></url>`,
  );
  fs.writeFileSync(
    "site/dist/sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
  );
  fs.writeFileSync(
    "site/dist/robots.txt",
    `User-agent: *\nAllow: /\n\nSitemap: ${HOST}/sitemap.xml\n`,
  );
};
const options = {
  entryPoints: {
    main: "site/src/main.js",
    docs: "site/src/docs.js",
    why: "site/src/why.js",
    lost: "site/src/lost.js",
    style: "site/src/style.css",
  },
  outdir: "site/dist",
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  define: { PAGES: JSON.stringify(PAGES) },
  external: ["/fonts/*"],
  plugins: [
    {
      name: "page",
      setup: (b) =>
        b.onEnd((r) => {
          if (!r.errors.length) page();
        }),
    },
  ],
};
if (serve) {
  const c = await context(options);
  await c.watch();
  const s = await c.serve({ servedir: "site/dist", port: 3300, host: "127.0.0.1" });
  console.log(`http://localhost:${s.port}`);
} else {
  await build(options);
  console.log(`${props.length} props, ${size} KB to start, ${each} KB each.`);
}
