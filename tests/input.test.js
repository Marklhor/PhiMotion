// SPDX-License-Identifier: MPL-2.0
import { createHash } from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import { createPhiMotion } from "../src/index.js";

function fixture(
  interactive = true,
  settings = {},
  reserveCount = 0,
  count = 4,
  hooks = {},
) {
  const positions = [];
  let draws = 0;
  let time = 0,
    frame;
  const noop = () => {};
  const box = { left: 0, top: 0, width: 60 * count, height: 52 };
  const fragments = new Set();
  const assembled = new Map();
  const images = Array.from({ length: count }, (_, i) => ({
    alt: i,
    getAttribute(name) {
      return name === "src" ? String(this.alt) : null;
    },
    setAttribute(name, value) {
      this[name] = value;
    },
    removeAttribute(name) {
      delete this[name];
    },
    naturalWidth: 128,
    naturalHeight: 128,
    dataset: {},
    closest: () => null,
    getBoundingClientRect: () => ({
      ...box,
      left: 10 + i * 60,
      top: 8,
      width: 36,
      height: 36,
    }),
  }));
  const reserve = Array.from({ length: reserveCount }, (_, i) => ({
    ...images[0],
    alt: count + i,
  }));
  const seen = new Set();
  let display;
  const canvas = () => {
    const el = {
      style: {},
      remove: noop,
      setAttribute: noop,
      getBoundingClientRect: () => ({ ...box, top: -60 }),
    };
    display ??= el;
    const ctx = new Proxy(
      {
        canvas: el,
        clearRect() {
          fragments.clear();
          assembled.clear();
          positions.length = 0;
        },
        translate(x, y) {
          if (el === display) positions.push(x, y);
        },
        set filter(value) {
          if (el === display) hooks.filter?.(value);
        },
        drawImage(img, ...args) {
          // A cached sheet and the flat crops on screen share one texture.
          if (el !== display) {
            el.source = img;
            return;
          }
          img = img.source ?? img;
          draws++;
          if (args.length === 4) assembled.set(args[0], img.alt);
          if (img.alt >= 4) seen.add(img.alt);
          if (args.length === 8 && ctx.globalAlpha > 0) fragments.add(img);
        },
      },
      {
        get(obj, key) {
          return key in obj ? obj[key] : noop;
        },
      },
    );
    el.getContext = () => ctx;
    return el;
  };
  const handlers = {};
  const root = {
    append: hooks.append ?? noop,
    classList: { add: noop, remove: noop },
    setPointerCapture: noop,
    addEventListener: (name, fn) => (handlers[name] = fn),
    getBoundingClientRect: () => box,
    querySelectorAll: (s) => (s.includes(":not") ? images : reserve),
  };
  const observer = class {
    observe() {}
    disconnect() {}
  };
  Object.assign(globalThis, {
    window: { addEventListener: noop },
    document: {
      createElement: canvas,
      addEventListener: (name, fn) => (handlers["doc-" + name] = fn),
    },
    getComputedStyle: () => ({
      getPropertyValue: () => "60px",
      touchAction: "pan-y",
    }),
    devicePixelRatio: 1,
    IntersectionObserver: observer,
    ResizeObserver: observer,
    requestAnimationFrame: (fn) => {
      frame = fn;
      return 1;
    },
    cancelAnimationFrame: () => {
      frame = null;
    },
  });
  const input = { tolerancePx: 4, interactive, ...settings };
  hooks.prepare?.(root);
  const engine = createPhiMotion(root, input, hooks.onState);
  const advance = (count, ms = 16) => {
    for (let i = 0; i < count; i++) {
      const fn = frame;
      frame = null;
      time += ms;
      fn?.(time);
    }
  };
  const send = (name, x, points = [], pointerType = "mouse", y = 26) => {
    const point = (x) => ({
      pointerType,
      pointerId: 1,
      isPrimary: true,
      button: 0,
      clientX: x,
      clientY: y,
      timeStamp: time,
    });
    handlers[name]({
      type: name.replace("doc-", ""),
      composedPath: () => [],
      buttons: name.startsWith("doc-") && name !== "doc-pointermove" ? 1 : 0,
      ...point(x),
      getCoalescedEvents: () => points.map(point),
    });
  };
  return {
    input,
    advance,
    send,
    assembled,
    images,
    fragments,
    engine,
    positions,
    seen,
    draws: () => draws,
  };
}
test("an explicit seed replays the reserve order over twenty cycles", () => {
  function trace(seed) {
    const { advance, seen, engine } = fixture(
      true,
      { seed, durationMs: 160 },
      20,
    );
    advance(410);
    engine.destroy();
    return [...seen];
  }
  const order = trace(17);
  assert.equal(order.length, 20);
  assert.deepEqual(trace(17), order);
  assert.notDeepEqual(trace(19), order);
});
function waitForReturn(advance, fragments) {
  assert.ok(fragments.size > 0);
  for (let i = 0; i < 380 && fragments.size; i++) advance(1);
  assert.equal(fragments.size, 0);
}
for (const reserve of [0, 3])
  test(
    "F39 automatic handover keeps neighbours and the touched texture in place, reserve=" +
      reserve,
    () => {
      for (const stage of [100, 140, 170, 210, 250, 284])
        for (const x of [28, 88]) {
          const {
            engine,
            send,
            advance,
            positions,
            assembled,
            images,
            fragments,
          } = fixture(true, { seed: 17 }, reserve);
          advance(stage);
          const before = positions.slice(),
            labels = images.map((img) => img["aria-label"]);
          send("pointermove", x);
          advance(1, 0);
          const where = "stage " + stage + " x " + x;
          assert.deepEqual(
            images.map((img) => img["aria-label"]),
            labels,
            where,
          );
          assert.equal(positions.length, before.length, where);
          for (let i = 0; i < before.length; i++)
            assert.ok(
              Math.abs(positions[i] - before[i]) < 0.01,
              where + " coordinate " + i,
            );
          advance(12);
          send("pointerleave", -8);
          waitForReturn(advance, fragments);
          assert.equal(fragments.size, 0, where);
          assert.equal(assembled.size, 4, where);
          assert.equal(new Set(assembled.values()).size, 4, where);
          engine.destroy();
        }
    },
  );
test("F40 latest playback intent wins over partial or completed reverse", () => {
  for (const initial of ["play", "pause"])
    for (const command of ["play", "pause", "stop", null])
      for (const ticks of [36, 220]) {
        const { engine, advance, assembled } = fixture();
        advance(70);
        engine[initial]();
        engine.reverse();
        advance(ticks);
        if (command) engine[command]();
        engine.release();
        advance(2);
        assert.equal(
          engine.getState(),
          { play: "playing", pause: "paused", stop: "stopped" }[
            command ?? initial
          ],
        );
        if (command === "stop") assert.equal(assembled.size, 4);
        engine.destroy();
      }
});
test("F36 playback follows a cloud crossing and the final manual return without a long idle", () => {
  const { engine, send, advance, fragments, assembled } = fixture();
  advance(95);
  send("doc-pointermove", 115, [], "mouse", -24);
  send("pointermove", 88);
  advance(8);
  send("pointerleave", -8);
  advance(40);
  waitForReturn(advance, fragments);
  assert.equal(assembled.size, 4);
  advance(18);
  assert.equal(fragments.size, 0);
  advance(18);
  assert.ok(fragments.size > 0);
  engine.destroy();
});
test("F04 idle restart preserves completed permutation and incoming identity", () => {
  const { engine, advance, send, assembled, fragments } = fixture(
    true,
    { durationMs: 160, idleMs: 7000, seed: 17 },
    2,
  );
  advance(21);
  const before = [...assembled.entries()];
  assert.equal(before.length, 4);
  assert.ok(before.some(([, id]) => id >= 4));
  send("pointerdown", 28);
  send("pointerup", 208);
  advance(20);
  waitForReturn(advance, fragments);
  advance(430);
  assert.deepEqual([...assembled.entries()], before);
  advance(8);
  assert.deepEqual([...assembled.entries()], before);
  engine.destroy();
});
for (const type of ["mouse", "touch"])
  test(type + " crosses the row starting outside", () => {
    const { engine, send, advance, fragments } = fixture();
    engine.pause();
    send("doc-pointerdown", -16, [], type);
    advance(1);
    send("doc-pointerup", 255, [], type);
    advance(15);
    assert.equal(fragments.size, 4);
    advance(390);
    assert.equal(fragments.size, 0);
    engine.destroy();
  });
