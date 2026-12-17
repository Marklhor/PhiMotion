# PhiMotion 0.1 · Engineering and acceptance record

PhiMotion author — Marklhor

[Requirements, design and FMEA tracking](requirements.en.md) · [ADR / SEC / INV / NFR-DOC](PhiMotion-registre.md)

[Français](engineering.fr.md) · [Home](../README.md)

[Alpha.6 · Rendering, recovery and qualification](qualification.en.md) · FP16, FP17, FC41, F81–F92

## Scope
Visitors can read skills before discovering that they can disperse and reassemble their fragments. Site PN splits 20 icons between one row and a reserve. The engine is independent of Vue and of the specific skills. The following contract includes targets still under evaluation.

## Functional decisions A to Y
|Ref.|Business rule or acceptance criterion|
|---|---|
|A2, B1|A tap animates or reverses one icon after 250 ms. Tapping the cloud sends a wave. See the [gesture guide](icon-pool.md#gestures-and-free-play).|
|C1, D1|Hold for 500 ms to reverse over 3 s. Release honours the latest playback command. Remain at zero while held.|
|E1, F1|After a swipe, brake for up to 550 ms and return according to the extent of the burst.|
|G1|Re-entering A during its return reverses direction at the current progress.|
|H3|Other icons return during individual play. The 240 ms handover starts from the visible pose during automatic reassembly.|
|I1, J1|Double tap toggles pause. Only the first pointer controls play.|
|K3, T2|Tolerance is 4 px on the site and 10 px by default. Normal vertical scrolling wins before capture. In the cloud, dragMs protects the first 180 ms. Arm free play before the gesture.|
|L2, M3|Holding an icon restores the visible textures. Grabbing fragments sustains their orbit.|
|N3, P3|Sculpt suspended fragments and influence the upper area during capture.|
|O1|Revision E. Individual returns take 750 to 5,000 ms with continued ring rotation and in-place re-entry.|
|Q3, Y3|Resume 377 ms after the final return only when playback is allowed. Vue retains intent during internal navigation, never coordinates.|
|S2|Reverse the current cycle and restore original slots. The prototype interpolates slots with bounded history.|
|U1|Keyboard-accessible playback button while the engine is active.|
|V2|Three and five distinct icons trigger waves. In free play, eight passes within 5 s unlock a spiral. Thirteen within 8 s trigger the constellation. Cooldown lasts 21 s after a special level.|
|W1|Reverse from pause returns to pause unless explicitly overridden.|
|X1|No links in the play area. GitHub and LinkedIn icons have no links.|

## Domain and architecture
Active time excludes pauses. A slot is a position. An icon retains its identity when it moves between slots. A fragment samples its texture. Permuting indices preserves occupied slots per row.

* ADR-01 · DDD and hexagonal design. Motion owns progress and the unique target. Interaction translates gestures into intent. Choreography evaluates phases. The browser controller still coordinates the latter two logical boundaries. The numerical core runs without a browser.
* ADR-02 · Lightweight ECS and data-oriented storage. An index identifies each rendered element. Float64 arrays hold rates and progress. Float32 arrays store temporary displacements. Each icon has 25 fragments. Profile vertex allocation and depth before extending this layout.
* ADR-03 · Public facade, rendering strategy, Vue adapter, state callback and explicit transitions. Avoid singletons, per-fragment event buses, microservices and per-pixel classes. A full WebGL adapter remains experimental.
* ADR-04 · 1,200 px is a layout boundary. Use container geometry and the active pointer for the scene. The course site informed the grid, accents and buttons. Studio, generated web documentation, API reference and handbooks belong to phase two.
* ADR-05 · MPL-2.0 supersedes Apache-2.0 to keep distributed changes to covered files under MPL. Separate host files can retain their own license. Before distribution inform visitors where to obtain the exact corresponding source including its license. Brand artwork reserved. No third-party logos in the engine package.

## Mathematics and visual design
Divergence is π(3 − √5) radians. Interpolation uses 3t² − 2t³. Radius decreases during ascent. Slots are measured after decoding. Rows rebuild bottom-up with cumulative offsets 0, 1, 2, 4 and 7 divided by 13. Seeded offsets vary the fragments. Color weights are 8, 5, 5, 3, 2, 1 and 1. Faces use orthographic projection and winding-based culling. Highlights and bevels are simulated. Perspective, satin lighting and refined transitions remain visual targets.

## API and settings
Call `createPhiMotion(root, settings, onState)` with 1–64 decoded local images. Position the container and make the surface transparent to pointer events. Retain the images in the accessibility tree. Available methods are `play()`, `pause()`, `stop()`, `reverse()`, `release()`, `getState()`, `getDisplayOrder()`, `getPerformance()`, `setInteractive(boolean)`, `isInteractive()`, `setFreePlay(boolean)` and `destroy()`. The callback receives intent and a technical suspension flag. Destroy on unmount. MarklhorTheme and MarklhorPreset are immutable exports. Pass overrides per instance. getDisplayOrder() returns a copy of the src attributes in display order. Only setInteractive and setFreePlay switch modes live. Other settings require a new instance. Settings and performance accept plain objects from the same JavaScript realm or null-prototype records. The callback must be a function. Invalid keys or record types raise TypeError and invalid numeric bounds raise RangeError. Decode visible images and check Canvas support before mounting. The optional reserve is bounded by the host. The host applies reduced-motion preferences and keeps images visible in pm-lost mode.

## FMEA and privacy
|Failure|Effect|Control and expected evidence|
|---|---|---|
|Decode failure|Unreadable content|Retain native images until initialization. Test missing images.|
|Two contacts|Multiple targets|Check active pointer and test loss of capture on device.|
|Unstable cadence|Interrupted input|Five detail levels keep gestures available. See [frame timing](icon-pool.md).|
|Repeated navigation|Resource leak|Cancel timers, frames, observers and events. Profile memory after 100 transitions.|
|Invalid settings|Inconsistent calculations|Check bounds and colors. Reject unknown keys before allocating surfaces.|

No telemetry, persistent gestures, runtime dependencies, dynamic code evaluation or engine network requests. The host controls assets and its security policy. This design review does not certify security.

## Acceptance
UC-018. A returns at 42% and B moves forward. Re-entering A sends B into reverse and makes A the sole forward target. A fully restored icon starts at zero. Browser cancellation releases the target and completes the return. Check progress at handover and the following frame.

Node tests cover A-B-A, settings, repeatability, time windows and hysteresis. Site Chrome checks cover geometry at seven widths, navigation, taps and reduced motion. See [measurements and limitations](results.md). Physical gestures, permutation continuity, advanced effects, sustained load and equivalent alternative controls remain to qualify.

## Design references
Course materials on aggregates, ubiquitous language, ports, test-first development, requirements and behavioral UML. Architecture chapters 11–13, 20 and 21. [License](https://www.mozilla.org/MPL/2.0/) · [JavaScript distribution](https://www.mozilla.org/en-US/MPL/2.0/FAQ/#minified-js).

## MarklhorPreset

[MarklhorPreset & PerformanceDefaults](../src/domain.js) · [Requirements, design and FMEA tracking](requirements.en.md)

## Alpha.2 · Integration contract

Each instance owns clocks, progress buffers, pool and observers. A WeakSet tracks claimed start events without retaining strong references. The controller resolves the visible layout at interruption. Rendering consumes elapsed time once. Explosion and stretch formulas are unchanged.

Explicit performance fields override suspendFps and resumeFps. The former sets the warning threshold. The latter sets absolute recovery when hysteresisFps is absent. Individual bounds and the effective pair are validated. Seed selection is captured at creation. coastMs controls braking while the 550 ms reference preserves gesture amplitude.

A failed mount cleans up before propagating the error. A throwing onState callback is disabled for that instance and reported through reportError or the console. The host owns decoding, reserve limits, HTML fallback and motion preferences. Remount when changing the source of a reused image node.

## Alpha.3 · Transport and independent progress

Rendering supplies fitted slots, visible cells and fragment centres. Cloud stores previous positions per grip. Segments are clipped against each slot and then its visible 5 × 5 cells expanded by fragment radius. This geometric approximation falls back to the image box when the profile is unavailable. It requires neither physics nor per-frame pixel reads.

The controller allows one or two active targets. Brief crossings follow contact order. A gap under 96 ms between orbiting fragments avoids repeated starts. A new contact may replace a departed target. Independent returns do not count towards the cap. The background clock freezes during capture while contacted origins advance. Release uses normal braking. Settings are validated and frozen per instance. Only visibleCells is supported. Generic engines retain the previous behaviour unless explicitly enabled.

## Alpha.4 · Cell ownership

Cloud associates a Uint32 mask with each texture, using 25 bits. Each key is 25 × texture index + cell index. A local map stores the pose and elapsed return time. A new grip replaces only the corresponding entries. Free fragments retain their motion formulas. With a nonzero mask the assembled pass draws runs of landed cells.

Return follows the live destination computed by the renderer over 82 to 100% of throwMs according to orbital rank. Re-grabbing cancels the previous return of that piece. Automatic playback cannot swap an occupied texture. Explicit reset and teardown take precedence.

## Alpha.5 · FP14 and FP15

At release Cloud measures distance d to the current pose and canvas diagonal D in CSS pixels. Nominal duration is 987 + 3194 × min(1, d/D)^0.75 ms. A sine of the piece index times the golden angle varies this by up to 5% before clamping. The first 233 ms and last 377 ms ramp speed around a constant progress rate. Damped input supplies momentum. Lateral curvature and residual rotation vary by piece. The destination follows the live scene including suspended poses.

A maintained pointer tests distance to the segment since the last frame. A new press tests only the current position. Each capture fixes membership by distance up to grabCount or touchGrabCount. Vertical panning under pan-y releases reserved cells back to their path. Masks and clocks are local. With fragmentReturn disabled, alpha.4 throwMs rules still apply. Enabling fragmentReturn alone does not trigger icon impacts.
