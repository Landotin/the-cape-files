---
name: southpark-3d-diorama
description: >-
  Build 100% code-only narrated animated explainers and superhero/lore Shorts in
  The Cape Files' lineless South Park diorama style using Pure Bob v1.3.1 path
  tracing, 2.5D CutoutCharacter rigs, WhisperX sync, and open-source Cast TTS +
  local RVC v2.
---

# South Park 3D Diorama Engine (`southpark-3d-diorama`)

Produces deterministic, 100% code-rendered animated Shorts (`9:16` `1080×1920`, native-first) and episodes (`16:9` `1920×1080` when requested) at `24 fps` — combining **Pure Bob `v1.3.1` path-traced 3D sets** (`bob-gpu`), **lineless 2.5D `CutoutCharacter` rigs**, **Canvas2D VFX/callouts/captions**, and **zero AI-generated images**.

## Reference Guides (Load Only What You Need)

| Need | Reference |
| --- | --- |
| **Pure Bob `v1.3.1` Pipeline (Default)** — `bob-gpu` sets, non-coplanar floors, kinetic motion, `unit_quad.obj`, transparent FG occlusion, Local RTX GPU / Colab T4 render | [bob-pure-path-tracing.md](./references/bob-pure-path-tracing.md) |
| **Audio Pipeline** — **Option E** (`Qwen3-TTS` + `Chatterbox` + local RVC v2 default), **Option D** (`CartmanClassico` RVC), WhisperX sync, `bgm/` & `sfx/` | [audio-pipeline.md](./references/audio-pipeline.md) |
| Character proportions, eye/mouth/hand/mask anatomy, camera trigonometry | [visual-spec.md](./references/visual-spec.md) |
| Pure Bob + `CutoutCharacter` + Story/Audio QA checklist & pitfalls | [QA-checklist.md](./references/QA-checklist.md) |
| Legacy Three.js + HyperFrames workflow, Stage-Kit & WebGL pitfalls *(opt-in only)* | [threejs-hyperframes-legacy.md](./references/threejs-hyperframes-legacy.md) |
| Bob GLB Hybrid & Sculta fallback (`.pipe`/`.sculta` → `.glb`) *(opt-in only)* | [sculta-props.md](./references/sculta-props.md) |

*(For Bob `.pipe` syntax and `bob-gpu` engine flags, read [`bob`](../bob/SKILL.md). Starting from a raw topic? Run [`rover-story-director`](../rover-story-director/SKILL.md) first to create `episodes/<slug>/direction/`.)*

## End-to-End Production Workflow (Pure Bob Default)

### 0. Native `9:16`-First & Conditional Comic Refs
- **Native `9:16`-First:** When vertical Shorts/Reels/TikTok is the target, author, frame, subtitle, audit, and render natively at `1080×1920` from Round 1 (never convert `16:9` post-hoc).
- **Conditional Comic/Panel Refs:** Only fetch real comic panels into `episodes/<slug>/direction/refs/` (`<= 1280px` JPEG, summarized in `direction/comic_refs.md`) when existing references are insufficient for key costumes/sets. Pre-production reference only — never load at runtime.

### 1. Lock Audio & Exact Word Timestamps First
Never animate to guessed durations. Read [audio-pipeline.md](./references/audio-pipeline.md):
- **Option E (Default — Automated Open-Source Cast TTS + Local RVC v2):** Author `direction/cast_script.json` and run `scripts/run_cast_tts_colab.py` (Qwen3-TTS 1.7B + Chatterbox on Colab GPU → immediate `colab stop` → local RTX 3050 Ti Applio RVC v2 → mastered `narration.wav`, `narration.mp3`, `narration_timeline.json`).
- **Option D (Single-WAV Cartman RVC v2):** Run `.agents/skills/southpark-3d-diorama/scripts/apply_rvc_voice.py --preset cartman --speed 1.18` on any clean base read.
- **Sync & Sound Design:** Extract exact word timestamps with WhisperX (`small.en` `float32`, clean misheard names in `manifest/narration.json`), prep ONE continuous BGM track with `scripts/prep_bgm.py --duck`, and lock `sfx/` meme punches to Whisper word timestamps. *(Legacy Options A/B/C live in [audio-legacy.md](./references/audio-legacy.md).)*