test("repelling a paused cloud preserves detail until playback resumes", () => {
  const { engine, send, advance } = fixture();
  advance(20);
  engine.pause();
  const before = engine.getPerformance();
  for (let i = 0; i < 32; i++) {
    send("doc-pointermove", 50 + i);
    advance(1, 100);
  }
  send("doc-pointerup", 82);
  advance(10, 100);
  assert.deepEqual(engine.getPerformance(), before);
  engine.play();
  advance(42, 100);
  assert.equal(engine.getPerformance().autoplaySuspended, true);
  engine.destroy();
});

test("interactive can be toggled while paused, hovering or dragging", () => {
  const { engine, send, advance, fragments } = fixture(false);
  assert.throws(() => engine.setInteractive("false"));
  engine.pause();
  send("pointermove", 28);
  send("pointerdown", 28, [], "touch");
  send("pointerup", 208, [], "touch");
  advance(15);
  assert.equal(fragments.size, 0);
  assert.equal(engine.getState(), "paused");
  engine.setInteractive(true);
  send("pointermove", 28);
  send("pointermove", 208);
  advance(15);
  assert.equal(fragments.size, 4);
  engine.setInteractive(false);
  assert.equal(fragments.size, 4);
  advance(390);
  assert.equal(fragments.size, 0);
  assert.equal(engine.getState(), "paused");
  engine.setInteractive(true);
  send("pointerdown", 28);
  send("pointermove", 208);
  engine.setInteractive(false);
  send("pointerup", 208);
  advance(390);
  assert.equal(fragments.size, 0);
  engine.play();
  advance(32);
  assert.equal(engine.getState(), "playing");
  assert.ok(fragments.size > 0);
  engine.destroy();
});
for (const type of ["mouse", "touch"]) {
  for (const ms of [1, 800]) {
    test(
      type +
        " crosses four icons with the last point only on release in " +
        ms +
        " ms",
      () => {
        const { advance, send, fragments, engine } = fixture();
        engine.pause();
        send("pointerdown", 28, [], type);
        advance(1, ms);
        send("pointerup", 208, [], type);
        advance(12);
        assert.equal(fragments.size, 4);
        assert.equal(engine.getState(), "paused");
        advance(390);
        assert.equal(fragments.size, 0);
        engine.destroy();
      },
    );
  }
}
test("a coalesced out-and-back drag survives emergency parking and a deliberate pause", () => {
  const { advance, send, fragments, engine } = fixture();
  advance(42, 100);
  assert.equal(engine.getPerformance().autoplaySuspended, true);
  send("pointerdown", 28);
  send("pointermove", 28, [208, 28]);
  send("pointerup", 28);
  advance(3, 100);
  assert.equal(fragments.size, 4);
  engine.pause();
  advance(250);
  assert.equal(engine.getState(), "paused");
  engine.destroy();
});

test("a double click pauses the existing composition and resumes without reset", () => {
  const { engine, send, advance, fragments } = fixture();
  advance(36);
  assert.ok(fragments.size > 0);
  const frozen = new Set(fragments);
  const double = () => {
    for (let i = 0; i < 2; i++) {
      send("pointerdown", 28);
      send("pointerup", 28);
      advance(2);
    }
  };
  double();
  advance(40);
  assert.equal(engine.getState(), "paused");
  assert.deepEqual(fragments, frozen);
  double();
  assert.equal(engine.getState(), "playing");
  engine.destroy();
});
test("two quick taps on different slots animate independently while paused", async () => {
  const { engine, send, advance, fragments } = fixture();
  engine.pause();
  const tap = (x) => {
    send("pointerdown", x, [], "touch");
    send("pointerup", x, [], "touch");
  };
  tap(28);
  tap(88);
  await new Promise((resolve) => setTimeout(resolve, 270));
  advance(25);
  assert.equal(fragments.size, 2);
  assert.equal(engine.getState(), "paused");
  tap(28);
  await new Promise((resolve) => setTimeout(resolve, 270));
  advance(321);
  assert.equal(fragments.size, 1);
  advance(130);
  assert.equal(fragments.size, 0);
  engine.destroy();
});

