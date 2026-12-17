# PhiMotion 0.1.0-alpha.6 · Qualification record

PhiMotion author — Marklhor · 17 December 2026 · Local development build

[Français](qualification.fr.md) · [Requirements](requirements.en.md) · [Constraints](PhiMotion-constraints.en.md) · [FMEA and roadmap](roadmap.md) · [Architecture](engineering.en.md) · [Earlier results](results.md)

## Rendering decision

Option E is approved for automatic reconstruction. Users should see the returning cubes emerge from below and recognise the colours before the icon is whole. The outgoing burst, stretch and vanishing point remain unchanged. Manual returns keep their path. Each of the 25 cells retains its texture identity.

Local progress p runs from 0 to 1 after the row delay. With u = 1 − p, applied opacity is 1 − u². It reaches 43.75% at one quarter, 75% halfway and 100% on arrival. SVG transparency still applies. Base vertical displacement is u × min(h, max(0, H − y − 0.18h)), where h is fitted icon height, H is scene height and y is the final cell centre. The bounce and top row arc follow. This margin keeps emerging faces visible at the tested sizes without enlarging the canvas.

A per-fragment margin turned a sweep into a grab, reaching two of four targets at frame 210. A shared margin restores all four. Individual timing offsets remain. These constants are internal. No public reconstruction option was added.

## Architecture and ownership

| Boundary | Responsibility | Check |
|---|---|---|
| [Domain](../src/domain.js) | Progression, ranks and settings. The vocabulary distinguishes slots, fragments, grips and returns. | [Rules](../tests/domain.test.js) |
| [Cloud](../src/cloud.js) | Identities, ownership masks and arrays of centres and radii. Draw each captured cell once. | [Grabs](../tests/cloud.test.js) |
| [Orchestration](../src/index.js) | Each instance owns observers, clocks, gestures, playback state and resources. | [Input and failures](../tests/input.test.js) |
| [Canvas 2D](../src/render.js) | Project faces and prepare textures on demand. | [Geometry](../tests/geometry.test.js) |
| PN host | Load images, label skills, handle controls, reduced motion and navigation. | Q06 in JavaScript and Vue |

DDD defines the vocabulary. Hexagonal design informs the host boundary. The orchestrator still depends on the DOM. Data arrays and per-cell processing draw on data-oriented design and lightweight ECS principles. The engine loads neither Vue nor an ECS framework.

### Playback and lifecycle

Call `createPhiMotion` after image decoding and handle mount errors. Keep images readable until the first successful paint. Hosts can use `.pm-active:not(.pm-lost)` to hide them. During fallback PN hides controls while preserving layout. Mount errors unwind acquired resources and propagate to the host. A drawing exception after mount parks that instance.

`play()`, `pause()`, `stop()`, `reverse()` and `release()` control playback. `setInteractive(boolean)` governs pointer response. `setFreePlay(boolean)` selects free play. `getState()`, `getDisplayOrder()`, `isInteractive()` and `getPerformance()` expose state. Playback intent is independent of renderer availability. Loss cancels the grip and assembles the visible layout. Eligible restoration respects playback intent without promising exact in-flight coordinates. Call `destroy()` on unmount.

[UML 2 · Recovery sequence](recovery.en.puml) · [UML 2 · Renderer states](renderer.en.puml) · [Gestures](PhiMotion-gestures.puml)

### Resources and security

Each scene uses a WeakMap keyed by image element. An 80 × 80 raster supports palette analysis and grows to 160 × 160 for the first crop. A separate face sheet may exist. A changed `currentSrc || src` invalidates the profile and sheet. Raw RGBA storage for one 160 × 160 raster is 100 KiB, excluding copies, sheets and browser overhead. Fallback and disposal drop cache references.

Prefer controlled local SVGs. Bound the reserve and validate host options. On pixel-read `SecurityError`, the engine skips palette extraction. Browser canvas restrictions still apply. Q06 checks functional independence within the shared page security context. See [security policy](../SECURITY.md), [MPL-2.0](../LICENSE) and [reserved rights for the logo and visual identity](../TRADEMARKS.md). Third-party assets retain their own terms.

## Traceability matrix

These rows extend risks F01 to F80. The roadmap details effects and controls. Earlier scores remain separate. Field frequencies for new risks are unknown.

