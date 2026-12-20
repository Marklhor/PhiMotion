// SPDX-License-Identifier: MPL-2.0
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { test } from "node:test";
import * as api from "../src/index.js";

test("O16 public exports remain independent of the experiment", () => {
  assert.deepEqual(Object.keys(api).sort(), ["MarklhorPreset","MarklhorTheme","createPhiMotion"]);
});

test("O18.10.10 static dependency inventory agrees with ECMAScript sources", () => {
  const summary = execFileSync(process.execPath, [
    "--experimental-vm-modules", "scripts/check-inventory.mjs"
  ], { encoding: "utf8" });
  assert.deepEqual(JSON.parse(summary), { engine: 12, experiment: 14, shared: 4 });
});
