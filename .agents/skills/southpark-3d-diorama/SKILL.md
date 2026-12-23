---
name: southpark-3d-diorama
description: >-
  Create 100% code-only narrated animated explainers and superhero/history lore videos in the
  Rover Explains / South Park-inspired 3D paper-theater diorama style using HyperFrames, Three.js,
  procedural lineless Canvas2D cutout character rigs, WhisperX alignment, and Gemini TTS + procedural
  soundtrack/SFX — with zero AI-generated images. Use when the user asks for a Rover Explains style
  video, South Park-like 3D diorama cartoon, The Cape Files episode, lineless 2.5D cutout animation
  in Three.js + HyperFrames, or a procedural code-only animated documentary.
---

# South Park 3D Diorama Engine (`southpark-3d-diorama`)

Builds deterministic, 100% code-rendered animated documentaries in **`9:16` (`1080x1920`, native-first whenever vertical Shorts/Reels/TikTok is the target/only output)** or **`16:9` (`1920x1080` or `4K 3840x2160`)** at `24 fps`, combining **flat-shaded low-poly 3D sets** (`Three.js`), **lineless 2.5D modular vector cutout characters** placed inside 3D space, a **dual-cadence animation clock** (`24 fps` smooth camera/particles + `12 fps` stepped character poses/flames/lightning), and **HyperFrames** deterministic frame-by-frame rendering. Zero AI images or runtime-loaded external rasters are used anywhere.

## When to Read Reference Guides

Load only what the current task needs:

| Need | Reference |
| --- | --- |
| Exact character proportions, eye/mouth/hand/mask anatomy, lighting/DOF/bloom presets, camera trigonometry | [visual-spec.md](./references/visual-spec.md) |
| **Bob 3D (Primary)** & Sculta (Fallback) `.pipe`/`.sculta` → `.glb` environments, props & vehicles (`bob eval --scene`, `loadScultaAsset`) | [sculta-props.md](./references/sculta-props.md) |
| Narration (Comic Flash `orus_clean` `rubberband 1.22x @ 1.18x` + default `stop_silence=0.045` trim + `<= 3 word` `0.90x` deep highlights), WhisperX word alignment, brisk ironic score & default `sfx/` meme SFX (`myinstants.com`) | [audio-pipeline.md](./references/audio-pipeline.md) |
| Visual audit loop, side-by-side comparison, common pitfalls (GLSL NaN bloom, arm sign, throne Z-clip, cadence proof) | [QA-checklist.md](./references/QA-checklist.md) |

## Upstream Story Handoff (`rover-story-director`)

Before scaffolding or rendering, check whether the user already provided a script/storyboard or a 1:1 reference video:
- **Starting from just a topic** (e.g., *"Make a Cape Files video about Magneto"*): read and run [`rover-story-director`](../rover-story-director/SKILL.md) **first** to produce a validated `episodes/<slug>/direction/` package (`research_brief.md`, `script.txt`, `STORYBOARD.md`, `storyboard.json`, `audio_cues.json`), then consume those exact files below.
- **Starting from an existing `direction/` package or reference video:** jump straight to Step 1 below.

## End-to-End Production Workflow

### 0. Lock Target Aspect Ratio (`9:16` Native-First Rule) & Conditional Reference Check
- **Native `9:16`-First (Avoid Double Renders):** Whenever the final output is vertical (`9:16` Shorts/Reels/TikTok — primary or only deliverable), **author, frame, subtitle, audit, and render natively at `1080x1920` from the very start** instead of building/rendering `16:9` first and converting afterward. This halves render time and lets the independent visual reviewer judge the true vertical framing and subtitle placement on Round 1. Build `16:9` only when `16:9` (or both formats) is explicitly requested. *(Deterministic post-hoc `16:9 -> 9:16` conversion scripts are intentionally paused.)*
- **Conditional Anchor Comic/Panel References:** Only fetch real comic pages/panels (e.g., public Fandom DB API, resized `<= 1280px` JPEG into `episodes/<slug>/direction/refs/`, visually inspected with `read_file`, summarized in `direction/comic_refs.md`) **when there are NOT enough reference images** already supplied for key hero shots, sets, or iconic silhouettes. If the user/episode already provides enough reference images, skip fetching and translate those directly. Never load `direction/refs/*` at runtime (pre-production design reference only; zero AI images).

