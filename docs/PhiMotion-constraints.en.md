# PhiMotion — Functional and technical constraints

> Pre-fix snapshot. Findings and line references are historical. [Requirements, design and FMEA tracking](requirements.en.md)

16 December 2026 · Review of current work · [Français](PhiMotion-contraintes.fr.md) · [Reference register](PhiMotion-registre.md)

[Alpha.6 · Rendering, recovery and qualification](qualification.en.md)

## How to read this document

Visitors should be able to improvise and repeat a gesture. This motivates reproducibility, continuity checks and separation of playback from interaction. Licensing, security, quality and maintainability apply across host applications.

FC01–15 retain the first review’s topics with sharper checks. FC16–40 are proposed identifiers for the other decisions. New wording and acceptance checks await review. Origin distinguishes approved choices, project rules and retained or recommended directions. Teaching material informs the design without automatically becoming a requirement.

Functional specifications describe outcomes. Technical specifications, development rules and release policy describe methods and constraints. “Observed” covers the stated check only. “To test” requires more evidence.

## Superseded choices

- Local taps and double taps without reset replace the global stop action. The playback control now handles reset.
- A single row and reserve supersede two rows. The original under-1,200 px rule no longer restricts the engine.
- Adaptive detail replaces systematic stops below 50 fps. Emergency parking of unattended autoplay is separate.
- MPL-2.0 supersedes Apache-2.0. Original identity and logo remain reserved. Theme colours in engine code remain covered by the software licence.
- Studio and generated documentation are deferred. Markdown sources and API contracts remain in phase 1.

## Constraints matrix