test("F01 fast hover after a click commits the click and sweeps every slot", () => {
  const { send, advance, fragments, engine } = fixture();
  engine.pause();
  send("pointerdown", 28);
  send("pointerup", 28);
  send("pointermove", 208);
  advance(26);
  assert.equal(fragments.size, 4);
  engine.destroy();
});
test("F02 returning to a clicked target processes intermediate slots", async () => {
  const { send, advance, fragments, engine } = fixture();
  engine.pause();
  send("pointerdown", 28);
  send("pointerup", 28);
  await new Promise((resolve) => setTimeout(resolve, 270));
  advance(105);
  send("pointermove", 208);
  send("pointermove", 28);
  advance(26);
  assert.equal(fragments.size, 4);
  engine.destroy();
});
for (const free of [false, true]) {
  test(
    "F28–30 pause during a burst, play locally and resume current pose, free=" +
      free,
    () => {
      const { engine, send, advance, positions, assembled, fragments } =
        fixture();
      engine.setFreePlay(free);
      send("pointerdown", 28);
      send("pointerup", 88);
      advance(36);
      const paused = positions.slice();
      assert.ok(paused.length >= 50);
      engine.pause();
      advance(5);
      assert.deepEqual(positions, paused);
      send("pointermove", 28);
      advance(1, 0);
      assert.ok(positions.length >= 50);
      for (let i = 0; i < 50; i++)
        assert.ok(
          Math.abs(positions[i] - paused[i]) < 0.01,
          "touch " +
            i +
            " " +
            positions.slice(0, 6) +
            " vs " +
            paused.slice(0, 6),
        );
      advance(50);
      send("pointerleave", 250);
      advance(22);
      const live = positions.slice();
      assert.notDeepEqual(live, paused);
      engine.play();
      advance(1, 0);
      assert.deepEqual(positions, live);
      advance(10);
      engine.pause();
      advance(2);
      const again = positions.slice();
      advance(16);
      assert.deepEqual(positions, again);
      engine.play();
      advance(1, 0);
      assert.deepEqual(positions, again);
      waitForReturn(advance, fragments);
      assert.equal(fragments.size, 0);
      assert.equal(assembled.size, 4);
      engine.destroy();
    },
  );
}
for (const stage of [100, 210]) {
  test(
    "F29 paused automatic fragments keep their centres on contact at " + stage,
    () => {
      const { engine, send, advance, positions } = fixture(
        true,
        { seed: 17 },
        3,
      );
      advance(stage);
      engine.pause();
      advance(2);
      const before = positions.slice();
      assert.ok(before.length > 0);
      send("pointerdown", 28);
      send("pointermove", 208);
      send("pointerup", 208);
      advance(1, 0);
      assert.equal(positions.length, before.length);
      for (let i = 0; i < before.length; i++)
        assert.ok(Math.abs(positions[i] - before[i]) < 0.01, "centre " + i);
      engine.destroy();
    },
  );
  test(
    "F30 completed paused sweep survives Play with reserve at " + stage,
    () => {
      const { engine, send, advance, positions, assembled, fragments } =
        fixture(true, { seed: 17 }, 3);
      advance(stage);
      engine.pause();
      advance(2);
      send("pointerdown", 28);
      send("pointermove", 208);
      send("pointerup", 208);
      advance(430);
      const before = new Map(assembled);
      assert.equal(before.size, 4);
      engine.play();
      advance(3);
      assert.deepEqual(assembled, before);
      assert.equal(fragments.size, 0);
      assert.equal(positions.length, 0);
      engine.destroy();
    },
  );
}
test("F03 touching D during a paused manual return leaves A and B frozen", () => {
  const { send, advance, engine, positions } = fixture();
  send("pointerdown", 28);
  send("pointerup", 88);
  advance(112);
  engine.pause();
  advance(3);
  const frozen = positions.slice();
  assert.ok(frozen.length > 0);
  send("pointermove", 208);
  advance(30);
  assert.deepEqual(positions.slice(0, frozen.length), frozen);
  send("pointerleave", 250);
  advance(405);
  assert.deepEqual(positions, frozen);
  engine.destroy();
});
for (const stage of [100, 210]) {
  test(
    "paused sweep keeps all reconstructed slots visible at frame " + stage,
    () => {
      const { send, advance, engine, fragments, assembled } = fixture();
      advance(stage);
      engine.pause();
      advance(2);
      assert.ok(fragments.size > 0);
      send("pointerdown", 28);
      send("pointermove", 208);
      send("pointerup", 208);
      advance(32);
      assert.equal(fragments.size, 4);
      advance(420);
      assert.equal(engine.getState(), "paused");
      assert.equal(fragments.size, 0);
      assert.equal(assembled.size, 4);
      assert.equal(new Set(assembled.values()).size, 4);
      engine.destroy();
    },
  );
}
for (const stage of [100, 210]) {
  test(
    "paused free play preserves untouched fragments after partial sweeps at frame " +
      stage,
    () => {
      const { send, advance, engine, assembled, fragments } = fixture();
      advance(stage);
      engine.pause();
      engine.setFreePlay(true);
      advance(2);
      assert.ok(fragments.size > 0);
      for (let i = 0; i < 3; i++) {
        send("pointerdown", 28);
        send("pointermove", 88);
        send("pointerup", 88);
        advance(40);
      }
      advance(450);
      assert.equal(engine.getState(), "paused");
      assert.equal(assembled.size, 3);
      assert.equal(fragments.size, 1);
      engine.play();
      advance(315);
      assert.equal(assembled.size, 4);
      assert.equal(new Set(assembled.values()).size, 4);
      assert.equal(fragments.size, 0);
      engine.destroy();
    },
  );
}
test("F06 transporting a paused cloud across the row never starts an icon sweep", () => {
  const { send, advance, engine, fragments, positions } = fixture();
  advance(70);
  engine.pause();
  advance(2);
  const before = new Set(fragments);
  const x = positions[0];
  assert.ok(Number.isFinite(x));
  send("pointerdown", x, [], "mouse", -4);
  send("pointermove", x + 8, [], "mouse", -4);
  send("pointermove", 28);
  send("pointermove", 208);
  advance(20);
  assert.deepEqual(fragments, before);
  send("pointerup", 208);
  advance(100);
  assert.deepEqual(fragments, before);
  engine.destroy();
});
test("free play returns a paused cloud after a grab without sweeping icons", () => {
  const { send, advance, engine, fragments, positions, assembled } = fixture();
  advance(70);
  engine.setFreePlay(true);
  engine.pause();
  advance(2);
  const x = positions[0];
  send("pointerdown", x, [], "mouse", -4);
  send("pointermove", x + 8, [], "mouse", -4);
  advance(30);
  assert.ok(fragments.size > 0);
  send("pointerup", x + 8, [], "mouse", -4);
  advance(390);
  assert.equal(assembled.size, 3);
  assert.equal(fragments.size, 1);
  assert.equal(engine.getState(), "paused");
  engine.play();
  advance(315);
  assert.equal(assembled.size, 4);
  engine.destroy();
});
test("F37 a stationary long touch animates held fragments while playback is paused", async () => {
  const { send, advance, positions, engine } = fixture();
  advance(70);
  engine.pause();
  advance(2);
  const x = positions[0];
  send("pointerdown", x, [], "touch", -4);
  await new Promise((resolve) => setTimeout(resolve, 530));
  advance(45);
  const first = positions.slice();
  advance(30);
  assert.notDeepEqual(positions, first);
  assert.equal(engine.getState(), "paused");
  send("pointerup", x, [], "touch", -4);
  advance(120);
  engine.destroy();
});
test("F12 vertical touch leaves icons intact", () => {
  const { engine, send, advance, fragments } = fixture();
  engine.pause();
  send("pointerdown", 28, [], "touch");
  send("pointermove", 30, [], "touch", 29);
  send("pointermove", 33, [], "touch", 31);
  send("pointerup", 33, [], "touch", 45);
  advance(60);
  assert.equal(fragments.size, 0);
  engine.destroy();
});
test("F13 accessible labels follow visible identities and restore on destroy", () => {
  const { engine, images, assembled, advance } = fixture(
    true,
    { durationMs: 160, seed: 17 },
    3,
  );
  for (let i = 0; i < 6; i++) {
    advance(i === 0 ? 21 : 20);
    assert.equal(assembled.size, 4);
    for (const [x, alt] of assembled)
      assert.equal(images[(x - 10) / 60]["aria-label"], alt);
  }
  engine.destroy();
  assert.ok(images.every((img) => !("aria-label" in img)));
});
test("F18 first brief hover after load stays local and settles", () => {
  const { send, advance, positions, assembled, fragments, engine } = fixture();
  advance(2);
  send("pointermove", 28);
  advance(4);
  send("pointerleave", -5);
  advance(70);
  assert.ok(positions.length > 0);
  const maxX = Math.max(...positions.filter((_, i) => !(i % 2)));
  assert.ok(maxX < 112, "left icon crossed the row to x=" + maxX);
  waitForReturn(advance, fragments);
  assert.equal(assembled.size, 4);
  engine.destroy();
});
test("FP11 first hover after an idle pause sustains a moving ring and releases it", () => {
  const { send, advance, positions, assembled, engine } = fixture();
  engine.pause();
  advance(3);
  send("pointermove", 28);
  advance(300);
  assert.ok(positions.length >= 50);
  const first = positions.slice();
  advance(12);
  assert.notDeepEqual(positions, first);
  send("pointerleave", -5);
  advance(410);
  assert.equal(assembled.size, 4);
  assert.equal(engine.getState(), "paused");
  engine.destroy();
});
for (const count of [8, 13, 19])
  test("F41 invisible rewards do not delay playback at " + count, () => {
    const { engine, send, advance, fragments, assembled } = fixture(
      true,
      {},
      0,
      count,
    );
    engine.setFreePlay(true);
    advance(1);
    send("pointerdown", 28, [], "touch");
    send("pointerup", 28 + 60 * (count - 1), [], "touch");
    advance(20);
    assert.equal(fragments.size, count);
    waitForReturn(advance, fragments);
    assert.equal(assembled.size, count);
    advance(18);
    assert.equal(fragments.size, 0);
    advance(18);
    assert.ok(fragments.size > 0);
    engine.destroy();
  });