### 1. Scaffold a New Project or Episode
Run the bundled scaffolder to copy the reusable `engine/`, `package.json`, esbuild bundler, and starter episode templates into a target workspace:

```bash
node /home/jed/.agents/skills/southpark-3d-diorama/scripts/scaffold_project.mjs "<target-dir>" --episode "<episode-slug>"
cd "<target-dir>"
npm install --no-audit --no-fund
```

If adding a new episode inside an existing workspace that already has `engine/`, pass `--episode-only` so `engine/` is preserved intact.

### 2. Lock Audio & Measured Word-Level Pacing First (Deterministic Pipeline)
Never animate blind to guessed durations. Choose one of two audio modes (details in [audio-pipeline.md](./references/audio-pipeline.md)):
- **Option C (Hybrid Manual AI Studio — Default / Preferred):** User generates a clean, zero-rasp WAV in Google AI Studio (`gemini-3.8-flash-tts`, **`Orus`** default; alts `Zubenelgenubi` / `Achird`; clean Style Instructions banning `raspy/gritty/screaming/hoarse`, lowercase rant swears in one unbroken block per clip, `<...>` tags only, no `"fast-talking"`). Agent archives raw upload, verifies parody names via Whisper, and runs [postprocess_aistudio_wav.py](./scripts/postprocess_aistudio_wav.py) with **default Comic Flash `orus_clean` pacing** (internal dead-air trim ON via FFmpeg 6.1 `stop_silence=0.045`, `aresample=44100`, `rubberband` `pitch=1.22` `tempo=1.18` `formant=preserved`, smooth de-rasp EQ, **ZERO `asoftclip`/`tanh`**, **ZERO `asetrate`**, `-18.5 dB` RMS, `alimiter=level=false`, `~230–245 WPM`), **`<= 3 words` deep slow-mo highlights** (`0.64x` @ `0.90x`, `-15.2 dB`), `--pad-tail 0.45`, and `--verify-whisper`. Default SFX for Comic-Rant Shorts come from **`sfx/`** (skill backup `kit/sfx/`, sourced from `myinstants.com`) locked to Whisper timestamps (details in [audio-pipeline.md](./references/audio-pipeline.md)).
- **Option B (Automated Gemini API Batch — Fallback):** Generate narration from tagged `direction/script.txt` (`[RANT]` / `[RAGE]` / `[ASIDE]` / `[SOFT]` + `[0.XXs]` gaps; **avoid `[SOFT]` on endings by default**) with `gemini-3.1-flash-tts-preview` (`Puck`, lock-on fallback `gemini-2.5-flash-preview-tts` — **NEVER downgrade to `flash-lite-tts`!**) using [generate_tts.mjs](./scripts/generate_tts.mjs). Align word boundaries via sibling `align_rant_batches.py`, apply `refmatch` pitch/EQ/speed on `RANT`/`ASIDE` (`-18.5 dB`) plus deep-voice highlight on `RAGE` (`0.64x`/`0.72x`, `-15.2 dB`), and limit master bus at `-1.5 dBFS`, padded to an integer `24 fps` duration. Run local `whisperx` for exact word-level timestamps, write `direction/chNN_audio.json` (pairing ironic wholesome/nostalgic piano-strings music at `-22` to `-25 dBFS` + SFX + stereo vocal reactions), and run **[compose_soundtrack.py](./scripts/compose_soundtrack.py)**.
- **Option A (1:1 Reference Sync):** Mount the reference media directly as `<audio id="master-audio" src="assets/ref.mp4">` and extract cuts/words from it.

### 3. Build Vertical Slice First (For Long Films > 2 min)
Before building a 10–25 minute video (~300–600 shots), build and visually verify a **45–65 second vertical slice (~20–26 shots)** covering every core visual archetype (wide establishing set, close-up portrait with DOF, OTS reverse angle, foreground parallax, multi-character acting, VFX insert, and diegetic callout label). Scale across remaining chapters only after visual sign-off.