| Risk | Function | Control | Check | Batch |
|---|---|---|---|---|
| F81 | FP16 · FC41 | Activate after success. Test missing context and first paint failure | [input](../tests/input.test.js) | J7 |
| F82 | FP16 · FC41 | Crop the raster. Count nine-argument SVG calls on the main canvas | [geometry](../tests/geometry.test.js) | J8 |
| F83 | FP16 · FC41 | Compare the resolved source, refresh the profile and invalidate the sheet | [geometry](../tests/geometry.test.js) | J7 |
| F84 | FP16 · FC41 | Reuse a surface per image per scene. Count allocations and images separately | [geometry](../tests/geometry.test.js) | J8 |
| F85 | FP16 · FC41 | Release the gesture, restore labels, check SVG visibility and pause | [input](../tests/input.test.js) | J9 |
| F86 | FP16 · FC41 | After mount, park the failed renderer and test for retries | [input](../tests/input.test.js) | J7 |
| F87 | FP16 · FC41 | Test both sides of the 30 s window and sustained fallback | [input](../tests/input.test.js) | J7 |
| F88 | FP16 · FC41 | Check Q06 both ways, including after remount | PN · `check-motion-isolation.mjs` | J9 |
| F89 | FP17 · FC41 | Check midpoint opacity and compare matching frames | [geometry](../tests/geometry.test.js) | J9.2 |
| F90 | FP17 · FC41 | Bound travel and inspect the bottom pixel row | [geometry](../tests/geometry.test.js) | J9.3 |
| F91 | FP17 · FC41 | Use a shared margin. Check four targets at frames 100 and 210 | [input](../tests/input.test.js) | J9.5 |
| F92 | FP17 · FC41 | Compare departures and sweeps at two densities. Track long stalls separately | [geometry](../tests/geometry.test.js) | J9.5 |

## Evidence and limits

| Batch | Result and scope |
|---|---|
| J7–J8 | Direct SVG cropping correlated with losses on Intel Iris Xe. Raster comparison recorded zero nine-argument SVG crops on the main canvas. A driver contribution remains possible. |
| J9 | Before E, headless Windows. Chrome 159 for 60 min, Edge 159 and Firefox 162 for 15 min each. No detected loss. Canvas acceleration verified on Chrome and Edge. No white page in 325 samples over 90 s, maximum gap 321 ms. A brief or window-level flash remains possible. |
| J9 · Q06 | Before E, 1,151 checks over 20 min with software rendering, five minutes per direction and host type. PN received 334 playing and 337 paused free-play sweeps, 100 resizes and 100 theme switches. Injected losses exercise fallback. |
| J9.1–J9.3 | Eight-icon fixture at 16 ms steps. An increase of 300 opaque pixel equivalents took 144 ms versus 464 ms. Over frames 162–229, frames with any bottom-row pixel above 32/255 alpha fell from 30 to 0. Fixture-specific measurement. |
| J9.4 | After E, accelerated Chrome 159, 4 × 45 s playing, paused, paused, playing. About 60 callbacks per second in both states. Maximum 18.4 ms playing and 17.4 ms paused. No interval above 100 ms. Callback rate does not guarantee frame presentation. |
| J9.5 | After E, 22,000 identical translations and 36 matching screenshot pairs during departure and manual play. Seven whole icons after mouse and simulated touch recapture. Short Q06 and 100 route changes passed. 168 engine and 128 host tests before J10. Long endurance predates E. |
| FC08 | Final PN module 46,377 bytes, 18,552 with Node gzipSync, up 22 bytes. Above the 15,000 target and below the 20,000 review threshold. Images and Vue excluded. |

### Repeatable checks

1. Run `npm test` in the engine. In a PN copy with its dependencies and the matching four modules, run `npm test`, `npm run build -- --outDir dist-phimotion` and `npm run test:motion`. Host scripts live in PN. The synthetic test waits two frames after mounting before measuring slots.
2. Freeze A, play B, compare A’s pixels and labels, then reverse roles. Repeat with native and Vue hosts. Include simulated loss, teardown and remount. Q06 applies to every change.
3. Fix the seed, clock, textures and dimensions. Replay departure and sweep at pixel ratios 1 and 2. Inspect the bottom row during return, then final pose and recapture. For cadence, compare two active and two paused intervals on the same page.
4. Distinguish injected events from real losses. Record version, browser, acceleration, time, gestures, frame intervals and errors. Extended comparisons and captures are local observations outside the standard suite.

## Deferred monitoring

R-J9-01 stays on the watch list. Two post-start intervals exceeded 100 ms in minutes 51 and 58, peaking at 800 ms. No associated context loss. Cause unknown. On recurrence, retain hardware conditions and timing before considering LOD changes. No further investigation in J10.

Physical Chrome Android, Samsung Internet and Safari iOS, Safari macOS and a visible desktop window remain to be checked. Verify reduced motion, native scrolling and SVG readability even without restoration events. The expanded pool, Studio and physical collisions remain deferred. Qualification excludes J11 distribution archives.
