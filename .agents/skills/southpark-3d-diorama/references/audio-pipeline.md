# Audio Pipeline — 4-Mode Comic-Rant Narration, Alignment, Score & SFX

Every episode mounts **3 independent editable `<audio>` tracks** in HyperFrames (`narration`, `music`, `sfx`) so mix levels can be tuned without re-rendering visuals.

## Option C: Hybrid Manual Google AI Studio → Agent Post-Processing (Default / Preferred Workflow)

Because free-tier automated Gemini API TTS frequently hits daily quotas (`3.1-flash-tts-preview`), `2.5-flash` sounds flatter, and `2.5-pro-tts` has free-tier `limit: 0`, the **preferred workflow** splits generation and post-processing cleanly:

1. **User generates a clean normal-paced WAV in Google AI Studio** (`gemini-3.8-flash-tts`, single-speaker, **`Orus`** default — clean alts: **`Zubenelgenubi`** for effortless cadence, **`Achird`** for brightest mid-20s tenor-baritone; avoid `Algenib`/`Charon`, too deep/gravelly):
   - Put delivery notes in the **Style Instructions** box using the **clean, zero-rasp** template below. **Banned prompt words** (trigger fake vocal-fold rasp, fry, theatrical gasps, or metallic `rubberband` gargle): `raspy`, `gritty`, `gravelly`, `textured`, `rough`, `growly`, `hoarse`, `fry`, `screaming`, `yelling`, `roaring`, `unhinged`, `manic`, `edgy`, `theatrical`, `top of his lungs`, `fast-talking`.
   - Inside the **Text** box, keep **normal rant lines and swears lowercase** (`the fucking multiverse`, `this dumbass`) so the model tosses them off fast instead of pausing to scream, and keep each clip as **one continuous unbroken block** (splitting one hook into multi-part turns resets momentum and drops F0 ~20–40 Hz). Use **only `<...>` angle brackets** for rare intentional cues (**zero `[square brackets]`**). Reserve `ALL CAPS` strictly for the `1–3` isolated `DEEP` slow-mo highlight phrases (`<= 3` words).
   - Optionally split long scripts across **4–5 short clips** (isolating the final mic-drop line if tone shifts) to eliminate hallucinations and mode bleed.
2. **Agent archives raw upload & locates exact energy/word boundaries:**
   - Copy raw upload to `episodes/<slug>/assets/audio/narration_ai_studio_raw.wav` (never overwrite the raw backup).
   - Run `ffmpeg silencedetect=noise=-38dB:d=0.18` + `faster_whisper` (`load_wav_16k` from `scripts/align_rant_batches.py`) to map exact segment bounds, verify parody names (`"Doctor Goon"`, `"Goonsday"`, `"Reed Fraudchards"`) so `3.8-flash-tts` never silently autocorrects them (e.g., `"Doctor Goon"` -> `"Doctor Doom"`), keep intentional cues, and drop any spoken tags/mistakes.
3. **Agent runs the reusable post-processor** ([postprocess_aistudio_wav.py](../scripts/postprocess_aistudio_wav.py)):

```bash
"/home/jed/Large Storage/Clipping/.venv/bin/python" \
  /home/jed/.agents/skills/southpark-3d-diorama/scripts/postprocess_aistudio_wav.py \
  --input "episodes/<slug>/assets/audio/narration_ai_studio_raw.wav" \
  --segments "episodes/<slug>/assets/audio/edit_segments.json" \
  --out-dir "episodes/<slug>/assets/audio" \
  --voice-style orus_clean \
  --verify-whisper
```

#### Clean Fast-Paced `Orus` Default DSP Preset (`orus_clean` — Comic Flash Velocity, ZERO `asoftclip`/`tanh`, ZERO `asetrate` chipmunk; `<= 3 word` deep-voice highlighting KEPT ON)
Matched to the clean, crisp, fast-paced *Comic Flash* archetype (`~230–245 WPM` spoken, zero dead air, still super clear and understandable):

