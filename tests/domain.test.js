// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import {
  flightDistance,
  streamRanks,
  streamPhase,
  brake,
  fragmentPhase,
  dragProgress,
  crossedIcons,
  sweepProgress,
  tileProfile,
  options,
  Motion,
  AdaptiveQualityController,
  scatter,
  level,
} from "../src/domain.js";
test("Q03 bounded, isolated play settings", () => {
  const a = options({
    dragRate: 0.3,
    grabCount: 2,
    spinScale: 0,
    rewardCooldownMs: 0,
  });
  assert.equal(options().dragRate, 0.65);
  assert.equal(a.grabCount, 2);
  assert.ok(Object.isFrozen(a));
  for (const input of [
    { touchGrabCount: 2.5 },
    { grabCount: 26 },
    { dragRate: 0 },
    { inertia: Infinity },
    { coastMs: NaN },
    { spinScale: -1 },
    { rewardStrength: 1.5 },
  ])
    assert.throws(() => options(input));
});
test("cube colours and trajectories belong to the texture, not the current slot", () => {
  const pixels = new Uint8ClampedArray(10 * 10 * 4);
  const set = (x, y, rgb) => pixels.set([...rgb, 255], 4 * (10 * y + x));
  set(0, 0, [255, 0, 0]);
  set(1, 0, [255, 0, 0]);
  set(0, 1, [0, 0, 255]);
  set(9, 9, [0, 0, 255]);
  const first = tileProfile(pixels, 10);
  assert.equal(first.palette[0], "#ff0000");
  assert.equal(first.palette[1], "#ff0000");
  assert.equal(first.palette[23], "#0000ff");
  assert.equal(first.palette[24], "#0000ff");
  assert.deepEqual(tileProfile(pixels, 10), first);
  set(9, 9, [255, 215, 0]);
  const other = tileProfile(pixels, 10);
  assert.notDeepEqual(
    scatter(4, 0.3, 0.5, 0.5, 1, first.seed),
    scatter(4, 0.3, 0.5, 0.5, 1, other.seed),
  );
  assert.equal(tileProfile(new Uint8ClampedArray(400), 10), null);
});
test("FP11 gaps grow along the flight path before capture", () => {
  const c = options();
  const position = (t, rank) => flightDistance(streamPhase(t, rank, 0, c), c);
  for (let rank = 1; rank < 25; rank++) {
    let previous = 0;
    for (const t of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6]) {
      const gap = position(t, rank - 1) - position(t, rank);
      assert.ok(gap > previous, `rank ${rank} at ${t}`);
      previous = gap;
    }
  }
});
test("FP11 successive releases reach orbit in order", () => {
  const c = options();
  let previous = 0;
  for (let rank = 0; rank < 25; rank++) {
    let hit = 0;
    while (hit <= 10000 && streamPhase(hit / 10000, rank, 0, c) < 1) hit++;
    assert.ok(hit > previous && hit <= 10000);
    previous = hit;
  }
});
test("FP11 opaque tiles lead, then individual fragments follow", () => {
  const ranks = streamRanks({ x: 0.5, y: 0.5 }, [1, 2, 3]);
  assert.ok([1, 2, 3].every((i) => ranks[i] < 3));
  const c = options();
  for (let rank = 0; rank < 25; rank++) {
    assert.equal(streamPhase(0, rank, 0, c), 0);
    assert.equal(streamPhase(1, rank, 0, c), 1);
    assert.ok(streamPhase(0.16, rank, 0, c) > streamPhase(0.16, rank, 0.5, c));
    if (rank)
      assert.ok(
        streamPhase(0.16, rank - 1, 0, c) >= streamPhase(0.16, rank, 0, c),
      );
  }
  for (const v of [
    { gravityEnabled: 0 },
    { gravitySoftening: 0 },
    { orbitalDirection: 0 },
    { streamLift: NaN },
    { fragmentStaggerMs: 501 },
    { minReturnMs: 501, returnMs: 500 },
  ])
    assert.throws(() => options(v));
});
test("Q03 a shorter return caps the implicit minimum and stagger", () => {
  const c = options({
    returnMs: 500,
    durationMs: 1000,
    fragmentStaggerMs: 500,
  });
  assert.equal(c.minReturnMs, 500);
  for (let rank = 0; rank < 25; rank++)
    assert.equal(
      streamPhase(0.3, rank, 0, c),
      streamPhase(0.3, rank, 0, { ...c, fragmentStaggerMs: 140 }),
    );
});
test("F18 braking preserves the actual pose, turns once and returns without a second speed peak", () => {
  const config = options();
  for (const startAt of [0, 0.15, 0.65, 0.95, 1])
    for (let i = 0; i <= 100; i++) {
      const o = { dragRate: config.dragRate / config.durationMs, startAt };
      const raw = i / 100,
        from = dragProgress(o, raw);
      const duration = brake(o, raw, 0, config);
      const at = (time) => sweepProgress(o, time, config.returnMs);
      assert.equal(at(0), from);
      assert.ok(duration >= 0 && duration <= config.coastMs);
      if (duration > 1)
        assert.ok(
          Math.abs((at(0.01) - from) / 0.01 - o.tangent / duration) < 1e-6,
        );
      let last = from;
      for (let j = 1; j <= 100; j++) {
        const p = at((duration * j) / 100);
        assert.ok(p >= last - 1e-12 && p <= 1 + 1e-12);
        last = p;
      }
      let speed = 0,
        slowing = false;
      for (let j = 1; j <= 500; j++) {
        const p = at(duration + j * 10),
          v = last - p;
        assert.ok(v >= -1e-12);
        if (v < speed - 1e-12) slowing = true;
        if (slowing) assert.ok(v <= speed + 1e-12);
        last = p;
        speed = v;
      }
      assert.equal(last, 0);
    }
});
test("E short strokes preserve the burst and return sooner, ring releases immediately", () => {
  const c = options();
  let previous = 0;
  for (const raw of [0, 0.3, 0.6, 0.8, 1]) {
    const o = { dragRate: c.dragRate / c.durationMs };
    brake(o, raw, 0, c);
    assert.ok(o.riseMs <= 550 && o.settleMs > previous && o.settleMs <= 5000);
    previous = o.settleMs;
    if (raw === 0) {
      assert.equal(o.peak, 0.16);
      assert.ok(o.settleMs < 1700);
    }
    const at = (t, i) =>
      fragmentPhase(o, sweepProgress(o, t, c.returnMs), i, t, c);
    for (let i = 0; i < 25; i++) {
      const u = at(o.landing, i);
      assert.ok(at(o.landing + 16, i) < u);
      assert.equal(at(o.landing + o.settleMs + 1, i), 0);
      const t = o.landing + o.settleMs / 3;
      const p = sweepProgress(o, t, c.returnMs);
      const resume = [];
      resume[i] = at(t, i);
      assert.equal(
        fragmentPhase({ startAt: p, resume }, p, i, t, c),
        resume[i],
      );
    }
  }
  assert.equal(previous, 5000);
});
test("a flick coasts after release, rejoins smoothly and lands after five seconds", () => {
  const o = { launch: 0, landing: 1100 };
  assert.equal(sweepProgress(o, 0, 5000), 0);
  assert.equal(sweepProgress(o, 550, 5000), 0.5);
  assert.equal(sweepProgress(o, 1100, 5000), 1);
  assert.equal(sweepProgress(o, 6100, 5000), 0);
  const half = sweepProgress(o, 3600, 5000);
  assert.equal(half, 0.5);
  const again = { launchFrom: half, launch: 3600, landing: null };
  assert.equal(sweepProgress(again, 3600, 5000), half);
  assert.equal(sweepProgress(again, 4700, 5000), 1);
});
test("a fast swipe crosses only intervening icons in travel order", () => {
  const boxes = [0, 50, 100, 150].map((x) => ({ x, y: 0, w: 36, h: 36 }));
  const from = { x: 10, y: 15 },
    to = { x: 170, y: 15 };
  assert.deepEqual(
    crossedIcons(boxes, from, to).map((p) => p.x),
    [68, 118],
  );
  assert.deepEqual(
    crossedIcons(boxes, to, from).map((p) => p.x),
    [118, 68],
  );
  assert.deepEqual(
    crossedIcons(boxes, { x: 10, y: 38 }, { x: 170, y: 38 }),
    [],
  );
  assert.deepEqual(crossedIcons(boxes, from, { x: 49, y: 15 }), []);
});
test("A-B-A keeps progress and grants only one forward owner", () => {
  const m = new Motion(3, options({ durationMs: 1000 }));
  m.enter(0);
  m.tick(600);
  m.enter(1);
  m.tick(1000);
  assert.equal(m.progress[0], 0.48);
  m.enter(0);
  m.tick(100);
  assert.ok(m.progress[0] > 0.48 && m.progress[1] < 1);
  m.enter(-1);
  m.tick(5000);
  assert.deepEqual([...m.progress], [0, 0, 0]);
});
test("all drags use the same pace and keep the five-second return", () => {
  const m = new Motion(2, options());
  m.enter(0, true);
  m.tick(100);
  assert.ok(m.progress[0] > 0 && m.progress[0] < 0.034);
  const fast = m.progress[0];
  m.enter(1, true);
  m.tick(100);
  assert.equal(m.progress[1], fast);
  m.tick(4899);
  assert.ok(m.progress[0] > 0);
  m.tick(2);
  assert.equal(m.progress[0], 0);
});
test("repeatable reverse path", () =>
  assert.deepEqual(
    scatter(8, 0.33, 0.2, 0.6, 1),
    scatter(8, 0.33, 0.2, 0.6, 1),
  ));