test("F42 playback progresses while resolving a click", () => {
  const { engine, send, advance, positions } = fixture();
  advance(70);
  const before = positions.slice();
  send("pointerdown", 28);
  advance(5);
  const down = positions.slice();
  send("pointerup", 28);
  advance(5);
  engine.destroy();
  assert.notDeepEqual(down, before);
  assert.notDeepEqual(positions, down);
});
for (const grab of [false, true])
  test("F43 local offsets return exactly while paused, grab=" + grab, () => {
    const { engine, send, advance, positions } = fixture();
    advance(70);
    engine.pause();
    advance(2);
    const before = positions.slice(),
      x = before[0],
      y = before[1] - 60;
    if (grab) {
      send("pointerdown", x, [], "mouse", -4);
      send("pointermove", x + 15, [], "mouse", -4);
    } else send("doc-pointermove", x + 2, [], "mouse", y);
    advance(20);
    assert.notDeepEqual(positions, before);
    if (grab) send("pointerup", x + 15, [], "mouse", -4);
    else send("doc-pointermove", -100);
    advance(110);
    assert.equal(engine.getState(), "paused");
    engine.destroy();
    assert.deepEqual(positions, before);
  });
test("F45 disabling gestures retains the current permutation and reserve", () => {
  const { engine, send, advance, images } = fixture(
    true,
    { durationMs: 160, seed: 17 },
    2,
  );
  advance(21);
  const labels = () => images.map((i) => i["aria-label"]);
  const before = labels();
  assert.deepEqual(engine.getDisplayOrder(), before.map(String));
  assert.ok(before.some((id) => id >= 4));
  send("pointermove", 28);
  advance(10);
  engine.setInteractive(false);
  assert.deepEqual(labels(), before);
  engine.destroy();
});
test("Q01 destroyed engines ignore late commands", () => {
  const { engine, advance, draws } = fixture();
  advance(10);
  engine.destroy();
  const count = draws(),
    state = engine.getState();
  engine.stop();
  engine.pause();
  engine.play();
  engine.reverse();
  engine.release();
  engine.destroy();
  advance(10);
  assert.equal(draws(), count);
  assert.equal(engine.getState(), state);
});

test("H1 alpha.1 explosion and stretch coordinates at eleven checkpoints", () => {
  const { engine, send, advance, positions } = fixture(true, { seed: 17 });
  engine.pause();
  advance(2);
  send("pointermove", 28);
  const samples = [];
  for (let i = 0; i < 355; i++) {
    if (i === 74) send("pointerleave", -8);
    advance(1);
    if ([6, 19, 45, 73, 89, 101, 132, 180, 216, 287, 354].includes(i))
      samples.push(positions.map((v) => Math.round(v * 100)));
  }
  engine.destroy();
  assert.equal(
    createHash("sha256").update(JSON.stringify(samples)).digest("hex"),
    "6c55e96436afddc392996c6b2e8aad17b1e4330601e0e242ceb0eb5ea523ec1b",
  );
});
test("H2 disabling input preserves a frozen neighbour", () => {
  const { engine, send, advance, fragments, positions } = fixture(
    true,
    { seed: 17 },
    2,
  );
  advance(70);
  engine.pause();
  advance(2);
  send("pointermove", 208);
  advance(12);
  send("pointerleave", 256);
  advance(380);
  const before = positions.slice();
  assert.equal(fragments.size, 1);
  engine.setInteractive(false);
  advance(3);
  assert.deepEqual(positions, before);
  engine.setInteractive(true);
  engine.play();
  advance(350);
  assert.equal(engine.getState(), "playing");
  engine.destroy();
});
test("H2 outside vertical pan cannot sweep the row on release", () => {
  for (const x of [28, 88, 148, 208]) {
    const { engine, send, advance, fragments } = fixture();
    engine.pause();
    advance(2);
    send("doc-pointerdown", x, [], "touch", -120);
    send("doc-pointerup", x, [], "touch", 110);
    advance(20);
    assert.equal(fragments.size, 0);
    engine.destroy();
  }
});
for (const reserve of [0, 2])
  for (const frames of [70, 162, 165, 250, 390, 575]) {
    test(
      "H2 reverse preserves visible identities " + reserve + "/" + frames,
      () => {
        const { engine, advance, assembled, fragments } = fixture(
          true,
          { seed: 17 },
          reserve,
        );
        advance(frames);
        engine.pause();
        advance(1);
        const before = engine.getDisplayOrder();
        engine.reverse();
        for (let i = 0; i < 20; i++) {
          advance(10);
          assert.deepEqual(engine.getDisplayOrder(), before);
        }
        engine.release();
        advance(2);
        assert.deepEqual(engine.getDisplayOrder(), before);
        assert.equal(fragments.size, 0);
        assert.deepEqual(
          [...assembled].sort(([a], [b]) => a - b).map(([, id]) => String(id)),
          before,
        );
        engine.play();
        for (let i = 0; i < 20; i++) {
          advance(40);
          assert.equal(new Set(engine.getDisplayOrder()).size, 4);
        }
        engine.destroy();
      },
    );
  }
test("H2 overload parks the visible layout, then recovers", () => {
  const { engine, advance, fragments } = fixture(
    true,
    { seed: 17, durationMs: 10000 },
    2,
  );
  advance(700);
  const before = engine.getDisplayOrder();
  advance(35, 100);
  assert.equal(engine.getPerformance().autoplaySuspended, true);
  assert.deepEqual(engine.getDisplayOrder(), before);
  assert.equal(fragments.size, 0);
  advance(300);
  assert.equal(engine.getPerformance().autoplaySuspended, false);
  engine.destroy();
});
test("H4 singleton parks with input still live", () => {
  const { engine, send, advance, fragments, draws } = fixture(
    true,
    { durationMs: 160 },
    2,
    1,
  );
  advance(3);
  const n = draws();
  advance(100);
  assert.equal(draws(), n);
  send("pointermove", 28);
  advance(20);
  assert.equal(fragments.size, 1);
  engine.destroy();
});
test("H4 empty cloud stays asleep", () => {
  const { engine, send, advance, draws } = fixture(true, {}, 0, 19);
  engine.pause();
  advance(3);
  const n = draws();
  send("doc-pointermove", 20, [], "mouse", -40);
  advance(600);
  assert.equal(draws(), n);
  engine.destroy();
});

