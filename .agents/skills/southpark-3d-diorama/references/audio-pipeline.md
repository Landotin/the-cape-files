# Audio Pipeline — Open-Source Cast TTS + Local RVC v2, Alignment, Score & SFX

Every episode mounts **3 independent editable `<audio>` tracks** in HyperFrames (`narration`, `music`, `sfx`) so mix levels can be tuned without re-rendering visuals.

## Option E: Zero-AI-Studio Automated Open-Source Cast TTS + Local GPU RVC v2 (NEW DEFAULT)

Replaces manual Google AI Studio copy-pasting and Gemini API daily rate limits with a **1-command, unlimited, zero-profanity-block pipeline** combining:
1. **Qwen3-TTS 1.7B (`VoiceDesign` + `Base`) on Colab GPU** — invents reusable character reference clips once (cached permanently in gitignored `tools/rvc/voices/`) and generates crisp, brisk deadpan narration and clean cloned dialogue in native `float16` with per-speaker micro-batching.
2. **Chatterbox Turbo & Standard on Colab GPU** (isolated Python 3.11 `uv` venv, `transformers==4.46.3`, `setuptools<81`) — clones those exact cached voice clips for expressive comedy acting: `[laugh]`, `[chuckle]`, `[sigh]`, `[cough]`, `[gasp]`, `[groan]` (`chatterbox_turbo`) and intense shouts (`chatterbox` with `exaggeration=0.70–0.85`).
3. **Local RTX 3050 Ti Applio RVC v2 (`tools/rvc/models/`)** — layers iconic character `.pth`/`.index` voice presets directly onto individual `lines/L*.wav` stems *before* stitching (~2 s/line on local CUDA, 0 Colab compute units), keeping the Qwen3-TTS Narrator clean and artifact-free.
4. **FFmpeg Mastering** — trims dead air, applies optional `fx` (`radio`, `phone`, `robot`), injects exact comedic silence holds (`pause_after`), pads to integer `24 fps`, masters to `-15 LUFS` (`alimiter=limit=-1.5dB:level=false`), and writes `narration.wav`, `narration.mp3`, and `narration_timeline.json`.

### One-Command Execution (`scripts/run_cast_tts_colab.py`)

```bash
python3 scripts/run_cast_tts_colab.py \
  --script "episodes/<slug>/direction/cast_script.json" \
  --out-dir "episodes/<slug>/assets/audio" \
  --out-name narration
```

**Speedup flags (how to make runs fast after the first cold VM):**
- **`--keep-session`**: Keeps the Colab VM warm across a batch of 2–5 episodes — skips the one-time `~4.5 min` venv install and `~65 s` model download completely (**~60–90 s/episode** on T4, or **~30 s/episode** with `--gpu L4`). Always run `colab stop --all` when the batch finishes!
- **Cached voices (`tools/rvc/voices/`)**: Auto-uploaded to Colab on every run so `Qwen3-TTS VoiceDesign` (**~3.5 min**) is completely skipped for returning characters.
- **Only load engines used**: If a script is pure narration/clean dialogue (no `chatterbox` lines), the runner automatically skips installing and loading Chatterbox.
- **Fast local-only RVC & timing tweaks (0 Colab units, ~2–50 s):** Edit `"rvc"` (`pitch`, `index_rate`, `protect`), `"speed"`, or `"pause_after"` in `cast_script.json` and rerun locally:
```bash
python3 scripts/generate_cast_tts.py \
  --script "episodes/<slug>/direction/cast_script.json" \
  --voices-dir "tools/rvc/voices" \
  --out-dir "episodes/<slug>/assets/audio" \
  --stage rvc --force-lines && \
python3 scripts/generate_cast_tts.py \
  --script "episodes/<slug>/direction/cast_script.json" \
  --voices-dir "tools/rvc/voices" \
  --out-dir "episodes/<slug>/assets/audio" \
  --stage stitch --use-rvc --out-name narration
```

### Installed Shared Voice Refs (`tools/rvc/voices/`) & RVC v2 Presets (`tools/rvc/models/`)

