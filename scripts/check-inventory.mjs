// SPDX-License-Identifier: MPL-2.0
// Parse the module declarations without executing the DOM-bound demo.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { posix } from "node:path";
import { SourceTextModule } from "node:vm";

const { nodes } = JSON.parse(readFileSync("docs/o16.json", "utf8"));
const inputs = JSON.parse(readFileSync("docs/o18.9.json", "utf8"));
inputs.push(...JSON.parse(readFileSync("docs/o18.10.json", "utf8")));
for (const input of inputs) {
  for (const consumer of input.consumers ?? ["scene"]) {
    nodes.find(n => n.key === consumer).imports.push(input.key);
  }
}
nodes.push(...inputs, { key: "performance", path: "src/performance.js", imports: ["configuration", "quality"] });
nodes.push({
  key: "surfaces", path: "src/surfaces.js",
  imports: ["domain", "lifecycle", "performance"],
});
const paths = new Map(nodes.map(n => [n.key, n.path]));
assert.equal(paths.size, nodes.length);
const files = ["src", "examples/contact-charge"].flatMap(dir =>
  readdirSync(dir, {recursive:true}).map(name => name.replaceAll("\\", "/"))
    .filter(name => /\.[cm]?js$/.test(name) && !/\.test\.[cm]?js$/.test(name))
    .map(name => dir + "/" + name));
assert.deepEqual(files.sort(), [...paths.values()].sort());
const shared = new Set();
const engine = files.filter(path => path.startsWith("src/"));
for (const node of nodes) {
  const mod = new SourceTextModule(readFileSync(node.path, "utf8"), {identifier: node.path});
  const deps = mod.moduleRequests?.map(r => r.specifier) ?? mod.dependencySpecifiers;
  const actual = deps.map(spec => {
    assert.ok(spec.startsWith("./") || spec.startsWith("../"), spec);
    return posix.join(posix.dirname(node.path), spec);
  });
  assert.deepEqual(actual.sort(), node.imports.map(key => paths.get(key)).sort(), node.path);
  for (const dep of actual) {
    if (engine.includes(node.path)) assert.ok(engine.includes(dep), dep);
    else if (engine.includes(dep)) shared.add(dep);
  }
}
function visit(key, ancestors = []) {
  assert.ok(!ancestors.includes(key), "Cycle: " + [...ancestors, key].join(" -> "));
  for (const next of nodes.find(n => n.key === key).imports) visit(next, [...ancestors, key]);
}
for (const n of nodes) visit(n.key);
console.log(JSON.stringify({engine:engine.length, experiment:files.length-engine.length, shared:shared.size}));
