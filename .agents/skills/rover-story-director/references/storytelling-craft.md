# Storytelling Craft — Strict 4-Mode Comic-Rant Narration Guide

Mandatory narration craft rules for **The Cape Files** / *Comic-Rant* videos — calibrated to our default **Option C (`orus_clean` Comic Flash velocity: `rubberband 1.22x @ 1.18x`, `stop_silence=0.045`, `~230–245 WPM`)** with Option B (`gemini-3.1-flash-tts-preview` / `Puck`) fallback (`~165–185 WPM`).

## 1. Mandatory Line Format (`script.txt`)

**Every single non-empty line in `script.txt` MUST use this exact syntax** (enforced by `validate_storyboard.py` and parsed directly by `generate_tts.mjs`):

```text
[TAG] spoken line text [0.XXs]
```

- Valid `TAG` values (strict allowlist): **`[RANT]`**, **`[RAGE]`**, **`[ASIDE]`**, **`[SOFT]`**.
- Trailing `[0.XXs]` sets the base pause after that line (default `0.12s`, typical range `0.08s–0.24s`; `generate_tts.mjs` scales pauses by `--gap-scale 1.6` → `0.13s–0.38s` breathable beats; set **`[0.00s]`** on the final line).
- Optional standalone `[PAUSE:X.XX]` markers remain valid only for rare silent visual cutaways; **never** put markdown headings (`#`), `**bold**`, stage directions, or non-tag `[brackets]` in `script.txt`.

## 2. The 4 Vocal Modes & Exact Dynamic Hierarchy

Never run post-concat `loudnorm` across the assembled track — per-tag RMS targets lock a **`9.8 dB` dynamic swing** between `[RAGE]` and `[ASIDE]` (and up to `11.8 dB` if opt-in `[SOFT]` is requested):

| Tag | Ratio per 60–90s Short | Delivery Style | DSP & Target RMS | Writing Rule |
| --- | --- | --- | --- | --- |
| **`[RANT]`** | ~6–9 lines (~60%) | Fast, animated, sarcastic young commentator | `atempo=1.00`, presence EQ + comp → **`-20.5 dB`** | Brisk storytelling setup, mock-reasonable tone, absurd reframing |
| **`[RAGE]`** | **2–4 lines** | Explosive irritated outrage (`ALL CAPS!`) | `pitch=0.64`/`0.72` deep slow-mo highlight (`<= 3 words` in `postprocess_aistudio_wav.py`) → **`-15.2 dB`** | Peak violence, humiliation, or absurdity punchlines in **ALL CAPS** |
| **`[ASIDE]`** | **1–2 lines** | Quick, dry, deadpan mutter under breath | `atempo=1.00`, HP 150, `2.4 kHz +1.5 dB` → **`-25.0 dB`** (`-4.5 dB`) | Short 5–10 word slang zingers (*"Bro keeps on aura farming..."*) |
| **`[SOFT]`** | **0 lines (opt-in only)** | Sudden quiet, tender, slightly sad whisper | `atempo=0.95`, LP 3200, `280 Hz +3 dB` → **`-27.0 dB`** (`-6.5 dB`) | **Avoid on endings by default** (sounds silent on phone/laptop speakers after `[RAGE]`). End on a crisp `[ASIDE]` or `[RANT]` kicker instead; use `[SOFT]` only when explicitly requested. |

## 3. Comic-Rant Voice DNA (Calibrated to Real Comic Flash Shorts)

Verified against real `@Comic_flashh` Shorts (`61–62s`, `222–275 words`, `216–266 WPM` avg `~242`): **tell vivid physical scenes with dry understatement and a clear `"my goat"` contrast** — never write abstract complaint lists stuffed with filler swearing.

1. **Grade-6 Discord-Call Readability (Zero Sci-Fi / Essay Jargon):** Write in short, plain `Subject → Verb → Consequence` spoken clauses — like retelling a wild comic issue to a friend on Discord. Replace stiff phrasing (*"multiversal incursion anomaly"*, *"dimensional energy surge"*, *"compromised selflessness"*) with blunt everyday action verbs (*"pulls up"*, *"blows up"*, *"throws hands"*, *"eats that"*, *"locks in"*, *"switches sides"*).
2. **Pick One `"my goat"` + The Slander / Glaze Nickname Engine:**
   - **Always anchor the video with one `"my goat"`** (1–2× per Short — even a villain like Doom or an underdog like Hawkeye, Sentry, Daredevil, or Miles) so viewers have someone to root for against the bum/fraud (Steve, Tony, Reed). Pure slander with zero `"my goat"` feels exhausting instead of funny.
   - **Slander puns:** `Doctor Goon`, `Goonsday`, `Steve Fraudgers` / `Steve Fudgers`, `Tony Stank`, `Reed Fraudchards`, `Thunderbums`
   - **Mid-story insult swaps:** Once introduced, swap names for `"this bum"`, `"this fraud"`, `"this bastard"`, `"this dude"`, while mixing **real names** back into plot beats so casual viewers never get lost.