| ID | Outcome or rule | Origin | Technical check or proposed criterion | Status | Trace |
|---|---|---|---|---|---|
| FC01 | Professional site legibility | Project | Read without interaction or obstruction. Compare both themes. | To test | SEC-020 |
| FC02 | Mobile first | Approved | One row sized by the container, reserve and no overflow at seven widths. 1,200 px is a layout boundary. | Partial | ADR-013 INV-009 |
| FC03 | Scrolling and zoom | Approved | Keep vertical scroll and zoom. Test free play on two phones. | To test | ADR-013 INV-017 |
| FC04 | Reduced motion | Retained | Keep skills available without motion. Toggle the preference during a hold and verify fallback. | Partial | ADR-023 SEC-020 |
| FC05 | Playback intent | Approved | Pause survives navigation and degradation. Keep local manipulation separate from frozen progress. F03. | Gap | ADR-023 INV-011 |
| FC06 | Geometry and identity | Approved | 5 × 5 for Fibonacci Cubes. No lift, ghosting, logo distortion or duplicates. Verify swaps and resize. | Partial | INV-001 INV-002 INV-003 INV-006 INV-007 INV-008 INV-009 INV-018 |
| FC07 | Adaptive detail | Approved | 50 fps guides detail. Preserve input and document emergency parking. Measure textured workloads. | Partial | ADR-011 ADR-012 |
| FC08 | Engine budget | Approved | 15 kB gzip target, review at 20 kB. Exclude images and Vue. Alpha.6 PN after E, 18,552 gzip bytes. | Observed | ADR-025 |
| FC09 | Vue independence | Approved | Engine works with a plain JS host. No Vue, router or site domain imports. | Observed | ADR-001 ADR-003 |
| FC10 | Customisation | Approved | Customise an effect per instance without editing source or neighbours. See FC25–28. | Partial | ADR-014 ADR-015 ADR-016 |
| FC11 | Resource efficiency | Retained | No idle or hidden rendering loop. Measure CPU, memory and power on physical devices. | To test | INV-016 ADR-027 |
| FC12 | Security and privacy | Approved | Keep SEC-001–020. No engine collection or data transmission. Check settings and resource limits. | Partial | SEC-001–020 INV-015 |
| FC13 | Input devices | Approved | Mouse and touch, one owner. Test pen, hybrid input, capture loss and cancellation. | To test | ADR-013 INV-004 INV-005 INV-017 |
| FC14 | Maintainability and reuse | Approved | Install the same engine in a second host without PN content. Replace an effect without rewriting gestures. | Partial | ADR-003 ADR-008 ADR-022 |
| FC15 | Traceability | Retained | Link need, constraint, rule, risk, decision, code, test, evidence and version. Same identifiers in both languages. | Gap | NFR-DOC-007 NFR-DOC-008 |
| FC16 | Design quality | Retained | Clear ownership, high cohesion, low coupling. Justify SOLID and patterns by actual variation. Review the 902-line controller without an arbitrary cap. | Partial | ADR-003 ADR-008 |
| FC17 | Names and units | Approved | Explicit English names and stable domain vocabulary. Distinguish slot, icon, fragment, offset and progress. Document ms, px, radians and ratios. | Partial | NFR-DOC-003 NFR-DOC-004 NFR-DOC-005 NFR-DOC-011 |
| FC18 | Tests and regression | Retained | Reproducible cases for defects plus domain, integration and rendering tests. TDD recommended. No agreed coverage quota. | Partial | ADR-019 |
| FC19 | Reproducibility | Retained | Replay timestamped input using the same seed. Inject reserve selection and the test clock as well. | Gap | ADR-006 ADR-007 INV-010 |
| FC20 | Hybrid architecture | Approved | DDD and hexagonal boundaries, data-oriented storage and lightweight ECS for fragments. Verify dependency direction. | Partial | ADR-003 ADR-004 ADR-005 |
| FC21 | Separation of concerns | Retained | Separate gesture recognition, ownership, time, simulation, drawing and integration. Domain tests run without a browser. | Partial | ADR-008 ADR-026 |
| FC22 | Site DDD rules | Project | app → contexts → core. No cross-context imports. Domain-owned text, titles and accessible names. Keep tests close to contexts. | Gap | ARCHITECTURE.md |
| FC23 | Dependencies and autonomy | Approved | Native JavaScript with no new runtime library. No runtime code from GitHub or CDN. | Observed | ADR-001 ADR-002 SEC-001 SEC-002 |
| FC24 | Conditional loading | Retained | Decode local assets and activate by visibility, capabilities and preferences. Distinguish module and image loading. | Partial | ADR-021 SEC-014 |
| FC25 | Configuration hierarchy | Approved | Defaults → site → animation → instance. Test conflicting overrides. No shared mutable globals. | Gap | ADR-014 ADR-028 |
| FC26 | Theme and presets | Approved | Separate MarklhorTheme and MarklhorPreset. Preserve original colours. Use Fibonacci and changing light for accents. Check cross-site consistency. | Partial | ADR-015 ADR-016 |
| FC27 | Parameter reference | Retained | Every public key has name, type, unit, default, bounds, dependencies, example and application policy. Check invalid values. | Gap | SEC-007 NFR-DOC-010 NFR-DOC-011 |
| FC28 | Runtime changes | Retained | Classify changes as immediate, next-cycle or structural. interactive=false disables gestures without forcing playback changes. | Partial | ADR-014 ADR-023 |
| FC29 | Instance isolation | Retained | Two engines must keep separate state, themes, timers and controls. Include two Vue components. | To test | ADR-028 SEC-019 INV-014 |
| FC30 | Lifecycle | Retained | After destroy(), no callbacks or painting even if late commands arrive. Test repeated teardown and 100 navigations. | Gap | SEC-012 INV-012 INV-016 INV-017 |
| FC31 | Bounded resources | Retained | Bound icons, reserve, history, surfaces and captures. Measure allocations and retained memory before adding pooling. | Partial | SEC-008 SEC-009 SEC-010 ADR-027 |
| FC32 | Graceful degradation | Retained | Test missing module, reserve image failure and unavailable canvas. Keep skills readable. | To test | SEC-011 SEC-020 INV-013 |
| FC33 | Engine licence | Approved | MPL-2.0. Check LICENSE, existing notices and matching accessible sources for covered files in each release. | Partial | ADR-017 |
| FC34 | Brand and artwork | Approved | Reserve the original brand and logo. Distinguish theme code, brand assets and third-party logos. Record provenance. | Partial | ADR-018 |
| FC35 | Release and version | Retained | Version the engine and identify the exact site copy. Verify four modules, licence and manifest before distribution. | Gap | ADR-022 |
| FC36 | Bilingual documentation | Approved | French and English Markdown in phase 1. Linked documents, shared glossary, matching decisions, status and IDs. Check both indexes. | Partial | NFR-DOC-001–009 |
| FC37 | Public contract | Retained | Document API, units, command effects, errors and lifecycle. Prepare English JSDoc. No documentation tooling in runtime. | Partial | NFR-DOC-010–012 |
| FC38 | Architecture and UML | Approved | Maintain UML 2 sources, ADRs and gesture arbitration rules alongside code. Update UC-018 and pause states. | Gap | ADR-020 ADR-026 |
| FC39 | Rendering qualification | Retained | Compare Canvas 2D and WebGL 2 with equivalent textures, quality and gestures on hardware. Report measurements and limits. | To test | ADR-009 ADR-010 |
| FC40 | Scope and phases | Approved | Phase 1 engine, Fibonacci Cubes, site and Markdown. Phase 2 Studio, Web documentation, generated reference, books and demos. | Observed | ADR-024 NFR-DOC-012 |
| FC41 | Host stability | Approved | Keep SVGs until success. On loss release grip and caches. A second loss within 30 s or a drawing exception after mount parks this instance. | Local checks, mobile pending | FP16 FP17 F81–92 Q06 |
| FC42 | Temporal continuity | Approved | One loop per instance. Lock swaps during transport. Preserve independent poses in pause without catch-up. | Local checks | FP18 F93–114 Q06 |
| FC43 | Integrity and traceability | Approved | Check files, version, commit and release tag. | [12 checks](distribution.en.md) | FP19 F115–128 |

