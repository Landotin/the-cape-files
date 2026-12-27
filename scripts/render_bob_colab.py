#!/usr/bin/env python3
"""Reusable resumable detached batch renderer for Bob v1.3.1 (`bob-gpu`) on Colab GPUs.

Skips any shot folder that already contains the exact expected frame count,
streams per-shot timing (`flush=True`), and writes `batchN.tar.gz` archives
so `colab download` can pull finished batches reliably while rendering continues.
"""
from __future__ import annotations

import argparse
import glob
import json
import os
import re
import subprocess
import tarfile
import time
from pathlib import Path


def parse_args() -> argparse.Namespace:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="/content/nc_bob", help="Extracted repo/episode root on Colab")
    ap.add_argument("--episode", required=True, help="Episode slug under episodes/")
    ap.add_argument("--shots-json", default="", help="Path to bob_shots.json (defaults to <base>/episodes/<ep>/direction/bob_shots.json)")
    ap.add_argument("--out-root", default="/content/out_shots")
    ap.add_argument("--bundle-dir", default="/content")
    ap.add_argument("--bob-gpu", default="/usr/local/bin/bob-gpu")
    ap.add_argument("--size", default="720x1280")
    ap.add_argument("--spp", default="12")
    ap.add_argument("--bounces", type=int, default=3)
    ap.add_argument("--batch-size", type=int, default=10)
    ap.add_argument("--only", default="", help="Optional comma-separated shot IDs (exact filenames without .pipe)")
    return ap.parse_args()


def render_shot(
    sid: str,
    expect_frames: int,
    shot_dir: Path,
    out_root: Path,
    base: Path,
    bob_gpu: str,
    size: str,
    spp: str,
    bounces: int,
    t_all: float,
) -> None:
    od = out_root / sid
    od.mkdir(parents=True, exist_ok=True)
    existing = sorted(glob.glob(str(od / "*.png")))
    if len(existing) == expect_frames:
        print(f"SKIP {sid} ({len(existing)}/{expect_frames} already done)", flush=True)
        return
    for fp in existing:
        os.remove(fp)

    src = (shot_dir / f"{sid}.pipe").read_text()
    src = re.sub(r"bounces=\d+", f"bounces={bounces}", src)
    run_pipe = Path(f"/tmp/run_{sid}.pipe")
    run_pipe.write_text(src)

    t0 = time.time()
    cmd = [bob_gpu, "render", "--gpu", "--size", size, "--spp", str(spp), "-o", str(od / f"{sid}.png"), str(run_pipe)]
    res = subprocess.run(cmd, cwd=str(base), capture_output=True, text=True)
    dt = time.time() - t0
    files = sorted(glob.glob(str(od / "*.png")))
    if res.returncode != 0 or len(files) != expect_frames:
        err = (res.stderr or "")[-500:]
        print(f"FAIL {sid} rc={res.returncode} files={len(files)}/{expect_frames} err={err}", flush=True)
        raise SystemExit(1)
    print(f"DONE {sid} ({len(files)}f) dt={dt:.1f}s ({dt / len(files):.2f}s/f) total={time.time() - t_all:.1f}s", flush=True)


def main() -> None:
    args = parse_args()
    base = Path(args.base)
    shots_json = Path(args.shots_json) if args.shots_json else base / "episodes" / args.episode / "direction" / "bob_shots.json"
    shot_dir = base / "episodes" / args.episode / "bob_shots"
    out_root = Path(args.out_root)
    bundle_dir = Path(args.bundle_dir)
    out_root.mkdir(parents=True, exist_ok=True)
    bundle_dir.mkdir(parents=True, exist_ok=True)

    manifest = json.loads(shots_json.read_text())
    only = {s.strip() for s in args.only.split(",") if s.strip()}

    jobs: list[tuple[str, int]] = []
    for s in manifest["shots"]:
        n = int(s["endFrame"]) - int(s["startFrame"])
        if not only or s["id"] in only:
            jobs.append((s["id"], n))
        if s.get("fgOcclusion"):
            fg_id = f"{s['id']}_fg"
            if not only or fg_id in only:
                jobs.append((fg_id, n))

    t_all = time.time()
    batches = [jobs[i : i + args.batch_size] for i in range(0, len(jobs), args.batch_size)]
    print(f"PLAN jobs={len(jobs)} batches={len(batches)} size={args.size} spp={args.spp} bounces={args.bounces}", flush=True)

    for b_idx, batch in enumerate(batches, start=1):
        for sid, n in batch:
            render_shot(sid, n, shot_dir, out_root, base, args.bob_gpu, args.size, args.spp, args.bounces, t_all)
        tar_path = bundle_dir / f"batch{b_idx}.tar.gz"
        with tarfile.open(tar_path, "w:gz") as tf:
            for sid, _ in batch:
                tf.add(out_root / sid, arcname=sid)
        mb = tar_path.stat().st_size / 1e6
        print(f"BATCH{b_idx}_DONE size={mb:.2f}MB elapsed={time.time() - t_all:.1f}s path={tar_path}", flush=True)

    print(f"ALL_DONE jobs={len(jobs)} elapsed={time.time() - t_all:.1f}s", flush=True)


if __name__ == "__main__":
    main()
