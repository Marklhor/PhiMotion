# PhiMotion · Functional requirements, technical design and FMEA tracking

PhiMotion author — Marklhor

[Français](requirements.fr.md) · [A–Y decisions](engineering.en.md) · [43 constraints and settings](PhiMotion-constraints.en.md) · [Decisions and invariants](PhiMotion-registre.md) · [Initial FMEA](PhiMotion-review.en.md) · [UML 2](PhiMotion-gestures.puml)

[Alpha.6 · Rendering, recovery and qualification](qualification.en.md)

## Functional and technical scope for 16 December 2026

Play should let visitors recognise the effect of a gesture immediately and change it mid-flight. FP numbers provide traceability for this synthesis. Approved decisions take precedence over suggestions. Both review appendices record the pre-fix observations.

| Service | Technical response and acceptance condition | Risks |
|---|---|---|
| FP01 Read skills | One mobile row, local images and alternatives. Read without Canvas and with reduced motion. | F12–14, F45 |
| FP02 Discover motion | Wait for entrance completion and another 3 s on first launch. Show the incoming texture after the midpoint and commit the draw once when retaining that layout. | F04–05, Q02 |
| FP03 Play at any speed | Trace each segment in either direction, including outside starts. One directly controlled icon, multiple returns. No speed threshold. | F01–02 |
| FP04 Rejoin a movement | Re-enter A at current progress. Coast up to 550 ms then return individually over 0.75 to 5 s according to displacement. Each texture cell stays home or travels with its cube. No full logo under the fragments on re-entry. | F02, F05, F38–39 |
| FP05 Choose the target | A single click acts locally. A nearby second click on the same slot within 250 ms toggles playback. Leaving commits the first click. | F01, F03, F42 |
| FP06 Discover rewards | Repeat contacts on a short row. Distinguish levels visually and check cooldown after stopping. | F10–11, F41 |
| FP07 Sculpt a cloud | Passing repels fragments. A grab transports fragments alone by default. FP12 defines optional contacts. A stationary grip keeps the orbit, breathing and individual rotations alive. The trail contracts at rest and release carries momentum. | F06–09, F37, F43–44 |
| FP08 Retain control | Pause, play on D, recover the pose of A and B. Holding an icon reverses over 3 s and release honours the latest command. | F03, F28–30, F40, Q06 |
| FP09 Reset | Hold playback for 650 ms or use Home. All icons should be whole and playback stopped. | F13–14 |
| FP10 Replay smoothly | During playback resume 377 ms after the final return, preserving the layout. Preserve pause across navigation. | F04, F15, F36, F41, F45, Q01 |
| FP11 Scatter and stretch fragments | Local burst followed by progressive attraction. Earlier releases arrive first. No idle centre. Hold a hover or stop a drag for the ring. Stationary press rewinds. | F19–27, F31–35 |
| FP12 Trigger indirect bursts | A captured fragment crossing a visible cell triggers progressive breakup and individual return. Respect mode and visible identity. | F47–56, Q06 |
| FP13 Rebuild an incomplete icon | Available cells return independently. Held or returning cells stay vacant until the corresponding pieces arrive. | F57–66, Q06 |
| FP14 Return fragments | Inertial departure, curved flight and braking at the current cell. | F67–68, F72–73, F76, F80 |
| FP15 Intercept fragments | Precise capture on contact or when crossing a maintained press in the cloud. | F69–71, F74–75, F77–79, Q06 |
| FP16 Keep icons readable | FC41. Paint successfully before hiding originals. SVG fallback, bounded recovery and retained playback intent. | F81–88, Q06 |
| FP17 Follow the automatic return | FC06, FC07, FC41. Option E. Apply 75% opacity halfway and a shared 18% height margin. Preserve FP11 and manual return. | F89–92 |
| FP18 [Alpha.7 · Grip, pause and resume](continuity.en.md) | FC42. Keep the layout stable and let free cubes return during a grip. Isolate paused gestures. | F93–114, Q06 |
| FP19 [Distribution](distribution.en.md) | FC43. Identify, integrate and verify a release offline. | F115–128 |