| Tag | Default Chain | Target RMS | Key Rule |
| --- | --- | --- | --- |
| **`RANT` / `ASIDE` / `END`** | `silenceremove=start_periods=1:start_threshold=-38dB:stop_periods=-1:stop_duration=0.11:stop_threshold=-35dB:stop_silence=0.045,aresample=44100,rubberband=pitch=1.2200:tempo=1.1800:formant=preserved:pitchq=quality,highpass=f=95,lowpass=f=9500,equalizer=f=200:t=q:w=1.2:g=-1.2,equalizer=f=1200:t=q:w=1.3:g=0.8,equalizer=f=2800:t=q:w=1.1:g=-1.5,equalizer=f=4200:t=q:w=1.1:g=-1.5,highshelf=f=6800:g=-1.5,acompressor=threshold=-17dB:ratio=3.2:attack=8:release=75:makeup=2.2` | **`-18.5 dB`** | Internal pause trim ON by default (`--no-trim-silence` to disable; FFmpeg 6.1 uses **`stop_silence`**, NOT `leave_silence`), clean `formant=preserved` lift (`--rb-pitch 1.22 --rb-tempo 1.18`), zero `tanh`, zero rasp. |
| **`DEEP` / `RAGE`** | `aresample=44100,asetrate=round(44100*0.64),aresample=44100,atempo=1.4062,highpass=f=85,lowpass=f=5000,equalizer=f=145:t=q:w=1.1:g=4.0,equalizer=f=1800:t=q:w=1.0:g=7.5,asoftclip=type=tanh:param=2.6` | **`-15.2 dB`** | **`1–3 words MAX` per hit!** (`-7.7 st`, `--deep-speed 0.90`, `6 ms` fades, `0.00 s` intra-sentence gap; script blocks `> 3` words unless `--allow-long-deep`) |

- Outputs `narration.wav`, `narration.mp3` (`192k`), and refreshed `narration_words.json` via Whisper (`alimiter=limit=-1.5dB:level=false:attack=5:release=50`). Pass `--pad-tail 0.45` to snap cleanly to the next integer `24 fps` frame with tail subtitle hold.
- **Critical FFmpeg guardrails:** (1) Always run `aresample=44100` **before** `asetrate`/`rubberband` (otherwise 24 kHz AI Studio WAVs double pitch / halve duration); (2) never run `rubberband` on raspy/fry source audio (turns fry metallic) and never use `asetrate` for main voice pitch-lift (shrinks formants into chipmunk); (3) **always pass `level=false` to `alimiter`** (default `level=enabled` auto-levels UP and causes true-peak overshoots); (4) **FFmpeg 6.1 `silenceremove` uses `stop_silence`, NOT `leave_silence`**.
- Keep inter-segment `gap_after` tight (`0.055 s` normal / `0.08 s` after `DEEP`) and pair with a brisk upbeat dramatic/comedic music bed (`step 0.24–0.30 s`, `cutoff 1640–1960 Hz`) `~16–18 dB` underneath. Always re-run `faster_whisper` and re-lock shot cuts/subtitles after changing narration tempo.
- Legacy `--voice-style refmatch` (`asetrate=1.185` + `tanh=1.40`), `chipmunk`, and `normal` presets remain available as opt-in flags.

#### Default Funny Modern Meme SFX Library (`sfx/` & `kit/sfx/`, from `myinstants.com`)
For Comic-Rant Shorts, **default to real short meme SFX** (~1 punch every `1.4–1.6 s`, locked to exact Whisper word timestamps) instead of pure synth pops/slams:
- **Reusable folder:** **`/home/jed/Large Storage/The Cape Files/sfx/`** (and bundled backup at `kit/sfx/` inside this skill, `18` clips / `~608 KB` total): `fast_whoosh`, `fast_swish`, `fast_swoosh` (cuts), `vine_boom` (`DEEP`/hook/mic-drop), `mgs_alert` (reveals/commenters), `record_scratch` (plot undercut), `metal_pipe` (cracked prop), `apple_pay` (price tags), `spongebob_fail` (shelf prop/extra), `win_error` (`SCENE NOT FILMED`/`SHOWN: 0`), `bone_crack` (rip), `bruh` (deadpan), `bonk` (list hits), `pop` (pitch-stepped across frozen ensembles), `slap` (roasts/callouts), `anime_punch` + `punch_hd` (fight combo), `gong` (grand reveal).
- **Per-clip FFmpeg prep & mix recipe:** `aresample=44100,silenceremove=start_periods=1:start_threshold=-42dB,atrim=0:<max_d>,afade=t=out:st=<max_d-0.14>:d=0.14,loudnorm=I=-16:TP=-2:LRA=11`, mix via `adelay=<ms>|<ms>` + `amix=inputs=<N>:duration=first:normalize=0,alimiter=limit=-1.8dB:level=false:attack=4:release=45` into `sfx.wav` (exact same duration as `narration.wav`).
- Add new clips directly from `https://www.myinstants.com/en/search/?name=<query>` into `sfx/` when a joke calls for a fresh meme sound.

#### Copy-Paste Clean Fast-Paced `Orus` Style Instructions (Zero Rasp)
```
Brisk, hyped, annoyed mid-20s American male YouTube comic storyteller venting to a friend about an absurd movie plot. Completely clean, smooth, crystal-clear vocal tone—zero rasp, zero vocal fry, zero gravel, zero hoarseness, and zero throat strain. Keep bright, tight, forward energy from first word to last: quick punchy emphasis on absurd plot beats and swears with light upward pitch lifts, crisp articulation, zero downward announcer drops at periods, zero audible gasps or sighs between sentences, and zero calm documentary tone.
```
- **Split long scripts into short 3–4 line clips** (each clip kept as one unbroken block) so AI Studio doesn't drift back to cheerful/neutral halfway through.
- **Rewrite neutral setup verbs** before TTS (`"Victor asks"` → `"this idiot literally asks"`, `"meanwhile"` → `"meanwhile, surprise surprise,"`) — text carries half the agitation.