### 4. Author Story-Native Cast, Stage-Kit Multiplane Sets, and Compact Shot-DSL Manifests
1. Translate `direction/storyboard.json`'s `cast[]` declaratively into `episodes/<slug>/manifest/cast.js` with **exact 2-space indentation** per cast key (so `validate_episode.mjs` auto-discovers every ID). Reuse `CutoutCharacter` built-ins (`jacketColor`, `mummyBandage`, `cloakWrap`, `monkSash`, `crown`, `robotDamaged`, `pose.maskOpen`, `hideLeftArm`/`hideRightArm`, and all 22 Hand-FK props) plus **custom lineless paint hooks** (`drawAura`, `drawComplexion`, `drawChest`, `drawHelmet`, `drawPostMask`, `chestEmblem`, `emissiveLift`) for iconic superhero materials (rock plates, chrome skin, flame/solar auras, chest amulets, battle cracks) in 5–15 lines without external rasters.
2. **Build concise, high-craft multiplane sets with `engine/sets/stage_kit.js`, `prefabs.js` & `illustrations.js` (One-Shot Craft Architecture):** Import `floor`, `wall`, `vista`, `trim`, `panel`, `art` (auto-aspect `createCanvasTableau` with `depthWrite: false`), `poly`, `disk`, `lightColumn`, `spell`, `spellImpact`, `decorateSet`, `widenFrontSightline`, and `box/drum/ball/ring/glow` from `engine/sets/stage_kit.js` so every bespoke multi-mode set stays crisp (`~80–130 lines`) with zero Three.js boilerplate bloat.
   - **Non-Destructive Set Decorators (`decorateSet`):** When a later chapter needs a chapter-specific tweak on a shared earlier set (e.g., swapping a news monitor headline or adding heaven clouds), wrap the base factory with `decorateSet(createBaseSet, (scene) => ...)` instead of mutating earlier chapters' shared set files.
   - **Multiplane Animated Canvas2D Depth Sandwich:** Layer procedural vector `art(..., (c,w,h,t) => ...)` plates across real Z-depth (`z = -10` sky vista, `-5.5` giant looming silhouettes, `-4.5` animated flames/atmosphere, `-2.3` banners/pillars, `-1.2` foreground clutter, `y = 0.008` horizontal floor cracks/mandalas, `+0.25` foreground chains/sparks) around 3D props & characters — `depthWrite: false` prevents black alpha-box cutouts automatically.
   - **Anti-Plain / High-Quality Background Law (Zero Empty Walls or Voids):** Never ship flat solid-color walls, empty two-stop gradient skies, or bare untextured planes behind actors. Every set must combine **all 5 richness layers**: (1) textured/patterned masonry, wood, marble, or panel walls with baked corner AO (`createMultiplaneWall` / `castleStoneMat`), (2) atmospheric multi-stop skies/vistas with organic clouds, distant spires, mountain ridges, or starfields (`createSkyVistaLayer` / custom `art()` vistas), (3) midground storytelling architecture, silhouettes, banners, and micro-clutter (`createMicroClutterStrip`), (4) asymmetric foreground framing elements/silhouettes (boughs, columns, railings, boulders, debris), and (5) soft edge-faded atmosphere/mist/light pools (`destination-in` vertical top-edge fade on mist/smoke planes so no hard horizontal seam ever appears). Compute the exact visible backdrop viewport fraction (`cx/w`, `cy/h`) from each shot's camera distance/FOV before placing background landmarks so nothing clips off-frame on Round 1.
   - **Native `9:16` Set Sizing & Word-Synced Subtitles:** When building natively at `1080x1920`, extend floors, sky/backdrop fill planes, columns, and hanging banner cords well past top/bottom vertical frustum edges (zero void gaps at top/bottom), clean WhisperX transcript mishears in `manifest/narration.json` before captioning, and draw mixed-case `Poppins 900` word-synced subtitles (`#FFE066` active word pop, `#090B12` outline, proper-noun glue so titles like `"Dr. Doom"` / `"Castle Doom"` never split) at safe zone **`y = 75.5%`** — **zero hook banner unless requested**.
   - **Muted-Background / Vibrant-Character Law:** Keep walls, stone, and vistas slightly dusted/desaturated (`luma >= 0.16`, never crushed dark brown/black) with `hemiIntensity <= 0.68 * keyIntensity` so vibrant characters pop immediately off the screen.
   - **3D Tabletop vs. 2D Vertical Plate Law:** Use **true multi-part 3D props** for horizontal tabletop items (food spreads, plates, goblets, books, paperwork stacks, lab instruments) seated cleanly on top of the tabletop — never slice a flat 2D billboard vertically through a 3D table! Reserve 2D illustrated plates for vertical walls, vistas, framed signs, and hero inserts.
   - **Hero Illustration Parity & Dedicated Inserts:** Never replace blueprints, masks, tools, banners, or background armies with crude `fillRect` stick-figures or untethered floating planes; cut to dedicated `panel` / `createHeroInsertCard` close-ups for iconic joke/prop beats (diplomas, OBEY dials, grain charts, headlines, decrees).
   - **Canvas2D VFX Over Crude 3D Primitives Law:** Never fake organic energy VFX, skulls, halos, portals, lightning, force-fields, or planets using raw primitives (`CylinderGeometry` pipes for lightning/timelines/siphons/flames, chunky `TorusGeometry`/`RingGeometry` hoops for fire/bubbles/portals/halos/shockwaves, `wireframe: true` cages for skulls/holograms, `ConeGeometry` spinning-top islands/meteors, or `CircleGeometry(..., 6)` hexagonal dust). Use `stage_kit.js` (`art`, `lightColumn`, `spell`, `spellImpact`) and `createCanvasTableau` 2D VFX billboards + painted planet spheres.
   - **Prioritize Bob 3D Full-Environment Hybrid (`sculta-props.md`):** Default to **Bob** (`/home/jed/.local/bin/bob eval --json --scene --out <name>.glb <name>.pipe`) for 3D environments, floors, walls, pods, furniture, vehicles, and hero objects (+ Bob path-traced `world(...)` sky PNG backdrops), keeping **ONLY characters as lineless 2D `CutoutCharacter` rigs** + crisp `vfx_2d.js` cards. `CapeDirector.init()` natively awaits `if (inst.ready) await inst.ready;` before shadow traversal and frame 0; call `widenFrontSightline()` if an actor stands inside a cage/chamber. Keep Sculta (`sculta-3d`) as an optional fallback.
