#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

EP="episodes/avengers-doomsday-primer"
WHISPERX="${WHISPERX_BIN:-whisperx}"
WHISPERX_DEVICE="${WHISPERX_DEVICE:-cpu}"
WHISPERX_COMPUTE_TYPE="${WHISPERX_COMPUTE_TYPE:-$( [ "$WHISPERX_DEVICE" = "cuda" ] && echo float16 || echo float32 )}"

echo "=== 1. Resume Charon TTS (C1-C6 cached -> finishes C7-C12) ==="
node "$ROOT/.agents/skills/southpark-3d-diorama/scripts/generate_tts.mjs" \
  --script "$EP/direction/script.txt" \
  --out "$EP/assets/audio/narration_p1.wav" \
  --voice Charon --model gemini-3.8-flash-tts --gap 0.62

echo "=== 2. Extract exact WhisperX word timestamps ==="
"$WHISPERX" "$EP/assets/audio/narration_p1.wav" \
  --model small.en --language en --compute_type "$WHISPERX_COMPUTE_TYPE" --device "$WHISPERX_DEVICE" \
  --output_format json --output_dir "$EP/manifest"

echo "=== 3. Snap all 67 shots & soundtrack to exact WhisperX word cuts ==="
if [ -n "${MANIFEST_COMPILER:-}" ] && [ -f "$MANIFEST_COMPILER" ]; then python3 "$MANIFEST_COMPILER"; else echo "Skipping external manifest compiler (set MANIFEST_COMPILER to enable)"; fi

DUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$EP/assets/audio/narration_p1.wav" | awk '{printf "%d", int($1 + 0.5)}')
echo "Locked exact duration: ${DUR}s"

python3 - "$DUR" <<'EOF'
import pathlib, re, sys
dur = int(sys.argv[1])
ep = pathlib.Path("episodes/avengers-doomsday-primer")
ch = ep / "compositions/ch01_doomsday.html"
ch_txt = ch.read_text(encoding="utf-8")
ch_txt = re.sub(r'data-duration="\d+"', f'data-duration="{dur}"', ch_txt)
ch_txt = re.sub(r'offset \+ [0-9.]+', f'offset + {dur + 0.05:.2f}', ch_txt)
ch_txt = re.sub(r'Math\.min\([0-9.]+,', f'Math.min({dur - 0.01:.2f},', ch_txt)
ch.write_text(ch_txt, encoding="utf-8")

idx = ep / "index.html"
idx_txt = idx.read_text(encoding="utf-8")
idx_txt = re.sub(r'data-duration="\d+"', f'data-duration="{dur}"', idx_txt)
if 'id="narration_p1"' not in idx_txt:
    narr_tag = f'''      <!-- Track 2: Charon Documentary Narration -->
      <audio
        id="narration_p1"
        class="clip"
        src="assets/audio/narration_p1.wav"
        data-start="0"
        data-duration="{dur}"
        data-track-index="2"
        data-volume="1"
      ></audio>'''
    idx_txt = idx_txt.replace("      <!-- Track 2: Charon Documentary Narration (wired automatically once chunks C7-C12 complete) -->", narr_tag)
idx.write_text(idx_txt, encoding="utf-8")
EOF

echo "=== 4. Re-synthesize soundtrack & stereo vocal reactions ==="
python3 scripts/compose_soundtrack.py --spec "$EP/direction/ch01_audio.json" --out-dir "$EP/assets/audio"

echo "=== 5. Validate, bundle & HyperFrames check ==="
node scripts/validate_episode.mjs --episode avengers-doomsday-primer
node scripts/build_doomsday.mjs
npx hyperframes check "$EP" --json --timeout 120000

echo "=== 6. Render 16:9 1080p master ==="
npx hyperframes render "$EP" --fps 24 --quality high -o "$EP/out/avengers_doomsday_primer_16x9.mp4"
python3 scripts/verify_render.py --video "$EP/out/avengers_doomsday_primer_16x9.mp4" --acting-window 4,5

echo "=== 7. Export 9:16 1080x1920 vertical version with WhisperX captions ==="
python3 scripts/export_fb_reel.py \
  --input "$EP/out/avengers_doomsday_primer_16x9.mp4" \
  --whisper "$EP/manifest/narration_p1.json" \
  --hook "WATCH THIS BEFORE *AVENGERS: DOOMSDAY*" \
  --out "$EP/out/avengers_doomsday_primer_9x16.mp4"