| Character / Role | Cached Voice Ref | Local RVC v2 Preset (`tools/rvc/models/`) | Recommended Settings |
| --- | --- | --- | --- |
| **Kratod Deadpan Narrator** | `kratod_narrator.wav` | *(None — keep pure Qwen3-TTS)* | `speed: 1.06–1.08` |
| **Thanos (MCU)** | `thanos_deep.wav` | `thanos_mcu` (`Zeal-anton-ski/Sage` → `Thanos.zip`) | `pitch: -2, index_rate: 0.60, protect: 0.35` |
| **Iron Man / Tony Stark** | `tony_snark.wav` | `iron_man_mcu` (`Iron Man.zip`) | `pitch: 0, index_rate: 0.60, protect: 0.35` |
| **Thor (MCU)** | `thor_booming.wav` | `thor_mcu` (`Thor.zip`) | `pitch: 0, index_rate: 0.60, protect: 0.35` |
| **Ebony Maw (MCU)** | `ebony_maw.wav` | `maw_check` (`Maw.zip`) | `pitch: 0, index_rate: 0.55, protect: 0.35` |
| **Eric Cartman** | *(any clean read)* | `cartman_classico` (`CartmanClassico.zip`) | `pitch: +3, index_rate: 0.55, protect: 0.33` |

Reference template: `episodes/thanos-yart-test/direction/cast_script.json`. Turnkey interactive notebook backup: `colab/generate_cast_tts.ipynb`.

---

## Option C: Hybrid Manual Google AI Studio → Agent Post-Processing (Legacy / Optional)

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
  --voice-style orus_analog \
  --verify-whisper
```

#### Approved Zero-Robotic Fast-Paced `Orus` Default DSP Preset (`orus_analog` — Pure Analog `1.18×` Lift, ZERO `rubberband` Warble, ZERO `asoftclip`/`tanh`)
Replaces legacy `orus_clean` (`rubberband=pitch=1.22:tempo=1.18:formant=preserved` caused metallic phase-vocoder warble and `stop_silence=0.045` sounded clipped/robotic on 24 kHz neural TTS). Pure analog resampling at `1.18×` (`+2.87 st`, `atempo=1.000` omitted — zero time-stretch artifacts!) nails the crisp Comic Flash pitch naturally:

| Tag | Default Chain | Target RMS | Key Rule |
| --- | --- | --- | --- |
| **`RANT` / `ASIDE` / `END`** | `silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_duration=0.22:stop_threshold=-40dB:stop_silence=0.09,aresample=44100,asetrate=52038,aresample=44100,highpass=f=90,lowpass=f=11000,equalizer=f=180:t=q:w=1.3:g=1.2,equalizer=f=3200:t=q:w=1.2:g=-0.8,equalizer=f=6000:t=q:w=1.2:g=-1.2,acompressor=threshold=-18dB:ratio=2.5:attack=10:release=80:makeup=1.6` | **`-18.5 dB`** | Gentle breath trim ON (`--no-trim-silence` to disable; FFmpeg 6.1 uses **`stop_silence`**, NOT `leave_silence`), pure analog `asetrate=round(44100*1.18)` (`--analog-pitch 1.18 --analog-speed 1.18`, `atempo` omitted when equal!), zero `rubberband`, zero `tanh`. |
| **`DEEP` / `RAGE`** | `aresample=44100,asetrate=round(44100*0.64),aresample=44100,atempo=1.4062,highpass=f=85,lowpass=f=5000,equalizer=f=145:t=q:w=1.1:g=4.0,equalizer=f=1800:t=q:w=1.0:g=7.5,asoftclip=type=tanh:param=2.6` | **`-15.2 dB`** | **`1–3 words MAX` per hit!** (`-7.7 st`, `--deep-speed 0.90`, `6 ms` fades, `0.00 s` intra-sentence gap; script blocks `> 3` words unless `--allow-long-deep`) |

- Outputs `narration.wav`, `narration.mp3` (`192k`), and refreshed `narration_words.json` via Whisper (`alimiter=limit=-1.5dB:level=false:attack=5:release=50`). Pass `--pad-tail 0.45` to snap cleanly to the next integer `24 fps` frame with tail subtitle hold. Uses `shutil.move` so `/tmp` → external-drive mounts never throw cross-device `OSError 18`.
- **Critical FFmpeg guardrails:** (1) Always run `aresample=44100` **before** `asetrate` (otherwise 24 kHz AI Studio WAVs double pitch / halve duration); (2) avoid `rubberband` pitch-lifts `> 1.10×` with `formant=preserved` on 24 kHz TTS (metallic/robotic warble); (3) **always pass `level=false` to `alimiter`** (default `level=enabled` auto-levels UP and causes true-peak overshoots); (4) **FFmpeg 6.1 `silenceremove` uses `stop_silence`, NOT `leave_silence`**.
- Keep inter-segment `gap_after` tight (`0.06–0.08 s` after `DEEP`, `0.00 s` intra-sentence) and pair with a brisk upbeat dramatic/comedic music bed (`step 0.24–0.30 s`, `cutoff 1640–1960 Hz`) `~16–18 dB` underneath. Always re-run `faster_whisper` and re-lock shot cuts/subtitles after changing narration tempo.
- Legacy `--voice-style orus_clean` (rubberband), `refmatch` (`asetrate=1.185` + `tanh=1.40`), `chipmunk`, and `normal` presets remain available as opt-in flags.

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

## Option D: Reusable RVC v2 Character Voice Preset (`CartmanClassico`, Local GPU / Colab)

Use this when you want an **authentic South Park / Eric Cartman voice** on top of clean **Google AI Studio** or **Gemini TTS** acting — without robotic DSP/chipmunk warble:

1. **Generate a clean, expressive base read** in Google AI Studio (or Gemini TTS API, e.g., `Orus`) — **zero** `[RAGE]` deep-bass drops, **zero** `tanh`/distortion, **zero** `raspy`/`screaming`/`hoarse` style instructions. Let the clean read carry the anger and timing; RVC handles the Cartman voice cleanly on top.
2. **One-time setup** (downloads shallow `IAHispano/Applio` CLI, `rmvpe.pt`, `contentvec`, and `CartmanClassico.zip` into gitignored `tools/rvc/` — **never commit `.pth`/`.index` weights**):

```bash
python3 .agents/skills/southpark-3d-diorama/scripts/apply_rvc_voice.py --setup --preset cartman
```

3. **Convert a single Google AI Studio WAV** (auto-splits on silence into VRAM-safe `<= 8s` chunks so 4 GB GPUs like RTX 3050 never OOM, `~1.7–2.0s` per line on CUDA):

```bash
python3 .agents/skills/southpark-3d-diorama/scripts/apply_rvc_voice.py \
  --input "episodes/<slug>/assets/audio/narration_ai_studio_raw.wav" \
  --out-dir "episodes/<slug>/assets/audio" \
  --preset cartman \
  --out-name narration_cartman_rvc
