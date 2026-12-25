# PhiMotion

Local release candidate with electric impacts and scroll surfaces. The historical RC.1 remains available at tag `v0.1.0-rc.1`.

PhiMotion author — Marklhor

**0.1.0-rc.2** · [Français](README.fr.md) · [MPL-2.0](LICENSE)

PhiMotion splits an icon into 25 cubes and brings them back into place. Sweep across a row, catch fragments in flight or revisit an icon as it reassembles. The engine draws 3D geometry with Canvas 2D using native JavaScript and no runtime dependencies.

This release candidate preserves W26 rendering based on reference E. The distribution includes 14 modules, both guides, the licence and npm metadata. The complete project also includes tests, documentation and the baseline electric scene in `examples/contact-charge`. Keep that scene and its dependencies at the same commit.

During migration, retain existing settings and let the engine compute density. Automatic mode draws directly when density is unknown or cache capacity is exceeded. Verify checksums after copying files and destroy each instance when unmounting its scene.

With `orderedCycle: true`, images retain their slots and finish in DOM order. The reserve is ignored. Shuffling remains the default.

[Alpha.8 · Distribution](docs/distribution.en.md)

[Alpha.7 · Grip, pause and resume](docs/continuity.en.md)

[Alpha.6 · Rendering, recovery and qualification](docs/qualification.en.md)

## Try it in a web page

Place the `src` directory next to the page, supply two local images and serve the directory over HTTP. Add the CSS to your stylesheet. The button supports keyboard playback control.

```html
<div class="skills">
  <img src="./a.svg" alt="First tool" width="56" height="56">
  <img src="./b.svg" alt="Second tool" width="56" height="56">
</div>
<button type="button" id="toggle" hidden>Pause</button>
<script type="module" src="./demo.js"></script>
```

```css
.skills { position: relative; display: flex; gap: 12px; touch-action: pan-y pinch-zoom; }
.skills.pm-active:not(.pm-lost) img { opacity: 0; }
```

`demo.js`

```js
import { createPhiMotion } from "./src/index.js";

const root = document.querySelector(".skills");
const toggle = document.querySelector("#toggle");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
if (!reduced.matches) {
  await Promise.all([...root.querySelectorAll("img")].map(img => img.decode()));
  if (!reduced.matches) {
    const engine = createPhiMotion(root, { interactive: true }, state => {
      toggle.textContent = state === "playing" ? "Pause" : "Play";
    });
    toggle.hidden = false;
    toggle.onclick = () => engine.getState() === "playing" ? engine.pause() : engine.play();
    reduced.addEventListener("change", () => {
      engine.destroy();
      toggle.hidden = true;
      toggle.onclick = null;
    }, { once: true });
  }
}
```

Replace the alt text with the actual image names. The example returns to static images when the preference changes. Reload to re-enable motion. In an application call `destroy()` on unmount.

## Integration

- Use one container per instance and 1–64 visible decoded images. The host limits the reserve marked with `data-pm-reserve`.
- Pass plain settings objects from the same JavaScript realm or null-prototype records. Playback starts immediately unless delayed by `autoplayDelayMs`.
- Double tap toggles playback. Pause still permits local play. `setInteractive(false)` disables gestures. `stop()` reassembles the images.

- Holding restores the visible textures in 3 s. Disabling input preserves paused neighbours. A single image remains interactive without automatic swapping.

## Row lifetime

Call `engine.destroy()` when unmounting a row. Disposal is final and safe to repeat. It stops the loop, cancels timers, disconnects observers and releases this instance’s surfaces and sweep sheets. The host retains ownership of its root and HTML images. Their accessibility labels are restored.

After disposal, commands have no effect, even when saved separately. `getDisplayOrder()` returns `undefined`. `getState()`, `isInteractive()` and `getPerformance()` report the last values before disposal. Performance queries return fresh copies. Create a new instance to restart. The browser controls when graphics memory becomes available again.

## Cloud contact

Pass `cloudInteraction: { enabled: true }` at creation to let held cubes trigger icons during playback and free play. Ordinary pause protects the row. Extend the hit area above the row using an absolutely positioned `.pm-active.pm-cloud::before` matching the cloud height.