## Option B: Automated Gemini API Batch Audio (Fallback / Full-Auto)

### Step 1 — Generate 4-Mode Comic-Rant Narration via Gemini TTS + Per-Tag DSP
**Narrator Voice Consistency & Dynamic Contrast Law:**
1. **ALWAYS lock main narration to `gemini-3.1-flash-tts-preview` (`Puck`)** (with automatic lock-on failover to `gemini-2.5-flash-preview-tts`, then `gemini-3.8-flash-tts` on `PerDay` 429 or 404 — **NEVER downgrade to `flash-lite-tts`!**). Once Batch 1 succeeds, that exact model is locked for all remaining batches so voice timbre stays 100% consistent.
2. **Use 4-Batch Inline Director Prompts (`<= 4 lines / 85 words` per batch):** `script.txt` MUST tag every line as `[RANT|RAGE|ASIDE|SOFT] spoken text [0.XXs]`. [generate_tts.mjs](../scripts/generate_tts.mjs) sends inline style cues (`[fast, animated, sarcastic]`, `[shouting furiously]`, `[quick, dry, deadpan, quieter]`, `[softly, quiet sad whisper]`) with a strict "do NOT speak brackets" preamble (keeping each Short to ~4 API calls total so it fits inside Gemini Free Tier 10 req/day limits).
3. **Normalize BEFORE Per-Tag DSP — NEVER run post-concat `loudnorm`!** Post-concat `loudnorm` crushes the **`9.8 dB` dynamic swing** between `[RAGE]` and `[ASIDE]` (up to `11.8 dB` if opt-in `[SOFT]` is requested) and ruins the comedic whiplash. Only a transparent master limiter (`alimiter=limit=-1.5dB:attack=5:release=50`) sits on the final output bus.

```bash
node /home/jed/.agents/skills/southpark-3d-diorama/scripts/generate_tts.mjs \
  --script "episodes/<slug>/direction/script.txt" \
  --out "episodes/<slug>/assets/audio/narration.wav" \
  --voice Puck \
  --model auto \
  --rage-pitch 0.72 \
  --rant-tempo 1.00 \
  --gap-scale 1.6
```

Key lookup order: `process.env.GEMINI_API_KEY` → `<cwd>/.env` → `/home/jed/Large Storage/The Cape Files/.env` → `/home/jed/Large Storage/Fb automation/.env`. Never print or commit the key.

#### Verified Per-Tag FFmpeg DSP & RMS Hierarchy

| Tag | FFmpeg Chain | Target RMS | Relative to `[RANT]` |
| --- | --- | --- | --- |
| **`[RANT]`** | `atempo=1.00,highpass=f=110,equalizer=f=2800:t=q:w=1.2:g=3.5,acompressor=threshold=-20dB:ratio=4:attack=5:release=60` | **`-20.5 dB`** | Baseline |
| **`[RAGE]`** | `asetrate=round(44100*0.72),aresample=44100,atempo=1.22,highpass=f=85,lowpass=f=5200,equalizer=f=160:t=q:w=1.1:g=4.5,equalizer=f=1700:t=q:w=1.0:g=7.5,asoftclip=type=tanh:param=2.6` | **`-15.2 dB`** | **`+3.3 dB` over `refmatch`** (deep `-5.7 st` + formants) |
| **`[ASIDE]`** | `atempo=1.00,highpass=f=150,equalizer=f=2400:t=q:w=1.2:g=1.5` | **`-25.0 dB`** | **`-4.5 dB`** |
| **`[SOFT]`** | `atempo=0.95,lowpass=f=3200,equalizer=f=280:t=q:w=1.0:g=3` | **`-27.0 dB`** | **`-6.5 dB`** *(opt-in only: `[SOFT]` whispers drop 15–20 dB with ~17+ dB crest factor and feel silent on phone/laptop speakers after `[RAGE]` — avoid on endings unless explicitly requested; if used, apply broadcast vocal EQ/compression and remember `ffmpeg` `acompressor` `makeup` is a **linear amplitude ratio, NOT dB**: `makeup=1.5` ≈ `+3.5 dB`, `makeup=2.38` ≈ `+7.5 dB`, `makeup=3.5` ≈ `+10.9 dB`)* |

