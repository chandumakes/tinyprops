import { build, context } from "esbuild";
import fs from "node:fs";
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
// The words in each prop's address, made the same way as in main.js.
const LABELS = props.map((p) =>
  fs
    .readFileSync(`src/props/${p}.js`, "utf8")
    .match(/ use: "([^"]+)"/)[1]
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, ""),
);
const page = () => {
  fs.copyFileSync("site/src/404.html", "site/dist/404.html");
  fs.writeFileSync(
    "site/dist/index.html",
    fs
      .readFileSync("site/src/index.html", "utf8")
      .replaceAll("{{size}}", size)
      .replaceAll("{{count}}", props.length)
      .replaceAll("{{each}}", each),
  );
};
const options = {
  entryPoints: { main: "site/src/main.js", lost: "site/src/lost.js", style: "site/src/style.css" },
  outdir: "site/dist",
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  define: { SIZES: JSON.stringify(SIZES), LABELS: JSON.stringify(LABELS) },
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