3. **Gen Z / Battle-Shonen Slang as Verdicts (1 per beat, never spam):** Drop **one** crisp internet term per beat as the verdict or action verb (`my goat`, `fraud`, `bum`, `cooked`, `folded`, `mogs` / `mogged`, `aura farming`, `glazer`, `washed`, `lock in`, `pulls up`, `yapping`, `eats that`, `sold`, `1v1`).
4. **Controlled Profanity Budget (`0–6` Hard Swears / 60s) + Polite Understatement:**
   - Comic Flash uses **zero swears** on pure comic recaps when the plot carries itself, and reserves `fucking` / `shit` for **rhythmic spikes** (not every sentence). Default to **`0–6` hard swears per 60s Short** across 3 exact slots: adverb booster (*"the fucking goat"*, *"half the fucking universe"*), hyperbolic action (*"beats the dog shit out of him"*, *"fucked up his face"*), or deadpan micro-drop (*"Fuck no."*).
   - **Require at least 1 deadpan understatement joke per Short** — treating absurd violence or petty villainy as completely polite and reasonable (*"this sweet angel"*, *"my goat is so reasonable"*, *"kindly sends Thor to Valhalla"*, *"makes sure Steve's son gets into heaven"*, *"going to charge by the universe"*). Deadpan wit beats shouting every time.
5. **Two Valid Script Modes (Pick One Before Drafting — Not Every Video Is a Plot-Hole Rant!):**
   - **Mode A — Agenda / Hot-Take Short (`~60s`, `225–255 words`):**
     - `0–3s` **Concrete Bold Claim:** Instant hot take tied to a specific character/event (*"Doctor Doom is actually the most innocent man in the MCU."*, *"It's over for Dr. Goon because Hawkeye is in Secret Wars."*). Avoid abstract meta openers (*"buried the movie"*, *"tried to gaslight us"*).
     - `3–8s` **Natural Debate Pivot (Varied — NO boilerplate!):** *"Before anybody starts disrespecting..."*, *"Before you call me crazy, just hear me out."*, *"You bums do realize..."*. **Banned repetitive catchphrase:** never default to *"Now watch the dickriders run/rush my comments crying, 'Bro...'"*.
     - `8–48s` **Scene-by-Scene Receipts Chain (`4–5` physical scenes, NOT a grievance checklist!):** Link concrete playable scenes with *"First"*, *"And mind you,"*, *"Then in [Movie],"*, *"The second..."*, *"Meanwhile,"*, *"So naturally..."* — every beat escalates visually so our 3D diorama shows *action*, not writers talking.
     - `48–60s` **Deadpan Twist Kicker:** Land an ironic callback or absurd escalation (*"...we might have to send in Daredevil."*, *"...Except Steve Rogers, of course. That bastard needs to remember..."*, *"...stuck on Battleworld because Captain Sun's card declined."*). **Never** restate the thesis or end on `[SOFT]`; prefer a crisp `[ASIDE]` or `[RANT]` punchline.
   - **Mode B — Pure Comic / Lore Recap Short (`~60s`, `220–265 words`, `0–2` swears):**
     - `0–3s` **In-Medias-Res Action Hook:** Drop straight into the scene (*"Doctor Goon is chilling at home when suddenly the Sentry and the Avengers pull up to arrest him."*).
     - `3–54s` **Tight Escalating Story Chain:** Play out the comic issue beat-for-beat using `"Except..."`, `"Only for..."`, `"So..."`, `"But when..."`, glazing `"my goat"` 1–2× with zero comment-section detour.
     - `54–60s` **Climax / Ironic Ending Image:** End cleanly on the payoff action or funny final consequence.
6. **Ironic Wholesome BGM Contrast:** Keep **one continuous gentle, nostalgic piano/strings waltz** (`-22` to `-25 dBFS`) running straight through the `[RAGE]` bursts. Never switch to dark/epic trailer music on shouted lines — the comedic punch comes from the innocent soundtrack ignoring the narrator's meltdown.

## 4. Canonical Reference Script (`episodes/doom-vs-thanos/direction/script_comic_rant.txt`)

