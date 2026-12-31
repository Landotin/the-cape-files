# Mode C — Chronos Interactive Visual-Comedy (`What-If / Yart`) Craft Guide

Dedicated pre-production playbook for **multi-character, visual-first animated comedy Shorts** modeled on `@chronoclips19` (*Thanos 517K, Anakin 355K, Ultron 109K, Hulk 60K, Black Panther 42K*). Use **Mode C** whenever the user requests a *"What If [X] Found a Yart?"* or Chronos-style visual comedy Short — **never** blend Mode A/B Comic-Flash explainer habits into Mode C!

---

## 1. Core Philosophy: Animated Show, NOT Illustrated Radio Play

| Metric | Mode A/B (Comic Flash Rant) | **Mode C (Chronos Interactive Yart)** |
| :--- | :--- | :--- |
| **Target Runtime** | `58–62 s` | **`78–98 s`** (`~82–90 s` sweet spot) |
| **Total Spoken Words** | `225–255` words (`~240 WPM`) | **`140–175` words (`~95–125 WPM`)** |
| **Narrator vs. Cast Split** | `100%` Narrator | **`35%–50%` Deadpan Narrator (`50–75w`) / `50%–65%` Cast (`85–110w`)** |
| **Avg Words / Character Line** | N/A | **`3–6` words** (hard ceiling `<= 10` words; never `15–20` word speeches!) |
| **Shot Count & Rhythm** | `22–28` shots (`~2.3 s` ASL) | **`40–48` shots (`1.7–2.2 s` ASL)** |
| **Wordless Visual-Gag Time** | `~0–5%` | **`25%–38%` of total runtime** (pure physical comedy + foley, zero captions) |
| **UI Callouts & Badges** | Curved lowercase arrows allowed | **STRICTLY BANNED** (`callout: null` on 100% of shots; diegetic in-world text only!) |
| **Background Music** | Wholesome waltz (`-24 dBFS`) | **ZERO BGM** — continuous `-34 dBFS` per-set room tone + dense diegetic foley |

---

## 2. The 4-Shot Interactive Comedy Rhythm (1 Shot = 1 Idea)

Never pack a talking character + animated hologram + floating UI badge + caption into one frame. Stage every visual gag as a crisp **4-shot physical Cause → Effect sequence**:

1. **`ESTABLISH` (Wide Spatial Map, `1.5–2.5 s`):** Shows **who is where** + **the physical interactive prop right in front of them**. Establishes Left/Right geography.
2. **`TRIGGER` (Medium / OTS, `1.2–2.0 s`):** Character looks **at the prop or rival** (not straight at the lens) and delivers a crisp `2–8` word setup line.
3. **`PROP_INSERT` (Full-Frame 1-Object Close-Up, `0.9–2.0 s`):** Cuts **full-screen onto ONLY the interactive object** while a hand/foot/tool enters frame to touch, press, grab, pour, or break it — zero distracting faces (e.g., giant `THRUSTERS` vs `HYPERDRIVE` button; `"PROPERTY OF HAWKEYE"` yart dripping into oil-press syringe; hand picking up one white rock).
4. **`SILENT_PAYOFF` (`1.0–3.0 s` ZERO Speech, ZERO Captions + Crisp Foley):** Cuts straight to the **physical aftermath or deadpan reaction** — let the viewer's eyes complete the joke without narration spoiling it (e.g., the *other* half of the glass wall collapses anyway; ship warps to twin-sun Tatooine; Klaue stares down at the untouched vibranium briefcase).