function runFrames(controller, fps, seconds) {
  for (let n = 0; n < Math.round(fps * seconds); n++)
    controller.sample(1000 / fps);
}
test("five quality levels adapt before autoplay is affected", () => {
  const q = new AdaptiveQualityController(options());
  for (const [fps, name] of [
    [60, "ultra"],
    [48, "high"],
    [38, "balanced"],
    [28, "economy"],
    [23, "minimal"],
  ]) {
    runFrames(q, fps, 2);
    assert.equal(q.profile.name, name);
    assert.equal(q.autoplaySuspended, false);
  }
  runFrames(q, 60, 2);
  assert.equal(q.profile.name, "minimal");
  runFrames(q, 60, 1.5);
  assert.equal(q.profile.name, "economy");
  runFrames(q, 60, 10);
  assert.equal(q.profile.name, "ultra");
});
test("stable 30 Hz, brief dips and hysteresis keep gestures available", () => {
  const q = new AdaptiveQualityController(options());
  runFrames(q, 30, 6);
  assert.equal(q.profile.name, "balanced");
  runFrames(q, 12, 1);
  assert.ok(!q.autoplaySuspended);
  runFrames(q, 30, 8);
  assert.equal(q.profile.name, "balanced");
  runFrames(q, 60, 8);
  runFrames(q, 48, 2);
  runFrames(q, 52, 5);
  assert.equal(q.profile.name, "high");
});
test("only persistent extreme load can park autoplay and it recovers at 30 Hz", () => {
  const q = new AdaptiveQualityController(options());
  runFrames(q, 12, 1.5);
  assert.equal(q.autoplaySuspended, false);
  runFrames(q, 12, 0.5);
  assert.equal(q.autoplaySuspended, true);
  runFrames(q, 30, 3.5);
  assert.equal(q.autoplaySuspended, false);
});
test("performance options are validated and isolated", () => {
  for (const performance of [
    null,
    { allowInteractionSuspension: true },
    { warningFps: 99 },
    { criticalFps: 15 },
    { targetFps: NaN },
    { adaptiveQuality: 0 },
    { unknown: 1 },
  ])
    assert.throws(() => options({ performance }));
  for (const performance of [
    { adaptiveQuality: false },
    { allowAutoplaySuspension: false },
  ]) {
    const q = new AdaptiveQualityController(options({ performance }));
    runFrames(q, 10, 5);
    assert.equal(q.autoplaySuspended, false);
    assert.equal(q.level, performance.adaptiveQuality === false ? 0 : 4);
  }
});
test("distinct icons and sliding windows", () => {
  let hits = new Map();
  for (let i = 0; i < 13; i++) hits.set(i, i * 500);
  assert.equal(level(hits, 6000), 13);
  assert.equal(level(hits, 15000), 0);
});
test("reject invalid config", () => {
  for (const x of [NaN, Infinity, -1, "1"])
    assert.throws(() => options({ durationMs: x }));
  assert.throws(() => options({ foo: 1 }));
});

