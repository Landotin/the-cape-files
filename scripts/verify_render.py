#!/usr/bin/env python3
"""
Post-render technical & motion-cadence verification for Phase 1 vertical slice MP4:
1. Verifies exact resolution (1920x1080), frame rate (24 fps), frame count (1536), and audio stream.
2. Measures EBU R128 integrated loudness of the final mixed narration + score + SFX track.
3. Measures frame-by-frame L1 pixel diffs across an acting shot (S21 Tent Interior) to confirm
   the exact Rover Explains dual-cadence signature (smooth 24fps camera + stepped 12fps characters).
"""
import json, os, subprocess, pathlib, re
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
MP4 = pathlib.Path(os.environ.get("MP4_PATH", ROOT / "episodes/doctor-doom/out/phase1_vertical_slice.mp4"))
SCRATCH = pathlib.Path(os.environ.get("SCRATCH_DIR", ROOT / "scratch")) / "verify_frames"
SCRATCH.mkdir(parents=True, exist_ok=True)

probe = json.loads(
    subprocess.check_output(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", str(MP4)],
        text=True,
    )
)
v = next(s for s in probe["streams"] if s["codec_type"] == "video")
a = next((s for s in probe["streams"] if s["codec_type"] == "audio"), None)
print("=== STREAM CHECK ===")
print(f"Video: {v['width']}x{v['height']} @ {v['r_frame_rate']} fps | frames={v.get('nb_frames')} | dur={float(v['duration']):.3f}s | codec={v['codec_name']}")
if a:
    print(f"Audio: {a['codec_name']} {a['sample_rate']}Hz {a['channels']}ch | dur={float(a['duration']):.3f}s")
print(f"File size: {MP4.stat().st_size / (1024*1024):.2f} MiB")

# Measure EBU R128 loudness
p_lufs = subprocess.run(
    ["ffmpeg", "-hide_banner", "-i", str(MP4), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"],
    capture_output=True, text=True
)
print("\n=== AUDIO LOUDNESS ===")
for line in p_lufs.stderr.splitlines()[-14:]:
    if line.strip():
        print(line)

# Measure 24fps vs 12fps sawtooth signature on S21 (51.5s -> 53.5s, Werner & Cynthia acting in tent)
for f in SCRATCH.glob("*.jpg"):
    f.unlink()
subprocess.run(
    ["ffmpeg", "-y", "-v", "error", "-ss", "51.5", "-t", "2.0", "-i", str(MP4), "-vf", "scale=480:270", "-q:v", "3", str(SCRATCH / "f_%03d.jpg")],
    check=True,
)
files = sorted(SCRATCH.glob("f_*.jpg"))
arrs = [np.asarray(Image.open(f), dtype=np.float32) for f in files]
diffs = [round(float(np.mean(np.abs(arrs[i] - arrs[i - 1]))), 3) for i in range(1, len(arrs))]
even_med = float(np.median(diffs[0::2]))
odd_med = float(np.median(diffs[1::2]))
print("\n=== DUAL-CADENCE MOTION CHECK (S21 @ 51.5s-53.5s) ===")
print("First 24 consecutive 24fps diffs:", diffs[:24])
print(f"Alternating medians: even_idx={even_med:.3f} vs odd_idx={odd_med:.3f} (ratio={max(even_med,odd_med)/(min(even_med,odd_med)+1e-6):.2f}x sawtooth)")
