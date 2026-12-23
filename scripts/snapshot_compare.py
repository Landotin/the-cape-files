#!/usr/bin/env python3
"""
Captures all 26 Phase 1 shots via `npx hyperframes snapshot --at ...` and stitches
side-by-side comparison contact sheets (ORIGINAL 1080p | OUR CODE) for pixel-level QA.
"""
import os, subprocess, pathlib
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCRATCH = pathlib.Path(os.environ.get("SCRATCH_DIR", ROOT / "scratch"))
REF_DIR = SCRATCH / "p1_refs_1080"
OUT_DIR = SCRATCH / "p1_ours"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Midpoint times in OUR Phase 1 timeline (64.0s aligned to Gemini TTS Charon narration)
SHOTS = [
    ("S01", 1.80), ("S02", 4.15), ("S03", 5.50), ("S04", 6.75), ("S05", 8.85),
    ("S06", 11.20), ("S07", 14.40), ("S08", 16.75), ("S09", 17.80), ("S10", 19.05),
    ("S11", 20.80), ("S12", 23.10), ("S13", 26.80), ("S14", 31.20), ("S15", 34.08),
    ("S16", 36.25), ("S17", 39.10), ("S18", 43.80), ("S19", 48.20), ("S20", 50.10),
    ("S21", 52.85), ("S22", 54.90), ("S23", 56.60), ("S24", 58.65), ("S25", 60.00),
    ("S26", 63.10),
]

at_arg = ",".join(f"{t:.2f}" for _, t in SHOTS)
print(f"Snapshotting {len(SHOTS)} shots at: {at_arg}")
subprocess.run(
    ["npx", "hyperframes", "snapshot", "episodes/doctor-doom", "--at", at_arg, "--out", str(OUT_DIR)],
    cwd=str(ROOT),
    check=True,
)

# Find ONLY frame-XX-at-*.png files (exclude HyperFrames' contact-sheet-*.jpg!)
snaps = sorted(OUT_DIR.glob("frame-*.png"))
print(f"Found {len(snaps)} snapshot frame files:", [p.name for p in snaps[:5]])

# Build 2 high-resolution side-by-side comparison sheets (13 shots each: Left=REF, Right=OURS, 2 columns of pairs)
def build_pair_sheet(items, out_path):
    W, H = 480, 270
    # 2 pairs per row => 4 images wide (1920px wide!) x ceil(len/2) rows
    rows = (len(items) + 1) // 2
    sheet = Image.new("RGB", (W * 4 + 24, (H + 28) * rows + 12), (16, 18, 24))
    draw = ImageDraw.Draw(sheet)
    for idx, (sid, t_sec, ref_p, our_p) in enumerate(items):
        r = idx // 2
        c = idx % 2
        x0 = c * (W * 2 + 16) + 4
        y0 = r * (H + 28) + 28

        if ref_p.exists():
            im_ref = Image.open(ref_p).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
            sheet.paste(im_ref, (x0, y0))
        if our_p and our_p.exists():
            im_our = Image.open(our_p).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
            sheet.paste(im_our, (x0 + W + 2, y0))

        draw.rectangle([x0, y0 - 24, x0 + W * 2 + 2, y0], fill=(30, 34, 46))
        draw.text((x0 + 8, y0 - 19), f"{sid} ORIG (ref)", fill=(255, 220, 120))
        draw.text((x0 + W + 10, y0 - 19), f"{sid} OURS (t={t_sec:.2f}s)", fill=(120, 255, 190))

    sheet.save(out_path, quality=90)
    print(f"Saved comparison sheet: {out_path}")

# Match snapshots to SHOTS by order (HyperFrames names them sequentially or by timestamp)
def snap_sort_key(p):
    import re
    m = re.search(r"(\d+(?:\.\d+)?)", p.stem)
    return float(m.group(1)) if m else 0.0

snaps = sorted(snaps, key=snap_sort_key)
pairs = []
for i, (sid, t_sec) in enumerate(SHOTS):
    ref_p = REF_DIR / f"{sid}_mid.jpg"
    our_p = snaps[i] if i < len(snaps) else None
    pairs.append((sid, t_sec, ref_p, our_p))

build_pair_sheet(pairs[:13], SCRATCH / "compare_part1_S01_S13.jpg")
build_pair_sheet(pairs[13:], SCRATCH / "compare_part2_S14_S26.jpg")
