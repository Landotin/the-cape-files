# Research Brief — DOOM BECOMES IRON MAN!

## 1. Central Psychological Paradox & Learning Alignment
> *"The pettiest supervillain in Marvel history steals Tony Stark's armor while Tony is in a coma—and genuinely fights the literal devil to prove he can be a better Iron Man."*

- **Experiment Alignment (`analytics/LEARNINGS.md` — Batch `E01`):**
  - **Format:** Mode B Pure Comic Recap (real 12-issue canon, zero *"What If"* filler, zero drug humor).
  - **Target Runtime (FINAL Cartman RVC):** `62.917s` (`1,510` frames @ `24 fps`, `242` aligned words in `manifest/narration.json`, `CartmanClassico` RVC v2 at `pitch=+3`, `speed=1.18x`).
  - **Renderer Target:** **Pure Bob `v1.3.1` Path-Traced Diorama** (`bob-gpu` Colab T4 + 2.5D `CutoutCharacter` compositor, zero Sculta, physically Z-separated floors, `unit_quad.obj` upright backdrops, transparent FG occlusion passes).
  - **Packaging:** ALL-CAPS 4-word title **`DOOM BECOMES IRON MAN!`**; Frame 1 puts unmistakably iconic silver-chrome **Infamous Iron Man** armor + emerald green hood front-and-center in Stark's lab (`0.2s` cold-scroll recognition for `99%` new viewers).
  - **Pinned Comment Bait:** *"Was Doctor Doom actually a better Iron Man than Tony Stark?"*
  - **Target Aspect Ratio:** **`9:16` native-first (`1080x1920`)** — keeping `y = 75.5%` clear for word-synced subtitles, zero unrequested top hook banners.

## 2. Verified Fact Spine (*Infamous Iron Man* Vol. 1 #1–12, 2016–2017)
Written by Brian Michael Bendis, drawn by Alex Maleev. Verified via Wikipedia & Marvel Fandom issue synopses.

| Beat | Verified Canon Event | Source |
| --- | --- | --- |
| **Cold Open (`0–4s`)** | After *Civil War II*, Tony Stark is in a coma / presumed dead. Unscarred post-*Secret Wars* Victor von Doom builds his own silver Iron Man armor and assumes the Iron Man mantle. | *Infamous Iron Man* #1 |
| **Day One (`4–11s`)** | Doom rescues S.H.I.E.L.D. Director Maria Hill from Diablo in an abandoned warehouse, then visits Tony Stark's lab and informs the Tony Stark A.I. that he is taking over as Iron Man. | *Infamous Iron Man* #1 |
| **The Thing Arrest (`11–16s`)** | S.H.I.E.L.D. dispatches Ben Grimm (The Thing) to capture Doom; Doom's silver armor snaps around him mid-fight, blocks Ben's punch, and Doom teleports away. | *Infamous Iron Man* #3 |
| **Herbie's Pub Ambush (`16–29s`)** | At Herbie's pub, the Wizard, the Hood, Jigsaw, and a room of supervillains panic that Doom going straight means they are finished. They vote to jump him; Doom crashes through the roof and defeats the whole room. Terrified, the Wrecker turns himself in to S.H.I.E.L.D. for sanctuary. | *Infamous Iron Man* #7 |
| **Polite Dinner Apology (`29–36s`)** | Doom breaks into Ben Grimm's apartment, sets a small dinner table for himself, eats, and politely apologizes for punching him earlier. | *Infamous Iron Man* #7–8 |
| **Conspiracy & Custody (`36–44s`)** | Nobody trusts him: rogue S.H.I.E.L.D. agents try to kill him in custody, his dead mother Cynthia von Doom mysteriously returns, and "Reed Richards" appears telling Ben Grimm to kill Doom. | *Infamous Iron Man* #5, #8–11 |
| **Mephisto Reveal & Finale (`44–60s`)** | Outside Project P.E.G.A.S.U.S., "Reed" and "Cynthia" are exposed as **Mephisto**'s illusions designed to break Victor's redemption. Doom teams up with **Doctor Strange** and blasts Mephisto back to Hell with a chest tri-beam blast—all while Tony remains in a coma. | *Infamous Iron Man* #11–12 |

## 3. Canon Editorial Choices
- **Healed face vs. Armored silhouette:** Keep Doom in his iconic silver-chrome **Infamous Iron Man** helmet + glowing cyan faceplate & emerald green hooded cloak throughout action shots so cold scrollers immediately recognize *"Doctor Doom + Iron Man"* in `0.2s` (showing unscarred Victor only if needed, keeping helmet on for thumbnail/Frame 1 clarity).
- **The Maker / Reed disguise:** In issues #8–12, Mephisto impersonates Reed Richards (with Maker-style menace) to push Ben to kill Doom; we stage him in classic blue Fantastic Four Reed Richards gear so casual MCU/Marvel scrollers recognize Reed immediately before the **`aligned_dissolve`** into crimson **Mephisto**.