```

   *(Or pass `--alignment ".../rant_batches/alignment.json" --slices-dir ".../rant_batches/slices"` to convert clean pre-DSP `generate_tts.mjs` slices directly!)*

| Preset | Model | Default Settings | Notes |
| --- | --- | --- | --- |
| **`cartman`** (default) | `CartmanClassico` RVC v2 (HF) | `pitch +3`, `index_rate 0.55`, `protect 0.33`, `volume_envelope 0.25`, `rmvpe` | Best balance — unmistakably Cartman, clearest consonants |
| **`cartman_high`** | `CartmanClassico` RVC v2 (HF) | `pitch +6`, `index_rate 0.72`, `protect 0.33`, `rmvpe` | Higher/squeakier Season 1 Cartman (may slightly slur hard shouts) |

- Pass `--speed 1.12` (or `1.15–1.18`) for tighter `<65s` Short pacing, then re-run WhisperX on the converted `narration_cartman_rvc.wav` so shot cuts and word-synced subtitles lock accurately.
- **Verified Short recipe (`CartmanClassico` + Google AI Studio):** Generate a clean ragebaited/ranting base read in Google AI Studio (zero distortion/bass-drop FX), then run `--preset cartman --speed 1.18` (`pitch +3`). `apply_rvc_voice.py` automatically supports both modern Applio (`backend/infer/infer.py` + `models/`) and legacy `rvc/` layouts and resolves relative CLI paths before `os.chdir(applio_dir)`.
- Auto-reuses existing `Clipping/.venv/lib/python*/site-packages` when present so PyTorch/CUDA is never duplicated, and writes `loudnorm=I=-16.5:TP=-1.5:LRA=9` padded to an exact integer `24 fps` frame duration.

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

### Step 4 — Download-First BGM Library (`bgm/` + `prep_bgm.py`) — DEFAULT for Comic-Rant Shorts
Procedural sine-wave pads (`compose_soundtrack.py`) sit mostly below `600 Hz`, lack drums/groove, and disappear on phone speakers. **Default to ONE continuous real royalty-free track** from **`/home/jed/Large Storage/The Cape Files/bgm/`** (mirroring `sfx/`, see `bgm/CATALOG.md` for CC BY 4.0 attribution) — do **NOT** stitch 12 different mood switches inside a 60s Short:

| Bucket | Default Feel | Starter Tracks |
| --- | --- | --- |
| **`bgm/signature_rant/`** | Warm electric piano / Rhodes / melancholic groove (default — reuse 1 hero track for channel identity!) | `pleasant_porridge.mp3` (119 BPM), `dirt_rhodes.mp3` (82 BPM), `bittersweet.mp3` (73 BPM) |
| **`bgm/dramatic_strings/`** | Urgent bowed strings + percussion (fights, multiverse chaos) | `prelude_and_action.mp3` (132 BPM), `clenched_teeth.mp3` (164 BPM), `constancy_part_one.mp3` (128 BPM) |
| **`bgm/ironic_comedy/`** | Lighthearted major-key quirk / pizzicato contrast (roasts, "innocent" defenses) | `investigations.mp3` (94 BPM), `monkeys_spinning_monkeys.mp3` (144 BPM), `the_show_must_be_go.mp3` (110 BPM) |
| **`bgm/action_beat/`** | Dark driving synths / heavy beat (gladiator, boss fights, power scaling) | `the_complex.mp3` (104 BPM), `mta.mp3` (95 BPM), `deep_haze.mp3` (120 BPM) |

Run **[prep_bgm.py](../scripts/prep_bgm.py)** to trim/loop to exact `narration.wav` duration, high-pass rumble (`100 Hz` rant/drama/comedy, `42 Hz` action), carve a gentle `1.8 kHz` vocal pocket (`-3.0` to `-4.0 dB`), calibrate **`-13` to `-14 dB` below narration RMS**, and optionally apply light narration-driven sidechain ducking (`--duck`) + write an audition MP3 (`--preview-mix`):

```bash
python3 scripts/prep_bgm.py \
  --track bgm/signature_rant/pleasant_porridge.mp3 \
  --narration "episodes/<slug>/assets/audio/narration.wav" \
  --out "episodes/<slug>/assets/audio/music.wav" \
  --duck \
  --sfx "episodes/<slug>/assets/audio/sfx.wav" \
  --preview-mix "episodes/<slug>/assets/audio/preview_with_bgm.mp3"
