# QA Checklist & Battle-Tested Pitfalls

Every pitfall below was hit during real Phase 1 production and permanently resolved. Check these on every new episode before rendering.

## 1. The 5 Classic Bugs to Prevent

1. **GLSL `pow()` `NaN` Black/Purple Box Through Bloom:**
   - **Cause:** `pow(1.0 - max(0.0, vNormal.z), 2.2)` produces `pow(-1e-7, 2.2) = NaN` when float interpolation nudges `vNormal.z > 1.0` at sphere center; `UnrealBloomPass` smears one `NaN` pixel into a massive dark/purple box covering the whole object.
   - **Fix:** Always clamp inputs before `pow()` and add epsilon: `float rim = clamp(1.0 - clamp(vNormal.z, 0.0, 1.0), 0.0, 1.0); pow(rim + 0.0001, 2.2);` and clamp final `gl_FragColor.rgb` to `[0.0, 1.35]`.

2. **Canvas2D Arm Rotation Sign Inversion (`cutout_character.js`):**
   - **Cause:** Arms hang straight down (`+y`) and Canvas2D positive angles rotate **clockwise**.
   - **Rule:**
     - **Right arm (`side = +1`, screen-right):** **Positive** `shoulder` (`+0.45..+0.65`) + **positive** `elbow` (`+1.85..+1.95`) swings the hand **inward & upward** onto the chin/beard/chest (`S06`, `S16`, `S26`). **Negative** angles swing it **outward** to raise/wave/cast magic (`S11`, `S13`, `S22`).
     - **Left arm (`side = -1`, screen-left):** **Negative** `shoulder` (`-0.45`) + **negative** `elbow` (`-1.65`) swings the hand **inward & upward** onto the chest (`S21`). **Positive** angles swing it **outward** (`S06`, `S12`).

3. **Seated Character Z-Clipping Inside 3D Chairs/Thrones (Missing Feet/Knees):**
   - **Cause:** Placing a seated character plane behind or flush with a 3D seat cushion front face (e.g., `z = -0.32` when `dSeat` front is `z = -0.31`) slices cleanly through the character's thighs, shins, and boots so they look cut off / sinking into a box.
   - **Fix:** Always compute `z_seatFront = seat.position.z + seatDepth / 2` and place the seated character strictly in front at **`z_actor >= z_seatFront + 0.08`** (while staying behind armrest front edges), with `y_actor` resting squarely on the dais/floor step and `view: "seated"` (which renders splayed thighs, bent knee caps, vertical shins, and forward-facing boots) plus wide `throne_rest` arms.

4. **Character Top-Padding Drift:**
   - **Cause:** Extra transparent canvas space above the character's head shrinks apparent real-world height and shifts `headCy` downward in close-ups.
   - **Fix:** Keep `TEX_W = 1024, TEX_H = 1140` (`footY = 1114`) so head crown sits near `y = 75 px` and compute close-up `camera.position.y` and `lookAt.y` using the exact formulas in [visual-spec.md](./visual-spec.md).

5. **HyperFrames Lint Warnings on Full-Bleed WebGL + Audio:**
   - Always add `data-layout-allow-overflow` on `#stage-3d` and `#overlay-2d` inside the scene `<template>`.
   - Always pad audio WAV files (`ffmpeg -af apad=whole_dur=<D>`) so media duration matches root `data-duration` to the millisecond.
   - When globbing HyperFrames snapshots (`npx hyperframes snapshot`), filter strictly for `frame-*.png` (ignore auto-generated `contact-sheet-*.jpg`).

6. **Multi-Chapter `hf-seek` Global Time Offset & Duplicate Three.js Warning:**
   - **Cause:** HyperFrames dispatches global timeline time (`e.detail.time`) to `window` across mounted `<template>` sub-compositions, strips `data-composition-src` at runtime, and logs a console warning if two separate chapter bundles both import Three.js.
   - **Fix:** Load one unified `assets/bundles/episode_bundle.js` in `index.html` `<head>`. Keep `id="root"` on each chapter root (required for `#root` CSS scoping lint), use unique canvas IDs per chapter (`stage-3d-ch01`, `stage-3d-ch02`), and compute `offset = Number(document.getElementById("ch02_...").dataset.start || 0)` so `localT = t - offset`.

7. **Floating Vehicle / Mount Riders & Sliding Wheels:**
   - **Cause:** Placing a cutout character next to thin hitch shafts with no foreground occlusion or moving a wagon with static wheels makes the rider look pasted/floating.
   - **Fix:** Seat the character inside a 3D recessed driver's box behind a foreground side panel (`z_panel > z_actor`), connect reins/wheel props, spin wheels at exact `-(tCam * v) / R`, articulate animal legs with 2-segment joints, and inspect a 4-frame motion strip to confirm grounded physics.