test("H4 failed mount unwinds observers, labels, canvas and listeners", () => {
  let disconnected = 0,
    removed = 0,
    signal,
    images;
  assert.throws(
    () =>
      fixture(true, {}, 0, 4, {
        append(el) {
          el.remove = () => removed++;
        },
        prepare(root) {
          images = root.querySelectorAll("img:not([data-pm-reserve])");
          root.addEventListener = (_name, _fn, options) => {
            signal = options.signal;
          };
          globalThis.ResizeObserver = globalThis.IntersectionObserver = class {
            observe() {
              throw Error("observe failed");
            }
            disconnect() {
              disconnected++;
            }
          };
        },
      }),
    /observe failed/,
  );
  assert.equal(disconnected, 2);
  assert.equal(removed, 1);
  assert.ok(signal.aborted);
  assert.ok(images.every((img) => !("aria-label" in img)));
  const { engine } = fixture();
  engine.destroy();
});
test("H4 failed host callback is reported once, animation and cleanup remain live", () => {
  const reports = [],
    previous = globalThis.reportError;
  try {
    globalThis.reportError = (e) => reports.push(e.message);
    const { engine, advance, fragments } = fixture(true, {}, 0, 4, {
      onState() {
        throw Error("broken host");
      },
    });
    engine.pause();
    engine.play();
    advance(68);
    assert.ok(fragments.size);
    engine.destroy();
    assert.deepEqual(reports, ["broken host"]);
  } finally {
    if (previous === undefined) delete globalThis.reportError;
    else globalThis.reportError = previous;
  }
});
test("H4 removing the supplied seed after mount cannot change reserve draws", () => {
  const original = Math.random;
  try {
    Math.random = () => {
      throw Error("seeded draw called Math.random");
    };
    const { input, engine, advance } = fixture(
      true,
      { durationMs: 160, seed: 42 },
      5,
    );
    delete input.seed;
    for (let i = 0; i < 20; i++) {
      advance(20);
      assert.equal(new Set(engine.getDisplayOrder()).size, 4);
    }
    engine.destroy();
  } finally {
    Math.random = original;
  }
});
test("H2 partial reverse after a swap keeps the selected texture while paused", () => {
  const { engine, advance, send } = fixture(true, { seed: 17 }, 2);
  advance(240);
  engine.pause();
  advance(2);
  const order = engine.getDisplayOrder();
  send("pointermove", 28);
  advance(9);
  send("pointerleave", -8);
  advance(6);
  engine.reverse();
  advance(118);
  engine.release();
  advance(4);
  assert.deepEqual(engine.getDisplayOrder(), order);
  engine.reverse();
  advance(210);
  engine.release();
  advance(2);
  assert.deepEqual(engine.getDisplayOrder(), order);
  engine.destroy();
});

test("H5 the final brightness pulse fades completely before idle pause", () => {
  let last,
    peak = 0;
  const { engine, send, advance, draws } = fixture(true, { seed: 17 }, 0, 4, {
    filter(value) {
      last = Number(value.slice(11, -1));
      peak = Math.max(peak, last);
    },
  });
  engine.pause();
  advance(2);
  send("pointermove", 28);
  advance(74);
  send("pointerleave", -8);
  advance(400);
  assert.ok(peak > 1.05);
  assert.ok(last < 1.005);
  const before = draws();
  advance(100);
  assert.equal(draws(), before);
  engine.destroy();
});
test("H3 same-clock resize does not move repelled fragments twice", () => {
  let resize;
  const { engine, send, advance, positions } = fixture(
    true,
    { seed: 17 },
    0,
    4,
    {
      prepare() {
        globalThis.ResizeObserver = class {
          constructor(fn) {
            resize = fn;
          }
          observe() {}
          disconnect() {}
        };
      },
    },
  );
  advance(74);
  engine.pause();
  advance(2);
  assert.ok(positions.length);
  send("doc-pointermove", positions[0] + 2, [], "mouse", positions[1] - 60);
  advance(5);
  const before = positions.slice();
  resize();
  resize();
  assert.deepEqual(positions, before);
  engine.destroy();
});

for (const [play, free, react] of [
  [true, false, true],
  [true, true, true],
  [false, false, false],
  [false, true, true],
]) {
  test("FP12 held cloud playback=" + play + " free=" + free, () => {
    const { engine, send, positions, advance, fragments, assembled } = fixture(
      true,
      { cloudInteraction: { enabled: true }, seed: 17 },
      2,
      7,
    );
    advance(75);
    if (!play) engine.pause();
    engine.setFreePlay(free);
    advance(2);
    const order = engine.getDisplayOrder();
    const x = positions[0];
    send("pointerdown", x, [], "mouse", -4);
    send("pointermove", x + 8, [], "mouse", -4);
    advance(10);
    send("pointermove", 28);
    advance(75);
    const hit = () => [...fragments].some((i) => i.alt === 0);
    assert.equal(hit(), react);
    advance(240);
    assert.equal(hit(), react);
    assert.deepEqual(engine.getDisplayOrder(), order);
    send("pointermove", 330, [], "mouse", -52);
    advance(400);
    assert.ok(!hit());
    assert.ok([...assembled.values()].includes(0));
    assert.ok(fragments.size > 0);
    send("pointerup", 330, [], "mouse", -52);
    advance(400);
    assert.equal(engine.getState(), play ? "playing" : "paused");
    if (!play && free) assert.equal(fragments.size, 1);
    engine.destroy();
  });
}
test("FP12 a held touch can return to a recovering icon without restarting playback", async () => {
  const { engine, send, positions, advance, fragments } = fixture(
    true,
    { cloudInteraction: { enabled: true }, seed: 17 },
    2,
    7,
  );
  advance(75);
  engine.pause();
  engine.setFreePlay(true);
  advance(2);
  const x = positions[0];
  send("pointerdown", x, [], "touch", -4);
  await new Promise((r) => setTimeout(r, 530));
  send("pointermove", 28, [], "touch", 26);
  advance(80);
  const hit = () => [...fragments].some((i) => i.alt === 0);
  assert.ok(hit());
  send("pointermove", 320, [], "touch", -55);
  advance(55);
  assert.ok(hit());
  send("pointermove", 28, [], "touch", 26);
  advance(120);
  assert.ok(hit());
  send("pointerup", 28, [], "touch", 26);
  advance(405);
  assert.ok(!hit());
  assert.equal(fragments.size, 1);
  assert.equal(engine.getState(), "paused");
  engine.destroy();
});

for (const frame of [70, 220])
  test(
    "FP12 a partial neighbour returns during transport across swap " + frame,
    () => {
      const { engine, send, positions, advance, fragments, assembled } =
        fixture(
          true,
          { cloudInteraction: { enabled: true }, grabCount: 1, seed: 17 },
          2,
          7,
        );
      advance(frame);
      const order = engine.getDisplayOrder(),
        x = positions[0];
      assert.equal(fragments.size, 2);
      send("pointerdown", x, [], "mouse", -4);
      send("pointermove", x + 8, [], "mouse", -4);
      advance(10);
      send("pointermove", 388);
      advance(260);
      send("pointermove", 208);
      advance(240);
      send("pointermove", 28, [], "mouse", -55);
      advance(410);
      assert.deepEqual(engine.getDisplayOrder(), order);
      assert.equal(fragments.size, 1);
      assert.equal(assembled.size, 6);
      engine.setInteractive(false);
      advance(390);
      assert.equal(new Set(engine.getDisplayOrder()).size, 7);
      engine.destroy();
    },
  );
