# Magneto Carried Doomsday — Cloud Handoff

Migrated from local conversation `aa31f45b-ba8e-4dd4-81a3-4e53cd5acd6e`.

## Current Status
- **Script approved:** `episodes/magneto-carried-doomsday/direction/script.txt`
  - **Mode A (Comic Flash Agenda / Hot-Take)** — updated `rover-story-director` rules are already bundled in `.agents/skills/rover-story-director/`.
  - Validation: **0 errors, 0 warnings** (`243 words`, `~60.8s` at `240 WPM`, `6` hard swears + `3` mild).
- **Audio:** Not generated yet (no `.wav` or `.mp4` files yet; upload finished audio/video to Google Drive folder `The Cape Files Media`, ID `1h6MWud9Qag32-DmOqH-d1DN459FwfUgH`).
- **Storyboard / 3D assets / composition:** Not started yet.

## Google AI Studio TTS Clips (`Orus`, `orus_clean`)
Lowercase swears are intentional for fast delivery.

**Clip 1:**
```text
Magneto was the only character who actually locked in during Avengers: Goonsday, and it is not even fucking close. Before you start crying about Thor and Sentry, just hear me out. Five minutes into the movie, Tobey's universe is crashing into the X-Men's world. So Wolverine and Deadpool pull up with an anti-matter bomb to blow up Tobey's Earth and save the mutants. Spider-Goat actually wins the fight and disables the damn bomb. Crisis solved, right? Nope. This ninety-year-old grandpa floats in, snatches the trigger, and blows up Tobey's fucking planet! Honestly, zero hesitation. My goat doesn't stall for shit.
```

**Clip 2:**
```text
Meanwhile, what is the "smartest man alive," Reed Fraudchards, doing? Getting his dumbass played by his old college buddy into helping build Battleworld. Then three Earths start crashing straight into 616. Every hero is losing their shit. So who steps up to save the day? Magneto teams up with Shang-Chi and Namor, flies into the sky, and starts BENCH-PRESSING EARTH! Mind you, this man is pulling double shifts keeping the sky glued together while Professor X wakes Sentry's ass up. Reed had a giant telescope. My goat had two hands and sheer spite. Doctor Goon didn't even beat Magneto in a 1v1. He literally had to drop three colliding universes on a senior citizen just to get his ass off the board.
```

**Clip 3 (isolated deadpan closer):**
```text
Put some respect on the purple helmet. Everybody else clocked the fuck out early.
```

**`DEEP` slow-mo highlight targets (`<= 3` words):** `FUCKING PLANET` · `BENCH-PRESSING EARTH`

## Next Steps in Antigravity Cloud
1. Build the full `direction/` storyboard package (`research_brief.md`, `storyboard.json`, `STORYBOARD.md`, `audio_cues.json`) using `rover-story-director` and validate it.
2. Process the raw `Orus` narration WAV with `orus_clean` post-processing (or generate audio with `GEMINI_API_KEY` secret) and align word timestamps (GPU WhisperX in `colab/render_episode.ipynb` is pre-configured for `magneto-carried-doomsday`).
3. Build sets, `bob` 3D props (`tools/bin/bob`), character cast, and HyperFrames composition using `southpark-3d-diorama` + `bob`.
4. Push changes to `main` on `Landotin/the-cape-files`, save `.wav` files to Google Drive (`The Cape Files Media/episodes/magneto-carried-doomsday/assets/audio/`), and render the final 9:16 MP4 on Google Colab with `colab/render_episode.ipynb`.
