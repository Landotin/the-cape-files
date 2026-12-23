# Visual Direction, Camera, Transitions & Sound Grammar

How *Rover Explains* turns calm narration into a hyper-engaging, non-boring animated film where every visual beat complements — rather than repeats — the spoken words.

## 1. The Complementarity Law (Never Make a Slide Deck)

Every `~7–10` spoken words (`~2.2–2.6 s` average) earns a purposeful visual cut. Do not merely paste a character standing in front of a background while the narrator explains backstory. Choose one of **9 visual archetypes** per beat:

| Archetype | When to Use | Visual Choreography Example |
| --- | --- | --- |
| **1. Establishing Diorama** | Opening a new chapter, location, or era | Wide 3D globe or valley diorama with drifting clouds/snow + smooth `24 fps` push-in |
| **2. Contrast Cut** | Script uses *"not X... instead Y"* or juxtaposes two personalities | *"not the king of a country"* → smug king in warm medieval hall → 1-frame hard cut → Doom levitating over terrified sunlit town |
| **3. Rapid 3-Shot Triptych** | Poetic list of 3 things (`0.9–1.5 s` each) | *"every land"* (savanna + giraffe + birds) → *"every sea"* (ocean waves + breaching whale) → *"every star"* (Voronoi glowing sun) |
| **4. Tight DOF Portrait** | Psychological tension, quiet menace, inner realization | Tight `fov 32–34°` head-and-shoulders with `BokehPass` soft background blur + slow `2–3%` push-in |
| **5. Aligned In-Place Dissolve** | Physical or metaphorical transformation of the exact same subject | Identical camera + identical head position: iron mask `alpha 1 → 0` revealing scarred face underneath |
| **6. Over-the-Shoulder (OTS) / Reverse** | Confrontations, bargains, rivalries, reveals | Foreground silhouetted shoulder with soft DOF framing the rival's reaction on the opposite third |
| **7. Prop-Slam / World Transformation** | Conquests, decrees, name changes, inventions | Old town sign drops out, new sign slams down on beat with 6-frame decaying camera shake + cartoon dust puffs |
| **8. Interactive Diegetic Explainer** | Explaining science, math errors, borders, laws, magic trades, strategy | 3D globe rotating to pin with popping label; blueprint parchment where an animated red circle highlights a wrong equation; rising gauge/scale; chalkboard sketch |
| **9. Character Intro Callout** | First mention of a major person or country | Lowercase bold geometric sans (`"doctor doom"`, `"latveria"`, `"the baron"`) popping on the exact spoken word with a 3D-projected curved pointer arrow (`targetActor` / `targetWorldPos`) tracking the subject cleanly |

### Causal Action & Literal Clarity Law (Zero Empty Symbols or Abstract Misfires)
Never represent a pivotal narrated action (*"traveled through time to beat X"*, *"punch a god"*, *"hunted stones"*, *"he's a thief"*, *"becomes a multiverse threat"*) with an empty floating object, generic rock block, baffling mechanical sticks, or static upright character. Always stage **all five muted-viewer clarity anchors**:
1. **The exact canon character(s) named** physically performing the beat (if the script names a 4-person team, put all 4 on screen; if it says *"punch a god"*, stage the colossal god reeling from the punch — never a generic stone monolith!).
2. **The exact literal action & prop mechanism** in raised physical hand contact (stones streaking into a raised Gauntlet rather than smashing boulders; a thief siphoning power out of a visibly emptied weapon rather than standing beside a full one; never levitating props beside limp waist arms).
3. **Complete physical consequence** (when a villain is killed or disintegrated, dissolve their living body completely into ash wisps — never leave them standing alive behind their own skull!).
4. **Zero cloned framings across escalation beats** — never recycle an Act 1 front close-up + planet backdrop as an Act 3 finale escalation shot; escalate with a distinct new angle, set zone, or monumental horizon reveal.
5. **Clear cause-and-effect geography** — never place a character inside the *next* location before the narration explains how they got there, and verify every shot reads immediately with the audio muted!

## 2. Camera Angles, Zooms & Shot-to-Shot Contrast

Continuous `24 fps` camera motion keeps every `2.3 s` shot feeling alive and cinematic even when characters step at `12 fps`.

