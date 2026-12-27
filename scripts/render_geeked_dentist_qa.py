#!/usr/bin/env python3
"""Validate all 22 geeked-dentist `.pipe` shots & render labeled QA contact sheets.

Steps:
1. Run `./tools/bin/bob eval --json` on every `S01.pipe`..`S22.pipe` (reporting errors/warnings).
2. Render mid-action keyframe PNGs for all 22 shots in parallel (`360x640`, `spp=12`).
3. Render 3-frame motion strips (start/mid/end) for hero camera-shift shots (`S01`, `S08`, `S13`, `S19`).
4. Stitch labeled JPEG contact sheets into `episodes/geeked-dentist/qa/`:
   - `sheet_act1_2.jpg` (S01..S10)
   - `sheet_act3_5.jpg` (S11..S22)
   - `sheet_camera_motion.jpg` (S01, S08, S13, S19 start/mid/end triplets)
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any

from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = Path(__file__).resolve().parents[1]
BOB_BIN = REPO_ROOT / "tools" / "bin" / "bob"
EPISODE_DIR = REPO_ROOT / "episodes" / "geeked-dentist"
SHOTS_DIR = EPISODE_DIR / "bob_shots"
QA_DIR = EPISODE_DIR / "qa"
STORYBOARD_PATH = EPISODE_DIR / "direction" / "storyboard.json"

HERO_MOTION_SHOTS = ["S01", "S08", "S13", "S17", "S19"]


def _load_font(size: int = 20) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for p in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    ):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def _eval_shot(pipe_path: Path) -> dict[str, Any]:
    proc = subprocess.run(
        [str(BOB_BIN), "eval", "--json", str(pipe_path)],
        cwd=str(REPO_ROOT),
        capture_output=True,
        text=True,
        timeout=120,
    )
    out = proc.stdout.strip()
    err = proc.stderr.strip()
    warnings: list[str] = []
    parts_count = 0
    non_wt = 0
    parsed = None
    if out:
        try:
            parsed = json.loads(out)
            warnings = list(parsed.get("warnings") or [])
            parts = parsed.get("parts") or {}
            parts_count = len(parts)
            items = parts.items() if isinstance(parts, dict) else ((str(p.get("name", "")), p) for p in parts if isinstance(p, dict))
            for name, pt in items:
                if not pt.get("watertight", True):
                    # Intentional single-sided UV decal planes/mats/quads
                    if any(tok in name for tok in ("_img", "_pic", "_decal", "_banner", "_marquee", "_label", "_bill")):
                        continue
                    non_wt += 1
        except json.JSONDecodeError:
            pass
    return {
        "shot": pipe_path.stem,
        "rc": proc.returncode,
        "parts": parts_count,
        "non_wt_solid": non_wt,
        "warnings": warnings,
        "stderr": err,
        "ok": proc.returncode == 0 and len(warnings) == 0,
    }


def _rewrite_for_qa(src: str, size: tuple[int, int], spp: int, bounces: int, frames: int = 1, t_fixed: float | None = None) -> str:
    w, h = size
    new_render = f'render(size=({w},{h}), spp={spp}, bounces={bounces}, frames={frames}, fps=24, denoise=true, tonemap="agx", bloom=0.22, ground=false)'
    if t_fixed is None:
        return re.sub(r"^render\(.*\)$", new_render, src, count=1, flags=re.M)
    lines = []
    for line in src.splitlines():
        if line.startswith("render("):
            lines.append(new_render)
            continue
        if line.strip().startswith("#"):
            lines.append(line)
            continue
        # Replace standalone `t` ONLY in unquoted segments so paths/strings stay untouched
        segs = line.split('"')
        for i in range(0, len(segs), 2):
            segs[i] = re.sub(r"(?<![A-Za-z0-9_])t(?![A-Za-z0-9_])", f"({t_fixed:.4f})", segs[i])
        lines.append('"'.join(segs))
    return "\n".join(lines) + "\n"


def _render_job(args: tuple[str, str, int, int, int, float | None, str]) -> tuple[str, int, str]:
    label, pipe_path_s, w, h, spp, t_fixed, out_png_s = args
    pipe_path = Path(pipe_path_s)
    out_png = Path(out_png_s)
    src = pipe_path.read_text(encoding="utf-8")
    qa_src = _rewrite_for_qa(src, (w, h), spp=spp, bounces=4, frames=1, t_fixed=t_fixed)
    with tempfile.NamedTemporaryFile("w", suffix=".pipe", dir=str(REPO_ROOT / ".qa_tmp"), delete=False) as tf:
        tf.write(qa_src)
        tmp_pipe = Path(tf.name)
    try:
        t0 = time.time()
        proc = subprocess.run(
            [str(BOB_BIN), "eval", "-q", "--render", str(out_png), str(tmp_pipe)],
            cwd=str(REPO_ROOT),
            capture_output=True,
            text=True,
            timeout=180,
        )
        dt = time.time() - t0
        if proc.returncode != 0 or not out_png.exists():
            return label, proc.returncode, proc.stderr.strip() or f"Missing output ({dt:.1f}s)"
        return label, 0, f"{dt:.1f}s"
    finally:
        tmp_pipe.unlink(missing_ok=True)


def _make_sheet(
    items: list[tuple[str, Path, str]],
    out_path: Path,
    cols: int,
    title: str,
    tile_w: int = 360,
    tile_h: int = 640,
) -> None:
    font_title = _load_font(28)
    font_lbl = _load_font(20)
    font_sub = _load_font(15)
    pad = 16
    hdr_h = 56
    lbl_h = 46
    rows = (len(items) + cols - 1) // cols
    sheet_w = cols * tile_w + (cols + 1) * pad
    sheet_h = hdr_h + rows * (tile_h + lbl_h) + (rows + 1) * pad

    canvas = Image.new("RGB", (sheet_w, sheet_h), (18, 20, 28))
    draw = ImageDraw.Draw(canvas)
    draw.text((pad, 14), title, fill=(245, 247, 252), font=font_title)

    for idx, (label, img_path, sub) in enumerate(items):
        r = idx // cols
        c = idx % cols
        x = pad + c * (tile_w + pad)
        y = hdr_h + pad + r * (tile_h + lbl_h + pad)
        if img_path.exists():
            im = Image.open(img_path).convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
            canvas.paste(im, (x, y))
        else:
            draw.rectangle([x, y, x + tile_w, y + tile_h], fill=(60, 20, 25))
            draw.text((x + 20, y + tile_h // 2), f"MISSING {label}", fill=(255, 180, 180), font=font_lbl)
        # Caption-safe zone line at top edge of burned caption band (72% from top)
        safe_y = y + int(tile_h * 0.72)
        draw.line([(x, safe_y), (x + tile_w, safe_y)], fill=(255, 224, 51), width=1)
        draw.rectangle([x, y + tile_h, x + tile_w, y + tile_h + lbl_h], fill=(28, 32, 44))
        draw.text((x + 8, y + tile_h + 4), label, fill=(255, 224, 80), font=font_lbl)
        if sub:
            draw.text((x + 8, y + tile_h + 26), sub[:44], fill=(195, 205, 220), font=font_sub)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path, quality=92)
    print(f"Saved contact sheet: {out_path.relative_to(REPO_ROOT)} ({sheet_w}x{sheet_h})")


def main() -> int:
    parser = argparse.ArgumentParser(description="Evaluate & render QA contact sheets for geeked-dentist")
    parser.add_argument("--size", type=str, default="360x640", help="QA render size WxH (default 360x640)")
    parser.add_argument("--spp", type=int, default=12, help="QA samples per pixel (default 12)")
    parser.add_argument("--workers", type=int, default=min(4, os.cpu_count() or 2), help="Parallel workers")
    parser.add_argument("--eval-only", action="store_true", help="Only run bob eval validation")
    args = parser.parse_args()

    w, h = map(int, args.size.lower().split("x"))
    sb = json.load(open(STORYBOARD_PATH, "r", encoding="utf-8"))
    shot_map = {s["id"]: s for s in sb["shots"]}
    pipe_files = sorted(SHOTS_DIR.glob("S*.pipe"))
    if len(pipe_files) != 22:
        print(f"WARNING: expected 22 .pipe files in {SHOTS_DIR}, found {len(pipe_files)}", file=sys.stderr)

    print(f"=== STEP 1: Evaluating {len(pipe_files)} .pipe files ===")
    eval_errors = 0
    eval_warnings = 0
    eval_non_wt = 0
    for pf in pipe_files:
        res = _eval_shot(pf)
        status = "OK" if res["rc"] == 0 else "FAIL"
        print(f"  {res['shot']}: {status} parts={res['parts']} non_wt_solid={res['non_wt_solid']} warns={len(res['warnings'])}")
        if res["rc"] != 0:
            eval_errors += 1
            print(f"    ERR: {res['stderr'][:280]}")
        if res["warnings"]:
            eval_warnings += len(res["warnings"])
            for wn in res["warnings"][:5]:
                print(f"    WARN: {wn}")
        eval_non_wt += res["non_wt_solid"]

    print(f"EVAL SUMMARY: {len(pipe_files)} shots, errors={eval_errors}, warnings={eval_warnings}, non_wt_solid={eval_non_wt}")
    if args.eval_only or eval_errors > 0:
        return 1 if eval_errors > 0 else 0

    QA_DIR.mkdir(parents=True, exist_ok=True)
    tmp_dir = REPO_ROOT / ".qa_tmp"
    tmp_dir.mkdir(parents=True, exist_ok=True)
    frames_dir = QA_DIR / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    jobs: list[tuple[str, str, int, int, int, float | None, str]] = []
    # Mid-action frame for all 22 shots (use 0.55 * duration or key dramatic moment)
    mid_overrides = {
        "S01": 1.2, "S03": 1.85, "S08": 2.4, "S09": 1.4, "S10": 2.0,
        "S11": 1.1, "S15": 1.6, "S16": 2.4, "S17": 0.45, "S19": 2.9, "S20": 3.4, "S21": 3.6,
    }
    for pf in pipe_files:
        sid = pf.stem
        dur = float(shot_map[sid]["durationSec"])
        t_mid = mid_overrides.get(sid, round(dur * 0.5, 2))
        jobs.append((sid, str(pf), w, h, args.spp, t_mid, str(frames_dir / f"{sid}_mid.png")))

    # 3-frame motion strips for hero camera-shift shots (incl. S17 all 3 veneer cuts & S19 visor hold)
    custom_motion: dict[str, list[tuple[str, float]]] = {
        "S17": [("grandma", 0.45), ("dog", 1.50), ("pigeon", 2.50)],
        "S19": [("back", 0.05), ("visor", 1.20), ("reveal", 3.20)],
    }
    motion_times: dict[str, list[tuple[str, float]]] = {}
    for sid in HERO_MOTION_SHOTS:
        dur = float(shot_map[sid]["durationSec"])
        pts = custom_motion.get(sid, [("start", 0.05), ("mid", round(dur * 0.5, 2)), ("end", round(max(0.1, dur - 0.12), 2))])
        motion_times[sid] = pts
        pf = SHOTS_DIR / f"{sid}.pipe"
        for tag, tv in pts:
            jobs.append((f"{sid}_{tag}", str(pf), w, h, args.spp, tv, str(frames_dir / f"{sid}_{tag}.png")))

    print(f"=== STEP 2: Rendering {len(jobs)} QA PNGs ({w}x{h}, spp={args.spp}, workers={args.workers}) ===")
    t_start = time.time()
    render_errors = 0
    with concurrent.futures.ProcessPoolExecutor(max_workers=args.workers) as pool:
        for label, rc, msg in pool.map(_render_job, jobs):
            if rc != 0:
                render_errors += 1
                print(f"  FAIL {label}: {msg}")
            else:
                print(f"  OK   {label} ({msg})")
    print(f"Rendered {len(jobs)} frames in {time.time() - t_start:.1f}s (errors={render_errors})")

    # Build 3 labeled contact sheets
    act1_2 = [
        (f"{sid} ({shot_map[sid]['set']})", frames_dir / f"{sid}_mid.png", shot_map[sid]["camera"]["cameraStyle"])
        for sid in [f"S{i:02d}" for i in range(1, 11)]
    ]
    act3_5 = [
        (f"{sid} ({shot_map[sid]['set']})", frames_dir / f"{sid}_mid.png", shot_map[sid]["camera"]["cameraStyle"])
        for sid in [f"S{i:02d}" for i in range(11, 23)]
    ]
    motion_items = []
    for sid in HERO_MOTION_SHOTS:
        for tag, tv in motion_times[sid]:
            motion_items.append((f"{sid} [{tag}] t={tv:.2f}s", frames_dir / f"{sid}_{tag}.png", shot_map[sid]["camera"]["cameraStyle"]))

    _make_sheet(act1_2, QA_DIR / "sheet_act1_2.jpg", cols=5, title="geeked-dentist QA — Acts 1-2 (S01..S10) | yellow line = caption top (72%)", tile_w=w, tile_h=h)
    _make_sheet(act3_5, QA_DIR / "sheet_act3_5.jpg", cols=4, title="geeked-dentist QA — Acts 3-5 (S11..S22) | yellow line = caption top (72%)", tile_w=w, tile_h=h)
    _make_sheet(motion_items, QA_DIR / "sheet_camera_motion.jpg", cols=3, title="geeked-dentist QA — Motion Strips (S01, S08, S13, S17, S19)", tile_w=w, tile_h=h)

    # Clean temp dir
    try:
        tmp_dir.rmdir()
    except OSError:
        pass
    return 1 if render_errors > 0 else 0


if __name__ == "__main__":
    raise SystemExit(main())
