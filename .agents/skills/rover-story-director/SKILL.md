---
name: rover-story-director
description: >-
  Research any superhero, historical, scientific, or lore topic and direct a complete
  Comic-Rant / The Cape Files-style narrated story package: verified research brief, tagged
  4-mode narration script ([RANT]/[RAGE]/[ASIDE]/[SOFT] + [0.XXs] gaps), shot-by-shot
  visual/camera/zoom/transition storyboard, reusable set & cast plan, interactive diegetic
  explainers, character acting beats, and stereo vocal-reaction/SFX audio cues ready to hand off
  to southpark-3d-diorama (or any visual renderer). Use when the user asks to research a topic and
  write a The Cape Files / Comic-Rant-style story, create a storyboard with dynamic zooms, angles,
  transitions, and expressive acting, plan a new episode, or build an animated video from scratch
  starting from just a topic.
---

# Rover Story Director (`rover-story-director`)

Turns a raw topic (*"Doctor Doom vs Thanos"*, *"Magneto"*, *"Ultron"*, *"Julius Caesar"*) into a tight, fact-checked, cinema-paced storytelling and visual-direction package — supporting both our **Kratod-Style Multi-Character Comedy Engine** (`cast_script.json` → **Option E** zero-AI-Studio `Qwen3-TTS 1.7B` + `Chatterbox` + local GPU `Applio RVC v2`) and our **4-Mode Comic-Rant Narration Tone** (`[RANT]`, `[RAGE]`, `[ASIDE]`, `[SOFT]`) — ready to hand off cleanly into [`southpark-3d-diorama`](../southpark-3d-diorama/SKILL.md) (or any other animation skill).

## When to Read Reference Guides

Load only what the current stage needs:

| Need | Reference |
| --- | --- |
| Narrative spine, cold-open paradox formula, antithesis prose rhythm, deadpan wit, length/word budgets, banned essay clichés | [storytelling-craft.md](./references/storytelling-craft.md) |
| Visual-word complementarity, contrast cuts, 3-shot triptychs, camera angles/zooms, hard cuts vs aligned dissolves, interactive diegetic explainers, set-reuse budgets, multi-beat acting & vocal reactions | [visual-direction-grammar.md](./references/visual-direction-grammar.md) |
| Exact file layout & JSON schema (`storyboard.json`, `audio_cues.json`) mapping 1:1 into `southpark-3d-diorama` | [handoff-schema.md](./references/handoff-schema.md) |

## End-to-End 5-Stage Direction Workflow

Store each episode's pre-production package in `episodes/<slug>/direction/` (or `<project>/direction/` if standalone):
- `research_brief.md`
- `script.txt`
- `STORYBOARD.md`
- `storyboard.json`
- `audio_cues.json`

Starter templates live in `./resources/templates/`.

### Stage 1 — Deep Topic Research & Psychological Spine (`research_brief.md`)
**Channel Self-Improvement Gate:** If `analytics/LEARNINGS.md` exists in the repo root, read it **before** choosing the premise, hook, or target duration so every new episode applies the channel's latest verified retention wins, banned patterns, and active experiment.

