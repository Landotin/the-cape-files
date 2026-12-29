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
| Script voice DNA, 4-mode tags, paradox hooks, word budgets, banned clichés | [storytelling-craft.md](./references/storytelling-craft.md) |
| Visual complementarity, contrast cuts, triptychs, camera/angles, diegetic explainers, set reuse, acting | [visual-direction-grammar.md](./references/visual-direction-grammar.md) |
| Exact JSON schemas (`storyboard.json`, `audio_cues.json`) for `southpark-3d-diorama` | [handoff-schema.md](./references/handoff-schema.md) |

Starter templates live in `./resources/templates/`.

## 5-Stage Direction Workflow

### Stage 1 — Research & Channel Self-Improvement Gate (`research_brief.md`)
1. **Read `analytics/LEARNINGS.md` first** (if present) so premise, hook, runtime, and packaging follow our latest verified Shorts retention wins, banned patterns, and active 1-variable experiment.
2. **Verify canon via `search_web`:** Never invent dates, team rosters, or signature costumes/gear from memory. Distill research into **one central psychological paradox or irony** (not a Wikipedia summary).
3. **Plan story-native cast & sets:** Budget `6–9` bespoke reusable sets for a `60–90s` Short (`12–16` for 5–8 min) authentic to the story's era/tone — never clone Latverian sets onto unrelated stories.
4. **Conditional Comic/Panel Refs:** Only fetch real comic panels into `direction/refs/` (`<= 1280px` JPEG, summarized in `direction/comic_refs.md`) when existing references aren't enough for key hero silhouettes/sets (pre-production reference only; zero AI images; zero runtime loading).
5. Lock target aspect ratio (**`9:16` native-first** for Shorts/Reels/TikTok; `16:9` only when explicitly requested).

### Stage 2 — Write the Script (`script.txt` / `cast_script.json`)
Read [storytelling-craft.md](./references/storytelling-craft.md) before drafting.
- **Format:** Every non-empty line in `script.txt` MUST use `[RANT|RAGE|ASIDE|SOFT] spoken text [0.XXs]` (avoid `[SOFT]` on endings — prefer dry `[ASIDE]` or crisp `[RANT]`). Zero markdown headers, zero `**bold**`, zero AI-slop intros (*"In this video..."*, *"buckle up"*). For Option E multi-character/narrator scripts, also output `direction/cast_script.json`.
- **Word Budget:** Size to the active voice pipeline — **`~220–255` words for a `~60s` Short** (Option E Qwen3-TTS/Chatterbox or Cartman RVC `1.18×`), or `~160–180` words for slower legacy `Puck` reads.
- **Real Comic Flash Voice DNA:**
  - **Grade-6 Discord-Call Simplicity:** Short `Subject → Verb → Consequence` clauses with blunt everyday verbs (*"pulls up"*, *"throws hands"*, *"locks in"*).
  - **`"my goat"` Anchor + Nickname Engine:** Pick **one `"my goat"`** per Short to contrast against the fraud/bum, keep swearing controlled (`0–2` on Mode B recaps, `0–6` max on Mode A hot-takes), and include at least 1 deadpan understatement joke.
  - **Choose 1 Script Mode:** **Mode A (Agenda/Hot-Take)** — bold claim (`0–3s`) → natural debate pivot (ban *"watch the dickriders run to my comments"*) → `4–5` escalating physical scenes → deadpan twist kicker; or **Mode B (Pure Comic Recap)** — in-medias-res action hook → tight scene-by-scene retelling glazing `"my goat"` → ironic climax payoff.
  - **Title Discipline:** Use blunt, instantly readable **3–5 word ALL-CAPS titles** naming the recognizable character + outrageous action (`DOOM BECOMES IRON MAN!`). Reject abstract metaphors or niche issue jargon that fails a 1-second 1 AM scroll test.

### Stage 3 — Direct Visual Beats, Camera, Acting & Sound (`storyboard.json`, `STORYBOARD.md`, `audio_cues.json`)
Read [visual-direction-grammar.md](./references/visual-direction-grammar.md) and [handoff-schema.md](./references/handoff-schema.md).
- **Pacing & Cuts:** Break `script.txt` clause-by-clause (`~1.8–2.9 s` avg, **`>= 1.35 s`** non-triptych floor, no static hold `> 5.5 s`). Use `100%` 1-frame hard cuts (reserve `aligned_dissolve` strictly for in-place reveals).
- **Literal Visual Clarity & Complementarity:** Stage the exact narrated action and consequence (never substitute generic props for literal iconic beats, remove defeated foes when disintegrated, guard continuity spoilers, turn abstract facts into diegetic 3D explainers, compress lists into `1.1–1.5 s` triptychs).
- **Camera, Sets & `9:16` Framing:** Vary framing across cuts (include `over_the_shoulder`, foreground parallax, and `low_angle_hero` angles), direct layered non-plain environments, and frame natively for `1080×1920` (reserving `y = 75.5%` clear for subtitles).
- **Acting, Callouts & Audio:** Direct 2+ beat `acting_arc` + `propHand` grips per character shot (staggered depth formations for ensembles), lock lowercase curved-arrow callouts to first introductions, and author `audio_cues.json` (or `sfx` timing notes) with `bgm/` mood + Whisper-locked meme SFX/reactions.

### Stage 4 — Validate & Human Creative Gate
Run the validator and fix every `[ERROR]` (and resolve/justify every `[WARN]`):

```bash
python3 .agents/skills/rover-story-director/scripts/validate_storyboard.py \
  --script "<dir>/script.txt" \
  --storyboard "<dir>/storyboard.json" \
  --audio "<dir>/audio_cues.json"
```

Present `STORYBOARD.md` + `script.txt` for creative approval before spending TTS/GPU render time (skip only if the user explicitly asked for a no-stop end-to-end build).

### Stage 5 — Handoff to `southpark-3d-diorama`
Hand the validated `episodes/<slug>/direction/` package directly to [`southpark-3d-diorama`](../southpark-3d-diorama/SKILL.md):
- `cast_script.json` / `script.txt` → Option E (`run_cast_tts_colab.py`) or Option D (`apply_rvc_voice.py --preset cartman`) → WhisperX timestamps.
- `storyboard.json` → `manifest/cast.js`, Pure Bob `.pipe` sets + `direction/bob_shots.json` locked to exact `24 fps` WhisperX boundaries.
- `audio_cues.json` → `scripts/prep_bgm.py` + Whisper-locked `sfx/` punches.
