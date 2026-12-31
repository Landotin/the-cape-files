# Research Brief — What If Doctor Doom Hit the Latverian Yart Before Doomsday?

- **Episode Slug:** `doom-latverian-yart`
- **Script Mode:** **Mode C (`Chronos Interactive Yart / What-If`)**
- **Target Format & Aspect Ratio:** `vertical_slice` — **`9:16` Native-First (`1080×1920 @ 24fps`)**
- **Renderer Target:** **`rover-blender-bob`** (Bob `v1.3.3` matte `.glb` sets + Blender `4.2.23 LTS` EEVEE Next + `engine/blender/rover_rig.py` + CMU BVH human mocap + HyperFrames preview)
- **Target Runtime:** `83.5 s` (`44` shots, `~1.90 s` ASL, `165` spoken words ≈ `118 WPM`, `~36%` wordless physical comedy)
- **Central Paradox / Comic Hook:** *Five minutes before launching Doomsday, Marvel's smartest, most obsessive tyrant welds himself out of hitting his own Latverian reserve pen—and accidentally fries his neural-linked Doombot army, traps one in a Time Platform loop, gets mistaken for Tony Stark by Reed Richards, and launches Battleworld by mistake.*

---

## 1. Verified Canon Facts & Real-World Trend Hooks (Dec 2026)

1. **Doctor Doom's Airtight Iron Mask & Ego (`Fantastic Four #5`, 1962; *Books of Doom*):**
   - Victor von Doom permanently dons a forged iron faceplate and forest-green hooded cloak to hide his facial scars—creating an instant, unmistakable physical comedy obstacle for taking a hit (unlatching a tiny brass chin `"VENT"` flap).
2. **Doombots & Shared Neural Programming (Classic *Fantastic Four* / *Doctor Doom* Canon):**
   - Doom's robotic doubles (**Doombots**) are engineered with neural-link imprints so convincing that they genuinely believe they *are* Victor von Doom unless overridden. Flipping the **`DOOMBOT NEURAL SYNC`** switch while fried gives an entire assembly bay instant bloodshot eyes and an immediate identity crisis (`"Hey! Why are you wearing my cloak?"`).
3. **Doctor Doom's Canon Time Platform (`Fantastic Four #5`, 1962):**
   - First built in Castle Doom to send the Fantastic Four back to steal Blackbeard's treasure, the hexagonal **Time Platform** is Doom's signature temporal weapon. Misdialing `"1961"` onto `"LOOP: 3 SEC"` creates an instantly readable visual trap (`suspended_callback` loop) that duplicates Doombot-01 off-screen while Doom makes a phone call.
4. ***Avengers: Doomsday* (2026) Meta-Rivalry & RDJ Casting Wave:**
   - With Robert Downey Jr. starring as Doctor Doom in *Avengers: Doomsday* (Dec 2026), Doom lifting the corner of his iron mask on a Baxter Building Intercom call only for Reed Richards to deadpan `"Wait... Tony? Is that you?"` hits peak current search & replay virality without breaking the 4th wall awkwardly.
5. **Incursions & Battleworld (*Time Runs Out* / *Secret Wars* 2015):**
   - Incursions end with two Earths colliding in the sky above Doomstadt; Doom salvages fragments into **Battleworld**. Placing a green **`CANCEL DOOMSDAY`** switch directly beside a crimson **`LAUNCH BATTLEWORLD`** switch turns canon multiversal catastrophe into a 1-second sight gag.

---

## 2. Story-Native Cast Plan (`rover_rig.py` Continuous-Sleeve Puppets)

