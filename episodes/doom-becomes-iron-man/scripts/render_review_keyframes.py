#!/usr/bin/env python3
"""Render k0/k1/k2 review keyframes (and optional FG occlusion passes) on local GPU via bob-gpu.

Uses the exact same fracs [0.12, 0.48, 0.84] as composite_episode.mjs --mode review --frames-per-shot 3,
emitting `<sid>_k0.png`, `<sid>_k1.png`, `<sid>_k2.png` (and `<sid>_fg_k*.png`) into `--out-dir`.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import re
import subprocess
import sys
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent.parent.parent
EP = ROOT / "episodes" / "doom-becomes-iron-man"
MANIFEST = EP / "direction" / "bob_shots.json"
SHOTS_DIR = EP / "bob_shots"


def patch_pipe_for_keyframe(pipe_src: str, t_sec: float, w: int, h: int, spp: int, bounces: int) -> str:
    # Override render(...) line to single frame at target resolution/spp, and pin t = <t_sec>
    out = re.sub(
        r"render\s*\([^\n]*\)",
        lambda m: re.sub(
            r"frames\s*=\s*\d+",
            "frames=1",
            re.sub(
                r"bounces\s*=\s*\d+",
                f"bounces={bounces}",
                re.sub(
                    r"spp\s*=\s*\d+",
                    f"spp={spp}",
                    re.sub(r"size\s*=\s*\(\s*\d+\s*,\s*\d+\s*\)", f"size=({w}, {h})", m.group(0)),
                ),
            ),
        ),
        pipe_src,
    )
    return f"t = {t_sec:.6f}\n" + out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--size", default="450x800")
    ap.add_argument("--spp", type=int, default=10)
    ap.add_argument("--bounces", type=int, default=3)
    ap.add_argument("--only", default="", help="Comma-separated shot IDs")
    ap.add_argument("--frames-per-shot", type=int, default=3)
    args = ap.parse_args()

    w, h = [int(x) for x in args.size.lower().split("x")]
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    fps = int(manifest.get("fps", 24))
    only = {s.strip() for s in args.only.split(",") if s.strip()}
    out_dir = pathlib.Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    fracs = (
        [0.45] if args.frames_per_shot == 1 else
        [0.18, 0.72] if args.frames_per_shot == 2 else
        [0.12, 0.48, 0.84]
    )

    jobs: list[tuple[str, int, int, float, pathlib.Path, pathlib.Path]] = []
    for shot in manifest["shots"]:
        sid = shot["id"]
        if only and sid not in only:
            continue
        n = int(shot["endFrame"]) - int(shot["startFrame"])
        for k, frac in enumerate(fracs):
            li = min(n - 1, max(0, round(frac * (n - 1))))
            t_sec = li / fps
            jobs.append((sid, k, li, t_sec, SHOTS_DIR / f"{sid}.pipe", out_dir / f"{sid}_k{k}.png"))
            if shot.get("fgOcclusion"):
                jobs.append((f"{sid}_fg", k, li, t_sec, SHOTS_DIR / f"{sid}_fg.pipe", out_dir / f"{sid}_fg_k{k}.png"))

    t0 = time.time()
    print(f"Rendering {len(jobs)} review keyframes ({w}x{h}, spp={args.spp}, bounces={args.bounces}) via bob-gpu --gpu...", flush=True)
    with tempfile.TemporaryDirectory(prefix="bob_rev_") as td:
        tmp = pathlib.Path(td)
        for idx, (tag, k, li, t_sec, pipe_fp, dst_fp) in enumerate(jobs, 1):
            src = pipe_fp.read_text(encoding="utf-8")
            patched = patch_pipe_for_keyframe(src, t_sec, w, h, args.spp, args.bounces)
            run_pipe = tmp / f"{tag}_k{k}.pipe"
            run_pipe.write_text(patched, encoding="utf-8")
            jt0 = time.time()
            proc = subprocess.run(
                ["bob-gpu", "render", "--gpu", "--size", f"{w}x{h}", "--spp", str(args.spp), "-o", str(dst_fp), str(run_pipe)],
                cwd=str(ROOT),
                capture_output=True,
                text=True,
            )
            if proc.returncode != 0:
                print(f"[FAIL] {tag} k{k}: {proc.stderr[-400:]}", file=sys.stderr)
                sys.exit(1)
            # bob-gpu with frames=1 writes either dst_fp directly or dst_fp stem + _0000.png
            alt = dst_fp.with_name(f"{dst_fp.stem}_0000.png")
            if alt.exists() and not dst_fp.exists():
                alt.rename(dst_fp)
            if idx % 10 == 0 or idx == len(jobs):
                elapsed = time.time() - t0
                print(f"  [{idx:2d}/{len(jobs)}] {tag}_k{k} ({time.time()-jt0:.2f}s) | total {elapsed:.1f}s", flush=True)

    print(f"Done: {len(jobs)} keyframes rendered in {time.time() - t0:.1f}s -> {out_dir}")


if __name__ == "__main__":
    main()