8. **Milky Interior Haze & Unwanted Clothing Bloom Halos:**
   - **Cause:** `uBlackFloor >= 0.08`, indoor `THREE.Fog`, or `bloomThreshold <= 0.80` washes out wood shadows and turns yellow/white headscarves into glowing lightbulbs.
   - **Fix:** Keep `uBlackFloor` in `[0.030, 0.048]`, set `fog: null` on interiors, push outdoor fog to `near >= 28`, and keep `bloomThreshold >= 0.86` (`0.94` in candlelit interiors).

9. **Accidental Cross-Story Set Cloning:**
   - **Cause:** Reusing Doctor Doom's Latverian sets (`latveria_camp`, `baron_castle`, `tent_interior`) on an unrelated story (e.g., modern superhero, Roman history, sci-fi) makes every video look identical.
   - **Fix:** Author story-native procedural sets in `episodes/<slug>/sets/` using `engine/sets/prefabs.js` and pass them via `customSets` + `customLighting` to `CapeDirector`.

10. **Held Props Floating on Forearms or Missing Grip:**
    - **Cause:** Drawing props at hardcoded body offsets instead of the arm's forward-kinematic palm anchor.
    - **Fix:** Always bind props via `propHand: "left" | "right"` so `cutout_character.js` anchors them strictly at `_drawArm()`'s returned `{ handX, handY }` with `drawGripOverlay()` (handles) or `cup_palm` (energy balls).

11. **Rushed Comic-Rant TTS, Clipped Slice Tails & Crushed Dynamic Swing:**
    - **Cause:** Generating an entire 250-word script in one Gemini TTS call, speeding `RANT` past `1.08`, running post-concat `loudnorm` (which flattens `[RAGE]`/`[SOFT]` contrast), or leaving tight slice end padding (`+0.03 s`) that cuts final consonants.
    - **Fix:** Always run `generate_tts.mjs` with `[RANT|RAGE|ASIDE|SOFT] ... [0.XXs]` scripts in **4-batch inline director prompts** (`<= 4 lines / 85 words`) using `gemini-3.1-flash-tts-preview` (`Puck`), `--rage-pitch 0.72`, `--rant-tempo 1.00`, `--gap-scale 1.6`, exact per-tag RMS targets (`RAGE -15.2`, `RANT -20.5`, `ASIDE -25.0`, `SOFT -27.0 dB`), generous tail padding, and master `alimiter=-1.5dB` only (NO post-concat `loudnorm`). Audit readable pace (`~160–175 WPM` overall, zero rushed segments `> 250 WPM`) and keep non-triptych shots `>= 1.35 s`.

12. **Foreground Desk Occlusion, Unwrapped Back-of-Head, & Story Continuity Spoilers:**
    - **Cause:** Placing an actor inside a 3D lectern/desk bounding box, omitting `mummyBandage` / headgear logic in `_drawBackView`, or showing an unmasked/unbandaged character *before* the narration states nobody ever saw their face.
    - **Fix:** Visually inspect EVERY shot midpoint contact sheet (`audit_chapter.py` + zoomed close-up strip) for 3D furniture occlusion, back-view costume accuracy on OTS shots, callout normalized coords (`0..1`), and strict story continuity.

13. **Three.js `emissiveMat().emissive` Crash & Chained `.rotate*().translate*()` Local-Axis Offset:**
    - **Cause:** `emissiveMat()` returns a `THREE.MeshBasicMaterial` (has `.color`, NO `.emissive` property), so calling `mat.emissive.setHex(...)` crashes at runtime with `TypeError`. Similarly, chaining `mesh.rotateX(...).translateY(...)` shifts along the *rotated* local axes rather than world axes.
    - **Fix:** Always mutate `.color.setHex(...)` on `emissiveMat` materials and always set `.rotation.*` and `.position.set(x, y, z)` explicitly. Both bugs are now hard-gated at build time by `scripts/validate_episode.mjs`!

14. **Flat Hero Props, Floating Untethered Banners, Hard Smoke Discs & Crushed Dark Interiors:**
    - **Cause:** Hand-coding `fillRect` stick-figure blueprints/masks, floating untethered street banners, hard opaque `CircleGeometry` smoke discs drifting over blueprints, or dark brown walls (`luma < 0.14`).
    - **Fix:** Always import hero props & prefabs from `engine/sets/prefabs.js` (`createMultiplaneWall`, `createSkyVistaLayer`, `createMicroClutterStrip`, `createHeroInsertCard`, `createStreetLamp`, `createFramedBanner`, `createSailingShip`, `createHarborCargoCluster`, `createArmorMannequin`) and `engine/sets/illustrations.js`, use soft radial-gradient smoke wisps off-axis from wall art, keep interior walls in dusted readable mid-tones (`luma >= 0.16`), and inspect `*_closeups_verify.jpg` via `scripts/audit_chapter.py`!