## Gravity field

Visible tiles near contact lead. Travel phase controls the same curve both ways. Final ring rotation is independent of the spiral. The optional visual setting increases only tile opacity. Direction is −1 or 1.

| Key | Default | Bounds |
|---|---|---|
| `gravityEnabled` | true | true / false |
| `gravityStrength` | 1 | 0–2 |
| `gravityFalloff` | 1.6 | 1–3 |
| `gravitySoftening` | 0.15 | 0.05–0.6 |
| `orbitalStrength` | 0.18 | 0–0.5 |
| `orbitalDirection` | 1 | −1 / 1 |
| `streamCurvature` | 0.65 | 0–1 |
| `streamLift` | 0.8 | 0–1 |
| `streamSpread` | 0.25 | 0–1 |
| `fragmentStaggerMs` | 220 | 0–500 |
| `absorptionRadius` | 0.08 | 0.02–0.25 |
| `gravityVisualEffect` | false | true / false |

## Additional per-instance settings

| Key | Default | Inclusive bounds |
|---|---|---|
| `dragRate` | 0.65 | 0.1–2 |
| `coastMs` | 550 | 50–3000 |
| `minReturnMs` | 750 | 50–120000 |
| `tapRiseMs` | 1400 | 180–5000 |
| `rewardCooldownMs` | 21000 | 0–120000 |
| `repelRadius` | 48 | 8–180 |
| `touchRepelRadius` | 64 | 8–180 |
| `grabCount` | 21 | 1–25 |
| `touchGrabCount` | 13 | 1–25 |
| `inertia` | 1 | 0–2 |
| `spinScale` | 1 | 0–2 |
| `rewardStrength` | 1 | 0–1 |

Durations use ms, radii use CSS pixels, fragment counts are integers and other settings are dimensionless. Coasting is also capped at one third of returnMs. There are 51 top-level settings including performance with 14 keys. Explicit minReturnMs above returnMs is rejected. An omitted minimum is capped at returnMs. Effective fragmentStaggerMs is limited to 14% of durationMs.

## Acceptance for batches B, C and D

- B · Once assembly completes, the 377 ms idle delay applies even when level 8 or 13 would have lasted longer. The default reward cooldown remains 21 s. Resolving a single or double click allows playback to continue. Confirmed grabs keep their background stable.
- C · In classic pause, local offsets return to zero after repulsion or release. A freed orbital rank can be reused without moving other ranks. Paths may cross.
- D · On capacity changes the Vue host reads a copy of displayed sources via getDisplayOrder(). Keep leading icons in order, then restore hidden icons before filling from the pool. Recreate an assembled scene while retaining playback intent and game mode. In-flight poses do not transfer between capacities. Disabling gestures preserves the permutation.

## Contract and quality

Pure domain rules use typed arrays for fragment data. The controller adapts browser events and orchestrates Canvas rendering. Vue owns content, loading and page preference. The hybrid design uses DDD, hexagonal and data-oriented principles with a lightweight ECS approach and no additional framework.

Use the FC matrix defaults at creation. The site sets tolerancePx to 4 and autoplayDelayMs to 3,000 on first start. Setting interactive to false disables gestures. An explicit seed also drives reserve selection. Omitting it keeps random variety. The 50 fps warning informs detail adaptation. Compare the gzip module against a 15 KB target and a 20 KB warning.

For each change identify the FP, FC and risk, write a reproducer and check both projects. Use English names with units, isolate instance state, validate inputs, release resources and update both languages. Preserve the [MPL 2.0 licence](../LICENSE) and separate reserved brand artwork from code. Ship corresponding source and verify digests after building. Load no runtime code from GitHub.

### Q06 · Instance isolation at every acceptance review