## Evidence and additional FMEA

Q01–Q07 supplement the earlier F01–F15 review. Occurrence has not been measured.

| Risk | Finding and impact | Proposed control and evidence |
|---|---|---|
| Q01 FC30 | In a four-icon fixture using the engine, twelve steps after teardown produced no drawing. Calling stop() explicitly after destroy() still produced four drawImage calls on the detached canvas. INV-012 is incomplete. | Ignore late commands or return a documented error. Assert zero paints and callbacks and safe repeated teardown. |
| Q02 FC19 | A seed controls trajectories but src/index.js line 88 uses Math.random() for reserve picks. The seed alone cannot replay the scene. | Inject a deterministic picker in tests. Preserve variety in production. Compare identities across twenty cycles. |
| Q03 FC25–28 | Several feel-related settings are embedded in code. Changing a sweep still requires engine changes. | Expose relevant options per instance and test two profiles. Keep mathematical constants and invariants internal. |
| Q04 FC22 | TechIconList.vue lines 194–225 embeds titles, labels and hints. The site domain should own these. context-map.md names shared/data rather than core/domain. | Centralise strings in home.content.js, test against domain data and align the architecture maps. |
| Q05 FC35 | vendor/phimotion/README.md refers to three files and 9270450. Four modules ship today. A manual update could drop cloud.js. | Verify a manifest of four sources and the licence at build time. Keep ADR provenance. |
| Q06 FC29 | Vue stores playback intent at module scope to survive navigation. Separate components could inherit one another’s choice on mount. | Key navigation preference by scene. Mount two instances, pause one and recreate the other. |
| Q07 FC12/32 | The engine writes inline styles and decodes the entire pool. CSP compatibility and degraded operation remain unverified. These observations do not establish a vulnerability. | Test deployed policy and a missing reserve asset. Check fallback, console, cleanup and recovery. |

## Implementation rules

