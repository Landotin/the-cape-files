#!/usr/bin/env python3
"""
Post-render technical, loudness, motion-cadence & floor-stability verification for episode MP4s.
1. Verifies resolution, frame rate, frame count, duration, and audio stream.
2. Measures EBU R128 integrated loudness and true peak.
3. Optionally measures frame-by-frame L1 pixel diffs across --acting-window (dual-cadence check).
4. Optionally measures bottom-band floor luminance delta across --check-floor (detects z-fighting/blinking).
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import subprocess
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent


def parse_window(spec: str) -> tuple[float, float]:
    parts = [p.strip() for p in spec.split(",") if p.strip()]
    if len(parts) == 1:
        return float(parts[0]), 1.0
    if len(parts) == 2:
        return float(parts[0]), float(parts[1])
    raise ValueError(f"Expected start[,dur], got: {spec}")


def extract_frames(mp4: pathlib.Path, out_dir: pathlib.Path, start_s: float, dur_s: float, scale: str = "480:270") -> list[pathlib.Path]:
    out_dir.mkdir(parents=True, exist_ok=True)
    for f in out_dir.glob("*.jpg"):
        f.unlink()
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{start_s:.3f}", "-t", f"{dur_s:.3f}",
            "-i", str(mp4),
            "-vf", f"scale={scale}", "-q:v", "3",
            str(out_dir / "f_%03d.jpg"),
        ],
        check=True,
    )
    return sorted(out_dir.glob("f_*.jpg"))


def main() -> None:
    ap = argparse.ArgumentParser(description="Verify rendered episode MP4 specs, loudness, cadence, and floor stability.")
    ap.add_argument("--video", default="", help="Path to MP4 (overrides MP4_PATH env var)")
    ap.add_argument("--acting-window", default="", help="start_s,dur_s for motion/dual-cadence pixel-diff check")
    ap.add_argument("--check-floor", default="", help="start_s[,dur_s] for bottom-band floor blink/flicker check")
    ap.add_argument("--expect-size", default="", help="Optional WxH assertion, e.g. 1080x1920")
    ap.add_argument("--expect-fps", type=float, default=0.0, help="Optional fps assertion, e.g. 24")
    ap.add_argument("--scratch-dir", default="", help="Optional temp folder for extracted frames")
    args = ap.parse_args()

    mp4 = pathlib.Path(
        args.video
        or os.environ.get("MP4_PATH")
        or (ROOT / "episodes/doctor-doom/out/phase1_vertical_slice.mp4")
    ).resolve()
    if not mp4.exists():
        raise FileNotFoundError(f"Video not found: {mp4}")

    scratch = pathlib.Path(args.scratch_dir or os.environ.get("SCRATCH_DIR") or "/tmp/cape_verify_frames")

    probe = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", str(mp4)],
            text=True,
        )
    )
    v = next(s for s in probe["streams"] if s["codec_type"] == "video")
    a = next((s for s in probe["streams"] if s["codec_type"] == "audio"), None)
    w, h = int(v["width"]), int(v["height"])
    num, den = [float(x) for x in v["r_frame_rate"].split("/")]
    fps = num / den if den else 0.0
    print("=== STREAM CHECK ===")
    print(f"File: {mp4}")
    print(f"Video: {w}x{h} @ {v['r_frame_rate']} ({fps:.2f} fps) | frames={v.get('nb_frames')} | dur={float(v['duration']):.3f}s | codec={v['codec_name']} ({v.get('pix_fmt')})")
    if a:
        print(f"Audio: {a['codec_name']} {a['sample_rate']}Hz {a['channels']}ch | dur={float(a['duration']):.3f}s")
    print(f"File size: {mp4.stat().st_size / (1024 * 1024):.2f} MiB")

    if args.expect_size:
        ew, eh = [int(x) for x in args.expect_size.lower().split("x")]
        assert (w, h) == (ew, eh), f"Expected {ew}x{eh}, got {w}x{h}"
    if args.expect_fps:
        assert abs(fps - args.expect_fps) < 0.05, f"Expected {args.expect_fps} fps, got {fps:.3f}"

    p_lufs = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(mp4), "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    print("\n=== AUDIO LOUDNESS ===")
    for line in p_lufs.stderr.splitlines()[-14:]:
        if line.strip():
            print(line)

    if args.acting_window:
        start_s, dur_s = parse_window(args.acting_window)
        scale = "270:480" if h > w else "480:270"
        files = extract_frames(mp4, scratch / "acting", start_s, dur_s, scale=scale)
        arrs = [np.asarray(Image.open(f).convert("RGB"), dtype=np.float32) for f in files]
        diffs = [round(float(np.mean(np.abs(arrs[i] - arrs[i - 1]))), 3) for i in range(1, len(arrs))]
        if len(diffs) >= 4:
            even_med = float(np.median(diffs[0::2]))
            odd_med = float(np.median(diffs[1::2]))
            ratio = max(even_med, odd_med) / (min(even_med, odd_med) + 1e-6)
            print(f"\n=== MOTION / CADENCE CHECK ({start_s:.2f}s..{start_s + dur_s:.2f}s) ===")
            print(f"First 24 diffs: {diffs[:24]}")
            print(f"Mean={float(np.mean(diffs)):.3f} | even_med={even_med:.3f} vs odd_med={odd_med:.3f} (ratio={ratio:.2f}x)")

    if args.check_floor:
        start_s, dur_s = parse_window(args.check_floor)
        scale = "360:640" if h > w else "640:360"
        files = extract_frames(mp4, scratch / "floor", start_s, dur_s, scale=scale)
        prev = None
        deltas = []
        means = []
        for f in files:
            arr = np.asarray(Image.open(f).convert("RGB"), dtype=np.float32)
            fh, fw, _ = arr.shape
            patch = arr[int(fh * 0.80) : int(fh * 0.92), int(fw * 0.15) : int(fw * 0.85)]
            luma = 0.2126 * patch[..., 0] + 0.7152 * patch[..., 1] + 0.0722 * patch[..., 2]
            means.append(float(luma.mean()))
            if prev is not None:
                deltas.append(float(np.abs(luma - prev).mean()))
            prev = luma
        if deltas:
            print(f"\n=== FLOOR STABILITY CHECK ({start_s:.2f}s..{start_s + dur_s:.2f}s) ===")
            print(f"luma min/max={min(means):.1f}/{max(means):.1f} | mean_abs_delta={np.mean(deltas):.2f} | max_delta={np.max(deltas):.2f}")


if __name__ == "__main__":
    main()