test("H4 nested thresholds override aliases with one consistent effective pair", () => {
  const a = options({ suspendFps: 55 });
  assert.equal(a.resumeFps, 60);
  const b = options({
    suspendFps: 55,
    resumeFps: 52,
    performance: { warningFps: 48, hysteresisFps: 6 },
  });
  assert.equal(b.suspendFps, 48);
  assert.equal(b.resumeFps, 54);
  assert.throws(() => options({ suspendFps: 55, resumeFps: 52 }), RangeError);
  assert.equal(
    options({ resumeFps: 58, performance: { warningFps: 52 } }).performance
      .hysteresisFps,
    6,
  );
});

test("W17 normal load changes detail only and transient dips never resize", () => {
  const q = new AdaptiveQualityController(options());
  runFrames(q, 34, 10);
  assert.equal(q.profile.name, "balanced");
  assert.equal(q.commitResolution(), false);
  runFrames(q, 20, 1.5);
  runFrames(q, 60, 1);
  assert.equal(q.commitResolution(), false);
  q.sample(3000);
  assert.equal(q.commitResolution(), false);
  assert.equal(q.snapshot().resolution, "ultra");
});

test("W17 requires fresh sustained evidence for every step and cancels stale load", () => {
  const q = new AdaptiveQualityController(options());
  runFrames(q, 20, 2);
  assert.equal(q.commitResolution(), true);
  assert.equal(q.snapshot().resolution, "high");
  assert.equal(q.commitResolution(), false);
  runFrames(q, 20, 2);
  assert.equal(q.commitResolution(), true);
  assert.equal(q.snapshot().resolution, "balanced");
  runFrames(q, 60, 7.5);
  assert.equal(q.commitResolution(), false);
  runFrames(q, 60, 0.5);
  assert.equal(q.commitResolution(), true);
  assert.equal(q.snapshot().resolution, "high");
  runFrames(q, 60, 4);
  runFrames(q, 34, 1);
  runFrames(q, 60, 4);
  assert.equal(q.commitResolution(), false);
  runFrames(q, 60, 4);
  assert.equal(q.commitResolution(), true);
  assert.equal(q.snapshot().resolution, "ultra");
});