3. **Author Compact Shot-DSL Chapter Manifests (`roles` + `spaces` + `beats` + `direct()`):** Translate `storyboard.json.shots[]` into `episodes/<slug>/manifest/chNN_*.js` using exact global-seek `24 fps` frame boundaries (`F(n) = (offsetFrames + n) / 24 - offsetSec` or `+(n / 24).toFixed(6)`) locked to WhisperX clauses. Prefer a concise chapter `direct(n, len, room, roster, dist, flags)` helper over 50 KB of hand-repeated shot objects: declare `const roles = {...}`, `const spaces = {...}`, and `const beats = { code: 'expr1 mouth1 arms1 expr2 mouth2 arms2' }` (automatically checked by `validate_episode.mjs`!), feed every actor through `actBeats()` (zero static `animate: () =>` blocks!), vary camera azimuth/elevation cleanly, trigger synchronized impact `shake` + `flash` on action flags, bind held props via `propHand: "left" | "right"`, keep horizontal beam/laser FX clear of faces & active `callout` Y-bands, pull seated `isChild: true` actors slightly forward/elevated (`z >= -0.14`) on adult thrones so seat fronts never cover their torso, use 3D-projected `callout` (`targetActor` + `halo: true`), and explicitly set `dof: { enabled: true, ... }` when DOF is intended. Never let non-triptych shots flash under `1.35 s`.
4. **Auto-wire multi-chapter HTML & entry with `scripts/compile_chapter.mjs`:** Never hand-write repetitive `compositions/chNN_*.html`, `src/episode_entry.js`, or `index.html` audio/track offsets — run `node scripts/compile_chapter.mjs --episode <slug> --chapter <chNN_name> --phase <N> ...` to auto-measure WAV durations, generate the exact sub-composition template, and idempotently wire `episode_entry.js` & `index.html` (`--dry-run` supported!).
5. **Storage Hygiene Law:** `generate_tts.mjs` keeps compact cached `rant_batches/` WAVs + `alignment.json` so `--dsp-only` and `--realign` tweaks cost 0 extra API calls; once an episode is finalized, remove bulky raw `pN_ours/` PNG dumps and keep only the compact labeled comparison/close-up JPEG sheets so projects never bloat disk storage.

### 5. Automated Craft Linter, Contract-Check & Close-Up Visual Audit Loop (Mandatory)
Never jump straight to a full MP4 render without running this 3-step deterministic gate:

