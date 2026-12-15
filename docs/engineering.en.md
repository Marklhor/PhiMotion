# PhiMotion 0.1 · Engineering and acceptance record
[Français](engineering.fr.md) · [Home](../README.md)

## Scope
Visitors can read skills before discovering that they can disperse and reassemble their fragments. The Site PN scene has 16 icons. The engine is independent of Vue and of the specific skills. The following contract includes targets still under evaluation.

## Functional decisions A to Y
|Ref.|Business rule or acceptance criterion|
|---|---|
|A2, B1|Freeze on contact. After 250 ms without a second tap, restore and stay stopped.|
|C1, D1|Hold for 500 ms to reverse over 3 s. Release resumes prior playback. Remain at zero while held.|
|E1, F1|Leaving a slot, crossing a gap or lifting the finger starts a 5 s return.|
|G1|Re-entering A during its return reverses direction at the current progress.|
|H3|Other icons return during individual play. The handover during automatic reassembly still needs smoothing.|
|I1, J1|Double tap toggles pause. Only the first pointer controls play.|
|K3, T2|10 px tolerance and 180 ms target delay. Browsers can claim scrolling at contact. Arm free movement with the cube button before dragging. Otherwise vertical scrolling takes priority.|
|L2, M3|A held icon evaporates into a faint vortex. Its slot remains interactive.|
|N3, P3|Sculpt suspended fragments and influence the upper area during capture.|
|O1|Each return takes 5 s regardless of remaining distance.|
|Q3, Y3|Resume after 21 s of inactivity only when playback is allowed. Vue retains intent during internal navigation, never coordinates.|
|S2|Reverse the current cycle and restore original slots. The prototype interpolates slots with bounded history.|
|U1|Keyboard-accessible playback button while the engine is active.|
|V2|Three and five distinct icons trigger waves. Eight within 5 s unlock a spiral. Thirteen within 8 s trigger the constellation. Cooldown lasts 21 s after a special level.|
|W1|Reverse from pause returns to pause on release.|
|X1|No links in the play area. Remove GitHub and retain LinkedIn as a separate control.|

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
Call `createPhiMotion(root, settings, onState)` with 1–64 decoded local images. Position the container and make the surface transparent to pointer events. Retain the images in the accessibility tree. Available methods are `play()`, `pause()`, `stop()`, `reverse()`, `release()`, `getState()` and `destroy()`. The callback receives intent and a technical suspension flag. Destroy on unmount. MarklhorTheme and MarklhorPreset are immutable exports. Pass overrides per instance. Live editing and import/export are pending.

## FMEA and privacy
|Failure|Effect|Control and expected evidence|
|---|---|---|
|Decode failure|Unreadable content|Retain native images until initialization. Test missing images.|
|Two contacts|Multiple targets|Check active pointer and test loss of capture on device.|
|Unstable cadence|Repeated restarts|Suspend below 50 FPS for 2 s or below 30 for 500 ms. Retry after 5, 8, 13, 21, 34 and 55 s. Require 55 FPS for 5 s before resuming.|
|Repeated navigation|Resource leak|Cancel timers, frames, observers and events. Profile memory after 100 transitions.|
|Invalid settings|Inconsistent calculations|Check bounds and colors. Reject unknown keys before allocating surfaces.|

No telemetry, persistent gestures, runtime dependencies, dynamic code evaluation or engine network requests. The host controls assets and its security policy. This design review does not certify security.

## Acceptance
UC-018. A returns at 42% and B moves forward. Re-entering A sends B into reverse and makes A the sole forward target. A fully restored icon starts at zero. Browser cancellation releases the target and completes the return. Check progress at handover and the following frame.

Node tests cover A-B-A, settings, repeatability, time windows and hysteresis. Site Chrome checks cover geometry at seven widths, navigation, taps and reduced motion. See [measurements and limitations](results.md). Physical gestures, permutation continuity, advanced effects, sustained load and equivalent alternative controls remain to qualify.

## Design references
Course materials on aggregates, ubiquitous language, ports, test-first development, requirements and behavioral UML. Architecture chapters 11–13, 20 and 21. [License](https://www.mozilla.org/MPL/2.0/) · [JavaScript distribution](https://www.mozilla.org/en-US/MPL/2.0/FAQ/#minified-js).

## MarklhorPreset

|Option|Default / Défaut|Min|Max|
|---|---:|---:|---:|
|durationMs|2584|50|120000|
|returnMs|5000|50|120000|
|reverseMs|3000|50|120000|
|idleMs|21000|50|120000|
|holdMs|500|50|120000|
|doubleMs|250|50|120000|
|dragMs|180|50|120000|
|tolerancePx|10|1|50|
|targetX|6/7|0|1|
|targetY|0.08|0|1|
|spread|1|.1|2|
|bevel|0.08|0|.2|
|seed|42|0|1000000|
|suspendFps|50|31|59|
|resumeFps|55|32|60|

`dragMs < holdMs` · `suspendFps < resumeFps` · `theme = [#e98232, #8dbcf4, #b19be8, #ffab65, #afca91, #e5e8ef, #1c2029]`
