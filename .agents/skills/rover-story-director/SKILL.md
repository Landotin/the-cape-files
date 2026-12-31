---
name: rover-story-director
description: >-
  Research a superhero, history, or lore topic and direct a validated Cape Files
  Comic-Rant episode package (research brief, script, shot-by-shot storyboard,
  cast/set plan, and audio cues) ready for southpark-3d-diorama.
---

# Rover Story Director (`rover-story-director`)

Turns a raw topic into a fact-checked, high-retention *The Cape Files* pre-production package in `episodes/<slug>/direction/`:
`research_brief.md`, `script.txt` (and/or `cast_script.json` for Option E cast TTS), `STORYBOARD.md`, `storyboard.json`, and `audio_cues.json`.

## Reference Guides (Load Only What Each Stage Needs)

| Stage / Need | Reference |
| --- | --- |
| Script voice DNA (Mode A/B Comic-Rant), 4-mode tags, paradox hooks, word budgets | [storytelling-craft.md](./references/storytelling-craft.md) |
| **Mode C (`Chronos Interactive Yart / What-If`)** — 4-shot interactive rhythm, 4-layer Open/Close loops, Mute-Test storyboard, deadpan narrator + AI Studio/RVC audio | [chronos-interactive-yart.md](./references/chronos-interactive-yart.md) |
| Visual complementarity, contrast cuts, triptychs, camera/angles, diegetic explainers, set reuse, acting | [visual-direction-grammar.md](./references/visual-direction-grammar.md) |
| Exact JSON schemas (`storyboard.json`, Mode C extensions, `audio_cues.json`) | [handoff-schema.md](./references/handoff-schema.md) |

Starter templates live in `./resources/templates/` (including `storyboard_mode_c.template.json` and `STORYBOARD_mode_c.template.md` for Mode C).

## 5-Stage Direction Workflow

### Stage 1 — Research & Channel Self-Improvement Gate (`research_brief.md`)
1. **Pick the Script Mode FIRST & read `analytics/LEARNINGS.md`** (if present):
   - **Mode A (Agenda / Hot-Take)** or **Mode B (Pure Comic Recap)** → follow `analytics/LEARNINGS.md` Comic Flash retention rules (`58–62 s`, `220–255` words).
   - **Mode C (`Chronos Interactive Yart / What-If`)** → read [chronos-interactive-yart.md](./references/chronos-interactive-yart.md) first! Mode C intentionally overrides Mode B's single-narrator rant rules in favor of `78–98 s` multi-character visual comedy (`140–175` words, `25–38%` silent physical-gag runtime, 4-layer Open→Close loops, zero BGM).
2. **Verify canon via `search_web`:** Never invent dates, team rosters, or signature costumes/gear from memory. For Mode A/B, distill research into **one central psychological paradox or irony**. For **Mode C**, distill research into **3–4 hyper-recognizable canon powers, rules, or iconic movie/comic scenes** that can physically misfire on screen (ban generic stoner clichés).
3. **Plan story-native cast & interactive sets:** Budget `4–6` bespoke reusable sets for Mode C (each anchored around **1 tangible, interactive 3D prop** that breaks, moves, or changes state persistently) or `6–9` sets for Mode A/B (`12–16` for 5–8 min) — never clone Latverian sets onto unrelated stories.
4. **Conditional Comic/Panel Refs:** Only fetch real comic panels into `direction/refs/` (`<= 1280px` JPEG, summarized in `direction/comic_refs.md`) when existing references aren't enough for key hero silhouettes/sets (pre-production reference only; zero AI images; zero runtime loading).
5. Lock target aspect ratio (**`9:16` native-first** for Shorts/Reels/TikTok; `16:9` only when explicitly requested) and `renderer_target` (**`rover-blender-bob`** default for `9.5+/10` Rover Explains & Mode C Interactive Yart animation; `southpark-3d-diorama` for legacy Pure Bob Canvas2D; `gobas-bob-shorts` for 360° 3D chibi).

### Stage 2 — Write the Script (`script.txt` / `cast_script.json`)
- **For Mode A or Mode B:** Read [storytelling-craft.md](./references/storytelling-craft.md) before drafting.
  - **Format:** Every non-empty line in `script.txt` MUST use `[RANT|RAGE|ASIDE|SOFT] spoken text [0.XXs]` (avoid `[SOFT]` on endings — prefer dry `[ASIDE]` or crisp `[RANT]`). Zero markdown headers, zero `**bold**`, zero AI-slop intros.
  - **Word Budget:** **`~220–255` words for a `~60s` Short** (`orus_clean` / Cartman RVC `1.18×`), or `~160–180` words for slower legacy `Puck` reads.
  - **Real Comic Flash Voice DNA:** Grade-6 Discord-call simplicity, one `"my goat"` anchor + nickname engine, controlled swearing (`0–2` Mode B / `0–6` Mode A), >= 1 deadpan understatement joke, and blunt **3–5 word ALL-CAPS titles** (`DOOM BECOMES IRON MAN!`).
- **For Mode C (`Chronos Interactive Yart / What-If`):** Read [chronos-interactive-yart.md](./references/chronos-interactive-yart.md) before drafting.
  - **Format:** Output `direction/cast_script.json` (primary multi-speaker script with explicit `pause_after` silence budgets for visual-gag shots) PLUS clean plain-text `direction/script.txt` if needed.
  - **Word Budget:** **`140–175` total words for `78–98 s`** (`50–75` words Deadpan Documentary Narrator + `85–110` words Cast across **`2–8` word** punchy character lines; never `15–20` word monologues!).
  - **Deadpan Documentary Narrator + Nested Open/Close Loops:** Narrator speaks with dry National Geographic poise (never spoiling a gag before the visual reveal!). Engineer **3–4 overlapping Open→Close Loops** (`cold_open_rewind` → `canon_power_misuse` → `suspended_callback` with cutaway → `finale_callback` or `rule_of_3` button ending).