### Camera Moves (Engine-Mapped)
- **`slow_push_in`** *(default workhorse)*: `+2%` to `+6%` forward dolly along look vector — builds intimacy and focus during narration.
- **`slow_pull_out`**: reveals larger context, isolation, or looming danger behind a character.
- **`gentle_pan` / `truck_side`**: horizontal slide across a busy camp, crowd, library, or battle line.
- **`crane_rise` / `crane_drop`**: vertical elevation reveal (rising from peasants up to floating god, or dropping from mountain cliff into humble tent).
- **`dramatic_zoom_in`**: fast ease-out punch-in (`+15%` to `+35%` over `0.4–0.8 s`) on a sudden realization, betrayal, or deadpan punchline.
- **`impact_shake`**: 6–8 frame decaying camera trauma shake (`amp 0.08–0.18`) triggered on slams, explosions, lightning, or thunderous footsteps.
- **`orbit_globe`**: subtle orbital arc around space globes, stars, or floating objects.

### Framing & Angle Variety Rule
Never place **3 consecutive shots** with the same shot size and camera angle. Cycle deliberately across cuts:
- **Wide** (`establishing`) → **Medium** (`two_shot` / `action`) → **Close-up** (`tight_closeup_dof`) → **Insert** (`prop` / `explainer`) → **Low-Angle Hero** or **High-Angle Dread**.
- **Color & luminance snap:** Alternate cool dark interiors (`castle_cliff_night`, `camp_snow_night`) with warm glowing rooms (`tent_interior`, `baron_castle`) or bright exteriors (`latveria_town`, `savanna_day`) whenever the story pivots so every cut feels fresh.

## 3. Transition Discipline

1. **Default (`95%+` of cuts): Clean 1-frame hard cut.** Zero cheesy wipes, spins, or slide transitions. Crisp documentary cuts let the camera motion and audio carry momentum.
2. **Allowed Special Transition #1 — `aligned_dissolve`:** Strictly for in-place visual X-rays or before/after transformations (mask over scarred face, young face aging into older face, healthy body turning skeletal/ghostly) on identical camera alignment.
3. **Allowed Special Transition #2 — `whip_pan` / `match_cut`:** Occasionally connect two scenes sharing an identical geometric shape or motion direction (e.g., spinning globe spinning into a spinning clock/compass, or castle turret matching tent peak).
4. **Allowed Special Transition #3 — `cut_to_black_beat`:** Rare `0.3–0.6 s` dark beat only for major death or Act break.

## 4. Bespoke World-Building & Smart Set Reuse (Anti-Clone Law)

Because every environment is 100% procedural Three.js code plugged into `CapeDirector({ customSets, customLighting })`, **every new story gets its own era-accurate, story-native world** while still keeping set budgets lean via relighting and angle shifts:

- **Universal cross-genre starter sets** (genuinely reusable across topics):
  `space_globe` (spinning Earth w/ custom map pin), `voronoi_sun` (cosmic star/energy core), `nature_montage` (savanna & ocean waves), `snow_mountain` (winter peaks, cliffs, graveyard, snowy road), `harbor_dean` (wooden dusk sailing pier & scholarly lakeside office).
- **Reference archetype sets from *Doctor Doom*** (study for architectural density & lighting craft — **DO NOT clone onto unrelated stories** unless the story genuinely needs a medieval castle, traveler camp, or occult ritual clearing):
  `god_throne`, `baron_castle`, `baron_bedroom`, `latveria_town`, `latveria_camp`, `tent_interior`, `castle_cliff`, `ritual_forest`.
- **Story-native bespoke sets (`reuse_builtin: false`):** Invent sets rooted in the topic's true world, then reuse *those* sets across the episode with day/night/storm/ruin relights:
  - *Modern Superhero (e.g., Spider-Man):* `queens_apartment`, `midtown_lab`, `daily_bugle`, `manhattan_rooftop` (day/night/rain), `oscorp_chamber`
  - *Ancient History (e.g., Julius Caesar):* `roman_senate`, `gaul_legion_camp`, `rubicon_crossing`, `alexandria_palace`, `roman_forum`
  - *Science Biography (e.g., Nikola Tesla):* `edison_menlo_lab`, `wardenclyffe_tower`, `colorado_lightning_barn`, `new_york_hotel`