15. **Flat 2D Tabletop Cards Slicing Into 3D Tables (Half-Clipped Food/Props):**
    - **Cause:** Mounting a flat vertical `createCanvasTableau` plane onto a horizontal 3D table causes the bottom half of platters, bread boards, and bowls to clip through the 3D tabletop and look paper-thin.
    - **Fix:** Always build horizontal tabletop objects (feast food, platters, goblets, lab glassware, books) from **true sculpted 3D multi-part meshes** seated cleanly at `y = tableTopY`! Reserve 2D illustrated planes (`createMultiplaneWall`, `createCanvasTableau`, `createHeroInsertCard`) strictly for vertical walls, backdrops, framed wall art, and full-frame hero inserts.

16. **Style-Break Outlined 2D Clipart, Off-Model Tableaus & Screen-Space Face Smears:**
    - **Cause:** Mixing thick dark-outlined 2D cartoon inserts (e.g., an outlined hero hand snap), hand-drawn character tableaus with tiny dot eyes/outlined arms, or screen-space alpha ghost overlays on top of `CutoutCharacter` rigs creates jarring visual whiplash across adjacent shots.
    - **Fix:** Enforce `0 px` outer character outlines everywhere. Build kneeling, lying-down, hero-gauntlet, and mask/face-reveal poses (`pose.maskOpen`) strictly inside `CutoutCharacter` or reusing exact `anatomy_eyes.js` + lineless shading 1:1, carrying continuous camera motion across reveal cuts.

17. **Silently Disabled `BokehPass` (`dof.enabled` Omitted):**
    - **Cause:** `CapeStage.setDOF()` checks `if (dof && dof.enabled)`. Writing `dof: { focus: 2.4, aperture: 0.00022 }` without `enabled: true` leaves optical depth-of-field disabled across every shot!
    - **Fix:** Always include `enabled: true` inside every shot's `dof` object when depth-of-field blur is intended.

18. **Hardcoded / Inverted Callout Arrows & Cropped Diegetic Broadcast Badges:**
    - **Cause:** Hardcoded 2D arrow endpoints drift off moving characters, edge-clamping on far-left/right actors can invert `startX`/`endX` so the arrow points *away* from the actor into empty space, missing `halo: true` kills contrast on busy skylines, and top-edge broadcast banners (`● LIVE`) can crop out of 16:9 safe zones.
    - **Fix:** Always project callouts via `targetActor` / `targetWorldPos` (plus `meshAnchor: true` on moving shots and `halo: true`), verify seated/child `headRatio` alignment, ensure edge-clamped labels elevate cleanly above the head without inverting arrow direction, and keep broadcast HUD graphics strictly inside title-safe margins (`>= 5%` inset).

19. **Floating Unheld Props, Sightline Blockers (Lids/Dates/Hands/Strands) & Flat Bowling-Pin Ensembles:**
    - **Cause:** Levitating shields/objects beside relaxed arms, open briefcase lids or foreground hands crossing faces/eyes, diegetic date displays hiding VFX dust, energy strands crossing eyes, or lining 5–7 heroes flat in one horizontal row.
    - **Fix:** Physically anchor props into gripping hands (including synchronized opposite-side grip handoffs lowered clear of facial nods), separate overlapping hands/dates/strands from faces and key VFX, and stagger ensemble casts into depth-layered V-formations/height tiers with contrasting private reactions.

20. **Live Studio Runtime Glitches Missed by Static Validators (Material Crashes, Playback Freezes, Duplicate Cameras & Audio Drift):**
    - **Cause:** Static linting (`validate_episode.mjs`) cannot catch WebGL portal material errors, live playback freezes on rapid transitions, copy-pasted camera paths across unrelated shots, non-looping finale cuts, or accidental audio file overwrites.
    - **Fix:** Always scrub and inspect **live HyperFrames Studio preview playback** across every major transition (in addition to `audit_chapter.py` contact sheets), confirm zero unintended duplicate cameras, match finale `camera.to` seamlessly onto `S01.camera.from` when looping, and verify locked audio WAV checksums remain identical after visual passes.