### Hard Storyboard Rules (Enforced by `validate_storyboard.py --mode C`)
- **Anti-Talking-Head Quota:** Never place **`> 2` consecutive `TALK_REACTION`** shots without breaking for an `ESTABLISH`, `PROP_INSERT`, or `SILENT_PAYOFF` shot.
- **Physical Set Persistence:** Every set is built around **1 tangible, interactive 3D Bob prop** that changes physical state and **stays changed** in subsequent shots (shattered glass remains on the floor; untouched briefcase stays on the table; knocked-over furniture stays down). Replace abstract sci-fi holograms with solid, touchable props.
- **Eye-Line Match Discipline:** Every character shot declares an explicit `eyeline_target` (`at_prop`, `at_actor_left`, `at_actor_right`, `up_at_sky`, `down_at_floor`, or `at_camera_deadpan` — reserve `at_camera_deadpan` *strictly* for comedic fourth-wall/deadpan freezes). Pair eye-lines with Kuleshov cuts: *Character looks down → Cut to `PROP_INSERT` → Cut back to face reacting*.
- **5-Word Mute Test (`mute_test_5w`):** Every shot MUST pass the mute test — a viewer watching at **0% volume with captions hidden** must instantly understand the shot in `<= 8` words (e.g., `"Finger hits red Hyperdrive button"`, `"Maw loops endlessly through portals"`).

---

## 3. The 4-Layer Open & Close Loop Engine (Zero Disconnected Skits!)

Never string 3 standalone skits together (`And then... and then...`). Every Mode C script MUST register **at least 3 overlapping Open → Close Loops** in `storyboard.json.loops[]` so the viewer is never given a clean swipe-away exit:

1. **Loop 1 — `cold_open_rewind` (`0:00 → 0:12`):**
   - **Open (`S01`, `0.0–1.8 s`):** Flash-forward visual hook of the protagonist ALREADY red-eyed / hitting the yart (`"What if [Character] found a yart?"`).
   - **Rewind (`S02–S06`, `1.8–12.0 s`):** Immediately rewind to the origin scene showing **HOW** they got it or the **physical obstacle** (*"How does a robot/helmeted villain hit a yart?"*, *"Mistaken identity / confiscation misunderstanding"*).
   - **Close (`~0:11–0:13`):** The first inhale + instant red-eye / smoke snap closes Loop 1 and launches Loop 2.
2. **Loop 2 — `canon_power_misuse` (Act 1 → Act 2 Escalation):**
   - Weaponize the character's **signature canon power, rule, or weakness** — **BAN generic stoner clichés** (*"munchies"*, *"double the food"*, *"therapy session"*).
   - Examples of canon-mechanic comedy: Thanos's 50% OCD applied to inanimate shelf items; Ultron's shared hive-mind getting all 100 Sentries fried at once; Black Panther's Heart-Shaped Herb sending him to his dead dad; Darth Vader plugging a yart into his chest respirator; Magneto's metal yart involuntarily pinning Wolverine to the ceiling.
3. **Loop 3 — `suspended_callback` (Mid-Video Retention Glue — MANDATORY!):**
   - **Open (`~0:25–0:55`):** Leave a foil character, object, army, or arrogant claim trapped in an **unresolved hilarious state** (e.g., Maw trapped falling between floor/ceiling portals; Ultron's Sentries flying straight into outer space; Bruce passed out after T'Challa brags about superior metabolism).
   - **Cutaway (`>= 2` shots):** Cut immediately to a different B-scene so the unresolved thread stays open in the viewer's mind.
   - **Close (`~0:55–1:20`):** Slam back into the trapped thread for an escalated callback punchline!
4. **Loop 4 — `finale_callback` or `rule_of_3` (`Final 10–15 s`):**
   - Never end with a wholesome narrator moral (*"Turns out being high saved the day!"*).
   - Close with either a **Full-Circle Callback** to `S01/S02` (returning to the opening location/bed/claim so the Short loops seamlessly back to `0:00`) OR a **Rule-of-3 Multiplication Escalation** (Beat 1 → Beat 2 → absurd Beat 3 catastrophe) ending on a **`1–4` word deadpan button** (`"...Fuck."`, `"I fucking hate Tatooine."`, `"No."`).

---

## 4. Deadpan Documentary Narrator & Voice Generation Pipeline