- **Option A Multiplane 2.5D Depth, Baked-AO & Micro-Clutter Law:** Every custom set in `storyboard.json.sets[]` (`set_plan[]`) must explicitly specify **all 5 richness anchors** so the renderer delivers rich Illustrator/After Effects multiplane craft without flat boxes:
  1. **Muted Multiplane Wall / Vista + Baked AO:** Specify a slightly desaturated, cohesive wall/sky palette (`createMultiplaneWall` with baked corner AO & light pools; `createSkyVistaLayer` with curved clouds & atmospheric ridges) so vibrant characters pop with crisp figure-ground contrast (`luma >= 0.16`, `fog: null` indoors, `uBlackFloor` `[0.030–0.048]`).
  2. **Storytelling Micro-Clutter:** Specify secondary/tertiary details (`createMicroClutterStrip`: hanging ivy on cottage eaves, snow icicles, overhead factory cables/pipes, café string lights, cobblestone cracks, flowerboxes).
  3. **Foreground Dressing, True 3D Tabletops & High-Detail Sculta Hero Props:** Asymmetric ground/pier clutter (crates, ropes, puddles, wildlife/seagulls, foliage), **true sculpted 3D multi-part props** on horizontal tables/shelves (never flat 2D tabletop cards!), and **high-detail Sculta `.glb` hero 3D assets** (CSG-carved vehicles, rockets, ships, surfboards, lab machines, recessed crates, fluted barrels, ornate streetlamps) wherever intricate 3D silhouette/recess detail elevates the diorama—while keeping 100% of characters as 2.5D lineless cutouts.
  4. **Practical Light Pools:** Motivated practicals (cast-iron streetlamps with soft vertically fading cones, forge fireboxes, desk lamps, hanging lanterns).
  5. **Hero Illustrated Art & Dedicated 2D Inserts:** High-craft 2D-in-3D wall art (blueprints, framed timber banners with fringe, plaques) PLUS dedicated full-frame **`createHeroInsertCard` 2D close-up inserts** whenever a beat centers on a specific iconic object or gag (diplomas, headlines, royal decrees, jewel-studded crowns, maps) instead of reusing a generic room!
- **Anti-Plain / Zero-Boring-Backgrounds Law (Mandatory):** Never place actors in front of flat solid-color walls, bare two-stop gradient voids, or untextured boxes/planes. Every set and shot background MUST layer: (a) foreground framing silhouettes/props, (b) textured/masonry/patterned architectural surfaces with subtle baked AO, (c) midground storytelling props/landmarks/silhouettes authentic to the scene, (d) rich atmospheric multi-stop skies/vistas (clouds, ridges, distant spires, starfields, nebulae — never empty flat sky), and (e) soft edge-faded mist/smoke/light pools (`destination-in` vertical fades so atmosphere never leaves a hard rectangular seam).
- **Conditional Anchor Comic Page References (Only When Refs Are Insufficient):** If the user already attached enough reference images, use those directly in `direction/comic_refs.md` without fetching extra pages. **Only when there aren't enough references** for key hero beats/sets/silhouettes, gather real comic panels (`<= 1280px` JPEGs in `direction/refs/`), inspect each one, and translate composition/palette/lighting into our lineless 2.5D style (pre-production only — zero runtime imports, zero AI images). Before sketching background landmarks (towers, giant silhouettes, framing boughs), calculate the shot's visible backdrop fraction from camera distance and FOV so nothing clips on Round 1.
- **Native `9:16`-First Composition (When Vertical Is the Final Output):** If the target deliverable is `9:16` (`1080x1920` Shorts/Reels/TikTok) rather than `16:9`, compose, stage ensembles, place landmarks, and review **natively in `9:16` from Round 1** (keep tall vertical backgrounds filled edge-to-edge past top/bottom frame limits, keep `y = 75.5%` readable for mixed-case word-synced subtitles, and skip unrequested hook banners). Only storyboard `16:9` when `16:9` (or both formats) is explicitly requested.

## 5. Grounded Travel, Vehicle & Mount Physics Directive

Whenever a shot features a character riding a wagon, horse, car, ship, train, motorcycle, or flying craft, specify all 4 physics anchors in `visual_concept`:
1. **Physical seating occlusion:** A recessed cockpit/seatbox/saddle with a foreground rail, door, or dashboard panel positioned strictly **in front of** the character's lower body so they never look pasted or floating.
2. **True rolling / propulsion kinematics:** Spinning wheels tied to ground speed ($\omega = -v / R$), billowing sails, or thrust plumes.
3. **Articulated animals & contact particles:** 2-segment bending legs (hip/shoulder + knee/hock) + synchronized body bounce + trailing road dust puffs or water wakes.
4. **Multi-layer camera-tracked parallax:** Foreground strip (`1.0×` speed) + midground landmarks (`0.25–0.40×`) + distant skyline/mountains (`0.05–0.12×`).

## 6. Multi-Beat Character Pantomime & Audible Reactions

Silent frozen characters instantly make a diorama feel lifeless. Direct **both visual acting and subtle audio life** in every character shot:

