# Audio Pipeline — Open-Source Cast TTS + Local RVC v2, Alignment, BGM & SFX

Every episode keeps **3 independent audio tracks** (`narration`, `music`, `sfx`) locked to exact integer `24 fps` duration so mix levels can be tuned without re-rendering visuals.

*(Need retired **Option C** manual Google AI Studio `orus_analog`, **Option B** Gemini API `generate_tts.mjs`, **Option A** 1:1 ref sync, or procedural `compose_soundtrack.py`? Read [audio-legacy.md](./audio-legacy.md).)*

---

## 1. Option E: Open-Source Cast TTS + Local GPU RVC v2 (Default)

Replaces manual Google AI Studio copy-pasting and Gemini API daily rate limits with a **1-command, unlimited, zero-profanity-block pipeline**:
1. **Qwen3-TTS 1.7B (`VoiceDesign` + `Base`) on Colab GPU** — creates reusable character reference clips once (cached permanently in gitignored `tools/rvc/voices/`) and generates crisp narration/dialogue in native `float16` with per-speaker micro-batching.
2. **Chatterbox Turbo & Standard on Colab GPU** (isolated Python 3.11 `uv` venv, `transformers==4.46.3`, `setuptools<81`) — clones cached voice clips for expressive comedy acting (`[laugh]`, `[chuckle]`, `[sigh]`, `[cough]`, `[gasp]`, `[groan]` on `chatterbox_turbo`; shouts on `chatterbox` with `exaggeration=0.70–0.85`). Automatically skipped if no `chatterbox` lines appear in the script.
3. **Local RTX 3050 Ti Applio RVC v2 (`tools/rvc/models/`)** — converts individual `lines/L*.wav` character stems *before* stitching (`~2 s/line` on local CUDA, `0` Colab compute units), keeping the narrator clean.
4. **FFmpeg Mastering** — trims dead air, applies optional `fx` (`radio`/`phone`/`robot`), inserts exact `pause_after` holds, pads to integer `24 fps`, masters to `-15 LUFS` (`alimiter=limit=-1.5dB:level=false`), and writes `narration.wav`, `narration.mp3`, and `narration_timeline.json`.

### Run Command (`scripts/run_cast_tts_colab.py`)

```bash
python3 scripts/run_cast_tts_colab.py \
  --script "episodes/<slug>/direction/cast_script.json" \
  --out-dir "episodes/<slug>/assets/audio" \
  --out-name narration
```

- **Batch speedup (`--keep-session`):** Reuses the warm Colab VM across 2–5 episodes (~60–90 s/ep on T4, ~30 s/ep on `--gpu L4`). **Always run `colab stop --all` when done.**
- **Local-only RVC & timing tweaks (`0` Colab units):** Edit `"rvc"`, `"speed"`, or `"pause_after"` in `cast_script.json` and re-run locally:
```bash
python3 scripts/generate_cast_tts.py --script "episodes/<slug>/direction/cast_script.json" --voices-dir "tools/rvc/voices" --out-dir "episodes/<slug>/assets/audio" --stage rvc --force-lines && \
python3 scripts/generate_cast_tts.py --script "episodes/<slug>/direction/cast_script.json" --voices-dir "tools/rvc/voices" --out-dir "episodes/<slug>/assets/audio" --stage stitch --use-rvc --out-name narration
```

### Installed Shared Voice Refs (`tools/rvc/voices/`) & RVC v2 Models (`tools/rvc/models/`)

| Role | Cached Voice Ref | Local RVC v2 Model | Settings |
| --- | --- | --- | --- |
| **Kratod Deadpan Narrator** | `kratod_narrator.wav` | *(None — pure Qwen3-TTS)* | `speed: 1.06–1.08` |
| **Thanos (MCU)** | `thanos_deep.wav` | `thanos_mcu` | `pitch: -2, index_rate: 0.60, protect: 0.35` |
| **Iron Man / Tony Stark** | `tony_snark.wav` | `iron_man_mcu` | `pitch: 0, index_rate: 0.60, protect: 0.35` |
| **Thor (MCU)** | `thor_booming.wav` | `thor_mcu` | `pitch: 0, index_rate: 0.60, protect: 0.35` |
| **Ebony Maw (MCU)** | `ebony_maw.wav` | `maw_check` | `pitch: 0, index_rate: 0.55, protect: 0.35` |
| **Eric Cartman** | *(any clean base read)* | `cartman_classico` | `pitch: +3, index_rate: 0.55, protect: 0.33` |

