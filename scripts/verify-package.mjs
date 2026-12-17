// SPDX-License-Identifier: MPL-2.0
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const folder = process.argv[2];
// npm releases return either an array or a map keyed by package name.
const packages = Object.values(
  JSON.parse(readFileSync(join(folder, "pack.json"), "utf8")),
);
assert.equal(packages.length, 1);
const [pack] = packages;
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
assert.equal(pack.name, "phimotion");
assert.equal(pack.version, pkg.version);
assert.match(pack.filename, /^phimotion-[\w.-]+\.tgz$/);
const archive = join(folder, pack.filename);
const expected = [
  "LICENSE",
  "README.md",
  "README.fr.md",
  "package.json",
  ...readdirSync("src").map((name) => "src/" + name),
].sort();
const entries = execFileSync("tar", ["-tf", archive], { encoding: "utf8" })
  .trim()
  .split(/\r?\n/)
  .sort();
assert.deepEqual(
  entries,
  expected.map((file) => "package/" + file),
);
const digest = (data) => createHash("sha256").update(data).digest("hex");
for (const file of expected) {
  const packed = execFileSync("tar", ["-xOf", archive, "package/" + file]);
  assert.equal(digest(packed), digest(readFileSync(file)), file);
}
console.log("Verified", entries.length, "files in", pack.filename);
console.log("SHA-256", digest(readFileSync(archive)));
