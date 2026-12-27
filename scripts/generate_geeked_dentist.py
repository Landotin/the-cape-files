#!/usr/bin/env python3
"""Generate all 22 Pure Bob v1.3.1 `.pipe` shot scripts for `geeked-dentist`.

Outputs `episodes/geeked-dentist/bob_shots/S01.pipe` .. `S22.pipe` using
repo-relative texture/mesh paths so both local VM and Google Colab resolve
assets cleanly from repo root.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
EPISODE_DIR = REPO_ROOT / "episodes" / "geeked-dentist"
OUT_DIR = EPISODE_DIR / "bob_shots"

sys.path.insert(0, str(EPISODE_DIR))

from bob_lib.shots import build_shot_pipe, load_storyboard  # noqa: E402


def _parse_size(spec: str) -> tuple[int, int]:
    parts = spec.lower().split("x")
    if len(parts) != 2:
        raise argparse.ArgumentTypeError(f"Invalid --size '{spec}' (expected WxH, e.g. 1080x1920)")
    return int(parts[0]), int(parts[1])


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate geeked-dentist Bob v1.3.1 .pipe shot scripts")
    parser.add_argument("--size", type=_parse_size, default=(1080, 1920), help="Render resolution WxH (default 1080x1920)")
    parser.add_argument("--spp", type=int, default=32, help="Samples per pixel (default 32)")
    parser.add_argument("--bounces", type=int, default=6, help="Path-trace bounces (default 6)")
    parser.add_argument("--fps", type=int, default=30, help="Frames per second (default 30)")
    parser.add_argument("--only", type=str, default=None, help="Comma-separated shot IDs to generate (e.g. S01,S02)")
    parser.add_argument("--frames", type=int, default=None, help="Override frame count for every generated shot")
    parser.add_argument("--preview-frames", action="store_true", help="Emit 3-keyframe preview mode per shot (sets frames=3)")
    parser.add_argument("--out-dir", type=Path, default=OUT_DIR, help="Output directory for .pipe files")
    args = parser.parse_args()

    sb = load_storyboard()
    shots = sb["shots"]
    only_set = {s.strip().upper() for s in args.only.split(",") if s.strip()} if args.only else None
    frames_override = 3 if args.preview_frames else args.frames

    args.out_dir.mkdir(parents=True, exist_ok=True)
    written = 0
    for shot in shots:
        sid = shot["id"]
        if only_set and sid not in only_set:
            continue
        pipe_src = build_shot_pipe(
            sid,
            shot,
            size=args.size,
            spp=args.spp,
            bounces=args.bounces,
            fps=args.fps,
            frames_override=frames_override,
        )
        out_path = args.out_dir / f"{sid}.pipe"
        out_path.write_text(pipe_src, encoding="utf-8")
        written += 1
        dur_sec = float(shot.get("durationSec") or ((shot["endFrame"] - shot["startFrame"]) / 24.0))
        eff_frames = frames_override if frames_override is not None else max(1, int(round(dur_sec * args.fps)))
        print(f"Wrote {out_path.relative_to(REPO_ROOT)} ({eff_frames} frames @ {args.fps}fps, {args.size[0]}x{args.size[1]}, spp={args.spp})")

    print(f"Done: generated {written} .pipe files in {args.out_dir.relative_to(REPO_ROOT) if args.out_dir.is_relative_to(REPO_ROOT) else args.out_dir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
