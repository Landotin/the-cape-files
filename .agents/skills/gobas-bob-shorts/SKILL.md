---
name: gobas-bob-shorts
description: >-
  Create Atoy Gobas x @fried.gary style 3D chibi-vinyl Taglish comedy shorts in
  Pure Bob v1.3.1 with red bloodshot sore-eyes rigs, 5-batch Gemini TTS,
  multilingual Whisper word-for-word captions, Neon/Helium QA swarm loops, and
  Google Colab T4 bob-gpu 30fps rendering. Use when creating or iterating on
  Gobas-style 3D viral vertical comedy reels.
---

# Gobas × Chibi-Vinyl Pure Bob Shorts Workflow

## 1. Visual Style & Character Rules
- **Chibi-vinyl proportions (~1.25 m tall, ~2.3 heads tall):** Oversized spherical head (`r ≈ 0.31 m`), glossy spherical eyes with thick curved upper/lower skin eyelid shells, chunky sculpted 3D hair coils, smooth matte-satin vinyl shading (`roughness=0.45–0.72`, `subsurface=0.18` on skin).
- **Signature "Gobas" Sore Eyes (`bloodshot_eyes=True`):** Whenever the protagonist's eyes are visible, render visibly red AF sore eyes — inflamed pinkish-red sclera (`#f59ca4`), jagged crimson bloodshot capillary veins (`#d61526`) snaking from both corners toward the iris, and reddened waterline rims (`#b82c3a`).
- **Real-World Recognizable Props:** Never invent vague sci-fi props when a hilarious real-world object fits (e.g. a frosted-white dental cheek retractor / mouth opener stretching upper+lower teeth wide open instead of generic green nose tubes).
- **Caption Safe Zone:** Keep character faces/eyes inside the upper **20%–72%** of the 9:16 vertical frame; reserve **72%–88%** exclusively for bottom-center captions (clear of TikTok/Reels bottom 12% UI).

## 2. Pinoy Taglish Script & 5-Batch Gemini TTS
- **Voice & Niche (Atoy Gobas vibe):** Fast-talking, playful, high-energy colloquial Manila Taglish 2nd-person escalation comedy (`"Gobas nanaman, putangina!"` cold open + end callback), 5-Act snowball structure (~75 s, 20–22 fast cuts, 2.5–4.5 s per shot).
- **5-Batch Free-Tier Quota Pattern:** Never send 22+ per-shot TTS API calls (hits Gemini Free-Tier RPM/daily 429 limits). Group shots into **5 Act-aligned batches** on `gemini-3.1-flash-tts-preview` (`Puck` narrator voice, fallback `gemini-2.5-flash-preview-tts`), trim silence, fit each Act to its exact slot with mild `atempo`, and mix onto the exact timeline.
- **Markdown Parser Guard:** When parsing `### S01..S22` from `script.md`, explicitly skip `## ` Act headings and `---` dividers so section titles are never spoken or captioned.
- **Secret Hygiene:** Read `GEMINI_API_KEY` strictly from env / Colab Secrets. Never commit keys; verify with `rg` before `git commit`.

## 3. Word-for-Word Multilingual Whisper Captions
- **True Word-for-Word Sync:** Never rely on uniform shot-length splitting (`dur / n_words`) — it drifts 1–2 s from expressive TTS timing.
- **Multilingual Model + FFmpeg Decode:** Always use multilingual `WhisperModel("small")` (NEVER `"small.en"` on Taglish!) and decode `narration.wav` to a `16 kHz mono float32` NumPy array via `ffmpeg` before passing to `model.transcribe(audio_np, word_timestamps=True)` (avoids PyAV `metadata_errors` crashes across Python/Colab environments).
- **Monotonic 1-Word Cues:** Align Whisper word timestamps monotonically to clean Taglish script words (`difflib.SequenceMatcher` + fuzzy replace + strict `start >= prev_end` non-overlap check), output **1 bold ALL-CAPS word per cue** (`white` / `yellow` / `red` pops), and scale single-word captions `1.38×` larger in Pillow RGBA overlay rendering.

## 4. Neon / Helium Swarm QA Loop (Max 6 Loops)
- Spawn **Helium (`gemini-helium-high`)** workers with **strictly disjoint file ownership** (`direction/textures`, `bob_lib/characters+props`, `bob_lib/sets+shots`, `audio/captions/colab`) and **Neon (`gemini-4-neon-high`)** as read-only visual/technical reviewer.
- Render QA contact sheets (`sheet_act1_2.jpg`, `sheet_act3_5.jpg`, `sheet_camera_motion.jpg`) with a yellow safe-zone line at **72% height** and run `bob eval --json` (`errors=0, warnings=0, non_wt_solid=0`).
- Iterate surgical fixes until Neon scores **`>= 9.0 / 10` PASS** with **0 P0 defects** (hard cap 6 loops).

## 5. Preview First -> High-FPS Colab `bob-gpu` Render
1. **Local CPU Preview:** Render all shots at `270x480 @ 8fps, spp=4` (real path tracing, ~5–6 min on 4 cores), assemble at `540x960 @ 30fps` with burned word-for-word captions + mastered `-14 LUFS` audio, and upload to Drive for fast user review.
2. **Stage Verified Audio:** Upload the approved `narration.wav` to Drive so Colab copies the exact verified voice track and uses the pre-aligned word-for-word `captions.json` from GitHub.
3. **Native CUDA `bob-gpu` on Colab (CRITICAL):** `bob-gpu-linux-x86_64` v1.3.1 uses **native CUDA (`libcuda.so.1`)**, NOT Vulkan. On Colab, `libcuda.so.1` lives in `/usr/lib64-nvidia/libcuda.so.1`. Always pass `BOB_GPU_LIB=/usr/lib64-nvidia/libcuda.so.1`, `LD_LIBRARY_PATH=/usr/lib64-nvidia:$LD_LIBRARY_PATH`, and `--gpu` to `bob-gpu eval`, and verify with `bob-gpu devices` (without `BOB_GPU_LIB`, `bob-gpu` silently falls back to slow 2-thread CPU).
4. **T4 Denoised Sweet Spot:** With `denoise=true` enabled, `1080x1920 @ 30fps, spp=8–12, bounces=3` is visually indistinguishable from `spp=32, bounces=6` on smooth chibi-vinyl surfaces while cutting T4 render time ~5× (~1.5s/frame average across scenes).
5. **Colab CLI (`google-colab-cli`) Per-Shot Loop & Cleanup:** Authenticate via headless keyring (`keyrings.alt.file.PlaintextKeyring`), render shots one per `colab exec` call with retry/resume (avoids exec silence timeouts), assemble with `--burn-captions --gpu-encode`, download the master MP4, and **always run `colab stop --all`** immediately after downloading to protect compute units.