For each change, start two instances A and B with distinct settings. Pause A, interact with B, then destroy and recreate B during interaction. Check that A retains its pose, settings and controls. Swap roles and also check that the other instance keeps playing when running. Verify that gestures and events stay with their owning instance and that the destroyed instance no longer responds.

Run the scenario with two native engines and then with two Vue components using the real engine. Record the version, results and unexecuted cases in the acceptance report. Any interference blocks acceptance. Incomplete coverage leaves Q06 pending.

## FP04 · F18 trajectory invariant

After hover or drag ends, fragment progress stays continuous. Momentum dissipates without a forced destination. A brief crossing gets a local impulse. Once return starts, progress decreases until assembly. Return speed rises smoothly then falls to zero. No second impulse toward the vanishing point or home is allowed without explicit input. This applies to path progress independently of rotation and artistic scatter.

## Tracking and decisions

The [roadmap and residual FMEA](roadmap.md) tracks 65 functional risks and one reserved entry, seven technical items and remaining checks. It supersedes the initial progress summary. Historical review measurements describe an earlier build.

FP08 · Ordinary pause freezes neighbours. Manipulated icons remain visible after reconstruction. In paused free play, only contacted icons and released source icons return. Playback remains paused. Play continues from the current scene including gestures during pause. Automatic fragments transition to the manual path over 240 ms.

FP02 and FP04 · Textures change after the midpoint. Departures and arrivals remain staggered. A grip excludes landed fragments and replaced textures. FP06 uses monotonic time for contact windows and cooldown. Additional visual effects await approval.

## Alpha.2 · Continuity contract

| Need | Technical rule and acceptance |
|---|---|
| FP02, FP04, FP08 | Keep outgoing textures through the midpoint and incoming textures afterwards. A 3 s hold restores the visible slots. Early release preserves progress and the latest intent. Stop remains the explicit reset. |
| FP03, Q06 | Evaluate the final touch segment even without intermediate events. Allow normal vertical scrolling. The first accepting row owns an outside horizontal sweep. |
| **FP08** | Disabling input releases the active gesture. Existing local returns finish. Frozen neighbours stay in place during ordinary pause. Free play also preserves frozen neighbours. |
| **FP10** | On overload, assemble the visible layout directly and preserve it on recovery. Park automatic swapping with one slot while keeping local interaction available. |

See [residual risks H](roadmap.md) and [UML transitions](motion.puml).

## Alpha.4 · FP12 contact contract

The PN site enables cloudInteraction.enabled. Free play takes precedence over playback and pause. Initial capture fixes membership. Only held or returning cells are reserved. All icons resume at their visible progress, including sources and neighbours returning home. After separation they coast and return even while transport continues. Indirect hits do not trigger extra rewards.

| Setting | Engine default |
|---|---|
| `cloudInteraction.enabled` | false |
| `cloudInteraction.duringPlayback` | true |
| `cloudInteraction.duringPause` | false |
| `cloudInteraction.duringFreePlay` | true |
| `cloudInteraction.maxAffectedIcons` | 2 |
| `cloudInteraction.contactMode` | visibleCells |

## Alpha.4 · FP13 integrity

- Each cell retains its texture index, colour and slot. It belongs either to the assembled image or to a single fragment. A grip can contain several textures.
- FP12 includes the source during playback and free play. Missing cells cannot trigger another burst. An icon with no available visible cells waits for the held cubes to return.
- Each released piece carries momentum towards its own live destination. Ordinary pause restores the suspended pose. Paused free play finishes rebuilding without restarting playback.
- A returning fragment can be caught again. Pool changes wait until release completes. Stop explicitly resets the scene. When capacity changes the site remounts an assembled scene in visible order under FP10.

## Alpha.5 · Return and interception

PN enables fragmentReturn. CSS pixel radii extend the visible piece radius. Release and braking are included in the total duration. Coefficients are dimensionless.