```text
[RANT] It took twenty Avengers, two whole movies, and Iron Man literally dying just to beat Thanos, [0.16s]
[RAGE] AND MY GOAT DOCTOR GOON FOLDED THIS PURPLE BASTARD IN THREE FUCKING SECONDS! [0.24s]
[RANT] First of all, the entire multiverse collapses during Secret Wars, and the Avengers are completely useless as usual. So Doctor Goon steals literal god powers from the Beyonders, stitches reality back together into Battleworld, and crowns himself God Emperor. [0.10s]
[ASIDE] Honestly, best boss they ever had. [0.18s]
[RANT] Then out of nowhere, Thanos marches right up to Castle Goon talking crazy, flexing about how he used to be a god with the Infinity Gauntlet. [0.10s]
[RANT] And Doctor Goon doesn't even raise his voice. He politely asks, "Do you have an Infinity Gauntlet right now?" [0.12s]
[RANT] So this delusional purple raisin looks a literal god dead in the eyes, completely empty handed, and says, "No. Being Thanos is enough." [0.08s]
[ASIDE] Bro keeps on aura farming in a god fight. [0.22s]
[RANT] Doctor Goon just drops the coldest three words in Marvel history. "That appears... untrue." [0.12s]
[RAGE] THEN HE REACHES STRAIGHT THROUGH HIS CHEST AND RIPS OUT HIS ENTIRE FUCKING SPINE! [0.14s]
[RANT] No Infinity Stones, no ten minute fight scene, no speech. [0.10s]
[RAGE] HE TURNED THE GREAT TYRANT INTO A PILE OF FUCKING ASH IN ONE GRAB! [0.24s]
[RANT] Imagine surviving twenty superheroes just to get folded like a cheap lawn chair in three seconds. Meanwhile, that exact menace is about to walk straight into Avengers: Doomsday. [0.12s]
[ASIDE] Thanos needed six shiny rocks to play god. All my goat wanted was to sit on his throne. [0.00s]
```

*(Monetization-safe swap option when requested: replace `FUCKING` → `FREAKING` / `STRAIGHT` and `BASTARD` → `MENACE`.)*

## 5. Strictly Banned AI / Essay Clichés

Never let any of these appear in `script.txt`:
- Meta video openers: *"In this video"*, *"Welcome back"*, *"Today we're going to explore"*, *"Let's dive in"*, *"Before we begin"*, *"Stick around until the end"*, *"Buckle up"*, *"Have you ever wondered..."*
- LLM filler adjectives/nouns: *"tapestry"*, *"testament"*, *"delve"*, *"enigmatic"*, *"multifaceted"*, *"unparalleled"*, *"a stark reminder"*, *"little did he know"*, *"forever changed the landscape"*
- Summary crutches: *"In conclusion"*, *"To summarize"*, *"Ultimately, his legacy shows us that..."*
- Bloated academic clauses (`> 28` words with nested commas/semicolons). Split them into crisp spoken lines.

## 6. Word Count & Pacing Budgets (`orus_clean` Default: `~230–245 WPM`)

Match script length to the chosen voice pipeline — **`orus_clean` (Option C Comic Flash velocity)** trims dead air and runs crisp `~230–245 WPM`; **Option B (`Puck` auto-batch)** runs slower at `~165–185 WPM`. Trim or tighten clauses before TTS rather than warping pitch/speed unnaturally.

| Format | Target Duration | `orus_clean` (Option C Default) | Option B (`Puck` Fallback) | Target Shot Count |
| --- | --- | --- | --- | --- |
| **Tight 60s Short** | `58–64 s` | **`225–255` words** | `160–180` words | `22–28` shots |
| **Extended Reel/Short** | `80–90 s` | **`305–360` words** | `225–260` words | `30–38` shots |
| **Single Chapter** | `2–2.5 min` | `460–600` words | `330–440` words | `44–58` shots |
| **Short Lore Story** | `4–6 min` | `920–1,440` words | `660–1,050` words | `90–140` shots |

## 7. Exporting Google AI Studio Copy-Paste Prompts (Manual Voice Workflow)

Keep `script.txt` in `[RANT|RAGE|ASIDE|SOFT] ... [0.XXs]` format for automated validation and storyboarding. When preparing prompts for the user to generate manually in **Google AI Studio (Generate Speech)** (preferred Option C workflow):

1. **Separate Style from Text:** Put sustained tone and delivery notes exclusively in the **Style Instructions** box using the clean, zero-rasp template from `southpark-3d-diorama/references/audio-pipeline.md` (ban `raspy`, `gritty`, `screaming`, `hoarse`, `fast-talking`).
2. **Angle Brackets ONLY in Text:** Strip all `[square brackets]` from the **Text** box (AI Studio frequently speaks bracketed emotion tags aloud). Use only short **`<...>`** angle brackets for rare cues; keep normal rant lines and swears **lowercase** inside one unbroken block per clip.
3. **Split into 4–5 Short Clips:** Separate long scripts into small energy-grouped clips (isolating the final line if tone shifts) to prevent hallucinations, drift, and prompt bleed.
4. **Mark `1–3 Word` Deep-Drop Hits Only (`orus_clean` + `DEEP`):** Run `postprocess_aistudio_wav.py --voice-style orus_clean` (default: `stop_silence=0.045`, `rubberband pitch=1.22 tempo=1.18 formant=preserved`, `-18.5 dB` RMS, zero `asoftclip`/`tanh`, zero `asetrate` chipmunk), keeping deep slow-mo highlighting (`0.64x`, `0.90x` speed, `-15.2 dB`) **strictly on `1–3 word` punchlines** (e.g., `"A FUCKING FRAUD"`, `"HELL NO."`, `"LITERALLY DOCTOR DOOM"`). *(Legacy `--voice-style refmatch` remains opt-in only.)*