### Stage 3 — Direct Visual Beats, Camera, Acting & Sound (`storyboard.json`, `STORYBOARD.md`, `audio_cues.json`)
Read [visual-direction-grammar.md](./references/visual-direction-grammar.md), [handoff-schema.md](./references/handoff-schema.md), and (for Mode C) [chronos-interactive-yart.md](./references/chronos-interactive-yart.md).
- **Mode A/B Pacing & Cuts:** Break `script.txt` clause-by-clause (`~1.8–2.9 s` avg, **`>= 1.35 s`** non-triptych floor, no static hold `> 5.5 s`). Use `100%` 1-frame hard cuts (`aligned_dissolve` strictly for in-place reveals). Lock lowercase curved-arrow callouts to first introductions; author `audio_cues.json` with wholesome BGM + Whisper-locked SFX/reactions.
- **Mode C (`Chronos Interactive`) Visual-First Storyboarding:**
  - **4-Shot Interactive Comedy Rhythm (`40–48` shots, `1.7–2.2 s` ASL):** Alternate `ESTABLISH` → `TRIGGER` → full-screen `PROP_INSERT` (hand touching/pressing/breaking a tangible 3D prop) → `SILENT_PAYOFF` (`1.0–3.0 s` zero speech, zero captions, crisp foley). **Never >2 consecutive `TALK_REACTION` shots.**
  - **Zero Explainer Clutter:** Strictly `callout: null` (ban curved-arrow name labels and floating HUD/hologram badges); use bold **diegetic in-world text only** (`"THRUSTERS / HYPERDRIVE"`, `"PROPERTY OF HAWKEYE"`).
  - **Eye-Line & Mute Test:** Every shot declares `shot_role`, `interactive_change`, `eyeline_target`, and `mute_test_5w` (must read effortlessly at 0% volume with captions off), plus a validated `loops[]` registry linking every `open_shot` → `close_shot`.
  - **Acoustic World-Glue (`audio_cues.json`):** Zero BGM; specify continuous `-34 dBFS` per-set `room_tone_beds[]`, character `voice_fx[]` (hall reverb, helmet/metallic, comms radio), and dense diegetic foley on every `PROP_INSERT` and `SILENT_PAYOFF`.

### Stage 4 — Validate & Human Creative Gate
Run the validator and fix every `[ERROR]` (and resolve/justify every `[WARN]`):

```bash
# Mode A / Mode B (Comic-Rant / Recap):
python3 .agents/skills/rover-story-director/scripts/validate_storyboard.py \
  --script "<dir>/script.txt" \
  --storyboard "<dir>/storyboard.json" \
  --audio "<dir>/audio_cues.json"

# Mode C (Chronos Interactive Yart / What-If):
python3 .agents/skills/rover-story-director/scripts/validate_storyboard.py \
  --mode C \
  --cast-script "<dir>/cast_script.json" \
  --storyboard "<dir>/storyboard.json" \
  --audio "<dir>/audio_cues.json"
```

Present `STORYBOARD.md` + `script.txt`/`cast_script.json` for creative approval before spending TTS/GPU render time (skip only if the user explicitly asked for a no-stop end-to-end build).

### Stage 5 — Handoff to `rover-blender-bob` (Default), `southpark-3d-diorama`, or `gobas-bob-shorts`
Hand the validated `episodes/<slug>/direction/` package directly to [`rover-blender-bob`](../rover-blender-bob/SKILL.md) (**preferred default** — `9.7/10` Bob `.glb` + Blender `4.2.23 LTS` EEVEE Next + `rover_rig.py` + CMU BVH), [`southpark-3d-diorama`](../southpark-3d-diorama/SKILL.md) (legacy Pure Bob + Canvas2D), or [`gobas-bob-shorts`](../gobas-bob-shorts/SKILL.md) (full 3D Pure Bob chibi rigs):
- **Rover Explains / Mode C (`rover-blender-bob` default):** `cast_script.json` / `script.txt` → Audio & Whisper timestamps → Bob `.pipe` → `.glb` matte sets + `engine/blender/rover_rig.py` + CMU BVH retargeting → `--keyframes` check + 120-frame geometric assertions → `1080×1920 @ 24fps` RTX GPU render → HyperFrames preview → unbiased `Gemini Neon (XHigh)` `>= 9.5/10` pass.
- **Legacy Mode A/B (`southpark-3d-diorama`):** `script.txt` → Option C (`orus_clean`) / Option D (`apply_rvc_voice.py`) → WhisperX timestamps → `bob_shots.json` + BGM/SFX.
- **Mode C Legacy Pure Bob:** `cast_script.json` → Track 1 (Google AI Studio permanent `Charon`/`Orus` Narrator + brisk `Puck`/`Orus` single-speaker character batches → local GPU Applio RVC v2 `volume_envelope: 0.92, index_rate: 0.45`) or Track 2 (60s human scratch read → local RVC v2) → Whisper alignment + phoneme/RMS `lipsync.json` → Pure Bob `bob_shots.json` preserving all `PROP_INSERT` & `SILENT_PAYOFF` holds + `room_tone_beds[]` & diegetic foley.