| Setting | Engine default |
|---|---|
| `fragmentReturn.enabled` | false |
| `fragmentReturn.minDurationMs` | 987 |
| `fragmentReturn.maxDurationMs` | 4181 |
| `fragmentReturn.releaseMs` | 233 |
| `fragmentReturn.landingMs` | 377 |
| `fragmentReturn.distanceExponent` | 0.75 |
| `fragmentReturn.inertia` | 0.65 |
| `fragmentReturn.curvature` | 0.18 |
| `fragmentReturn.orbitalInfluence` | 0.12 |
| `fragmentReturn.durationVariation` | 0.05 |
| `fragmentReturn.interception` | true |
| `fragmentReturn.mouseCatchRadius` | 12 |
| `fragmentReturn.touchCatchRadius` | 24 |

| ID | Invariant |
|---|---|
| INV-R01 | Re-grab cancels old arrival |
| INV-R02 | One draw per cell |
| INV-R03 | Resume from the displayed position |
| INV-R04 | Continuous progress velocity across phases |
| INV-R05 | No speed threshold |
| INV-R06 | Bounded duration |
| INV-R07 | Landed cells excluded from interception |
| INV-R08 | Texture locked during flight |
| INV-R09 | Scroll or cancellation releases touch reservation |
| INV-R10 | Per-instance state |

fragmentPalette accepts null by default or four #RRGGBB colors in two light/dark pairs. Dominant hues alternate by slot. Fragments recover the source texture on landing.

## W17 · Stable resolution

W17 separates drawing detail from resolution. Performance settings belong to each instance. Setting adaptiveResolution to false keeps the initial cap while allowing detail adaptation. Physical layout changes still resize the surface. By default, resolution can fall after 2,000 ms below 25 fps and recover after 8,000 regular ms at 55 fps or more, one step at an automatic transition or emergency park. A sampling window over one second interrupts the streak. getPerformance().resolution reports the quality cap. Display density and pixel budget also constrain actual size. Detail does not affect icon selection.

## W26 · Icon textures

W25 profile E preserves the original composition order. Each scene reuses its own staging surface. Sizes and margins use integer physical pixels. Cache ownership and limits are per scene.

| Setting | Default | Values |
|---|---|---|
| `rendering.textures.strategy` | auto | auto, adaptive, direct |
| `rendering.textures.maxEntries` | 24 | 1–64 |
| `rendering.textures.stagingSize` | 192 | 64–256 px |
| `rendering.textures.padding` | 4 | 0–8 px |

Mode `direct` draws the SVG. Mode `auto` caches when density is known and all visible icons fit. Mode `adaptive` also allows rotation above the entry limit. The oldest entry is evicted first. Preparation is bypassed if the texture and both margins exceed the staging size. Preparation failure selects direct drawing for the remaining lifetime of that scene.

Source, size, density and subpixel phase invalidate an entry. Disposal releases owned surfaces. See `tests/geometry.test.js`.

```js
createPhiMotion(root, { rendering: { textures: { strategy: "auto" } } })
```

## M9–M16 · phimotion/surfaces

Separate createSurfaceMotion contract. The image preset stays independent. One scene owns 1–100 non-nested cards, one canvas and one scroll-driven loop. Use pause(), play() and destroy(). status() reports active, level, failed, paused and destroyed.

| Option | Default | Range |
|---|---|---|
| attraction | line | line, point |
| targetX | 0.5 | 0–1 (point) |
| bandRatio | 0.18 | 0.08–0.30 (80–220 px) |
| spread | 49 | 0–100 px |
| maxActive | 280 | 1–400 |
| restMs | 155 | 50–400 ms |
| settleMs | 210 | 50–500 ms |

Below 600 px the cap is 120 fragments. Rendering combines texture, rotation, color, burst, stretch and absorption at the lower edge. The first image can supply texture if decoded, centered, borderless and same-origin or embedded. Other elements use palette colors. data-pm-tone="blue" switches the dominant hue. No text rasterization. A single jump exceeding 65% of viewport height restores HTML immediately. Density and detail adapt under load. Pause and destroy before replacing cards. Avoid transformed containers and competing masks.