Never invent canon, dates, names, or historical quotes from memory alone.
1. Use `search_web` (and local lore/reference files if provided) to verify key chronology, primary events, relationships, powers/institutions, and recurring conflicts.
2. Distill the research into **one central psychological paradox or irony** — not a Wikipedia biography summary. Every great episode opens on an impossible contradiction (*"Why would a man with the power of a god keep the one thing he hates the most?"*) that only makes sense once the whole life story has unfolded.
3. Extract the **verified canon cast list** (confirming exact team rosters and every lead's signature costume/gear silhouette — helmets, visors, horns, capes, emblems, prosthetic limbs, shields/weapons — before locking cast definitions, never substituting generic placeholders) and a **bespoke, story-native reusable set budget** (`6–9` sets for a 1–2 min piece, `12–16` for 5–8 min, `15–22` max for 15–24 min using day/night/weather relights). **Anti-Clone Rule:** design custom sets authentic to *this* story's actual era, geography, and tone (e.g., *Spider-Man* → Queens apartment, Midtown High lab, Daily Bugle, Manhattan skyline; *Julius Caesar* → Roman Senate, Rubicon crossing, Alexandrian palace). Reuse built-in universal starters (`space_globe`, `voronoi_sun`, `nature_montage`, `snow_mountain`, `harbor_dean`) only where they genuinely fit — never force a new story into Doctor Doom's Latverian sets!
4. **Conditional Anchor Comic/Panel References (`direction/refs/` + `direction/comic_refs.md`):**
   - Check whether the user/episode already supplied enough reference images (or verified panels already exist in `direction/refs/`).
   - **If sufficient references are already provided:** skip external fetching and translate the supplied references directly into `direction/comic_refs.md`.
   - **Only when there are NOT enough reference images** for the episode's key hero shots, sets, or iconic props (e.g., no refs supplied or major canon beats lack visual grounding): fetch real comic pages/panels via public lore DB APIs (e.g., Marvel/DC Fandom `api.php`), resize to `<= 1280px` wide JPEGs in `episodes/<slug>/direction/refs/`, visually inspect every image, and write a concise translation table in `direction/comic_refs.md` mapping palette, silhouette, lighting, and composition cues into our lineless paper-theater style (pre-production reference only — **zero runtime loading**, **zero AI-generated images**).
   - Pre-compute visible backdrop viewport bounds (`cx/w`, `cy/h`) from planned camera distance/FOV before placing background comic landmarks so crests, towers, and framing trees never clip above the top edge on Round 1.
5. Record all verified facts, contradictions/retcons resolved, target aspect ratio (`9:16` native-first for Shorts/Reels/TikTok vs. `16:9`), and arc beats in `research_brief.md`.

### Stage 2 — Write the Narration Script (`script.txt`)
Read [storytelling-craft.md](./references/storytelling-craft.md) before drafting.
1. **Strictly require the 4-Mode Comic-Rant tagged format on EVERY line** (zero untagged plain prose lines!):
   - Every non-empty line in `script.txt` MUST match `[RANT|RAGE|ASIDE|SOFT] spoken text [0.XXs]` where the trailing `[0.XXs]` sets the base inter-line gap (`0.08–0.24s`, scaled `1.6x` at TTS DSP time → `0.13–0.38s`; `0.00s` on the final line).
   - `[RANT]` — default fast, animated, sarcastic storytelling voice (~8 lines per 14-line Short).
   - `[RAGE]` — ALL-CAPS explosive pitch-dropped shouting punchlines (`2–4` per `60–90s` Short; processed at `-5.7 st` + soft-clip overdrive + `+5.3 dB` over `[RANT]`).
   - `[ASIDE]` — quick, dry, deadpan muttered reactions (`1–2` per Short; `-4.5 dB` below `[RANT]`).
   - `[SOFT]` — optional rare whisper override only when explicitly requested (`-6.5 dB` below `[RANT]`); **avoid on endings by default** — prefer a dry `[ASIDE]` or crisp `[RANT]` kicker so the final line stays punchy and audible on phone/laptop speakers.
2. Size the word count to the active voice pipeline: **`~230–245 WPM` for default `orus_clean` Option C** (`225–255` words for a `60s` Short, `305–360` words for `80–90s`, `460–600` for `2–2.5 min`) or `~165–185 WPM` for Option B `Puck` fallback (`160–180` words for `60s`). Trim or tighten clauses rather than warping speed unnaturally.
3. Enforce the **Real Comic Flash Voice DNA**:
   - **Grade-6 Discord-Call Simplicity (Zero Sci-Fi/Essay Jargon):** Short `Subject → Verb → Consequence` spoken clauses with blunt everyday verbs (*"pulls up"*, *"throws hands"*, *"blows up"*, *"eats that"*, *"locks in"*).
   - **`"my goat"` Anchor + Nickname Engine:** Pick **one `"my goat"`** in every video (1–2× per Short — even a villain or underdog) to contrast against the bum/fraud (`Doctor Goon`, `Goonsday`, `Steve Fraudgers`, `Tony Stank`, `Reed Fraudchards`). Pure slander with zero `"my goat"` feels exhausting instead of funny.
   - **Controlled Swearing (`0–6` hard swears / 60s) + Deadpan Understatement:** Keep `0–2` swears on pure comic recaps; never spam `"fucking"` to carry flat lines. Include **at least 1 polite/deadpan understatement joke** (*"this sweet angel"*, *"my goat is so reasonable"*, *"kindly sends Thor to Valhalla"*).
   - **2 Script Modes (Scene-Driven, NOT Grievance Checklists):**
     - **Mode A — Agenda / Hot-Take (`~60s`, `225–255w`):** Concrete bold claim (`0–3s`) → natural varied debate pivot (`"before you call me crazy, hear me out"` — **BAN** the boilerplate *"watch the dickriders run to my comments"* line!) → `4–5` escalating physical scenes (`"and mind you"`, `"so naturally"`, `"meanwhile"`) → **deadpan twist kicker** (never restate the thesis or end on `[SOFT]`).
     - **Mode B — Pure Comic Recap (`~60s`, `220–265w`, `0–2` swears):** In-medias-res action hook → tight scene-by-scene retelling (`"except"`, `"only for"`, `"but when"`) glazing `"my goat"` → climax/ironic payoff image (no comment-section detour).
   - **Title Discipline (Cold-Scroll Clarity):** Use blunt, instantly readable **3–5 word ALL-CAPS titles** naming the recognizable character + outrageous action (`DOOM BECOMES IRON MAN!`). Never pitch clever/abstract metaphors or niche comic-issue jargon that fails a 1-second 1 AM scroll test.
4. Enforce clean spoken text: zero markdown headers, zero `**bold**`, zero non-tag brackets, and **zero** AI-slop / meta-intros (*"In this video..."*, *"Let's dive in..."*, *"buckle up"*).

### Stage 3 — Direct Visual Beats, Camera, Transitions, Acting & Sound (`storyboard.json`, `STORYBOARD.md`, `audio_cues.json`)
Read [visual-direction-grammar.md](./references/visual-direction-grammar.md) and [handoff-schema.md](./references/handoff-schema.md).
1. Break `script.txt` clause-by-clause into visual shots averaging **`~2.4–2.9 s` (`~6–9` words per shot)**. Never let non-triptych shots flash under **`1.35 s`** (especially visual-only cutaways, which need `1.4–1.8 s` to read!), and never hold a static talking/standing frame for `> 5.5 s` without an intentional camera reveal, lighting shift, or multi-stage interactive prop animation.
2. Make every visual **complement or heighten** the spoken line — never merely illustrate nouns literally, **never substitute abstract placeholder props for literal iconic beats** (if the line says *"punch a god"*, stage the actual towering god taking the punch — not a rock block; if it says *"hunted stones"*, animate the stones snapping into the Gauntlet — not smashing a boulder; if it names a 4-hero team, put all 4 on screen; when a foe is disintegrated/defeated, remove their living body completely!), **never replace a causal narrated action with an empty floating symbol/object or static upright figure**, and **guard story continuity strictly** (never spoil a hidden face, mask, or twist on screen before the narration reveals it, and never clone an earlier shot's identical set + close-up framing onto a later escalation beat!):
   - Pair negations with **contrast cuts** (*"not the king of a country"* → smug cartoonish king → hard cut to terrifying deity).
   - Compress poetic lists into **rapid 3-shot visual triptychs** (`1.1–1.5 s` each).
   - Turn abstract concepts (politics, science, borders, magic costs, battle plans) into **interactive diegetic 3D explainers** (spinning globes with popping labels, 3D framed blueprint corkboards with animated red error circles / green checkmarks, gauges, slam-down town signs with dust puffs, chalkboards).
3. Choreograph **varied cinematic camera framing and transitions** per shot (never flat front-facing medium shots in a row!):
   - Every 2-minute act MUST include at least **1 over-the-shoulder (`over_the_shoulder`) reverse angle**, **1 foreground parallax framing shot** (seated students, railings, door frames, trees), and **1 low-angle hero/villain reveal (`low_angle_hero`)**.
   - Specify exact framing (`wide_establishing`, `medium_two_shot`, `over_the_shoulder`, `tight_closeup_dof`, `low_angle_hero`, `high_angle_dread`, `insert_prop`, `orbit_globe`) and continuous `24 fps` camera motion (`slow_push_in`, `slow_pull_out`, `gentle_pan`, `crane_rise`, `whip_pan`, `impact_shake`).
   - Use **`100%` 1-frame hard cuts** between shots; reserve `aligned_dissolve` strictly for in-place reveals on identical framing (e.g., mask over scarred face, before/after ruin).
   - Alternate wide/medium/close-up and warm/cool lighting across cuts so consecutive shots always pop visually — keep sunlit interiors bright and readable, never muddy dark.
   - **Zero Plain/Boring Backgrounds:** Never storyboard actors in front of flat solid-color walls, empty gradient voids, or bare untextured planes. Every shot/set must specify layered multiplane environmental storytelling (foreground framing silhouette/clutter + textured/patterned midground architecture or props + atmospheric vista/sky + depth haze/motes/light pools).
   - **Native `9:16`-First Framing:** When the requested deliverable is vertical (`9:16` Shorts/Reels/TikTok — primary or only output), direct shots, vertical depth, landmark placement, and callouts **natively for `1080x1920` from the start** (reserving `y = 75.5%` clear for subtitles, no hook banner unless requested) rather than staging for `16:9` and converting afterward.
4. Direct **multi-beat pantomime acting, Hand-FK props + dense vocal reactions**:
   - Every character shot specifies an **acting arc** (at least 2 beats mapped directly to `actBeats()` with valid engine enums + explicit `propHand: "left" | "right"` or physical two-hand handoffs for held items — zero frozen statues, zero floating props!). Direct group/ensemble shots in staggered depth formations with contrasting individual reactions rather than flat horizontal rows.
   - Place 3D-projected lowercase geometric-sans **callout labels with curved pointer arrows** (`"doctor doom"`, `"reed richards"`, `"magneto"`) locked to the exact word each key character or place is first introduced (`targetActor` / `targetWorldPos` + contrast halo).
   - Author `audio_cues.json` with chapter chord moods, deadpan silence drops before punchlines, procedural world ambience/SFX (`pop`, `whoosh`, `low_boom`, `shimmer`, `door_slam`, `lever_clunk`, `explosion`, `ekg_beeps`, `checkmark_ding`), and **16–24 stereo-panned non-verbal vocal reactions per 2-minute act** (`laugh`, `chuckle`, `scoff`, `gasp`, `plead`, `bark`, `sigh`) aligned to visible character reactions.

### Stage 4 — Validate & Human Creative Gate
Run the bundled validator before showing the package to the user or handing off to rendering:

```bash
python3 /home/jed/.agents/skills/rover-story-director/scripts/validate_storyboard.py \
  --script "<dir>/script.txt" \
  --storyboard "<dir>/storyboard.json" \
  --audio "<dir>/audio_cues.json"
```

Fix every `[ERROR]` (and resolve or justify every `[WARN]`).
Then present `STORYBOARD.md` + `script.txt` (for long films `> 3 min`, highlight the Act 1 Vertical Slice shots `S01–S26` first) so the user can tweak pacing, jokes, cast, or camera beats **before** spending TTS and 3D render time. Skip this pause only if the user explicitly asked for a full no-stop end-to-end build.

### Stage 5 — Seamless Production Handoff
Once approved, hand the validated files directly to **`southpark-3d-diorama`** (or another visual skill if requested):
- **Option E (New Default — Zero Google AI Studio):** Author `direction/cast_script.json` (combining deadpan narrator bridges with character dialogue, `[sigh]`/`[chuckle]`/`[cough]`/`[gasp]` tags, comedic `pause_after` holds, and per-character `"rvc"` presets) → run `python3 scripts/run_cast_tts_colab.py --script episodes/<slug>/direction/cast_script.json --out-dir episodes/<slug>/assets/audio --out-name narration` → `whisperx` exact word timestamps.
- **Legacy Single-Narrator Fallbacks:** `script.txt` → `postprocess_aistudio_wav.py --voice-style orus_analog` (Option C manual AI Studio) or `generate_tts.mjs` (Option B Gemini API fallback) → `whisperx` exact word timestamps.
- `storyboard.json` (`cast`, `sets`, `shots`) → `manifest/cast.js`, `engine/sets/`, and `manifest/ch01_shots.js` (locking each shot's `clause` to exact WhisperX `F(frame)` boundaries!)
- `audio_cues.json` → `sfx/` meme SFX + `bgm/` track (or **zero BGM + diegetic SFX + silence holds** for Kratod-style multi-character Shorts).

## Non-Negotiable Storytelling Laws

1. **Paradox over Wikipedia** — open on an emotional contradiction at the climax, then rewind to explain *why*.
2. **Every 7–10 words earns a visual shift** — relentless visual storytelling via contrast cuts, triptychs, diegetic explainers, zooms, and angle changes; never dead screen time.
3. **Zero AI slop phrasing** — ban *"In this video"*, *"Let's dive in"*, *"Have you ever wondered"*, *"buckle up"*, *"tapestry"*, *"delve"*, and bloated 30-word academic sentences.
4. **Expressive living dioramas & grounded physics** — every shot directs both the `24 fps` camera move and the `12 fps` multi-beat character pantomime + audible reaction/ambience cue; travel/riding shots must specify recessed seating occlusion, rolling wheels/articulated mounts, and multi-layer parallax so characters never float.
5. **Story-native worlds, zero AI images** — never clone another episode's settings onto an unrelated story; every directed bespoke set, prop, diagram, and character must be authentic to the topic and buildable purely in procedural code (Three.js + Canvas2D/SVG).