test("FP12 pause and release during transport cannot strand indirect fragments", () => {
  const { engine, send, positions, advance, fragments } = fixture(
    true,
    { cloudInteraction: { enabled: true }, seed: 17 },
    2,
    7,
  );
  advance(75);
  const x = positions[0];
  send("pointerdown", x, [], "mouse", -4);
  send("pointermove", x + 8, [], "mouse", -4);
  advance(10);
  send("pointermove", 28);
  advance(80);
  const hit = () => [...fragments].some((i) => i.alt === 0);
  assert.ok(hit());
  engine.pause();
  advance(4);
  send("pointerup", 28);
  advance(420);
  assert.ok(!hit());
  assert.equal(engine.getState(), "paused");
  engine.destroy();
});

test("FP12 a stationary orbit respects the configured target cap after transient returns", () => {
  for (const maxAffectedIcons of [1, 2]) {
    const { engine, send, positions, advance, fragments } = fixture(
      true,
      { cloudInteraction: { enabled: true, maxAffectedIcons }, seed: 17 },
      2,
      7,
    );
    advance(75);
    const sources = new Set(fragments);
    const x = positions[0];
    send("pointerdown", x, [], "mouse", -4);
    send("pointermove", x + 8, [], "mouse", -4);
    advance(10);
    send("pointermove", 58);
    advance(470);
    assert.equal(
      [...fragments].filter((img) => !sources.has(img)).length,
      maxAffectedIcons,
    );
    engine.stop();
    advance(2);
    assert.equal(fragments.size, 0);
    engine.destroy();
  }
});

for (const frame of [70, 220])
  test(
    "FP13 own icon can burst twice with one held cell across swap " + frame,
    () => {
      const { engine, send, positions, advance, fragments, assembled } =
        fixture(
          true,
          { cloudInteraction: { enabled: true }, grabCount: 1, seed: 17 },
          2,
          7,
        );
      advance(frame);
      engine.pause();
      engine.setFreePlay(true);
      advance(1);
      const order = engine.getDisplayOrder();
      const x = positions[0];
      send("pointerdown", x, [], "mouse", -4);
      send("pointermove", x + 8, [], "mouse", -4);
      advance(10);
      let completeBurst;
      for (let n = 0; n < 2; n++) {
        send("pointermove", frame === 70 ? 208 : 388);
        advance(300);
        completeBurst ??= positions.length;
        assert.equal(positions.length, completeBurst);
        send("pointermove", 28, [], "mouse", -55);
        advance(410);
        assert.equal(positions.length, completeBurst - 2 * 24);
        assert.equal(assembled.size, 5);
        assert.deepEqual(engine.getDisplayOrder(), order);
      }
      send("pointerup", 28, [], "mouse", -55);
      advance(4);
      assert.equal(assembled.size, 5);
      advance(425);
      assert.equal(engine.getState(), "paused");
      assert.equal(assembled.size, 6);
      assert.equal(fragments.size, 1);
      engine.play();
      advance(315);
      assert.equal(fragments.size, 0);
      assert.equal(assembled.size, 7);
      assert.deepEqual(engine.getDisplayOrder(), order);
      assert.equal(engine.getState(), "playing");
      engine.destroy();
    },
  );
test("FP13 ordinary pause restores the suspended pose after an enabled capture", () => {
  const { engine, send, positions, advance } = fixture(
    true,
    { cloudInteraction: { enabled: true }, seed: 17 },
    2,
    7,
  );
  advance(70);
  engine.pause();
  advance(3);
  const before = positions.slice(),
    x = before[0];
  send("pointerdown", x, [], "mouse", -4);
  send("pointermove", x + 8, [], "mouse", -4);
  advance(10);
  send("pointermove", 208);
  advance(100);
  send("pointerup", 208);
  advance(160);
  assert.deepEqual(positions, before);
  engine.destroy();
});

function returningCell() {
  const f = fixture(
    true,
    {
      seed: 17,
      grabCount: 1,
      cloudInteraction: { enabled: true },
      fragmentReturn: { enabled: true },
    },
    2,
    7,
  );
  const { engine, send, positions, advance } = f;
  advance(70);
  engine.pause();
  engine.setFreePlay(true);
  advance(1);
  const x = positions[0];
  send("pointerdown", x, [], "mouse", -4);
  send("pointermove", x + 8, [], "mouse", -4);
  advance(10);
  send("pointermove", 30, [], "mouse", -42);
  advance(410);
  send("pointerup", 30, [], "mouse", -42);
  advance(20);
  return f;
}
for (const type of ["mouse", "touch", "waiting"])
  test("FP15 precise interception before the old hold timer, " + type, () => {
    const { engine, send, positions, advance, assembled } = returningCell();
    const pointer = type === "waiting" ? "mouse" : type;
    const x = type === "waiting" ? 112 : positions[0],
      y = type === "waiting" ? -29 : positions[1] - 60;
    send("pointerdown", x, [], pointer, y);
    if (type === "waiting") advance(55);
    send("pointermove", 320, [], pointer, y);
    advance(340);
    assert.ok(positions[0] > 270 && positions[1] < 60);
    send("pointerup", 320, [], pointer, y);
    advance(490);
    assert.equal(positions.length, 50);
    assert.equal(assembled.size, 6);
    const frozen = positions.slice();
    advance(90);
    assert.deepEqual(positions, frozen);
    assert.equal(engine.getState(), "paused");
    engine.destroy();
  });
for (const event of ["pointercancel", "pointermove", "pointerup"])
  test("FP15 provisional touch yields without relaunch on " + event, () => {
    const { engine, send, positions, advance, assembled } = returningCell();
    const [x, y] = positions;
    send("pointerdown", x, [], "touch", y - 60);
    advance(4);
    assert.ok(Math.abs(positions[0] - x) < 0.001);
    send(event, x, [], "touch", event === "pointermove" ? y - 30 : y - 60);
    advance(1);
    assert.ok(positions[0] > x && positions[0] < x + 3);
    advance(490);
    assert.equal(positions.length, 50);
    assert.equal(assembled.size, 6);
    const frozen = positions.slice();
    advance(90);
    assert.deepEqual(positions, frozen);
    engine.destroy();
  });

for (const play of [false, true])
  test("FP15 second flight retains playback intent, playing=" + play, () => {
    const { engine, send, positions, advance } = fixture(
      true,
      {
        seed: 17,
        grabCount: 1,
        cloudInteraction: { enabled: true },
        fragmentReturn: { enabled: true },
      },
      2,
      7,
    );
    advance(70);
    if (!play) engine.pause();
    advance(3);
    const before = positions.slice(),
      x = before[0];
    send("pointerdown", x, [], "mouse", -4);
    send("pointermove", x + 8, [], "mouse", -4);
    advance(10);
    send("pointermove", 30, [], "mouse", -42);
    advance(50);
    send("pointerup", 30, [], "mouse", -42);
    advance(25);
    const [cx, cy] = positions;
    send("pointerdown", cx, [], "mouse", cy - 60);
    send("pointermove", 325, [], "mouse", -36);
    advance(310);
    assert.ok(positions[0] > 300 && positions[1] < 40);
    send("pointerup", 325, [], "mouse", -36);
    advance(550);
    assert.equal(engine.getState(), play ? "playing" : "paused");
    if (!play) assert.deepEqual(positions, before);
    else {
      const current = positions.slice();
      advance(5);
      assert.notDeepEqual(positions, current);
    }
    engine.destroy();
  });