21. **Crude 3D Primitives Masquerading as Organic VFX, Skulls, Portals, Halos & Planets:**
    - **Cause:** Using `wireframe: true` cylinders/domes for holographic skulls, straight `CylinderGeometry` pipes for lightning/timelines/siphons/flames, chunky `TorusGeometry`/`RingGeometry` hoops for fire/bubbles/portals/halos/shockwaves, flat `ConeGeometry` darts/spinning-top islands, or faceted `IcosahedronGeometry` bowling-ball planets instantly looks amateur and breaks muted-viewer comprehension.
    - **Fix:** Build an episode `src/vfx_2d.js` library of high-res animated `createCanvasTableau` 2D billboards (1024×1024 anatomical X-ray skulls, supernova solar coronas, Kirby-dot energy beams, jagged forked lightning, translucent hexagonal force-field walls, opaque swirling starry portals floating cleanly above floors, curved braided plasma siphon ribbons, glossy fresnel glass bubbles, razor-sharp cathedral sunburst halos, comic punch starbursts) plus high-res `CanvasTexture`-mapped planet spheres with soft atmospheric rim glow.

22. **Giant Hard-Edged Hexagonal Dust Motes (`CircleGeometry(size, 6)`):**
    - **Cause:** 6-sided flat dust circles drifting close to the camera lens paste distracting chunky hexagons onto chalkboard text, planets, hoods, and faces.
    - **Fix:** `engine/vfx/particles.js` (`createAmbientMotes`) now renders soft radial-gradient circular `CanvasTexture` sprites with `depthWrite: false`; keep mote `origin.z` behind foreground actors (`z <= -1.5`) so motes never crowd the near camera plane.

23. **`flipX: true` Backwards Chest Emblems & Misaligned Weapon Muzzles:**
    - **Cause:** Setting `flipX: true` on a hero with text or asymmetric chest art (e.g., Fantastic Four `'4'`) mirrors the emblem backwards and flips hand offsets, making beams appear to shoot from the character's ear/neck.
    - **Fix:** Never use `flipX: true` on emblem-bearing actors (hard-warned in `validate_episode.mjs`); stage left/right blocking natively so the weapon muzzle aims in the true world direction.

24. **Unlisted `arms` Presets Falling Back to Limp Waist Arms & Cape-Occluded Power Casts:**
    - **Cause:** Passing an invented arm preset name (e.g., `"cast_left"`) silently falls back to `ARM_PRESETS.relaxed`, and low-angle presets (`present_both` `±1.15`, `hold_right_high` `-1.25`) tuck gauntlets behind `frontDrapes` capes so energy siphons, gauntlets, and held trophies sit down at hip height instead of raised heroically.
    - **Fix:** `validate_episode.mjs` now hard-errors on any unlisted `arms: "..."` string. For heroic raised gauntlets, power casting, weapons, or held props above cape drapes, pass explicit `leftArm` / `rightArm` angles (`shoulder: ±1.85..±2.45, elbow: ∓0.15..∓0.22`) inside `actBeats()`.

25. **`bodyLean` Foot-Pivot Escape Inside Bubbles/Spheres, 1-Arg `springPop` `NaN` & Undefined `createCanvasTableau` Init Arg:**
    - **Cause:** `CutoutCharacter` rotates `bodyLean` around the soles (`y = 0`), so tilting a trapped actor sideways inside a force-field bubble swings their torso outside the sphere into adjacent actors. Meanwhile, calling `springPop(u)` with 1 arg returns `NaN` (vanishing meshes!), and `createCanvasTableau` calls `drawFn(ctx, cw, ch, 0)` (or `undefined`) on initial construction, crashing `createLinearGradient` if `state` isn't guarded.
    - **Fix:** Counter-offset foot position around torso midpoint (`h ≈ 0.86m`): `[bx + h * Math.sin(theta), by - h * Math.cos(theta), bz]`. Always pass 3 args `springPop(t, start, dur)` (hard-gated in `validate_episode.mjs`) and guard `drawFn` arguments (`Number.isFinite(p) ? p : 0`, `state?.tCam ?? 0`).

26. **Over-Wide `headHalfW` Callout Arrows, `autoFlip` Face Slashing, Mid-Shot Focus Blinks & Hard Aura Edges:**
    - **Cause:** Missing the `2×` full-screen-width denominator in `headHalfW` stopped callout arrows 80–120 px outside hoods in empty space, curving backward when labels sat above characters; `autoFlip` flipped manually placed `labelX` labels straight across faces; random 12fps blinks caught intense close-ups with closed eyes; oversized radial `drawAura` gradients clipped hard circles at `1024×1140` canvas borders; and base torso shirt buttons appeared on bare/chrome characters (`silver_surfer`).
    - **Fix:** `director.js` now computes exact `fullScreenW = 2 * camDist * tan(fov/2) * aspect` ray-to-head-edge arrow tips pointing cleanly at the head center and skips `autoFlip` when `labelX` is set. Pass `blink: 0` in `poseOverrides` on intense focus close-ups; keep `drawAura` radial radius `<= 340 px` fading to `alpha 0` well inside canvas margins; and override base torso buttons via `drawChest` on chrome/armored figures.