test("W17 pressure is scene-local, configurable and cleared by suspension", () => {
  const make = (performance) =>
    new AdaptiveQualityController(options({ performance }));
  const q = make({ resolutionDownMs: 3000 });
  const fixed = make({ adaptiveResolution: false });
  runFrames(q, 20, 2.5);
  assert.equal(q.commitResolution(), false);
  q.clear();
  runFrames(q, 20, 1);
  assert.equal(q.commitResolution(), false);
  runFrames(q, 20, 2);
  assert.equal(q.commitResolution(), true);
  runFrames(fixed, 20, 12);
  assert.equal(fixed.commitResolution(), false);
  assert.equal(fixed.snapshot().resolution, "ultra");
  assert.equal(fixed.profile.name, "minimal");
  for (const bad of [
    { resolutionDownMs: 0 },
    { resolutionUpMs: Infinity },
    { adaptiveResolution: 1 },
  ])
    assert.throws(() => make(bad));
});

test("W17 skips inaccessible pixel caps and never counts a frozen tab as slow windows", () => {
  const q = new AdaptiveQualityController(options());
  runFrames(q, 20, 1.5);
  q.sample(3000);
  assert.equal(q.commitResolution(1), false);
  runFrames(q, 20, 2);
  assert.equal(q.commitResolution(1), true);
  assert.equal(q.resolution.ratio, 0.75);
  runFrames(q, 60, 8);
  assert.equal(q.commitResolution(1), true);
  assert.equal(q.resolution.ratio, 2);
  runFrames(q, 20, 2);
  assert.equal(q.commitResolution(0.6), false);
});
