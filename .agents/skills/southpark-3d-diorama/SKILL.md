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
| **Pure Bob `v1.3.1` Path-Traced Mode (Default for Max Quality / Zero Sculta)** — `bob-gpu` sets, non-coplanar floors, kinetic motion, `unit_quad.obj`, FG occlusion passes, Colab T4 batch render | [bob-pure-path-tracing.md](./references/bob-pure-path-tracing.md) |
| **Bob 3D GLB Hybrid** & Sculta (Fallback) `.pipe`/`.sculta` → `.glb` environments, props & vehicles (`bob eval --scene`, `loadScultaAsset`) | [sculta-props.md](./references/sculta-props.md) |
| Narration (**Option E: Qwen3-TTS + Chatterbox + Local RVC v2 Default** / Legacy AI Studio / Cartman RVC), WhisperX alignment, `bgm/` & `sfx/` | [audio-pipeline.md](./references/audio-pipeline.md) |
| Visual audit loop, side-by-side comparison, common pitfalls (GLSL NaN bloom, arm sign, throne Z-clip, floor blink) | [QA-checklist.md](./references/QA-checklist.md) |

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
Never animate blind to guessed durations. Choose the audio mode (full details in [audio-pipeline.md](./references/audio-pipeline.md)):
- **Option E (Zero-AI-Studio Open-Source Cast TTS + Local GPU RVC v2 — NEW DEFAULT / Preferred):** Replaces manual Google AI Studio and Gemini API rate limits completely. Author `episodes/<slug>/direction/cast_script.json` (single-narrator OR multi-character Kratod-style cast with `pause_after`, `speed`, and optional per-character `"rvc"` presets) and run the 1-command orchestrator **`scripts/run_cast_tts_colab.py`**:
  - Provisions/reuses a Colab `T4`/`L4` GPU via `google-colab-cli`, runs **Qwen3-TTS 1.7B** (`VoiceDesign` cached permanently in `tools/rvc/voices/` + `Base` voice cloning in native `float16` with per-speaker micro-batching) for crisp narration/dialogue and **Chatterbox Turbo/Standard** for expressive `[sigh]`/`[chuckle]`/`[laugh]`/`[cough]`/`[gasp]` & shouted lines (`exaggeration=0.72–0.85`).
  - Downloads `lines/` + new `voices/`, **immediately runs `colab stop`** (unless `--keep-session` is passed for a batch of episodes), runs local CUDA **Applio RVC v2** (`tools/rvc/models/*`, ~2s/line on RTX 3050 Ti) on character stems before stitching, and masters `narration.wav` + `narration.mp3` (`-15 LUFS`, `alimiter=limit=-1.5dB:level=false`, integer `24 fps`) + `narration_timeline.json`.
  - Use `--keep-session` across back-to-back episodes to skip the one-time Colab venv install and cut per-episode TTS to **~60–90 s** (or `~30 s` on `--gpu L4`).
- **Option C (Legacy Manual Google AI Studio — Optional):** Only if the user explicitly supplies a manual Google AI Studio WAV (`gemini-3.8-flash-tts`, `Orus`). Archive raw upload and run [postprocess_aistudio_wav.py](./scripts/postprocess_aistudio_wav.py) with `orus_analog` preset + `--verify-whisper`. Default SFX for Comic-Rant Shorts come from **`sfx/`** (`kit/sfx/`, `myinstants.com`) locked to Whisper timestamps.
- **Option D (Standalone RVC v2 Pass — Cartman / Single-WAV Conversion):** Run [apply_rvc_voice.py](./scripts/apply_rvc_voice.py) `--preset cartman` on any existing clean single-narrator WAV (`tools/rvc/`, `~1.7–2.0s`/chunk on local RTX 3050 Ti).
- **Option B (Gemini API Batch — Legacy Fallback):** Generate narration from tagged `direction/script.txt` via [generate_tts.mjs](./scripts/generate_tts.mjs) only when explicitly requested and `GEMINI_API_KEY` quota is available.
- **Option A (1:1 Reference Sync):** Mount reference media directly as `<audio id="master-audio" src="assets/ref.mp4">` and extract cuts/words from it.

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
   - **Prioritize Bob `v1.3.1` (`bob-pure-path-tracing.md`):** For zero-Sculta / max-quality GI, reflections, and motion blur, render all sets, floors, lighting, props, and transparent FG occlusion passes via `bob-gpu` (`tools/bin/bob` `v1.3.1`) on Colab T4, compositing **only characters as lineless 2.5D `CutoutCharacter` rigs** (`scripts/composite_pure_bob.mjs`). Keep the **live Three.js GLB hybrid** (`sculta-props.md`) for fast local WebGL iteration and Sculta as fallback. **Always** separate floor/stripe Z layers physically (zero coplanar blinking) and animate `posKeys`/`scaleKeys`/`rotKeys` + dynamic contact shadows (zero static standing statues).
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
python3 scripts/verify_render.py \
  --video "episodes/<slug>/out/<slug>.mp4" \
  --acting-window <start_s>,<dur_s> \
  --check-floor <static_shot_start_s>,1.0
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
7. **Zero-robotic Comic-Rant narration (`orus_analog`) + deep-voice highlights & story-native worlds** — default to `orus_analog` (`silenceremove` `stop_silence=0.09`, `aresample=44100`, pure analog `asetrate=52038` `1.18×` @ `atempo=1.000`, warm body EQ, gentle de-ess, **zero `rubberband` warble**, **zero `asoftclip`/`tanh`**, `alimiter=level=false`, `-18.5 dB` RMS) **plus `<= 3 word` deep slow-mo highlights** (`DEEP`/`RAGE`: `0.64x` @ `0.90x`, `-15.2 dB`; legacy `orus_clean` / `refmatch` opt-in). Pair with ironic wholesome/nostalgic music underneath, per-clause `ebur128` verification on the final MP4, `100%` 1-frame hard cuts (`>= 1.35 s` per shot, avg `~2.4–2.9 s`), varied framing (OTS, foreground parallax, low-angle reveals), and bespoke `customSets` + `customLighting`.
8. **Animated Canvas2D VFX, Verified Arm/Callout Precision & Independent Audit** — ban crude `CylinderGeometry`/`TorusGeometry`/`wireframe: true` VFX and hexagonal dust; use animated Canvas2D `createCanvasTableau` billboards, painted `CanvasTexture` globes, soft radial motes, exact ray-to-head-edge callout arrows, valid `ARM_PRESETS` / explicit raised `leftArm`/`rightArm` angles above cape drapes, rigid-body center-of-mass counter-offsets inside rotating spheres, `blink: 0` on intense focus close-ups, and an independent subagent visual re-audit gating every episode to `>= 9.0/10` before render.