Reference template: `episodes/thanos-yart-test/direction/cast_script.json`. Interactive backup notebook: `colab/generate_cast_tts.ipynb`.

---

## 2. Option D: Standalone Cartman RVC v2 Single-WAV Conversion

Use when converting an existing clean single-narrator WAV (e.g., ragebaited/ranting read with zero distortion/bass-drop FX) into Eric Cartman on local RTX 3050 Ti:

```bash
# One-time setup into gitignored tools/rvc/ (never commit .pth/.index weights):
python3 .agents/skills/southpark-3d-diorama/scripts/apply_rvc_voice.py --setup --preset cartman

# Convert WAV (auto-splits <= 8s VRAM-safe chunks; verified Short combo: --preset cartman --speed 1.18):
python3 .agents/skills/southpark-3d-diorama/scripts/apply_rvc_voice.py \
  --input "episodes/<slug>/assets/audio/narration_ai_studio_raw.wav" \
  --out-dir "episodes/<slug>/assets/audio" \
  --preset cartman --speed 1.18 --out-name narration
```

- Presets: `cartman` (`pitch +3`, `index_rate 0.55`, `protect 0.33`, `rmvpe` — clearest consonants) and `cartman_high` (`pitch +6`, `index_rate 0.72`).
- Supports both modern Applio (`backend/infer/infer.py` + `models/`) and legacy `rvc/` layouts, resolves relative CLI paths before `os.chdir`, and reuses `Clipping/.venv` CUDA packages automatically.

---

## 3. Word-Level WhisperX Alignment

Always run WhisperX on the final `narration.wav` before locking shot boundaries or captions, clean misheard proper nouns in `manifest/narration.json`, and verify pacing (`0` rushed segments `> 250 WPM`):

```bash
"/home/jed/Large Storage/Clipping/.venv/bin/whisperx" \
  "episodes/<slug>/assets/audio/narration.wav" \
  --model small.en --language en --compute_type float32 --device cpu \
  --output_format json --output_dir "episodes/<slug>/manifest"
```

---

## 4. BGM (`bgm/` + `prep_bgm.py`) & Meme SFX (`sfx/`)

- **BGM:** Use **ONE continuous real track** from `bgm/` (`signature_rant/pleasant_porridge.mp3`, `dirt_rhodes.mp3`, `dramatic_strings/prelude_and_action.mp3`, `ironic_comedy/investigations.mp3`, `action_beat/the_complex.mp3` — see `bgm/CATALOG.md`). Never stitch 12 mood switches inside a 60s Short.
```bash
python3 scripts/prep_bgm.py \
  --track bgm/signature_rant/pleasant_porridge.mp3 \
  --narration "episodes/<slug>/assets/audio/narration.wav" \
  --out "episodes/<slug>/assets/audio/music.wav" \
  --duck --sfx "episodes/<slug>/assets/audio/sfx.wav" \
  --preview-mix "episodes/<slug>/assets/audio/preview_mix.mp3"
```
- **Meme SFX (`sfx/` & backup `kit/sfx/`, 18 clips):** Lock ~1 crisp punch every `1.4–1.6 s` to exact Whisper word timestamps (`fast_whoosh`, `fast_swish`, `fast_swoosh`, `vine_boom`, `mgs_alert`, `record_scratch`, `metal_pipe`, `apple_pay`, `spongebob_fail`, `win_error`, `bone_crack`, `bruh`, `bonk`, `pop`, `slap`, `anime_punch`, `punch_hd`, `gong`).
- **SFX mix recipe:** Prep each clip (`aresample=44100,silenceremove=start_periods=1:start_threshold=-42dB,atrim=0:<max_d>,afade=t=out:st=<max_d-0.14>:d=0.14,loudnorm=I=-16:TP=-2:LRA=11`) and combine via `adelay=<ms>|<ms>` + `amix=inputs=<N>:duration=first:normalize=0,alimiter=limit=-1.8dB:level=false:attack=4:release=45`.

## 5. Master Loudness Target & Audit
- **Target:** **`-16` to `-11 LUFS`**, **True Peak `<= -1.4 dBFS`** (always pass `level=false` to `alimiter`!), zero `1s` silent windows `< -24 dB` across active runtime, and every spoken clause within `~3 LU` of baseline (avoid `[SOFT]` whisper endings).
- Inspect the **final summary `I:` value** in `ebur128` output (not the initial `-70.0` frame) on the rendered MP4.
