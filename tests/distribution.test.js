// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import * as api from "../src/index.js";
import { options } from "../src/domain.js";

const root = new URL("../", import.meta.url);
const read = (file) => readFileSync(new URL(file, root), "utf8");

test("package and bilingual documentation credit the engine author", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.author, "Marklhor");
  assert.ok(!Object.hasOwn(pkg, "autor"));
  for (const [lang, guide, label] of [
    ["fr", "README.fr.md", "Auteur de PhiMotion"],
    ["en", "README.md", "PhiMotion author"],
  ]) {
    for (const file of [
      guide,
      "TRADEMARKS.md",
      "docs/engineering." + lang + ".md",
      "docs/requirements." + lang + ".md",
    ]) {
      assert.ok(read(file).includes(label + " — " + pkg.author), file);
    }
  }
});

test("release guides agree on the package version and link to local policies", () => {
  const { version } = JSON.parse(read("package.json"));
  const guides = ["README.md", "README.fr.md"];
  const policies = [
    "SECURITY.md",
    "TRADEMARKS.md",
    "CONTRIBUTING.md",
    "CHANGELOG.md",
  ];
  assert.ok(read("CHANGELOG.md").includes("## " + version + " "));
  for (const guide of guides) {
    const text = read(guide);
    assert.ok(text.includes("**" + version + "**"), guide);
    for (const policy of policies)
      assert.ok(text.includes("(" + policy + ")"), policy);
  }
  for (const policy of policies) {
    const text = read(policy);
    for (const [, link] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (!link.startsWith("https://"))
        assert.ok(existsSync(new URL(link, root)), link);
    }
  }
});

test("SEC-007 only records are accepted as configuration", () => {
  for (const invalid of [
    true,
    42,
    "",
    [],
    new Date(),
    Object.create({ performance: { targetFps: 100 } }),
  ]) {
    assert.throws(() => options(invalid), TypeError);
    assert.throws(() => options({ performance: invalid }), TypeError);
  }
  assert.deepEqual(options(Object.create(null)), options());
  assert.throws(() => api.createPhiMotion(null, {}, false), /onState/);
});

test("FC23/33 public entry loads without a DOM and ships only local modules", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.license, "MPL-2.0");
  assert.deepEqual(pkg.exports, {
    ".": "./src/index.js",
    "./performance": "./src/performance.js",
    "./surfaces": "./src/surfaces.js",
  });
  assert.deepEqual(pkg.files, ["src", "LICENSE"]);
  assert.deepEqual(Object.keys(api).sort(), [
    "MarklhorPreset",
    "MarklhorTheme",
    "createPhiMotion",
  ]);
  for (const key of [
    "dependencies",
    "optionalDependencies",
    "peerDependencies",
  ])
    assert.deepEqual(Object.keys(pkg[key] ?? {}), []);
  for (const file of readdirSync(new URL("src/", root))) {
    const source = read("src/" + file);
    assert.ok(source.startsWith("// SPDX-License-Identifier: MPL-2.0"), file);
    for (const [, path] of source.matchAll(/\bfrom\s+["']([^"']+)["']/g)) {
      assert.match(path, /^\.\/[\w-]+\.js$/);
      assert.ok(existsSync(new URL("src/" + path, root)), path);
    }
  }
});

test("FC32/36 both guides keep the static fallback and local links", () => {
  for (const name of ["README.md", "README.fr.md"]) {
    const text = read(name);
    assert.ok(text.includes(".pm-active:not(.pm-lost) img"), name);
    for (const [, link] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (!link.startsWith("https://"))
        assert.ok(existsSync(new URL(link, root)), link);
    }
  }
});

test("release provenance and module inventory match both guides", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.deepEqual(pkg.repository, {
    type: "git",
    url: "git+https://github.com/Marklhor/PhiMotion.git",
  });
  const count = readdirSync(new URL("src/", root)).filter(f => f.endsWith(".js")).length;
  for (const guide of ["README.fr.md", "README.md"]) {
    const text = read(guide);
    assert.ok(text.includes(count + " modules"), guide);
    assert.ok(text.includes("examples/contact-charge"), guide);
    if (pkg.version.includes("-rc.")) {
      assert.match(text, /version candidate|release candidate/i);
      assert.doesNotMatch(text, /préversion alpha|an alpha release/i);
    }
  }
});