- Use explicit English names and domain terms. PascalCase, camelCase, is/has and --pm- are proposed conventions. No mandatory file length, complexity or coverage threshold was found.
- Document units, ranges, transitions and side effects. Keep calculations independent of browser input. Test with controlled time and timestamped gestures.
- Before closing a change, link need, criterion, test and result. Review readability, security, history and bilingual documentation. Update parameters, UML and ADRs when relevant and measure graphics changes.
- Protect existing play behaviour. Key checks are click followed immediately by sweep, D→A on a returning clicked target, pause followed by grab, and transport over the row.

## Configuration snapshot

There are 51 top-level entries including performance with 14 properties. Settings are validated and frozen at creation. The site overrides tolerancePx to 4 and autoplayDelayMs to 3,000 on first start. setInteractive and setFreePlay exist. Generic setOptions and setTheme from earlier designs are not current APIs.

Update E · Public defaults include mouse/touch repulsion radii of 48/64 px, capture counts of 21/13, drag rate 0.65, coast cap 550 ms, individual launch of 1,400 ms and reward cooldown of 21,000 ms. Keep resource limits bounded. The 650 ms reset belongs to the site. The 5 × 5 layout is a Fibonacci Cubes invariant.

| Key | Engine default |
|---|---|
| `interactive` | true |
| `orderedCycle` | false |
| `fragmentPalette` | null |
| `durationMs` | 2584 |
| `returnMs` | 5000 |
| `reverseMs` | 3000 |
| `idleMs` | 377 |
| `autoplayDelayMs` | 0 |
| `grabRadius` | 85 |
| `touchGrabRadius` | 105 |
| `throwMs` | 420 |
| `holdMs` | 500 |
| `doubleMs` | 250 |
| `dragMs` | 180 |
| `tolerancePx` | 10 |
| `targetX` | 0.8571428571428571 |
| `targetY` | 0.08 |
| `spread` | 1 |
| `bevel` | 0.08 |
| `seed` | 42 |
| `suspendFps` | 50 |
| `resumeFps` | 55 |
| `theme` | #e98232 · #8dbcf4 · #b19be8 · #ffab65 · #afca91 · #e5e8ef · #1c2029 |
| `performance.adaptiveQuality` | true |
| `performance.adaptiveResolution` | true |
| `performance.resolutionDownMs` | 2000 |
| `performance.resolutionUpMs` | 8000 |
| `performance.targetFps` | 60 |
| `performance.warningFps` | 50 |
| `performance.criticalFps` | 25 |
| `performance.minimumFps` | 15 |
| `performance.downgradeDelayMs` | 1000 |
| `performance.upgradeDelayMs` | 3000 |
| `performance.hysteresisFps` | 5 |
| `performance.prioritizeInteraction` | true |
| `performance.allowInteractionSuspension` | false |
| `performance.allowAutoplaySuspension` | true |

## Sources and limits

- Original Site PN conversation and follow-up decisions. The 78 references are not 78 independent approvals.
- [Engine design](engineering.en.md), [gestures](icon-pool.md), [engine source](../src), `Site PN/ARCHITECTURE.md`, `Site PN/src/contexts/home/ui/components/TechIconList.vue`.
- Software design course and architecture chapters 11–13 and 21 informed the recommendations.
- [MPL 2.0 sections 2.3 and 3](https://www.mozilla.org/en-US/MPL/2.0/) and [Mozilla FAQ Q16](https://www.mozilla.org/en-US/MPL/2.0/FAQ/#minified-js). When distributing covered minified JavaScript, explain how to obtain the corresponding source. Check the existing licence link and local source availability after deployment. Brand rights are separate. Optional brand documents are not treated as MPL requirements.
- Local source review and simulations only. No full security audit, compliance certification, physical phone qualification or production changes in this review.

fragmentPalette accepts null by default or four #RRGGBB colors in two light/dark pairs. Dominant hues alternate by slot. Fragments recover the source texture on landing.
