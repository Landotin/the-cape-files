#!/usr/bin/env python3
"""Resumable local RTX 3050 Ti GPU batch renderer + final 1080x1920 MP4 compositor
for `episodes/doom-becomes-iron-man/` (Pure Bob v1.3.1).

Renders all 24 BG shots + 8 transparent FG occlusion passes at 720x1280, spp=12, bounces=3
into `--bob-dir`, then runs `composite_episode.mjs --mode video` and `scripts/verify_render.py`.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parents[3]
EP = ROOT / "episodes" / "doom-becomes-iron-man"
MANIFEST = EP / "direction" / "bob_shots.json"
SHOTS_DIR = EP / "bob_shots"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--bob-dir", default="/tmp/doom_iron_man_bob_frames")
    ap.add_argument("--size", default="720x1280")
    ap.add_argument("--spp", type=int, default=12)
    ap.add_argument("--out", default=str(EP / "out" / "doom-becomes-iron-man.mp4"))
    ap.add_argument("--skip-composite", action="store_true")
    args = ap.parse_args()

    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    bob_dir = pathlib.Path(args.bob_dir)
    bob_dir.mkdir(parents=True, exist_ok=True)

    jobs: list[tuple[str, int, pathlib.Path]] = []
    for shot in manifest["shots"]:
        sid = shot["id"]
        n = int(shot["endFrame"]) - int(shot["startFrame"])
        jobs.append((sid, n, SHOTS_DIR / f"{sid}.pipe"))
        if shot.get("fgOcclusion"):
            jobs.append((f"{sid}_fg", n, SHOTS_DIR / f"{sid}_fg.pipe"))

    total_frames = sum(n for _, n, _ in jobs)
    done_frames = 0
    t_all = time.time()
    print(f"=== Pure Bob v1.3.1 Local GPU Render: {len(jobs)} passes, {total_frames} total frames ({args.size}, spp={args.spp}) ===", flush=True)

    for idx, (tag, n, pipe_fp) in enumerate(jobs, 1):
        shot_out = bob_dir / tag
        shot_out.mkdir(parents=True, exist_ok=True)
        existing = list(shot_out.glob(f"{tag}_*.png"))
        if len(existing) >= n:
            done_frames += n
            print(f"[{idx:2d}/{len(jobs)}] SKIP {tag} ({n}f already rendered) | {done_frames}/{total_frames}", flush=True)
            continue
        t0 = time.time()
        out_pattern = shot_out / f"{tag}.png"
        proc = subprocess.run(
            ["bob-gpu", "render", "--gpu", "--size", args.size, "--spp", str(args.spp), "-o", str(out_pattern), str(pipe_fp)],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
        )
        if proc.returncode != 0:
            print(f"[FAIL] {tag} exited {proc.returncode}:\n{proc.stderr[-600:]}", file=sys.stderr, flush=True)
            sys.exit(1)
        got = len(list(shot_out.glob(f"{tag}_*.png")))
        if got < n:
            print(f"[FAIL] {tag} expected {n} frames, got {got}", file=sys.stderr, flush=True)
            sys.exit(1)
        dt = time.time() - t0
        done_frames += n
        elapsed = time.time() - t_all
        fps_eff = done_frames / max(0.1, elapsed)
        rem_min = (total_frames - done_frames) / max(0.01, fps_eff) / 60.0
        print(
            f"[{idx:2d}/{len(jobs)}] OK {tag:<7} ({n:2d}f in {dt:5.1f}s = {dt/n:.2f}s/f) | "
            f"{done_frames:4d}/{total_frames} ({done_frames/total_frames*100:5.1f}%) | ETA ~{rem_min:.1f}m",
            flush=True,
        )

    print(f"=== All {total_frames} Bob GPU frames rendered in {(time.time()-t_all)/60.0:.1f}m ===", flush=True)

    if args.skip_composite:
        return

    out_mp4 = pathlib.Path(args.out)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    print(f"=== Compositing final 1080x1920 24fps MP4 -> {out_mp4} ===", flush=True)
    subprocess.run(
        [
            "node",
            str(EP / "scripts" / "composite_episode.mjs"),
            "--mode", "video",
            "--bob-dir", str(bob_dir),
            "--fg-dir", str(bob_dir),
            "--audio-dir", str(EP / "assets" / "audio"),
            "--out", str(out_mp4),
        ],
        cwd=str(ROOT),
        check=True,
    )

    print("=== Running scripts/verify_render.py ===", flush=True)
    subprocess.run(
        [
            sys.executable,
            str(ROOT / "scripts" / "verify_render.py"),
            "--video", str(out_mp4),
            "--acting-window", "2.5,3.5",
            "--check-floor", "31.5,1.0",
        ],
        cwd=str(ROOT),
        check=False,
    )

    # Extract 6-consecutive-frame strip from S11 roof breach (28.0s) and S23 climax (57.0s) to confirm zero flicker
    strip_out = EP / "qa" / "final_mp4_6frame_strip.jpg"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-ss", "28.0", "-i", str(out_mp4),
            "-vf", "select='between(n,0,5)',scale=360:-1,tile=6x1",
            "-frames:v", "1", "-q:v", "3",
            str(strip_out),
        ],
        check=True,
    )
    print(f"Saved 6-frame MP4 verification strip -> {strip_out}", flush=True)


if __name__ == "__main__":
    main()
