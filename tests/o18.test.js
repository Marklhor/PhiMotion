// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { explosion, flightDistance } from "../src/motion.js";
import { createContacts } from "../examples/contact-charge/contacts.js";
import {
  createBoundaries,
  obstacle,
} from "../examples/contact-charge/boundaries.js";
import { createSceneOptions } from "../examples/contact-charge/settings.js";
import { createMaterialModel, materialDefaults } from "../examples/contact-charge/materials.mjs";
import { createResidualCharge } from "../examples/contact-charge/residual-charge.mjs";
import { createCascade } from "../examples/contact-charge/cascade.mjs";

const read = (file) =>
  JSON.parse(readFileSync(new URL("../" + file, import.meta.url)));
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, x + " vs " + y);
// Keep the O18 reference coefficients independent of the interactive demo.
const profile = createSceneOptions({
  charge: { enabled: true },
  electricity: { ...materialDefaults, enabled: true },
});
const body = (id) => ({
  id,
  cx: 50 + 10 * id,
  cy: 50,
  x: 0,
  y: 0,
  oldX: 0,
  oldY: 0,
  vx: 0,
  vy: 0,
  spin: 0,
  angle: 0,
  yaw: 0,
  roll: 0,
  turn: 0,
  omega: 0,
  seed: 0,
  z: 0,
  clock: 1,
  motion: 1,
  lift: 1,
  alive: true,
  edges: new Float64Array(12),
});
test("O18.2/6 all O17 modules classified once, current exports kept separate", () => {
  const c = read("docs/o18.json"),
    pkg = read("package.json");
  assert.deepEqual(pkg.exports, {
    ".": "./src/index.js",
    "./performance": "./src/performance.js",
    "./surfaces": "./src/surfaces.js",
  });
  assert.deepEqual(pkg.files, ["src", "LICENSE"]);
  assert.deepEqual(
    c.groups.flatMap((g) => g.files).sort(),
    read("docs/o16.json")
      .nodes.map((n) => n.path)
      .sort(),
  );
  for (const group of c.groups) {
    assert.ok(
      group.files.every((path) =>
        path.startsWith(group.shipped ? "src/" : "examples/"),
      ),
    );
    for (const key of ["inputs", "outputs", "ownership"])
      assert.ok(group[key].length);
  }
});
test("O18.3 trajectory reference for fragment 6 and reversible explosion", () => {
  const c = { gravityStrength: 1, gravitySoftening: 0.15, gravityFalloff: 1.6 };
  const samples = [
    [0.25, 0.104321082107, -0.508019082046, -0.050947222968, 1.217238366015],
    [0.5, 0.314934424999, -0.265030282748, -0.618484812682, 2.434476732031],
    [0.75, 0.615924704861, 0.316517633538, -0.406856904614, 3.651715098046],
  ];
  for (const [t, d, x, y, r] of [...samples, ...samples.reverse()]) {
    const [, dx, dy, angle] = explosion(6, t * 0.82, 1, 13);
    near(flightDistance(t, c), d);
    near(dx, x);
    near(dy, y);
    near(angle, r);
  }
  near(flightDistance(0, c), 0);
  near(flightDistance(1, c), 1);
});
test("O18.4 one momentum transfer then independent wall and button rebounds", () => {
  const a = body(0),
    b = body(1),
    events = [];
  const game = { bodies: [a, b], dwell: new Float32Array(4) };
  const impact = (...args) => events.push(args[7] ?? "pair");
  const solver = createContacts({ game, width: 10, height: 10, impact });
  a.vx = 200;
  game.bodies.forEach(solver.prepareBody);
  solver.contactsStep(game.bodies, 0, false, 4);
  near(a.vx, 35);
  near(b.vx, 165);
  const button = obstacle({
    cx: 100,
    cy: 100,
    width: 80,
    height: 40,
    corner: 14,
    kind: "button",
  });
  let releasing = false;
  const bounds = createBoundaries({
    width: 200,
    height: 200,
    tileWidth: 10,
    tileHeight: 10,
    obstacles: [button],
    impact,
    isReleasing: () => releasing,
  });
  Object.assign(b, { cx: 198, cy: 50, x: 0, y: 0 });
  assert.ok(bounds.walls(b));
  near(b.vx, -82.5);
  Object.assign(b, { cx: 100, cy: 75, x: 0, y: 0, vx: 0, vy: 82.5 });
  assert.ok(bounds.walls(b));
  near(b.vy, -14.85);
  releasing = true;
  b.y = 0;
  assert.equal(bounds.walls(b), false);
  assert.deepEqual(events, ["pair", "wall", "button"]);
});
test("O18.5 residual charge primes a strike, then four timed relays and no fifth", () => {
  const cfg = profile.charge,
    energy = createResidualCharge(cfg);
  const chain = createCascade(cfg, energy, () => 100);
  const list = Array.from({ length: 6 }, (_, i) => body(i));
  const [a, b] = list;
  energy.release(a, 0.6);
  near(energy.read(a), 0.57);
  assert.equal(chain.strike({ a, b, nx: 1, ny: 0 }, 1, 0.2, 10), false);
  near(energy.read(a), 0.57);
  assert.ok(chain.strike({ a, b, nx: 1, ny: 0 }, 1, 1, 10));
  near(energy.read(a), 0);
  for (let i = 1; i <= 4; i++) {
    chain.advance(109, list, 10);
    near(list[i].vx, 0);
    chain.advance(1, list, 10);
    near(list[i].vx, 48 * 0.8 ** i);
  }
  chain.advance(110, list, 10);
  near(list[5].vx, 0);
  chain.advance(500, list, 10);
  assert.equal(chain.pulses.size, 0);
});
test("O18.5 held and insulating bodies cannot relay a discharge", () => {
  const cfg = profile.charge;
  const [a, b, c] = [0, 1, 2].map(body);
  const chain = createCascade(cfg, createResidualCharge(cfg), (o) =>
    o === b ? 0 : 100,
  );
  chain.start(a);
  chain.advance(110, [a, b, c], 10, c);
  near(b.vx, 0);
  near(c.vx, 0);
  const model = createMaterialModel(profile.electricity);
  assert.ok(
    model.response(a, null, "button", 0, -1).gain >
      model.response(a, null, "wall", 0, -1).gain,
  );
});
