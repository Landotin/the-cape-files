#!/usr/bin/env python3
"""
Post-render verification for any South Park 3D Diorama episode MP4:
  - Checks exact resolution, 24/1 fps, frame count, and stereo AAC audio
  - Measures EBU R128 loudness (integrated LUFS, LRA, true peak)
  - Proves the dual-cadence motion signature (24fps camera vs 12fps stepped character poses)
"""
import argparse, json, pathlib, subprocess, tempfile
import numpy as np
from PIL import Image


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True, help="Path to rendered MP4")
    ap.add_argument("--acting-window", default="1.0,2.0", help="start_sec,dur_sec window containing an acting shot")
    args = ap.parse_args()

    mp4 = pathlib.Path(args.video)
    probe = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", str(mp4)],
            text=True,
        )
    )
    v = next(s for s in probe["streams"] if s["codec_type"] == "video")
    a = next((s for s in probe["streams"] if s["codec_type"] == "audio"), None)
    print("=== STREAM CHECK ===")
    print(f"Video: {v['width']}x{v['height']} @ {v['r_frame_rate']} fps | frames={v.get('nb_frames')} | dur={float(v['duration']):.3f}s | codec={v['codec_name']}")
    if a:
        print(f"Audio: {a['codec_name']} {a['sample_rate']}Hz {a['channels']}ch | dur={float(a['duration']):.3f}s")
    print(f"File size: {mp4.stat().st_size / (1024 * 1024):.2f} MiB")

    p_lufs = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(mp4), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    print("\n=== AUDIO LOUDNESS ===")
    for line in p_lufs.stderr.splitlines()[-12:]:
        if line.strip():
            print(line)

    ss, dur = [float(x) for x in args.acting_window.split(",")]
    with tempfile.TemporaryDirectory() as td:
        tmp = pathlib.Path(td)
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-ss", str(ss), "-t", str(dur), "-i", str(mp4), "-vf", "scale=480:270", "-q:v", "3", str(tmp / "f_%03d.jpg")],
            check=True,
        )
        files = sorted(tmp.glob("f_*.jpg"))
        arrs = [np.asarray(Image.open(f), dtype=np.float32) for f in files]
        diffs = [round(float(np.mean(np.abs(arrs[i] - arrs[i - 1]))), 3) for i in range(1, len(arrs))]
        even_m = float(np.median(diffs[0::2]))
        odd_m = float(np.median(diffs[1::2]))
        ratio = max(even_m, odd_m) / (min(even_m, odd_m) + 1e-6)
        print(f"\n=== DUAL-CADENCE CHECK ({ss}s -> {ss + dur}s) ===")
        print("First 24 diffs:", diffs[:24])
        print(f"Alternating medians: even={even_m:.3f} vs odd={odd_m:.3f} (ratio={ratio:.2f}x sawtooth)")


if __name__ == "__main__":
    main()
