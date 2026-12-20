// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { createContactResponse } from "../examples/contact-charge/contact-response.js";
import { createMaterialModel } from "../examples/contact-charge/materials.mjs";
import { createResidualCharge } from "../examples/contact-charge/residual-charge.mjs";
import { presets } from "../examples/contact-charge/settings.js";
const a = { id: 1 },
  b = { id: 2 },
  cfg = presets[0],
  model = createMaterialModel(cfg.electricity);
test("three mechanical signals preserve material scaling, geometry and saturation", () => {
  const calls = [];
  const respond = createContactResponse(
    (e) => {
      calls.push("charge");
    },
    (e) => calls.push({ ...e }),
  );
  for (const [kind, signalKind] of [
    ["pair", "normalImpulse"],
    ["wall", "incomingSpeed"],
    ["button", "speedChange"],
  ]) {
    const other = kind === "pair" ? b : null;
    respond(a, other, 7, 8, -1, 0, 180, kind, 10, model);
    assert.deepEqual(calls.splice(0), [
      "charge",
      {
        a,
        b: other,
        x: 7,
        y: 8,
        nx: -1,
        ny: 0,
        kind,
        signal: 180,
        signalKind,
        power: 1,
        ...model.response(a, other, kind, -1, 0),
      },
    ]);
  }
});
test("charge precedes arc visibility and a strike consumes the flash", () => {
  const calls = [];
  const respond = createContactResponse(
    (e) => {
      calls.push(e.power);
      return e.power === 1;
    },
    () => calls.push("arc"),
  );
  const hit = (v, m = model) => respond(a, b, 0, 0, 1, 0, v, "pair", 100, m);
  hit(54);
  hit(85.5);
  hit(900);
  hit(
    900,
    createMaterialModel({
      ...cfg.electricity,
      enabled: true,
      bindings: { orange: "insulator", blue: "alloy" },
    }),
  );
  assert.deepEqual(calls, [0.06, 0.095, "arc", 1]);
});
test("each scene borrows one record and releases body references", () => {
  let first, second;
  const hit = (f) => f(a, b, 0, 0, 0, 1, 10, "pair", 2, model);
  const f = createContactResponse(
    (e) => {
      first ??= e;
      assert.equal(first, e);
    },
    () => {},
  );
  hit(f);
  hit(f);
  hit(
    createContactResponse(
      (e) => {
        second = e;
      },
      () => {},
    ),
  );
  assert.notEqual(first, second);
  assert.equal(first.a, null);
  assert.equal(first.b, null);
});
test("a button strike cannot overwrite a retained wall normal", () => {
  const energy = createResidualCharge({
    ...cfg.charge,
    residualMs: 500,
    wallPercent: 50,
    buttonPercent: 80,
    contactPercent: 6,
  });
  energy.store(a, 1);
  const hit = createContactResponse(
    (e) => energy.contact(e, e.gain, e.power),
    () => assert.fail("subvisible"),
  );
  hit(a, null, 0, 0, -1, 0, 54, "wall", 100, model);
  hit(a, null, 0, 0, 0, 1, 54, "button", 100, model);
  const seen = [];
  energy.advance(0, (e) => {
    seen.push([e.a, e.kind, e.nx, e.ny]);
    return e.kind === "button";
  });
  assert.deepEqual(seen, [
    [a, "wall", -1, 0],
    [a, "button", 0, 1],
  ]);
  hit(a, null, 0, 0, -1, 0, 54, "wall", 100, model);
  assert.equal(energy.read(a), 0.4);
});