27. **Literal Muted-Viewer Story Contradictions & Action-Peak Verification Blind Spots:**
    - **Cause:** Midpoint-only snapshots miss peak impacts/dissolves, and substituting abstract objects (punching generic brown rocks when narration says *"punch a god"*, smashing rocks when it says *"hunted stones"*, leaving a living enemy waving behind his own ripped-out spine, or omitting 1 of 4 named team members) breaks story clarity on mute.
    - **Fix:** Stage the exact literal canon action & consequence (show the actual god being punched, animate stones snapping into the Gauntlet, set `visible: false` as soon as a foe disintegrates into ash, include all named team members, and draw gauge/text badges *after* overflowing bars so `MAX!!` is never buried). Capture explicit `--at` action-peak stills alongside `audit_chapter.py` and run a mandatory independent `research` Visual & Story Auditor subagent pass before finalizing.

28. **Beams Crossing Foreheads/Callouts, Child/Mini Seated Clipping & Opaque Alpha-Cutout Planes:**
    - **Cause:** Horizontal laser/energy beams drawn at eye level slice straight across foreground character foreheads or active callout labels; placing an `isChild: true` actor at adult seat depth (`z = -0.22`) hides their torso behind an adult throne front lip; and transparent `createCanvasTableau` planes with `depthWrite: true` punch rectangular holes through layered flames/silhouettes behind them.
    - **Fix:** Keep horizontal beams below shoulder level or clear of active callout Y-bands; seat `isChild: true` actors slightly forward (`z >= -0.14`) and elevated on adult cushions so chest/belt read cleanly; and use `stage_kit.js`'s `art()` (and `createCanvasTableau` default `depthWrite = !transparent`) on every transparent Canvas2D layer.

29. **Cage/Chamber Front Bars Blocking Faces & Leftover Temp WAV/PNG Bloat:**
    - **Cause:** Symmetric cylindrical Sculta cages or chambers often place a vertical upright bar straight over an enclosed actor's nose/eyes, and keeping `*_c*_raw.wav`/`*_merged.wav` intermediates plus raw `pN_ours/` PNG dumps bloats project storage by 100–600 MB per episode.
    - **Fix:** Call `widenFrontSightline()` from `engine/sets/stage_kit.js` on any loaded Sculta cage/chamber housing an actor, retain only compact `rant_batches/` caches needed for `--dsp-only` tweaks (purge once finalized), and delete raw PNG audit dumps once a chapter passes visual sign-off (retaining only compact JPEG audit contact sheets).

30. **Plain/Boring Empty Backgrounds, Cropped Landmarks & Hard Mist Seams:**
    - **Cause:** Flat solid-color walls, empty two-stop gradient skies, untextured boxes behind actors, hard rectangular top edges on semi-transparent mist/smoke planes, or backdrop landmarks painted outside the live camera frustum make shots feel cheap and amateur.
    - **Fix:** Every shot must exhibit multiplane depth (foreground framing + textured/patterned midground architecture/props + rich atmospheric vista + soft motes/light pools). Apply a vertical `destination-in` top-edge alpha fade on mist/smoke planes, and compute exact visible `(cx/w, cy/h)` backdrop coordinates from camera distance/FOV before painting landmarks. Reject plain/boring backdrops as `MAJOR` defects (`< 9.0/10`) during the independent visual audit.

31. **Wasted `16:9 -> 9:16` Double Renders, Misheard Subtitles & Buried Whisper Endings:**
    - **Cause:** Building/rendering `16:9` only to convert afterward doubles render time and hides vertical framing/void bugs until late; uncleaned WhisperX transcripts slip wrong names (`"Dr. Goon"` instead of `"Dr. Doom"`) into subtitles; and `[SOFT]` whispered endings (15–20 dB quieter with spiky crest factors), bass-only pads (`82–164 Hz`), un-overlapped movement cuts, and silent closing SFX tracks make endings feel dead on phone/laptop speakers.
    - **Fix:** When `9:16` is the target/only output, author, review, and render natively at `1080x1920` from Round 1 (no post-hoc converter script). Clean `manifest/narration.json` names/proper nouns and glue multi-word titles (`"Dr. Doom"`, `"Castle Doom"`) before rendering subtitles at `y = 75.5%`. Avoid `[SOFT]` on endings (use `[ASIDE]` or `[RANT]`), overlap music movement crossfades by `+0.45 s`, keep ending pads/arps midrange-present (`cutoff >= 1450–1950 Hz`) with closing SFX/reaction stings, and verify per-clause `ebur128` LUFS on the final MP4 so every spoken clause sits within `~3 LU` of `[RANT]` with zero 1s windows `< -24 dB` (and remember `ffmpeg` `acompressor` `makeup` is linear, not dB).