function recoveryScene(settings = {}) {
  let canvas,
    fail = false,
    paints = 0,
    removed = 0;
  const classes = new Set(),
    handlers = {};
  const api = fixture(true, settings, 0, 4, {
    prepare(root) {
      root.classList = {
        add: (...keys) => keys.forEach((k) => classes.add(k)),
        remove: (...keys) => keys.forEach((k) => classes.delete(k)),
      };
      const factory = document.createElement;
      document.createElement = () => {
        const el = factory();
        if (!canvas) {
          canvas = el;
          el.addEventListener = (name, fn) => (handlers[name] = fn);
          el.remove = () => removed++;
          const ctx = el.getContext("2d"),
            original = ctx.drawImage;
          ctx.drawImage = (...args) => {
            if (!paints) assert.ok(!classes.has("pm-active"));
            if (fail) throw Error("simulated failure");
            paints++;
            original(...args);
          };
        }
        return el;
      };
    },
  });
  return {
    ...api,
    canvas,
    classes,
    lose: () => handlers.contextlost(),
    restore: () => handlers.contextrestored(),
    fail: () => (fail = true),
    paints: () => paints,
    removed: () => removed,
  };
}
test("J7 first paint precedes activation, recovery preserves pause, second loss parks", () => {
  const f = recoveryScene();
  assert.ok(f.paints() > 0 && f.classes.has("pm-active"));
  f.engine.pause();
  f.engine.setFreePlay(true);
  f.send("pointerdown", 28);
  f.send("pointermove", 180);
  f.advance(8);
  f.lose();
  assert.ok(f.canvas.hidden && f.classes.has("pm-lost"));
  f.restore();
  assert.equal(f.engine.getState(), "paused");
  assert.ok(!f.canvas.hidden && !f.classes.has("pm-lost"));
  f.lose();
  const count = f.paints();
  f.restore();
  f.engine.play();
  f.advance(30);
  assert.equal(f.paints(), count);
  assert.ok(f.canvas.hidden);
  f.engine.destroy();
  assert.equal(f.removed(), 1);
  assert.equal(f.classes.size, 0);
});
test("J7 a late restoration after destroy cannot restart a canvas", () => {
  const f = recoveryScene();
  f.lose();
  const count = f.paints();
  f.engine.destroy();
  f.restore();
  f.advance(2);
  assert.equal(f.paints(), count);
  assert.equal(f.classes.size, 0);
});
test("J7 draw failure preserves native fallback without retry loop", () => {
  const f = recoveryScene();
  const warn = console.warn;
  let warnings = 0;
  try {
    console.warn = () => warnings++;
    f.fail();
    f.advance(10);
    f.restore();
    f.advance(4);
    assert.equal(warnings, 1);
    assert.ok(f.canvas.hidden && f.classes.has("pm-lost"));
  } finally {
    console.warn = warn;
    f.engine.destroy();
  }
});
test("J7 loss window expires without permanently disabling playback", () => {
  const original = globalThis.performance;
  let time = 50;
  try {
    globalThis.performance = { now: () => time };
    const f = recoveryScene();
    f.lose();
    f.restore();
    time += 30001;
    f.lose();
    f.restore();
    assert.ok(!f.canvas.hidden);
    assert.equal(f.engine.getState(), "playing");
    f.engine.destroy();
  } finally {
    globalThis.performance = original;
  }
});

test("J7 a failed first frame never hides native images", () => {
  let activated = false,
    removed = false;
  assert.throws(
    () =>
      fixture(true, {}, 0, 4, {
        prepare(root) {
          root.classList.add = (name) => {
            if (name === "pm-active") activated = true;
          };
        },
        append(el) {
          el.remove = () => (removed = true);
          el.getContext("2d").drawImage = () => {
            throw Error("first frame");
          };
        },
      }),
    /first frame/,
  );
  assert.equal(activated, false);
  assert.equal(removed, true);
});
test("J7 a missing 2D context never mounts a surface", () => {
  let appended = false;
  assert.throws(
    () =>
      fixture(true, {}, 0, 4, {
        prepare() {
          document.createElement = () => ({ getContext: () => null });
        },
        append() {
          appended = true;
        },
      }),
    /Missing canvas/,
  );
  assert.equal(appended, false);
});
test("J7 context status protects playback even before the loss event", () => {
  const f = recoveryScene();
  const ctx = f.canvas.getContext("2d");
  ctx.isContextLost = () => true;
  f.advance(2);
  assert.ok(f.canvas.hidden);
  f.lose();
  ctx.isContextLost = () => false;
  f.restore();
  f.advance(3);
  assert.equal(f.canvas.hidden, false);
  assert.equal(f.engine.getState(), "playing");
  f.engine.destroy();
});

for (const frame of [70, 220])
  test("FP18 independent fragments land during a long grip " + frame, () => {
    const { engine, send, positions, advance, fragments, assembled } =
      fixture(
        true,
        {
          seed: 17,
          grabCount: 1,
          cloudInteraction: { enabled: true },
          fragmentReturn: { enabled: true },
        },
        2,
        7,
      );
    advance(frame);
    const order = engine.getDisplayOrder(), x = positions[0];
    assert.equal(fragments.size, 2);
    send("pointerdown", x, [], "mouse", -4);
    send("pointermove", x + 8, [], "mouse", -4);
    advance(10);
    send("pointermove", 30, [], "mouse", -42);
    advance(2100);
    assert.deepEqual(engine.getDisplayOrder(), order);
    assert.equal(assembled.size, 6);
    assert.equal(fragments.size, 1);
    engine.destroy();
  });

for (const pointer of ["mouse", "touch"])
  test("FP18 both edges survive repeated 19-icon sweeps " + pointer, () => {
    const { engine, send, advance, assembled, fragments } =
      fixture(true, { seed: 17 }, 2, 19);
    engine.pause();
    engine.setFreePlay(true);
    advance(2);
    const order = engine.getDisplayOrder();
    for (const [from, to] of [[28, 1108], [1108, 28]]) {
      send("pointerdown", from, [], pointer);
      send("pointermove", to, [], pointer);
      send("pointerup", to, [], pointer);
      advance(10);
      assert.equal(fragments.size, 19);
    }
    advance(450);
    assert.equal(assembled.size, 19);
    assert.equal(fragments.size, 0);
    engine.play();
    advance(3);
    assert.deepEqual(engine.getDisplayOrder(), order);
    assert.equal(assembled.size, 19);
    engine.destroy();
  });

test("FP18 Play during a paused grip unfreezes only the outstanding returns", () => {
  const { engine, send, positions, advance, assembled } = fixture(
    true,
    { seed: 17, grabCount: 1, fragmentReturn: { enabled: true } },
    2,
    7,
  );
  advance(70);
  engine.pause();
  advance(2);
  const x = positions[0], order = engine.getDisplayOrder();
  send("pointerdown", x, [], "mouse", -4);
  send("pointermove", x + 8, [], "mouse", -4);
  advance(10);
  send("pointermove", 30, [], "mouse", -42);
  advance(400);
  assert.equal(assembled.size, 5);
  engine.play();
  advance(500);
  assert.equal(assembled.size, 6);
  assert.deepEqual(engine.getDisplayOrder(), order);
  send("pointerup", 30, [], "mouse", -42);
  engine.pause();
  advance(450);
  assert.equal(assembled.size, 7);
  assert.equal(positions.length, 0);
  engine.destroy();
});