```bash
npm run build   # Runs hardened scripts/validate_episode.mjs && esbuild bundle
npx hyperframes check "episodes/<slug>" --json --timeout 120000
python3 scripts/audit_chapter.py --episode "<slug>" --chapter "<chNN_name>" --offset <sec> \
  --closeups <S_hero1,S_hero2,...> --out-dir "<scratch-dir>"
```

1. **Build-time static craft & crash gate (`validate_episode.mjs`):** Fails fast on invalid `expression`/`mouth`/`hand`/`arms`/`prop` strings (all 22 props + `ARM_PRESETS` allowlist), unknown cast IDs, static `animate: () =>` blocks, 1-arg `springPop(...)` `NaN` bugs, `flipX: true` on emblem-bearing heroes, `wireframe: true` hologram cages, timeline gaps/overlaps, flat lighting (`hemi/key > 0.78`), `.emissive` mutations on `emissiveMat()` (`MeshBasicMaterial` crash!), chained `.rotate*().translate*()` local-axis bugs, missing `<audio>` WAV files, crushed dark interior walls, and runaway WhisperX WPM (`> 250 WPM`).
2. **Contract check (`hyperframes check`):** Must pass with `0` errors and `0` warnings across lint, runtime, layout, craft, and audio.
3. **Universal snapshot + action-peak capture + Helium/Neon Swarm Audit Loop (Mandatory, max `6` rounds):**
   - **Team & Orchestration:** Run workers on **`helium`** (`gemini-helium-high`/`gemini-helium-xhigh`) and the separate read-only unbiased critique agent on **`neon`** (`gemini-4-neon-high`). Use a **swarm** whenever parallelizing independent workstreams (e.g., Bob 3D sets, cast gear, shot staging, critique) is optimal.
   - **Capture:** Run `audit_chapter.py` to capture EVERY shot midpoint + zoomed `*_closeups_verify.jpg`, **plus** capture key action-peak timestamps via `./node_modules/.bin/hyperframes snapshot ... --at <peak_times> --output <dir>` (impacts, shatters, transforms, callout peaks).
   - **Critique (`neon`):** Have `neon` inspect all contact sheets muted against `direction/script.txt`, score every shot `S01..SN`, and flag any muted-clarity gap, crude 3D primitive VFX, misaligned callout arrow, floor clipping, missing limbs, or hand-to-VFX drift.
4. **Fix (`helium`) & re-audit (`neon`)** every shot scoring `< 9.0/10` (plus scrub live HyperFrames Studio preview across transitions) for a **maximum of `6` critique-and-fix loops** (early exit once all shots score `>= 9.0/10` with zero `CRITICAL`/`MAJOR` defects), verifying locked audio WAV checksums remain unchanged. *(If a pinned model hits quota `429`, report it transparently instead of looping failed retries.)*

### 6. Render, Post-Render Verification & Optional Facebook Reels Clipping
Render the target master via HyperFrames at its native authored resolution (**`1080x1920`** for native `9:16` Shorts/Reels/TikTok, or `1920x1080` / `3840x2160` when `16:9` is requested):

```bash
npx hyperframes render "episodes/<slug>" --fps 24 --quality high -o "episodes/<slug>/out/<slug>.mp4"
python3 /home/jed/.agents/skills/southpark-3d-diorama/scripts/verify_render.py \
  --video "episodes/<slug>/out/<slug>.mp4" \
  --acting-window <start_s>,<dur_s>
```

To slice a finished multi-chapter master into standalone **1–3 min Facebook Reels parts** (`Part 1`, `Part 2`, ...) with WhisperX word-synced captions, use `scripts/export_fb_reel.py`.

Verify that `verify_render.py` confirms:
- Exact resolution, `24/1 fps`, frame count, and stereo AAC audio
- Broadcast loudness (`-16` to `-11 LUFS`, true peak `<= -1.0 dBFS`)
- Alternating `24 fps` / `12 fps` sawtooth pixel-diff signature (`>= 1.25x` ratio on acting shots).

## Non-Negotiable Style Laws