### Multi-Beat Acting Arc (`acting_arc`) & Hand-FK Props
Every shot with actors defines **at least 2 timed acting beats** (relative to shot start, e.g., `t = 0.0` and `t = 1.2`) mapped directly to `actBeats()` in `engine/rig/acting_presets.js`. **All enums are fail-fast validated at build time** — never invent unlisted names:
- **Valid `expression` enums:** `neutral`, `happy`, `happy_closed`, `sad`, `angry`, `smug`, `bored`, `scared`, `shock`, `shocked`, `sleep`, `annoyed`, `curious`, `worried`, `stern`, `cold`, `vitrine`
- **Valid `mouth` enums:** `neutral`, `smile`, `smug`, `open_happy`, `grin_teeth`, `frown`, `sad_deep`, `gritted`, `shock_o`, `o_small`, `shout`, `wavy_nervous`, `baby_sleep`
- **Valid `hand` enums:** `open`, `fist`, `grip`, `hold`, `point`, `beard_pinch`, `panic`, `hip`, `wave`, `cup_palm`
- **Hand-FK Props:** Always specify `propHand: "left" | "right"` alongside any held prop (`mug`, `clipboard`, `expulsion_paper`, `cloak_bundle`, `wrench`, `sword`, `purple_spark`, `green_spark`, etc.) so the rig anchors it strictly inside the palm with curled grip fingers (`grip`) or open palm (`cup_palm`).
- **Camera Variety Quota (per 2-minute act):** Include at least 1 `over_the_shoulder` reverse angle (with accurate `view: "back"` costume/headwear/bandages), 1 foreground parallax framing shot, and 1 `low_angle_hero` reveal. Never crop off expressive hand gestures or shirts/ties with accidental head-only close-ups unless intentionally tight on an eye/scar beat.
- **Physical motion cues:** eye gaze darts (`gazeX: -0.6 -> +0.6`), body crouch/shrink in fear, `12 fps` tremble/shiver, triumphant chest-puff nod, slow head shake, `^ ^` closed-eye hearty laugh, pointing at a prop, or stepping backward in shock.
- **Canon Cast & Silhouette Research Gate:** Before locking `cast[]` in `storyboard.json`, verify exact canon team rosters and every character's signature silhouette gear (helmets, visors, horns, capes, emblems, asymmetrical prosthetic limbs, shields/weapons) against real references — never substitute generic placeholder civilians or mismatched movie-era costumes.
- **Ensemble Depth & Private-vs-Public Reaction Contrast:** Whenever staging 3–7 characters together (e.g., a team lounge, war room, or live broadcast), compose them in staggered foreground/midground/elevated V-formations (never a flat horizontal row) and direct contrasting individual reactions (e.g., deadpan side-eye, cut-short wave, crossed arms, shy hover) against any staged foreground speaker or press backdrop, keeping every face and broadcast badge unobstructed.

### Non-Verbal Vocal Reactions & Ambience (`audio_cues.json`)
Pair visible emotional shifts with subtle, stereo-panned non-verbal vocal reactions (`gain: 0.16–0.28`, `pan: 0.0` left → `0.5` center → `1.0` right matching screen X) so characters feel genuinely alive underneath the narrator:
- **Narrator voice:** `orus_clean` Comic-Rant voice (`rubberband 1.22x @ 1.18x`, `stop_silence=0.045`, `~230–245 WPM` + `<= 3 word` `DEEP`/`RAGE` highlights at `0.64x` / `0.90x` / `-15.2 dB`; keep background music ironically wholesome/nostalgic at `-22` to `-25 dBFS`)
- **Reaction voices (Gemini TTS prebuilt):**
  - `Orus` — smug royal chuckle, pompous scoff, authoritative grunt
  - `Puck` — startled male gasp, panicked yelp, nervous stammer
  - `Aoede` — female gasp, warm motherly giggle, sharp breath
  - `Leda` — gentle sigh, child laugh, soft awe
  - `Fenrir` — warm fatherly laugh, weary heavy sigh, low growl
- **Procedural SFX & ambience (`synthesize_audio.py`):** `pop` (label/callout bounce), `whoosh` (pan/zoom/sign drop), `low_boom` (throne/power/explosion/betrayal), `shimmer` (magic/sun/discovery), `ocean_splash` (water/waves), `campfire_wind` (night camp/snow/wilderness).
- Keep all reactions strictly **non-verbal or ≤ 2 syllables** (`"Heh-heh!"`, `"Gasp!"`, `"Whoa!"`, `"Hmm..."`, `"Pfft!"`) so they never compete with the narrator's words.
