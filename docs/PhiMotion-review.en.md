# PhiMotion — Functional and technical review with FMEA

> Pre-fix snapshot. Findings and line references are historical. [Requirements, design and FMEA tracking](requirements.en.md)
16 December 2026 · Site PN · Proposed decisions, no production changes

[Français](PhiMotion-revue.fr.md) · [Proposed UML 2 model](PhiMotion-gestures.puml)

## Scope and design goal

A visitor should be able to read, discover a response by moving, try a gesture and reproduce its result. Keep the visual surprises, make control predictable. The latest approved requirements take precedence. A tap now controls one icon, reset moved to the playback button, the layout uses one row and 50 fps guides adaptive detail. The 3 s rewind, 1.1 s coast and 5 s return are separate durations.

The working directories were `PhiMotion` and `site_page-presentation-v2`. Local changes and untracked files extend Git revisions 9270450 and a6ad11d. SHA-256 checks matched all four engine files across the engine, site copy and source text shipped with the local build.

Requirements were reconstructed from approved decisions, `docs/engineering.en.md`, `docs/icon-pool.md`, `docs/motion.puml`, `docs/results.md` and tests. The two projects contain a five-item technical risk table. No separate pair of formal functional and technical specifications or function-by-function scored FMEA was found. F01–F15 are review identifiers.

## Requirement trace and risk assessment

G is user impact, E estimated exposure and D difficulty of detection by existing checks. Each ranges from 1 to 3, with 3 the highest impact, most common context or hardest problem to detect. Scores are judgment, not measured incident probabilities. B means local Chrome observation, S controller or domain simulation, L source inspection. Acceptance criteria are proposals.

| ID, requirement, evidence, G×E×D | Failure and implementation mechanism | Recommendation and acceptance check |
|---|---|---|
| F01 A2/I1 B S L 3×3×3=27 | The 250 ms double-tap window blocks unrelated hover and scene time. index.js 309–314, 712–729, 815–823 | Confirm the first tap on leaving its target and process the whole next segment. Test A then B–E at 0, 100, 249 and 350 ms and a true double click on A. |
| F02 G1 S B L 3×3×3=27 | A clicked destination short-circuits intersection handling. D→A can miss C, B and the re-entry of A. index.js 715–724 | Protect only uninterrupted presence over the clicked target. Re-arm on exit. Compare single-event and ten-event returns for order and continuity. |
| F03 W1/Q3 S L 3×3×3=27 | Paused playback can coexist with manualPlay. A new target can advance unrelated returns. index.js 233–258, 309–328, 407–430 | Freeze the base while allowing local effects. Moving D must preserve A and B. Releasing a rewind initiated during pause must preserve that pause. |
| F04 Q3/Y3 S L 2×3×3=18 | Idle recovery resets the order of swapped icons. index.js 104–140, 337–345 | Separate resume from reset. Compare identities and positions on either side of the 21 s boundary. Keep explicit pauses. |
| F05 H3/S2 S L 3×2×3=18 | Per-icon render phases and global handover at 0.5 can disagree. index.js 411–429, render.js 267–311 | Share the same phase function and snapshot the visible pose. Interrupt at phases 0.45, 0.48, 0.50, 0.53 and 0.56 with and without a reserve texture. Measure discontinuity. |
| F06 N3/P3 S L 3×3×3=27 | Dragging a captured cloud through the row can activate slots too. A slot also wins over a visible cube in front of it. index.js 665–682, 754–785 | Lock capture until release. Prioritise a direct fragment hit over a slot, while keeping ordinary sweeps from the margins intact. |
| F07 N3 S L 2×3×3=18 | A straight U-turn exceeds the 2.1 rad threshold and spin persists. index.js 762–775, cloud.js 48–71 | Require distributed curvature and signed area. Straighten to stop spinning. Ten straight reversals should produce no orbit, circles should work in both directions. |
| F08 P3 S L 2×3×3=18 | Throw and path density depend on event spacing. cloud.js 48–67, 90–116 | Use timestamped velocity and resample by path length. Target under 10% range difference at 30, 60 and 120 Hz, without speed gates. |
| F09 P3 L 2×2×3=12 | Captured members use render indices, which can outlive a texture. cloud.js 29–75, index.js 315–334 | Pin fragment identity and generation or release cleanly before swapping. Hold through two cycles and check for texture changes. |
| F10 V2 S L 2×2×3=12 | Scene time drives combos and cooldown, which can block all rewards indefinitely in pause. index.js 314, 348–355, 460–488 | Use a visible monotonic interaction clock for combos. Apply cooldown only to the finale. After 24 s of inactivity, a new level 3 must respond in pause. |
| F11 V2 L 1×3×2=6 | Levels 3 and 5 use the same motion with different durations. Higher levels can replace each other. render.js 452–474 | Give 3 a pulse, 5 a directional wave, 8 a spiral and 13 a constellation. Keep intact logos still. Test recognition without prompts. |
| F12 J1/K3/T2 S L 3×2×3=18 | A 4 px horizontal drift can turn a tap into a swipe. Hybrid input can still drive brush events. index.js 608–641, 732–756 | Test physical touch, mixed input, zoom and scroll. Lock the owner. If needed, use touch slop and replay the initial path, without requiring speed. |
| F13 U1/X1 B L 2×3×2=12 | The ARIA label lists 20 names when eight are visible. Native image order does not follow canvas swaps. TechIconList.vue 167–189 | Separate an accessible stable skills list from the game. Check names with a screen reader before and after a swap, without announcing every frame. |
| F14 U1 L 2×3×2=12 | Touch capture and reset are hard to discover. Tooltips do little on a phone. TechIconList.vue 194–225 | Offer an optional short hint on entering free play and a keyboard-accessible reset action. Test unassisted discovery. |
| F15 Performance L 3×2×3=18 | Historic benchmark covers flat squares. The site may draw 475 textured fragments. cloud.js 14–28, index.js 263–295 | Measure first visible response, p95 and p99 on two physical phones during sweeps, return and capture. Verify input priority under adaptive detail. |

