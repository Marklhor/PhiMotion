// SPDX-License-Identifier: MPL-2.0
import test from "node:test";
import assert from "node:assert/strict";
import { createPhiMotion } from "../src/index.js";

function fixture(
  interactive = true,
  settings = {},
  reserveCount = 0,
  count = 4,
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
    append: noop,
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
  const engine = createPhiMotion(root, {
    tolerancePx: 4,
    interactive,
    ...settings,
  });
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
  assert.equal(fragments.size, 0);
  assert.equal(engine.getState(), "paused");
  engine.setInteractive(true);
  send("pointerdown", 28);
  send("pointermove", 208);
  engine.setInteractive(false);
  send("pointerup", 208);
  advance(12);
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
    "paused free play settles untouched fragments after partial sweeps at frame " +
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
  assert.equal(assembled.size, 4);
  assert.equal(fragments.size, 0);
  assert.equal(engine.getState(), "paused");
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