Carry cubes back across their own icon to scatter the available pieces. Held cells stay transparent until their pieces return. In ordinary pause, releasing restores the suspended pose.

## In the full repository

Run `node --test` with Node.js 22 or 26. Engine tests need no dependency installation. Local measurements do not guarantee frame rates on phones.

[Design and API](docs/engineering.en.md) · [Requirements](docs/requirements.en.md) · [UML](docs/PhiMotion-gestures.puml) · [Results](docs/results.md) · [Roadmap](docs/roadmap.md)

[Changes](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Brand assets](TRADEMARKS.md)

Enable `fragmentReturn: { enabled: true }` for a 987–4,181 ms flight. Press a returning piece or hold on its path above the icons. When vertical scrolling is available, confirm by dragging sideways or holding. Other pieces continue home.

Icon cache settings and SVG fallback are documented in the [W26 contract](docs/requirements.en.md).

## W27 · Performance

```js
import { createPerformanceController } from "phimotion/performance";

const controller = createPerformanceController({
  performance: { adaptiveResolution: true },
  budget: { maxPixelRatio: 2, maxPixels: 2400000, maxTextureBytes: 16777216 }
});
const initial = controller.measure(640, 280, 2, 2);
controller.sample(16.7);
controller.setInteraction(true);
controller.setInteraction(false);
if (controller.commitResolution("transition")) {
  const { width, height } = controller.getSnapshot();
  // Apply dimensions to the backing store at the safe boundary.
}
controller.resetMeasurements();
controller.dispose();
```

The optional entry reuses the W17 policy. Direct source users can import `./src/performance.js`. The defaults shown above are upper bounds. Pass positive CSS dimensions, pixel density (default 1) and the integer number of identical surfaces (default 1) to measure. Pixel limits apply per surface, byte limits to combined raw RGBA storage. Each axis is capped at 4096 px. No Canvas is allocated. GPU overhead, temporary copies and differently sized textures are outside this model.

Call sample once per active frame with elapsed milliseconds. Mark grips with setInteraction. The host chooses a safe transition ("transition" or "parked") to commit a step. Read the plan after measurement or a step. The resolution field is the cap, effectivePixelRatio is the planned ratio and estimatedBytes the theoretical cost. Reset measurements on pause or visibility changes. Profiles persist. Disposal is idempotent and subsequent calls to other methods throw. This module owns no frame loop, scene coordination or physics.

## W28 · Two surfaces and a safe boundary

Pass a fresh W27 controller to the reference contact scene via the renderController option of mountScene. The scene owns and disposes it. Without this option it retains the historical density of 2. The controller measures the canvas and texture using measurePair(width, height, textureWidth, textureHeight, dpr). The budget covers both rounded RGBA surfaces. The controller allocates no rendering buffers.

getRendering() reports dimensions and theoretical cost. setPixelRatio(dpr) requests a density subject to controller caps. null restores screen density. A grip defers the request until release. CSS reflow preserves topology, maps relative positions and recalculates bounds and routes. A geometry change can alter subsequent collisions. No global coordination or experimental electrical pacing is included.

## Optional surfaces · M9–M16

Import this entry only for independent, non-nested HTML cards. The image API is unchanged. An array of cards shares one canvas. Call destroy() before replacing the cards. The engine does not capture gestures.

```js
import { createSurfaceMotion } from "phimotion/surfaces";
const scene = createSurfaceMotion(document.querySelectorAll("article"), {
  attraction: "line", bandRatio: 0.18, spread: 49, maxActive: 280,
});
// scene.pause(), scene.play(), scene.status(), scene.destroy()
```

Use `attraction: "point"` with `targetX: 0.75` to aim at three quarters of the viewport width. Native scrolling drives the scene and the original HTML returns at rest. See [options](docs/requirements.en.md) and open the [browser test](tests/surfaces.html) through a local HTTP server to check both modes.

Open the [interactive demo](examples/surface-motion/index.html) via a local server to compare attractions. Use `scene.configure(options)` to replace settings while scrolling. Omitted options return to their defaults.
