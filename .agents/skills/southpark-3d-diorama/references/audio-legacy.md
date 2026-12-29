# Legacy Audio Pipelines (Options C, B, A & Procedural Score Fallback)

Use this file **only** when explicitly running a legacy audio workflow instead of the default **Option E** (`Qwen3-TTS` + `Chatterbox` + local GPU RVC v2) or **Option D** (`CartmanClassico` RVC v2) in [audio-pipeline.md](./audio-pipeline.md).

---

## Option C: Manual Google AI Studio (`gemini-3.8-flash-tts`, `Orus`) → `postprocess_aistudio_wav.py`

1. User generates a clean normal-paced WAV in Google AI Studio (`Orus` default; alts `Zubenelgenubi` / `Achird`; avoid `Algenib`/`Charon`).
   - **Banned Style Instruction words** (cause fake vocal fry/rasp/metallic warble): `raspy`, `gritty`, `gravelly`, `textured`, `rough`, `growly`, `hoarse`, `fry`, `screaming`, `yelling`, `roaring`, `unhinged`, `manic`, `edgy`, `theatrical`, `top of his lungs`, `fast-talking`.
   - Keep normal rant lines and swears lowercase in one unbroken text block per clip; use `<...>` only (zero `[square brackets]`); reserve `ALL CAPS` for 1–3 isolated `DEEP` slow-mo phrases (`<= 3` words).
   - **Clean Zero-Rasp Style Instructions template:**
     ```text
     Brisk, hyped, annoyed mid-20s American male YouTube comic storyteller venting to a friend about an absurd movie plot. Completely clean, smooth, crystal-clear vocal tone—zero rasp, zero vocal fry, zero gravel, zero hoarseness, and zero throat strain. Keep bright, tight, forward energy from first word to last: quick punchy emphasis on absurd plot beats and swears with light upward pitch lifts, crisp articulation, zero downward announcer drops at periods, zero audible gasps or sighs between sentences, and zero calm documentary tone.
     ```
2. Archive raw upload to `episodes/<slug>/assets/audio/narration_ai_studio_raw.wav`, verify parody names via `faster_whisper`, and run:

```bash
"/home/jed/Large Storage/Clipping/.venv/bin/python" \
  .agents/skills/southpark-3d-diorama/scripts/postprocess_aistudio_wav.py \
  --input "episodes/<slug>/assets/audio/narration_ai_studio_raw.wav" \
  --segments "episodes/<slug>/assets/audio/edit_segments.json" \
  --out-dir "episodes/<slug>/assets/audio" \
  --voice-style orus_analog --pad-tail 0.45 --verify-whisper
```

| Tag | `orus_analog` Default Chain (Zero `rubberband`, Zero `tanh` on RANT) | Target RMS |
| --- | --- | --- |
| **`RANT`/`ASIDE`/`END`** | `silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_duration=0.22:stop_threshold=-40dB:stop_silence=0.09,aresample=44100,asetrate=52038,aresample=44100,highpass=f=90,lowpass=f=11000,equalizer=f=180:t=q:w=1.3:g=1.2,equalizer=f=3200:t=q:w=1.2:g=-0.8,equalizer=f=6000:t=q:w=1.2:g=-1.2,acompressor=threshold=-18dB:ratio=2.5:attack=10:release=80:makeup=1.6` | `-18.5 dB` |
| **`DEEP`/`RAGE`** (`<= 3` words) | `aresample=44100,asetrate=round(44100*0.64),aresample=44100,atempo=1.4062,highpass=f=85,lowpass=f=5000,equalizer=f=145:t=q:w=1.1:g=4.0,equalizer=f=1800:t=q:w=1.0:g=7.5,asoftclip=type=tanh:param=2.6` | `-15.2 dB` |

- **FFmpeg guardrails:** Always `aresample=44100` before `asetrate`; avoid `rubberband` pitch-lift `> 1.10×` on 24 kHz TTS; always pass `level=false` to `alimiter`; FFmpeg 6.1 uses `stop_silence` (not `leave_silence`). Legacy `--voice-style orus_clean` / `refmatch` / `chipmunk` / `normal` remain opt-in.

---

## Option B: Automated Gemini API Batch (`generate_tts.mjs`)

Use only when explicitly requested and `GEMINI_API_KEY` quota is available.
- Lock Batch 1 to `gemini-3.1-flash-tts-preview` (`Puck`, failover `gemini-2.5-flash-preview-tts` → `gemini-3.8-flash-tts`; **never** `flash-lite-tts`), `<= 4 lines / 85 words` per batch on `[RANT|RAGE|ASIDE|SOFT] text [0.XXs]`.
- Normalize **before** per-tag DSP (`RANT -20.5 dB`, `RAGE -15.2 dB`, `ASIDE -25.0 dB`, opt-in `SOFT -27.0 dB` — avoid `[SOFT]` on endings) and use master `alimiter=limit=-1.5dB:level=false` only (never post-concat `loudnorm`). Note `acompressor` `makeup` is a linear amplitude ratio, not dB.

```bash
node .agents/skills/southpark-3d-diorama/scripts/generate_tts.mjs \
  --script "episodes/<slug>/direction/script.txt" \
  --out "episodes/<slug>/assets/audio/narration.wav" \
  --voice Puck --model auto --rage-pitch 0.72 --rant-tempo 1.00 --gap-scale 1.6

# Optional non-verbal vocal reactions (Orus/Puck/Aoede/Leda/Fenrir):
node .agents/skills/southpark-3d-diorama/scripts/generate_tts.mjs \
  --reactions "episodes/<slug>/manifest/audio_cues.json" \
  --out-dir "episodes/<slug>/assets/audio/reactions"
```

- Caches raw batch WAVs + `alignment.json` in `rant_batches/` (`--dsp-only` / `--realign` cost 0 API calls).
- **Procedural Documentary Score Fallback:** Use `.agents/skills/southpark-3d-diorama/scripts/compose_soundtrack.py` (`direction/chNN_audio.json`) only for multi-minute documentary chapters needing procedural stereo-panned ambience/SFX.

---

## Option A: Direct 1:1 Reference Sync

For private 1:1 reference study/diffing: mount `<audio id="master_audio" class="clip" src="assets/ref.mp4" data-start="0" data-duration="<frames/24>" data-volume="1"></audio>` and detect cuts via `ffmpeg -vf scdet=threshold=10`.
