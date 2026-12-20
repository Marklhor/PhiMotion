// SPDX-License-Identifier: MPL-2.0
// Individual source files, normalized to LF, with one gzip stream per file.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
const read = (file) =>
  readFileSync(new URL("../" + file, import.meta.url), "utf8").replaceAll(
    "\r\n",
    "\n",
  );
const { groups } = JSON.parse(read("docs/o18.json"));
const inputs = JSON.parse(read("docs/o18.9.json"));
groups.push({ id: "integration", shipped: false, files: JSON.parse(read("docs/o18.10.json")).map(n => n.path) });
groups.push({ id: "interactions", shipped: false, files: inputs.map(n => n.path) });
function measure(files) {
  const sources = files.map((file) => Buffer.from(read(file)));
  return [
    sources.length,
    sources.reduce((n, f) => n + f.length, 0),
    sources.reduce((n, f) => n + gzipSync(f, { level: 9 }).length, 0),
    gzipSync(Buffer.concat(sources), { level: 9 }).length,
  ];
}
console.log("group | files | bytes | gzip separately | gzip concatenated");
for (const group of groups) console.log(group.id, ...measure(group.files));
for (const [id, select] of [
  ["package JS", (g) => g.shipped],
  ["panel JS", (g) => g.id !== "icons"],
  ["union JS", () => true],
])
  console.log(id, ...measure(groups.filter(select).flatMap((g) => g.files)));