| Cast ID | Name | Role | Silhouette & Visual Anchors | Voice / FX Plan |
| --- | --- | --- | --- | --- |
| `doom` | Doctor Doom | Lead | Forest-green hooded cloak (`#2B5B34`), gold circular clasps, brushed gunmetal faceplate (`#90969E`), horizontal grille, brass chin `"VENT"` latch, glowing eye-slits (crisp white → bloodshot crimson) | Deep regal male + `helmet_metallic_reverb` (`DOOM`) |
| `doombot_01` | Doombot-01 | Foil | Oxidized olive cloak (`#4A6B46`), `"DB-01"` pauldron stamp, chest status LED (amber → red when synced), matching iron faceplate | Snappy robotic male + `robotic_vocoder_light` (`DOOMBOT_01`) |
| `reed` | Reed Richards | Foil | Classic blue F4 suit (`#2864B8`), white `"4"` chest badge, dark collar, brown hair with silver temple streaks | Dry brisk male + `comms_radio_bandpass` (`REED`) |
| `doombot_crowd` | Doombot Squad | Crowd | 5 matched olive-cloaked Doombots (`DB-02..06`) for assembly bay & Time Platform pileup | Overlapping robotic crowd reaction (`DOOMBOT_CROWD`) |

---

## 3. Bespoke Reusable 3D Bob Sets (`5` Sets — Mode C Budget `<= 6`)

Every set is built as a clean matte low-roughness Bob `v1.3.3` `.pipe` → `.glb` diorama anchored around **1 persistent interactive prop**:

1. **`doom_war_room`** — Castle Doom War Room (directly builds on our `9.7/10` Rover Explains War Room palette: dark wood/stone command desk, illuminated Baxter map with crayon sticky note `"REED RIKARDS = SMELLY"`, brass **`DOOMBOT NEURAL SYNC`** toggle, crimson **`CALL REED`** Intercom, and dual **`CANCEL DOOMSDAY / LAUNCH BATTLEWORLD`** panel).
2. **`doombot_assembly`** — Underground Doombot Bay (matte stone & iron catwalk, conveyor rack of 5 Doombots with plasma rifles, overhead light marquee `"NEURAL LINK: STANDBY"` → `"NEURAL LINK: SYNCED"`).
3. **`time_platform_chamber`** — Canon Time Platform Room (hexagonal steel platform with glowing emerald coils, analog brass dial `"1961"` / `"LOOP: 3 SEC"`, chunky emerald **`ENGAGE`** button).
4. **`baxter_comms_bridge`** — Baxter Building Comms Desk (matte cream/blue retro-futuristic lab desk, chunky curved wall monitor showing static-laced Doom video feed, overturned `"#1 SMARTEST"` mug).
5. **`castle_balcony`** — Castle Doom Stone Balcony overlooking Doomstadt (Gothic stone parapet against Latverian twilight sky that splits open as a second Earth collides into Earth-616).

---

## 4. Open → Close Loop Architecture (`4` Nested Loops)

1. **`LOOP_1` (`cold_open_rewind`, `S01 → S08`):** Flash-forward bloodshot Doom exhaling green vapor through his iron mask → rewind 5 minutes → airtight mask obstacle → chin-vent latch workaround → first blinker hit.
2. **`LOOP_2` (`canon_power_misuse`, `S12 → S21`):** Leaning over misspelled sticky note crushes **`DOOMBOT NEURAL SYNC`** → entire Doombot bay gets fried simultaneously → Doombot-01 invades War Room insisting *he* is Doom.
3. **`LOOP_3` (`suspended_callback`, `S22 → S37`):** Doom traps Doombot-01 on `"LOOP: 3 SEC"` Time Platform → **8-shot B-scene cutaway** (`S28–S35`) where Doom calls Reed Richards and gets called `"Tony?"` → slams back to Time Platform where 6 duplicated fried Doombots fight over the pen!
4. **`LOOP_4` (`finale_callback`, `S02 → S44`):** `00:03` Incursion timer → squinting Doom hits crimson **`LAUNCH BATTLEWORLD`** instead of green **`CANCEL DOOMSDAY`** → two Earths crunch overhead on Castle Balcony → deadpan close-up back on the `"DOOMSTADT RESERVE"` pen: `"Doom meant to do that."`