32. **Transparent Floor `art()` Overdraw, Off-Frame Pillar Shadow Stripes & Curved-Hull Placard Clipping:**
    - **Cause:** Full-coverage floor `art()` planes placed at `z > 0` with default `transparent: true, depthWrite: false` sort closer to the camera than transparent VFX behind their origin (`z < z_floor`), silently erasing foreground VFX/labels; off-frame flanking pillars cast vertical key-light shadow stripes across close-up faces; and curved cylindrical hulls (`rTop`) clip mounted placards placed inside the hull radius or occlude backdrop inserts placed behind the shell.
    - **Fix:** Set `renderOrder = -10; material.transparent = false; material.depthWrite = true;` on full-coverage floor `art()` planes and `renderOrder >= 16` on foreground VFX overlays. Set `castShadow = false` / `userData.noShadow = true` on off-frame flanking pillars that slice shadows across faces. Check curved hull radius before placing mounted signs (`z > rTop + 0.15`) or in-hull backdrop flashes.

33. **`CutoutCharacter` Back-View Emblem/Buckle Bleed & Face-Covering Arm Z-Order:**
    - **Cause:** `_drawBackView()` still paints `chestEmblem` and `buckleColor` onto the character's spine if defined on the cast entry, and `_drawArm()` executes before head rendering so arms raised across the face (e.g., facepalms) render *behind* the head as a stump behind the jaw.
    - **Fix:** For rear/OTS shots, define a lightweight `<char>_back` cast entry omitting `chestEmblem` and `buckleColor`. For foreground face-covering gestures (facepalms, eye-covers), hide the base arm (`leftArm: { hidden: true }`) and paint the connected foreground sleeve + palm inside `drawPostMask` gated by a `poseOverrides.cue`.

34. **Native `9:16` Insert Shake Leaks, Narrow Horizontal Backdrop Band & Final Subtitle Cutoff:**
    - **Cause:** On `9:16` (`aspect = 0.5625`), insert cards sized to exact viewport bounds expose black border slivers during camera `shake` (`amp 0.16–0.18`); wide `17–18`-unit backdrop planes only show `~x ∈ [0.36w, 0.64w]` horizontally (cropping twin planets/landmarks placed at `0.25w/0.75w`); and final WhisperX captions ending right at the last spoken syllable vanish before the held end-frame.
    - **Fix:** Overscan full-bleed `9:16` insert planes by `~15%` (`12.4 × 22.0` at `z = -4.6` with `INSERT_CAM` at `z = 10.15 → 9.90`, `fov: 42`, `portraitFov: 1.78`). Place `9:16` backdrop landmarks inside `x ∈ [0.37w, 0.63w]` and `y ≈ 0.44h–0.47h`. Extend the last caption event's `end` to `Math.max(end, totalDur - 0.05)` and verify the tail frame (`--at <totalDur - 0.05> --no-end`).

35. **Headless Chromium Missing Unicode Glyphs, Multi-Ellipse Cloud Notches & `drawPalm` Right-Hand Lock:**
    - **Cause:** Headless Linux Chromium lacks Runic/exotic Unicode glyphs in standard serif fonts (rendering invisible/blank characters); chaining multiple `ctx.ellipse()` calls inside one `beginPath()` connects them with diagonal notch chords; and `CutoutCharacter` invokes `cfg.drawPalm(ctx, rightHand, state.cue)` strictly on `rightHand` (screen-right), so placing a pouring/serving actor to the right of a table points props away from the target.
    - **Fix:** Draw mystic runes/symbols as explicit Canvas2D vector paths (`moveTo`/`lineTo`), wrap each cloud ellipse in its own `beginPath() ... fill()`, and block `drawPalm` table/prop interactions so the actor's screen-right `rightHand` reaches naturally over the target.