## Evidence

- 39 engine tests passed in this review. The previous site run passed 96 tests. The site suite was not rerun here. Preserve coverage for stable positions, no ghost image, fast crossings and a single row.
- Chrome, 390 × 844 viewport, mouse. Clicking A then crossing B–E in 84 ms produced one fragmented texture 550 ms later, versus five when waiting 350 ms before the same movement. Returning D→A during A’s return produced two textures. The four-slot simulation recorded only A and D.
- In an isolated copy with a read-only observation hook, hovering D while paused advanced the scene clock from 1,584 to 2,368 ms. Releasing a hold during paused manual playback advanced it from 1,584 to 2,224 ms. The displayed playback intent stayed paused.
- Idle recovery changed the slot order from [2,1,0,3] to [0,1,2,3]. At global phase 0.483, local phases 0.541 and 0.429 straddled the handover boundary.
- A 12 px straight out-and-back produced π radians and spin 0.785. A captured cloud and target 0 were both active on entering the row. For 100 px supplied in 1, 10 or 50 events the path retained 2, 11 or 17 samples, and the internal velocity component was 50, 9.99 or 2. This isolates sampling, without measuring physical speed.
- In free play on four slots, after reaching level 13 and simulating 24 s of paused inactivity, scene time remained 6,112 ms against a cooldown ending at 26,008 ms. The next sweep gave level zero.
- Local dynamic module src-CjD9C7Ib.js measured 27,953 bytes and 11,920 bytes gzip, excluding Vue, styles, images and source downloads. The 5.55 kB figure in results.md and the three-file vendor guide predate this build.

## Technical FMEA follow-up and release sequence

Retest one unavailable reserve image, primary pointer loss, sustained load, memory over 100 navigations and rejected configuration values. Current controls include native image fallback, capture cleanup, adaptive quality, event disposal and validation. Add interactive, autoplayDelayMs, grabRadius, touchGrabRadius and throwMs to the preset table. The original UC-018 UML shows immediate return and 1/duration. The current drag rate is 0.65/duration plus coasting. The proposed UML separates playback, gesture ownership and quality.

Start with F01, F02, F03 and F06. Then address continuity, capture, timing and physical device checks. Finish with reward differentiation and discoverability. Keep the existing cascade, 3 s autoplay delay, sweep pace, 5 s return and fragment-only reconstruction.