```

*Fallback (Bespoke Documentary Ambience Only):* Keep **[compose_soundtrack.py](../scripts/compose_soundtrack.py)** (`direction/chNN_audio.json`) only when explicitly scoring multi-minute documentary chapters or when you need procedural stereo-panned SFX/reaction mixing.

### Target Mix Levels in `index.html`
- `narration`: `data-volume="1"` (preserves `orus_clean -18.5 dB` + `RAGE/DEEP -15.2 dB` highlight contrast)
- `music`: `data-volume="1"` when generated by **`prep_bgm.py`** (already calibrated `-13` to `-14 dB` below narration RMS; use `0.65`–`0.75` only for legacy `compose_soundtrack.py` beds)
- `sfx`: `data-volume="0.88"` (clean accents on pops, reveals, impacts, closing stings, and ambience)
- Final rendered mix target: **`-16` to `-11 LUFS`**, true peak **`<= -1.4 dBFS`**, zero clipping, **zero 1s windows `< -24 dB`** across active runtime (`0..end-1s`).
- **Mandatory per-clause `ebur128` LUFS audit:** Inspect the **final summary `I:` value** (last `I:` line in `ebur128` output, not the initial `-70.0` line) on the rendered MP4 for `[RANT]` baseline, `[ASIDE]` lines, and ending clauses. Every spoken clause must sit within **`~3 LU`** of `[RANT]` so the ending never feels silent.

## Option A: Direct 1:1 Reference Sync
When reproducing an existing video strictly 1:1 for private study/diffing:
1. Mount `<audio id="master_audio" class="clip" src="assets/ref.mp4" data-start="0" data-duration="<exact_frames/24>" data-volume="1"></audio>`.
2. Detect cuts via `ffmpeg -vf scdet=threshold=10` and align shot boundaries to exact cut frames (`frame / 24`).