### 2. Build Cast, Pure Bob `.pipe` Sets & Headless Compositor
Read [bob-pure-path-tracing.md](./references/bob-pure-path-tracing.md) for the exact coordinate, occlusion, and bundler rules:
1. Author `manifest/cast.js` (2-space indented cast keys, built-in `CutoutCharacter` gear + custom lineless paint hooks `drawAura`/`drawComplexion`/`drawChest`/`drawHelmet`/`drawPostMask`).
2. Drive both `.pipe` shots and Canvas2D projection from one `direction/bob_shots.json` (`posKeys`, `scaleKeys`, `rotKeys`, `camKeys`, `shake`, `fgOcclusion`).
3. Generate all BG + transparent FG occlusion `.pipe` scripts (`bob-gpu eval --strict --json` must return `0 errors, 0 warnings`).
4. Bundle `src/pure_bob_compositor.js` (`ESBUILD_BINARY_PATH=/tmp/esbuild_bin` on NTFS `fuseblk` mounts) and composite `bgImg` → dynamic contact shadows → 2.5D `CutoutCharacter` → `fgImg` → Canvas2D VFX → callouts → word-synced `Poppins 900` captions (`y = 75.5%`, zero hook banner unless requested).

### 3. Helium/Neon Swarm QA Loop (Mandatory, Max 6 Loops)
- **Team:** Run parallel build/fix workers on **`helium`** (`gemini-helium-high`/`xhigh`) and an unbiased read-only reviewer on **`neon`** (`gemini-4-neon-high`).
- **Capture:** Render `k0/k1/k2` keyframes per shot, composite `--mode review`, and pack motion contact sheets.
- **Gate:** `neon` audits every shot muted against `direction/script.txt` (checking [QA-checklist.md](./references/QA-checklist.md)). Iterate surgical fixes until **every shot scores `>= 9.0/10` with `0 CRITICAL` and `0 MAJOR`** (hard cap 6 loops; report quota `429`s transparently rather than retry-looping).

### 4. Render, Verify & Clean Scratch
- **Local RTX GPU (`$0`, preferred when available):** Run the resumable GPU batch renderer (`720×1280, spp=12, bounces=3`, intermediate PNGs in `scratch/<slug>_bob_frames` on `Large Storage`, never `/tmp`) → `composite_episode.mjs --mode video` (`1080×1920 @ 24 fps`, `libx264 crf 18`, `loudnorm=I=-14.5:TP=-1.5:LRA=7.0`). *(Or use Colab T4 detached batch render in [bob-pure-path-tracing.md](./references/bob-pure-path-tracing.md).)*
- **Verify:** Run `python3 scripts/verify_render.py --video "episodes/<slug>/out/<slug>.mp4" --acting-window <start,dur> --check-floor <static_s>,1.0` (exact resolution/`24 fps`, `-16..-11 LUFS`, `TP <= -1.0 dBFS`, stable floor luma) and visually inspect a **6-consecutive-frame strip extracted directly from the encoded MP4**.
- **Clean up:** Delete bulky intermediate PNG folders only after the final MP4 passes all checks.

## Non-Negotiable Style Laws

1. **Zero AI images** — every set, backdrop, prop, VFX, and character is procedural code (`bob-gpu` + `Canvas2D`).
2. **Strict lineless style-lock** — `0 px` outer black outlines on characters/hands/custom poses, zero noses on human faces, huge touching warm cream-white oval eyes (`#F5EFE4`) with upper-left catchlights, grounded contact shadows, and zero thick-outlined clipart overlays.
3. **Zero-blinking floors & rich non-plain sets** — separate floor subbase/tiles/trim physically in Z (never coplanar); every set must have layered depth, practical lighting, and muted/readable backgrounds so vibrant characters pop.
4. **Kinetic acting & literal muted clarity** — animate `posKeys`/`scaleKeys`/`rotKeys` + multi-beat `actBeats()` + `propHand` grips (zero standing statues or floating props); stage exact narrated actions/consequences literally with zero continuity spoilers.
5. **Canvas2D VFX over crude 3D primitives** — render lightning, portals, energy beams, skulls, halos, and aura bursts as animated Canvas2D VFX rather than raw primitive pipes/toruses/wireframes.
6. **Broadcast audio & hard-cut pacing** — `100%` 1-frame hard cuts (`>= 1.35 s` floor, `~1.8–2.9 s` avg), continuous `bgm/` + Whisper-locked `sfx/`, `-16..-11 LUFS` master with zero silent drops, and mandatory `>= 9.0/10` unbiased `neon` QA sign-off before final render.