The script automatically:
- Caches raw batch WAVs + `alignment.json` in `<outDir>/rant_batches/` so `--dsp-only` (and `--realign`) tweaks run in seconds with **0 API calls**
- Aligns every line using sibling [align_rant_batches.py](../scripts/align_rant_batches.py) (`faster_whisper` `small` via numpy PCM array) with generous end-tail safety padding so final consonants never clip
- Clamps per-slice peak headroom at `-1.2 dBFS`, limits master bus at `-1.5 dBFS`, pads trailing silence to an integer `24 fps` duration (disable with `--no-pad`), and writes both `narration.wav` and `narration.mp3` (192k).

### Step 2 — Extract Exact Word-Level Timestamps via WhisperX & Audit WPM
Run local WhisperX (`small.en` `float32` recommended) on the final generated narration so every single shot boundary (`S01`, `S02`, ...) locks cleanly to exact spoken clauses, AND verify readable pacing sits around **`~160–175 WPM`** overall (accepting `145–195 WPM` line variance; **zero unintelligible rushed segments `> 250 WPM`**):

```bash
"/home/jed/Large Storage/Clipping/.venv/bin/whisperx" \
  "episodes/<slug>/assets/audio/narration.wav" \
  --model small.en --language en --compute_type float32 --device cpu \
  --output_format json \
  --output_dir "episodes/<slug>/manifest"
```

Convert cut times to exact `24 fps` frame numbers (`frame = Math.round(sec * 24)`, `F(frame) = +(frame / 24).toFixed(6)`).

### Step 3 — Generate Multi-Voice Character Vocal Reactions (Laughs, Gasps, Sighs, Chuckles)
Silent acting feels flat. Generate short (`<= 1.4 s`) non-verbal vocal reactions using distinct Gemini TTS prebuilt voices (`Orus` sly/royal chuckle, `Puck` startled male gasp, `Aoede` female gasp/giggle, `Leda` soft sigh/child laugh, `Fenrir` warm father laugh/weary sigh) and pan them stereo to match each character's screen position:

```bash
node /home/jed/.agents/skills/southpark-3d-diorama/scripts/generate_tts.mjs \
  --reactions "episodes/<slug>/manifest/audio_cues.json" \
  --out-dir "episodes/<slug>/assets/audio/reactions"
```

### Step 4 — Synthesize Ironic Wholesome Score & Frame-Locked SFX (Data-Driven!)
For Comic-Rant episodes, pair the narration with **one continuous gentle, nostalgic piano/strings waltz** underneath (`-22` to `-25 dBFS`) — **do NOT switch to dark epic music during `[RAGE]` lines**; the comedic contrast comes from wholesome music staying innocent while the narrator loses his mind. Overlap music movement crossfades by **`+0.45 s`** (zero abrupt dead gaps), keep ending beds/arps **midrange-present (`cutoff >= 1450–1950 Hz`)** instead of bass-only pads (`82–164 Hz`) that disappear on phone/laptop speakers, and place **closing SFX / reaction stings** on the final beat so the outro never hits `-70 LUFS`. Write a declarative JSON cue spec (`episodes/<slug>/direction/chNN_audio.json` with mood presets + SFX + stereo-panned `reactions`) and run **[compose_soundtrack.py](../scripts/compose_soundtrack.py)**:

```bash
python3 scripts/compose_soundtrack.py \
  --spec "episodes/<slug>/direction/chNN_audio.json" \
  --out-dir "episodes/<slug>/assets/audio"
```

### Target Mix Levels in `index.html`
- `narration`: `data-volume="1"` (preserves `refmatch -18.5 dB` + `RAGE/DEEP -15.2 dB` highlight contrast)
- `music`: `data-volume="0.65"`–`0.75` (synthesized around `-22` to `-25 dBFS` RMS so it stays gentle and ironic underneath speech)
- `sfx`: `data-volume="0.88"` (clean accents on pops, reveals, impacts, closing stings, and ambience)
- Final rendered mix target: **`-16` to `-11 LUFS`**, true peak **`<= -1.4 dBFS`**, zero clipping, **zero 1s windows `< -24 dB`** across active runtime (`0..end-1s`).
- **Mandatory per-clause `ebur128` LUFS audit:** Inspect the **final summary `I:` value** (last `I:` line in `ebur128` output, not the initial `-70.0` line) on the rendered MP4 for `[RANT]` baseline, `[ASIDE]` lines, and ending clauses. Every spoken clause must sit within **`~3 LU`** of `[RANT]` so the ending never feels silent.

## Option A: Direct 1:1 Reference Sync
When reproducing an existing video strictly 1:1 for private study/diffing:
1. Mount `<audio id="master_audio" class="clip" src="assets/ref.mp4" data-start="0" data-duration="<exact_frames/24>" data-volume="1"></audio>`.
2. Detect cuts via `ffmpeg -vf scdet=threshold=10` and align shot boundaries to exact cut frames (`frame / 24`).