### Writing Rules (Win the TTS Battle Before Generating Audio!)
1. **Narrator Voice DNA = National Geographic × *Arrested Development*:**
   - Use **formal, clinical, dry phrasing** (*"lacked the respiratory system necessary to use it"*, *"believed the meeting had gone exceptionally well"*, *"severely overestimated his enhanced metabolism"*) contrasted with **at most `1` surgical blunt/profane anchor** (`"incredibly fucking fried"`, `"whatever the fuck he was looking at"`).
   - **Dramatic Irony Rule:** The Narrator **NEVER spoils the joke before it happens** — speak **over** or **immediately after** the visual reveal.
2. **Short Character Lines (`2–8` words):**
   - Keep dialogue razor-short so TTS and RVC deliver crisp sitcom timing instead of dragging monotonically. Break any multi-part thought across two short shots separated by a reaction beat!

### Production Audio Tracks (For `southpark-3d-diorama` / `gobas-bob-shorts` Handoff)
- **Track 1 (Zero-Mic Standard — Google AI Studio Single-Speaker + Local GPU RVC v2):**
  1. **Narrator (Permanent Locked Brand Voice — Zero RVC):** Generate all `5–7` narrator lines in **1 Google AI Studio (`Gemini 2.5 Pro Preview TTS`) batch** using **`Charon`** or **`Orus`** with style: *"Dry, calm, composed American documentary narrator in his late 30s — National Geographic / Arrested Development deadpan poise. Crisp studio diction, brisk clean pacing, understated ironic amusement, zero hype, zero yelling."*
  2. **Characters:** Generate **1 single-speaker batch per character** using **brisk expressive voices** (`Puck` for snappy males — **including deep villains pre-RVC so they never drag!**; `Orus` for formal heralds; `Kore`/`Aoede` for female/AI voices) → auto-split on silence (`import_ai_studio_audio.py`) → run local GPU **Applio RVC v2** (`volume_envelope: 0.92`, `index_rate: 0.45`, `protect: 0.35`, `f0_method: rmvpe`; `pitch: -2` for bass villains).
- **Track 2 (Peak Timing Upgrade — 60-Second Human Scratch-Read → Local GPU RVC v2):**
  - Record all `12–18` short character lines casually on a mic/phone in 1 minute (locking exact comedic pauses, sighs, coughs, and deadpan drops), then pass through local GPU Applio RVC v2 (`volume_envelope: 0.92`, `index_rate: 0.45`). Keep the Narrator on Track 1 Google AI Studio (`Charon`/`Orus`) for studio documentary contrast.
- **Mandatory Acoustic World-Glue (`audio_cues.json`):**
  - **Zero digital dead air:** Layer subtle continuous **`-34` to `-38 dBFS` per-set `room_tone_beds[]`** (warship hum, vacuum drone, lab electronics, night forest) under the whole timeline so `1.5–5.0 s` silent visual-gag holds feel theatrical.
  - **Character `voice_fx[]`:** Apply subtle hall reverb indoors, metallic comb-filter for helmets/robots, bandpass radio filter for comms, and stereo Doppler on falling/portal lines.
  - **Dense Diegetic Foley:** Every `PROP_INSERT` and `SILENT_PAYOFF` gets tactile foley (yart crackle + heavy inhale/exhale, footsteps, glass shatter, button click, hydraulic hiss, body thud).

---

## 5. Renderer Rig Guidance (`2D Cutouts + Pure Bob` vs. `3D Pure Bob Chibi`)

- **`southpark-3d-diorama` (2D Lineless Cutouts + Pure Bob 3D Sets):** Achieves ~85% of Chronos interactivity by using **full-screen Pure Bob 3D `PROP_INSERT` shots with 3D hands entering frame**, strict `eyeline_target` gaze matching, `view: "back"` OTS cuts, and persistent Pure Bob physical props.
- **`gobas-bob-shorts` (100% Pure Bob 3D Chibi-Vinyl Rigs):** Recommended for Mode C episodes requiring **360° body turns, walking across sets, sitting on floors, ragdoll bounces, or direct full-body grappling with 3D set props**. Declare `"renderer_target": "gobas-bob-shorts"` or `"southpark-3d-diorama"` in `storyboard.json.meta`.