1. **Zero AI images & conditional reference gathering** — every rendered set, texture seam, prop, VFX, and character is procedural code (`Three.js` + `Canvas2D`). Only fetch real comic/panel reference images into `direction/refs/` (pre-production only, zero runtime loading) when not enough reference images were already provided.
2. **Dual-cadence clock** — `24 fps` smooth camera/particles/globes; `12 fps` (`Math.floor(t * 12) / 12`) stepped character rigs, blinks, flames, and lightning.
3. **Strict lineless style-lock (zero style breaks)** — `0 px` outer black ink outlines everywhere on characters, hands, and special poses; zero noses on human faces; huge touching warm cream-white oval eyes (`#F5EFE4`) with flat-cut skin eyelids + darker crease strokes + single upper-left white catchlight dot, subtle directional volume gradients, chin-to-neck cast shadows, grounded foot contact shadows, and inter-layer cutout drop shadows. **Never** drop thick-outlined 2D clipart, off-model custom character tableaus, or screen-space face smears over `CutoutCharacter` rigs — build special poses (kneeling, lying down, mask/identity reveals via `pose.maskOpen`, hero gauntlets) inside `CutoutCharacter` or strictly reusing `anatomy_eyes.js` + identical lineless proportions 1:1.
4. **Multi-beat pantomime acting (`actBeats`), physical prop contact, staggered ensembles & audible vocal reactions** — characters NEVER freeze on one static `animate: () =>` expression; every actor uses `actBeats()` with strict fail-fast enums (`happy_closed`, `annoyed`, `curious`, `worried`, `grin_teeth`, `shout`, `o_small`, `wavy_nervous`); held props & handoffs bind physically to `propHand` palms (never levitating beside limp arms or blocking nods/eyes); group scenes use staggered V-formations/height tiers with contrasting reactions (never flat bowling-pin rows); and every act schedules 16+ stereo-panned character vocal reactions (`laugh`, `scoff`, `gasp`, `plead`, `bark`, `sigh`) plus scene ambience.
5. **High-density non-flat 3D environments, zero plain backgrounds & cinema contrast** — ban flat solid-color walls, empty gradient skies, or bare untextured planes behind actors; compose layered multiplane sets with `engine/sets/prefabs.js` (`createMullionedWindow`, `createLayeredTree`, `createPaintedVistaPlane`, `createBillowingSmoke`, `createSunbeamShaft`, `createBookshelf`, `createCanvasTableau`, `createRadialSunburst`), `MeshStandardMaterial` + `metalMat`, soft edge-faded mist (`destination-in` top-edge fade), frustum-calibrated background landmarks, auto-enabled real cast/receive shadows, `hemiIntensity <= 0.68 * keyIntensity`, `uBlackFloor` in `[0.030, 0.048]`, `fog: null` on interiors, `bloomThreshold >= 0.86`, and warm bright readable rooms (never dark muddy walls or pasted cones/boulders).
6. **Grounded vehicle, mount & parallax physics** — seated riders must never float in open air: build a recessed seatbox/cockpit with a foreground panel occluding lower legs, spin wheels at exact rolling kinematics ($\omega = -v / R$), articulate walking animals with 2-segment joints + ground dust puffs, and scroll travel shots in multi-layer camera-tracked parallax.
7. **Clean zero-rasp Comic-Rant narration (`orus_clean`) + deep-voice highlights & story-native worlds** — default to `orus_clean` (`aresample=44100`, `rubberband=1.22` `formant=preserved` @ `1.10x`, smooth de-rasp EQ, **zero `asoftclip`/`tanh`**, **zero `asetrate`/chipmunk**, `alimiter=level=false`, `-18.5 dB` RMS) **plus `<= 3 word` deep slow-mo highlights** (`DEEP`/`RAGE`: `0.64x` @ `0.82x`, `-15.2 dB`; legacy `refmatch` opt-in). Pair with ironic wholesome/nostalgic music underneath, per-clause `ebur128` verification on the final MP4, `100%` 1-frame hard cuts (`>= 1.35 s` per shot, avg `~2.4–2.9 s`), varied framing (OTS, foreground parallax, low-angle reveals), and bespoke `customSets` + `customLighting`.
8. **Animated Canvas2D VFX, Verified Arm/Callout Precision & Independent Audit** — ban crude `CylinderGeometry`/`TorusGeometry`/`wireframe: true` VFX and hexagonal dust; use animated Canvas2D `createCanvasTableau` billboards, painted `CanvasTexture` globes, soft radial motes, exact ray-to-head-edge callout arrows, valid `ARM_PRESETS` / explicit raised `leftArm`/`rightArm` angles above cape drapes, rigid-body center-of-mass counter-offsets inside rotating spheres, `blink: 0` on intense focus close-ups, and an independent subagent visual re-audit gating every episode to `>= 9.0/10` before render.