36. **Full-Res PNG Spot-Checks, Dual-Cadence Window Selection & High-Retention Shorts Pacing:**
    - **Cause:** Downscaled contact sheets can hide subtle Z-order/limb contacts (e.g., foreground cage bars vs arms); testing `verify_render.py` on a shot with heavy continuous camera push-in, DOF blur, and particle motes masks the `12 fps` rig sawtooth ratio (`~1.08x`); and long Shorts shots lose retention.
    - **Fix:** For `45–60 s` Shorts, target `~1.8–2.1 s` average shot pacing (`>= 1.35 s` floor) with distinct camera/action shifts every ~2 s. Run **`helium`** workers + a separate unbiased **`neon`** critique agent (swarm when parallel lanes are optimal) for a **maximum of `6` critique-and-fix loops** (early exit at all shots `>= 9.0/10` with zero CRITICAL/MAJOR; note quota `429`s transparently if encountered). Inspect raw `1080×1920` PNGs directly when diagnosing limb/occlusion bugs, and pick a steadier acting window if a busy shot masks `verify_render.py`'s `>= 1.25x` sawtooth proof.

37. **Silent Front-View Fallback on `*_back` Actors & Open-Jacket Shirt Bleed:**
    - **Cause:** `CutoutCharacter` only calls `_drawBackView()` when `state.view === "back"`, while `acting_presets.js` defaults `view` to `"front"`. Passing `id: "<char>_back"` alone silently renders front eyes/faces. Additionally, `_drawTorso()` paints contrasting shirt `torsoColor` right down the back of open-jacket `*_back` rigs.
    - **Fix:** Always pass `{ view: "back" }` in `actBeats(..., extra)` for every `*_back` actor, and set `torsoColor` equal to `jacketColor` on open-jacket `*_back` cast entries.

38. **Shock/Defeat Blink Blankouts, Dark-on-Slate Callouts & Tension-Hold Subtitle Gaps:**
    - **Cause:** Random 12 fps blinks inside short shock/defeat close-ups draw blank pupil-less cream ovals; dark-colored callout labels vanish against mid-dark slate mountain/sky backdrops; and intentional audio tension holds (`0.4–0.6 s`) outlast the preceding WhisperX word's `end` timestamp, flashing a blank subtitle bar on peak hold frames.
    - **Fix:** Pass `poseOverrides: { blink: 0 }` on short dramatic/shock/defeat shots; use bright high-contrast colors (`#FFD84D` / `#F6F5F0` + `halo: true`) over mid-dark slate/crimson vistas (reserve dark charcoal strictly for bright solid skies); and extend the preceding word's `end` inside `manifest/narration.json` (metadata only — never touch locked `narration.wav`!) across intentional tension holds.

39. **Hard-Edge Gradient Overlay Seams & Caped-Rig Chain Occlusion:**
    - **Cause:** `createRadialGradient` radii `> 0.45w` inside `fillRect(0, 0, w, h)` clip sharply at `art()` plane borders, stamping visible vertical translucent rectangles behind spires; and `shoulder` angles `< ±1.72 rad` tuck hands behind `frontDrapes` capes so chains/beams look glued to collars/chests.
    - **Fix:** Keep soft overlay gradient radii `<= 0.44w` so alpha hits `0` strictly inside plane bounds; raise `leftArm`/`rightArm` to `shoulder: ±1.72..2.02 rad` whenever anchoring chains, shackles, or beams to caped rigs; and re-check `isDay`/`bpFix`-style mode allowlists whenever adding new set sub-modes.

40. **KO Floor Clipping, Wide `drawChest` Arm Swallowing, Dark Hair Vanishing & Stray Motes:**
    - **Cause:** Placing downed/KO characters at negative `y` (`-0.20` to `-0.32`) buries feet/torsos beneath `y = 0` decks and lets glowing floor stripes slice across heads; `CutoutCharacter` draws arms *behind* `drawChest`, so oversized muscular torsos (`> 1.04 * TORSO_W`) swallow `relaxed` arms completely; near-black hair (`#182018`) melts into dark interiors; unguarded `drawComplexion` hooks paint face bruises onto `*_back` skulls; and forward ember motes pop up on legs/faces like stray dots.
    - **Fix:** Keep grounded/KO actors at `y >= 0.02..0.06` (use `squashY`, tilt, and splayed arms instead of sinking underground). Cap muscular `drawChest` width at `<= 1.04 * TORSO_W` (and splay KO arms `shoulder: ±0.86..0.94`). Lift dark hair to `#2C3528`+ with a subtle crown rim highlight on dark sets. Guard custom face/bruise hooks with `if (state?.view === "back") return;`. Push ambient ember motes behind the hero acting plane (`z <= -2.0`).

