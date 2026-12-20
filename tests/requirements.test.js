// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { MarklhorPreset } from "../src/domain.js";

const docs = new URL("../docs/", import.meta.url);
const read = (file) => readFileSync(new URL(file, docs), "utf8");
function checkSeries(source, prefix, count, digits) {
  const ids = source
    .split(/\r?\n/)
    .map((line) => line.split("|")[1]?.trim().split(" ")[0])
    .filter((id) =>
      new RegExp("^" + prefix + "[0-9]{" + digits + "," + Math.max(digits, String(count).length) + "}$").test(id),
    );
  assert.deepEqual(
    ids,
    Array.from(
      { length: count },
      (_, i) => prefix + String(i + 1).padStart(digits, "0"),
    ),
  );
}
test("roadmap tracks every FMEA item and constraint", () => {
  const log = read("roadmap.md");
  checkSeries(log, "F", 128, 2);
  checkSeries(log, "Q", 7, 2);
  assert.equal(new Set(log.match(/FC\d\d/g)).size, 43);
});
test("historical register keeps the four decision series distinct", () => {
  const register = read("PhiMotion-registre.md");
  for (const [prefix, count] of [
    ["ADR-", 28],
    ["SEC-", 20],
    ["INV-", 19],
    ["NFR-DOC-", 12],
  ])
    checkSeries(register, prefix, count, 3);
});
for (const lang of ["fr", "en"])
  test(lang + " requirements match runtime settings and local evidence", () => {
    const spec = read("requirements." + lang + ".md");
    assert.equal(Object.keys(MarklhorPreset).length, 51);
    assert.equal(Object.keys(MarklhorPreset.performance).length, 14);
    assert.match(spec, /51 .*performance.*14/);
    checkSeries(spec, "FP", 19, 2);
    checkSeries(spec, "INV-R", 10, 2);
    assert.equal(Object.keys(MarklhorPreset.fragmentReturn).length, 13);
    for (const [, link] of spec.matchAll(/\]\(([^)]+)\)/g))
      assert.ok(existsSync(new URL(link, docs)), link);
    const matrix =
      spec +
      read(
        lang === "fr"
          ? "PhiMotion-contraintes.fr.md"
          : "PhiMotion-constraints.en.md",
      );
    checkSeries(matrix, "FC", 43, 2);
    function verify(key, value) {
      if (
        key === "rendering" || key === "rendering.textures" ||
        key === "fragmentReturn" ||
        key === "performance" ||
        key === "cloudInteraction"
      ) {
        for (const [name, v] of Object.entries(value))
          verify(key + "." + name, v);
        return;
      }
      const label = Array.isArray(value) ? value.join(" · ") : String(value);
      assert.ok(matrix.includes("| `" + key + "` | " + label + " |"), key);
    }
    for (const [key, value] of Object.entries(MarklhorPreset))
      verify(key, value);
  });

test("J10 traces renderer risks to bilingual controls and evidence", () => {
  const roadmap = read("roadmap.md");
  for (const lang of ["fr", "en"]) {
    const record = read("qualification." + lang + ".md");
    const rows = record.split(/\r?\n/).filter((line) => /^\| F\d\d /.test(line));
    assert.equal(rows.length, 12);
    rows.forEach((row, i) => {
      const id = "F" + (81 + i);
      assert.ok(row.startsWith("| " + id + " | " + (i < 8 ? "FP16" : "FP17") + " · FC41 |"));
      assert.ok(roadmap.includes("| " + id + " |"));
      assert.match(row, /(?:tests\/\w+\.test\.js|check-motion-isolation\.mjs)/);
    });
    for (const [, link] of record.matchAll(/\]\(([^)]+)\)/g))
      assert.ok(existsSync(new URL(link, docs)), link);
    for (const name of ["renderer", "recovery"]) {
      const file = name + "." + lang + ".puml";
      assert.ok(record.includes("(" + file + ")"));
      const diagram = read(file);
      assert.match(diagram, /^@startuml/);
      assert.match(diagram, /@enduml\s*$/);
      assert.ok(diagram.includes("FC41"));
    }
    assert.ok(record.includes("R-J9-01"));
  }
});

test("K10 links FP18 to FC42 and the state model in both languages", () => {
  for (const lang of ["fr", "en"]) {
    const name = "continuity." + lang;
    assert.ok(read("requirements." + lang + ".md").includes(name + ".md"));
    const record = read(name + ".md");
    assert.ok(record.includes(name + ".puml"));
    assert.match(read(name + ".puml"), /^@startuml[\s\S]*FP18 · FC42[\s\S]*@enduml\s*$/);
    for (const [, link] of record.matchAll(/\]\(([^)#]+)/g))
      assert.ok(existsSync(new URL(link, docs)), link);
  }
});

test("J11 bilingual release controls cover FC43 and FP19", () => {
  for (const lang of ["fr", "en"]) {
    const name = "distribution." + lang;
    const record = read(name + ".md");
    assert.ok(read("requirements." + lang + ".md").includes(name + ".md"));
    checkSeries(record, "FC43-", 12, 2);
    assert.ok(record.includes(name + ".puml"));
    assert.match(read(name + ".puml"), /^@startuml[\s\S]*FP19 · FC43[\s\S]*@enduml\s*$/);
  }
});