test("L6 ordered cycles retain every slot and land in sequence despite reserve", () => {
  const { engine, advance, assembled, fragments, send } =
    fixture(true, { orderedCycle: true, seed: 17 }, 2, 5);
  const original = ["0", "1", "2", "3", "4"];
  advance(90);
  assert.equal(fragments.size, 5);
  const arrivals = [];
  for (let frame = 0; frame < 235; frame++) {
    advance(1);
    assert.deepEqual(engine.getDisplayOrder(), original);
    for (const id of assembled.values())
      if (!arrivals.includes(id)) arrivals.push(id);
  }
  assert.deepEqual(arrivals, [0, 1, 2, 3, 4]);
  advance(180);
  engine.pause();
  send("pointerdown", 28);
  send("pointermove", 268);
  send("pointerup", 268);
  advance(450);
  assert.equal(assembled.size, 5);
  assert.deepEqual(engine.getDisplayOrder(), original);
  engine.play();
  advance(670);
  assert.deepEqual(engine.getDisplayOrder(), original);
  engine.destroy();
});

function highDensity(settings = {}) {
  let display;
  const f = fixture(true, settings, 0, 8, {
    prepare() {
      globalThis.devicePixelRatio = 2;
    },
    append(canvas) {
      display = canvas;
    },
  });
  return { ...f, display };
}
test("W17 HD buffer stays fixed through ordinary load, blast and return", () => {
  const { engine, advance, display } = highDensity();
  advance(6);
  assert.equal(display.width, 960);
  advance(300, 30);
  assert.equal(display.width, 960);
  assert.equal(engine.getPerformance().quality, "balanced");
  engine.destroy();
});
test("W17 HD emergency waits until the automatic swap and never resizes a grip", () => {
  const { engine, advance, display, send } = highDensity();
  advance(6);
  advance(99, 50);
  assert.equal(display.width, 960);
  advance(6, 50);
  assert.equal(display.width, 840);
  send("pointerdown", 28);
  advance(120, 50);
  assert.equal(display.width, 840);
  engine.destroy();
});
test("W17 quality alone cannot change automatic icon selection", () => {
  function order(adaptiveQuality) {
    const { engine, advance } = highDensity({
      performance: { adaptiveQuality },
    });
    advance(300, 30);
    const order = engine.getDisplayOrder();
    engine.destroy();
    return order;
  }
  assert.deepEqual(order(true), order(false));
});

test("W17 pausing cancels the pending resolution change before the swap", () => {
  const { engine, advance, display } = highDensity();
  advance(6);
  advance(99, 50);
  engine.pause();
  advance(10, 50);
  engine.play();
  advance(7, 50);
  assert.equal(display.width, 960);
  engine.destroy();
});
test("W17 a parked overload may reduce resolution once and preserve the stored order", () => {
  const { engine, advance, display } = highDensity();
  advance(6);
  const initial = engine.getDisplayOrder();
  advance(30, 100);
  assert.ok(engine.getPerformance().autoplaySuspended);
  assert.equal(display.width, 840);
  advance(35, 100);
  assert.equal(display.width, 840);
  assert.deepEqual(engine.getDisplayOrder(), initial);
  engine.destroy();
});

test("W21 destroy releases the backing store and preserves detached queries", () => {
  const { engine, canvas, removed, restore, advance } = recoveryScene();
  engine.pause();
  const { play, getState, getPerformance, isInteractive, destroy } = engine;
  const snapshot = getPerformance();
  assert.ok(canvas.width > 0);
  destroy();
  destroy();
  restore();
  play();
  advance(4);
  assert.equal(removed(), 1);
  assert.equal(canvas.width, 0);
  assert.equal(getState(), "paused");
  assert.equal(isInteractive(), true);
  assert.deepEqual(getPerformance(), snapshot);
  getPerformance().fps = -1;
  assert.deepEqual(getPerformance(), snapshot);
});

test("W21 failed mount releases the partially allocated surface", () => {
  let canvas;
  assert.throws(() => fixture(true, {}, 0, 4, {
    append(el) { canvas = el; },
    prepare() {
      globalThis.ResizeObserver = class {
        observe() { throw Error("failed observe"); }
        disconnect() {}
      };
    },
  }), /failed observe/);
  assert.equal(canvas.width, 0);
});

test("W21 destroy releases resources even if pointer release fails", () => {
  let canvas;
  const { send, engine } = fixture(true, {}, 0, 4, {
    append(el) { canvas = el; },
    prepare(root) {
      root.hasPointerCapture = () => true;
      root.releasePointerCapture = () => { throw Error("lost capture"); };
    },
  });
  send("pointerdown", 28);
  assert.throws(() => engine.destroy(), /lost capture/);
  assert.equal(canvas.width, 0);
  engine.destroy();
});

test("W21 retained handles and detached commands release every owned canvas", async () => {
  const { queryObjects } = await import("node:v8");
  class OwnedCanvas {}
  function mount() {
    return fixture(true, {}, 0, 4, {
      append(canvas) {
        Object.setPrototypeOf(canvas, OwnedCanvas.prototype);
      },
    }).engine;
  }

  const handles = Array.from({ length: 12 }, mount);
  const commands = handles.map(({ play }) => play);
  // Replace the test fixture's global mock DOM, which keeps its own handlers.
  fixture().engine.destroy();
  assert.equal(queryObjects(OwnedCanvas, { format: "count" }), 12);
  for (const handle of handles) handle.destroy();
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(queryObjects(OwnedCanvas, { format: "count" }), 0);
  for (const play of commands) play();
  for (const handle of handles) handle.destroy();
});

test("W21 lost, restored and destroyed sweeps close their own sheets once", () => {
  const prior = globalThis.OffscreenCanvas;
  const sheets = [];
  let lose, restore;
  try {
    globalThis.OffscreenCanvas = class {
      getContext() { return document.createElement("canvas").getContext("2d"); }
      transferToImageBitmap() {
        const bitmap = { calls: 0, close() { this.calls++; } };
        sheets.push(bitmap);
        return bitmap;
      }
    };
    const f = fixture(true, {}, 0, 12, {
      prepare(root) {
        for (const img of root.querySelectorAll("img:not([data-pm-reserve])"))
          img.ownerDocument = document;
        const make = document.createElement;
        document.createElement = () => {
          const el = make();
          el.getContext("2d").getImageData = () => ({ data: new Uint8ClampedArray(80 * 80 * 4).fill(255) });
          el.addEventListener = (name, fn) => {
            if (name === "contextlost") lose = fn;
            if (name === "contextrestored") restore = fn;
          };
          return el;
        };
      },
    });
    function sweep() {
      f.send("pointerdown", 28);
      f.send("pointermove", 688);
      f.advance(5);
      f.send("pointerup", 688);
    }
    sweep();
    const before = sheets.length;
    assert.ok(before > 0);
    lose();
    assert.ok(sheets.every(s => s.calls === 1));
    restore();
    sweep();
    assert.ok(sheets.length > before);
    f.engine.destroy();
    f.engine.destroy();
    assert.ok(sheets.every(s => s.calls === 1));
  } finally {
    if (prior === undefined) delete globalThis.OffscreenCanvas;
    else globalThis.OffscreenCanvas = prior;
  }
});