41. **Disk-Full `ENOSPC` Render & `hyperframes snapshot` CLI Changes:**
    - **Cause:** When `/home` runs out of space (`ENOSPC`), `npx hyperframes` fails writing to `~/.npm`, and `/home/.local/bin/hyperframes` opens the Electron desktop GUI instead of the CLI. Older `--out` / `--sheet` snapshot flags also fail on current HyperFrames CLI.
    - **Fix:** Invoke `./node_modules/.bin/hyperframes` directly with `TMPDIR=/tmp`. Use `--output <dir>` (not `--out`), skip `--sheet` (stitch contact sheets with PIL), and read `at-<sec>s.png` filenames.

## 2. Mandatory Pre-Render Verification Checklist

- [ ] `npm run build` runs hardened `validate_episode.mjs` (`0` errors: valid props, `arms`, `expression`, `mouth`, `hand` enums, valid cast IDs, zero static actors, zero 1-arg `springPop` calls, timeline continuity, `hemi/key <= 0.78`, zero `.emissive` crashes, zero chained `.rotate*().translate*()`, all `<audio>` WAVs present) and compiles the unified browser IIFE bundle cleanly.
- [ ] `npx hyperframes check "episodes/<slug>" --json --timeout 120000` returns `"ok": true`, `0` errors, `0` warnings.
- [ ] `python3 scripts/audit_chapter.py ...` + explicit `--at` action-peak snapshots (`./node_modules/.bin/hyperframes snapshot --output <dir>`) are inspected by **an independent unbiased `neon` critique agent** (fixes run by **`helium`** workers; swarm when optimal; **max `6` critique-and-fix loops**) muted against `direction/script.txt` (all shots `>= 9.0/10`) **AND** critical transitions are played/scrubbed in live HyperFrames Studio preview:
  - [ ] Zero crude primitive VFX (`wireframe: true` cages, cylinder-pipe lightning/timelines/siphons, macaroni toruses, spinning-top cones, hexagonal dust motes).
  - [ ] Every callout arrow (`S01..SN`) points directly toward its target character's head/hood edge with zero empty-space miss, zero face slash, and zero text collision.
  - [ ] Every hand-to-VFX anchor (beams, siphons, lightning, shields, raised gauntlets/weapons) connects cleanly to visible raised hands above cape drapes; zero backwards `flipX` chest emblems; `blink: 0` on intense focus close-ups; zero `bodyLean` escape outside bubbles/spheres.
  - [ ] No clipped heads, no cut-off chins on close-ups, no tiny characters lost in wide sets, and no cropped broadcast/HUD badges.
  - [ ] **100% lineless style unity:** huge touching oval eyes + crisp catchlights + zero outer black strokes on all characters, hands, custom poses, and identity reveals (zero outlined 2D clipart or screen-space face smears).
  - [ ] No Z-fighting, seat/prop clipping, floating unheld props, or hands/lids/energy strands/dates blocking faces, nods, or VFX.
  - [ ] Optical DOF shots explicitly pass `dof: { enabled: true, ... }`; crisp dark contrast with practical light pools (no milky interior fog haze, no blown-out yellow/skin bloom halos).
  - [ ] Rich architectural detail, **zero plain/boring solid-color or empty gradient backgrounds**, soft edge-faded mist/smoke planes (zero hard horizontal seams), frustum-calibrated backdrop landmarks, staggered ensemble depth (zero flat bowling-pin rows), distinct non-duplicated camera paths, seamless finale loop (if scripted), and zero live Studio playback freezes or material errors.
  - [ ] If targeting `9:16` (`1080x1920`): authored & audited natively in portrait (zero top/bottom void gaps, tall backdrop/pillar extensions), WhisperX transcript names cleaned & proper nouns glued on subtitles at `y = 75.5%`, zero unrequested hook banners.
  - [ ] Multi-chapter seeks land on exact local chapter shots (verified by snapshotting Ch 1 and Ch 2+ timestamps from root `index.html`), and locked audio WAV checksums remain unchanged after visual passes.
  - [ ] 3D-projected callout labels (`targetActor` / `targetWorldPos` / `meshAnchor` + `halo: true`) track cleanly across camera moves, never invert on edge clamps, and never collide with faces or props.
- [ ] Post-render `verify_render.py` confirms:
  - [ ] Exact target resolution (`1080x1920` for native `9:16`, or `1920x1080` / `3840x2160` for `16:9`), `24/1 fps`, expected frame count.
  - [ ] Mixed audio `-16` to `-11 LUFS`, true peak `<= -1.0 dBFS`, zero 1s windows `< -24 dB` across active runtime, and per-clause `ebur128` LUFS for `[ASIDE]` / ending lines within `~3 LU` of `[RANT]` (no `[SOFT]` whisper endings unless explicitly requested).
  - [ ] Alternating `24 fps` / `12 fps` sawtooth pixel-diff ratio `>= 1.25x` during acting shots.