## 4. Cast Plan (11 Canon Silhouettes, Lean & Reusable)
| ID | Name | Role | Visual Silhouette Notes | Reaction Voice |
| --- | --- | --- | --- | --- |
| `infamous_doom` | Infamous Iron Man (Doctor Doom) | Lead (`my goat`) | Silver-chrome sculpted Iron Man armor (`#D4DCE4` + `#8A96A3` bevels), glowing cyan triangular arc reactor + visor slits (`#47E6FF`), signature forest-emerald hooded cape (`#1B6B3A`) with gold clasps. | `Orus` |
| `tony_ai` | Tony Stark / Stark A.I. | Foil (`Tony Stank`) | Classic goatee & swept dark hair; rendered as glowing translucent cyan hologram (`#4CE2FF` scanlines) in lab scenes and inside horizontal glass med-pod in coma shots. | `Puck` |
| `maria_hill` | Maria Hill | Supporting | Sleek dark navy S.H.I.E.L.D. tactical jumpsuit with silver eagle shoulder patch, cropped dark brunette hair, stern brow. | `Aoede` |
| `diablo` | Diablo | Antagonist | Alchemist villain in emerald/plum high-collared robe with glowing green glass vial bandolier and pointed goatee (literally blasted by Doom in S03). | `Puck` |
| `the_thing` | Ben Grimm (The Thing) | Foil | Broad rocky orange-ochre silhouette (`#D97828` cracked stone plates), heavy brow ridge, bright blue eyes, blue-and-black Fantastic Four trunks & belt, oversized stone fists. | `Fenrir` |
| `the_hood` | The Hood (Parker Robbins) | Antagonist | Crimson mystic hooded cloak (`#A61C24`), twin silver pistols, dark street jacket, panicked sneer; flanked by dark-silhouetted pub villains. | `Puck` |
| `wrecker` | The Wrecker | Supporting | Tall muscular villain in emerald-green mask & purple/green ribbed vest holding an enchanted steel crowbar, sweating bullets in panic. | `Fenrir` |
| `cynthia_doom` | Cynthia von Doom (Illusion) | Mentor / Illusion | Spectral pale-emerald hooded cloak with gold Romani earrings and faint ghostly rim glow (Mephisto construct in S17). | `Aoede` |
| `fake_reed` | Fake Reed Richards | Antagonist (Disguise) | Blue Fantastic Four uniform with black collar/belt and `"4"` chest emblem, white-streaked brown hair, sinister calm smirk (dissolves cleanly into `mephisto`). | `Orus` |
| `mephisto` | Mephisto | Climax Villain | Towering crimson-skinned demon (`#B81D24`), jagged pitch-black hair, glowing yellow eyes, tattered dark-blood cape, elongated claws. | `Orus` |
| `doctor_strange` | Doctor Strange | Ally | High-collared scarlet Cloak of Levitation (`#B82328`), navy sorcerer tunic, gold Eye of Agamotto medallion, silver temples, glowing orange eldritch spell mandalas. | `Fenrir` |

## 5. Reusable 3D Set Budget (`6` Bespoke Story-Native Sets — `<= 9` Cap)
All sets are bespoke `reuse_builtin: false` modern Marvel environments (zero cloned Latveria/medieval castle sets) designed natively for `9:16` vertical depth with baked AO, micro-clutter, practical light pools, and layered sky vistas:

| Set ID | Built-in / Custom | Lighting Variants | Key Architectural, Multiplane & Prop Details (`9:16` Native) |
| --- | --- | --- | --- |
| `stark_lab` | Custom | `stark_lab_blue`, `stark_lab_coma` | Tall glass-walled Manhattan tower workshop with illuminated armor alcoves, holographic workbench console, overhead robotic arms/cables, glass coma med-pod with EKG monitor, blue dusk skyline vista outside. |
| `warehouse_alley` | Custom | `alley_amber_night` | Gritty brick waterfront warehouse interior/alley with steel girders, caution crates, spilled green alchemy vials (Diablo), swinging amber practical floodlight cone, rainy Manhattan street vista through doorway. |
| `herbies_pub` | Custom | `pub_warm_dim`, `pub_breach_flash` | Underworld dive bar ("HERBIE'S" neon window sign), wood booths, barstools, hanging pool lamps, wall dartboard & chalkboard battle plan; breach variant adds splintered ceiling rafters, falling bricks, and cyan light shaft. |
| `shield_facility` | Custom | `shield_cold_steel`, `shield_red_alert` | Project P.E.G.A.S.U.S. / S.H.I.E.L.D. steel security corridor with glowing blue laser containment cell, hazard floor stripes, intake desk with surrender clipboard, overhead steel catwalks and warning beacons. |
| `ben_apartment` | Custom | `apartment_warm_lamp` | Warm Brooklyn brick-wall living room, tall window framing sunset Manhattan water towers, cozy armchair, foreground bookshelf clutter, and a crisp white-cloth dinner table with candelabra and silver cloche. |
| `pegasus_courtyard` | Custom | `hellfire_clash_night`, `tribeam_white_flash` | Concrete Project P.E.G.A.S.U.S. exterior plaza with steel perimeter fencing, radar towers, S.H.I.E.L.D. armored jeep silhouette, and a towering crimson hellfire sky rift cracking through dark storm clouds. |
