// Run this after adding a prop: `npm run sync`.
// It lists every prop in the places that need to know: names, imports, types, README, skill and package.json.
import fs from "node:fs";
import { format, resolveConfig } from "prettier";

const read = (file) => fs.readFileSync(file, "utf8");
const write = async (file, text) => {
  // The Markdown files are laid out by hand.
  if (!file.endsWith(".md"))
    text = await format(text, { ...(await resolveConfig(file)), filepath: file });
  fs.writeFileSync(file, text);
};
const swap = (text, pattern, value) => {
  if (!pattern.test(text)) throw Error(`Nothing matches ${pattern}`);
  return text.replace(pattern, () => value);
};

const groups = JSON.parse(read("site/src/groups.json"));
const grouped = Object.values(groups).flat();
const files = fs.readdirSync("src/props").map((file) => file.replace(".js", ""));
const missing = files.filter((name) => !grouped.includes(name));
const unknown = grouped.filter((name, i) => !files.includes(name) || grouped.indexOf(name) !== i);
if (missing.length) throw Error(`Not in site/src/groups.json: ${missing.join(", ")}`);
if (unknown.length) throw Error(`Twice in groups.json, or without a file: ${unknown.join(", ")}`);

// Keep the order the website already shows, and put new props at the end.
const before = read("src/names.js")
  .match(/`([^`]+)`\s*\.trim/)[1]
  .trim()
  .split(/\s+/);
const names = [...new Set([...before.filter((name) => files.includes(name)), ...grouped])];

// What each one is for, as it reads in the middle of a sentence.
const use = (name) => {
  const text = read(`src/props/${name}.js`).match(/ use: "([^"]*)"/)[1];
  return text.startsWith("AI ") ? text : text.toLowerCase();
};

const lines = [""];
for (const name of names) {
  if (lines.at(-1).length + name.length > 95) lines.push("");
  lines[lines.length - 1] += ` ${name}`;
}
await write(
  "src/names.js",
  `/** Every prop, in the order the website shows them. Written by \`npm run sync\`. */
export const names = \`\n${lines.map((line) => ` ${line}`).join("\n")}\n\`.trim().split(/\\s+/);`,
);

// "register" is also the name of a function.
const local = (name) => (name === "register" ? "till" : name);
await write(
  "src/all.js",
  `// Every prop at once, for pages that work offline or show them all. Written by \`npm run sync\`.
import { register } from "./element.js";
${names.map((n) => `import { ${n === local(n) ? n : `${n} as ${local(n)}`} } from "./props/${n}.js";`).join("\n")}
export { TinyProp, setLook, register } from "./element.js";
export { names } from "./names.js";

export const props = [${names.map(local).join(", ")}];
register(...props);`,
);

const types = names.map((name) => `"${name}"`).join(" | ");
await write(
  "types/index.d.ts",
  swap(
    read("types/index.d.ts"),
    /export type PropName =[^;]*;/,
    `export type PropName = ${types};`,
  ),
);

const list = Object.entries(groups)
  .map(([group, all]) => `**${group}**: ${all.map((n) => `\`${n}\` ${use(n)}`).join(", ")}\n`)
  .join("\n");
await write("README.md", swap(read("README.md"), /See all \d+/, `See all ${names.length}`));
await write(
  "README.md",
  swap(
    read("README.md"),
    /## The props\n[\s\S]*?(?=\n## )/,
    `## The props

<a href="https://tinyprops.dev"><img src="https://raw.githubusercontent.com/chandumakes/tinyprops/main/.github/props.webp" alt="All ${names.length} props"></a>

<details>
<summary>Every name, and what it's for</summary>

${list}
</details>
`,
  ),
);

const skill = "skills/tinyprops/SKILL.md";
await write(
  skill,
  swap(
    read(skill),
    / {3}\w+ \([^)]*\), \w+ \(.*\n/,
    `   ${names.map((n) => `${n} (${use(n)})`).join(", ")}.\n`,
  ),
);

await write(
  "package.json",
  swap(read("package.json"), /"description": "\d+/, `"description": "${names.length}`),
);
console.log(`${names.length} props listed.`);
