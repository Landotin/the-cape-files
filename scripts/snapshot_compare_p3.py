#!/usr/bin/env python3
"""
Captures all 48 Chapter 3 shots (S70..S117 at 185s + local_mid) plus Ch1 & Ch2 sanity frames
via `npx hyperframes snapshot --at ...`, and builds side-by-side comparison sheets against p3_refs/.
"""
import sys
import re
import subprocess
import os
import pathlib
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCRATCH = pathlib.Path(os.environ.get("SCRATCH_DIR", ROOT / "scratch"))
REF_DIR = SCRATCH / "p3_refs"
OUT_DIR = SCRATCH / "p3_ours"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Parse exact shot IDs and local midpoints directly from manifest/ch03_university.js!
manifest_src = (ROOT / "episodes/doctor-doom/manifest/ch03_university.js").read_text(encoding="utf8")
shot_blocks = re.findall(
    r'id:\s*"(S\d+)"\s*,\s*start:\s*F\((\d+)\)\s*,\s*end:\s*F\((\d+)\)',
    manifest_src,
)
assert len(shot_blocks) == 48, f"Expected 48 Ch3 shots, found {len(shot_blocks)}"

SHOTS = []
for sid, f0_s, f1_s in shot_blocks:
    f0, f1 = int(f0_s), int(f1_s)
    local_t = (f0 + (f1 - f0) * 0.55) / 24.0
    if sid == "S74":
        local_t = f0 / 24.0 + 2.35  # After "reed richards" callout pops at +1.65s!
    elif sid == "S98":
        local_t = f0 / 24.0 + 1.05  # After lever snaps down at +0.60s & portal charges!
    elif sid == "S101":
        local_t = f0 / 24.0 + 2.40  # Right during translucent smoke detonation blast & recoil!
    elif sid == "S110":
        local_t = f0 / 24.0 + 6.40  # All 6 green checkmarks stamped across sheet!
    SHOTS.append((sid, 185.0 + local_t))

# Verify Ch1 + Ch2 Hand-FK Props (powerballs + cloak bundle!) & zero regression
SANITY = [
    ("CH1_S01", 2.00),
    ("CH2_S30_PWR", 78.60),    # Cynthia purple powerball in raised right hand!
    ("CH2_S49_BAG", 126.50),   # Werner cloak bundle gripped in left hand!
    ("CH2_S61_PWR", 159.00),   # Teen Victor green powerball in raised right hand!
]
ALL_POINTS = SANITY + SHOTS

if "--skip-snap" not in sys.argv:
    for old_f in OUT_DIR.glob("frame-*.png"):
        old_f.unlink()
    at_arg = ",".join(f"{t:.3f}" for _, t in ALL_POINTS)
    print(f"Snapshotting {len(ALL_POINTS)} frames across Ch1-Ch3...")
    subprocess.run(
        ["npx", "hyperframes", "snapshot", "episodes/doctor-doom", "--at", at_arg, "--out", str(OUT_DIR)],
        cwd=str(ROOT),
        check=True,
    )


def snap_sort_key(p):
    m_idx = re.search(r"frame-(\d+)", p.stem)
    if m_idx:
        return int(m_idx.group(1))
    m_t = re.search(r"(\d+(?:\.\d+)?)", p.stem)
    return float(m_t.group(1)) if m_t else 0.0


snaps = sorted(OUT_DIR.glob("frame-*.png"), key=snap_sort_key)
print(f"Found {len(snaps)} frame PNGs (using first {len(ALL_POINTS)})")
assert len(snaps) >= len(ALL_POINTS), f"Mismatch: {len(snaps)} PNGs < {len(ALL_POINTS)} timestamps"
snaps = snaps[:len(ALL_POINTS)]

sanity_pairs = [(sid, t, None, snaps[i]) for i, (sid, t) in enumerate(SANITY)]
ch3_pairs = []
for i, (sid, t) in enumerate(SHOTS):
    refs = list(REF_DIR.glob(f"{sid}_*.jpg"))
    ref_p = refs[0] if refs else None
    ch3_pairs.append((sid, t, ref_p, snaps[len(SANITY) + i]))


def build_pair_sheet(items, out_path):
    W, H = 480, 270
    rows = (len(items) + 1) // 2
    sheet = Image.new("RGB", (W * 4 + 24, (H + 28) * rows + 12), (16, 18, 24))
    draw = ImageDraw.Draw(sheet)
    for idx, (sid, t_sec, ref_p, our_p) in enumerate(items):
        r, c = idx // 2, idx % 2
        x0 = c * (W * 2 + 16) + 4
        y0 = r * (H + 28) + 28
        if ref_p and ref_p.exists():
            im_ref = Image.open(ref_p).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
            sheet.paste(im_ref, (x0, y0))
        if our_p and our_p.exists():
            im_our = Image.open(our_p).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
            sheet.paste(im_our, (x0 + W + 2, y0))
        draw.rectangle([x0, y0 - 24, x0 + W * 2 + 2, y0], fill=(30, 34, 46))
        draw.text((x0 + 8, y0 - 19), f"{sid} ORIG (ref)", fill=(255, 220, 120))
        draw.text((x0 + W + 10, y0 - 19), f"{sid} OURS (t={t_sec:.2f}s / loc={t_sec-185:.2f}s)", fill=(120, 255, 190))
    sheet.save(out_path, quality=90)
    print(f"Saved: {out_path}")


build_pair_sheet(ch3_pairs[0:16], SCRATCH / "p3_compare_1_S70_S85.jpg")
build_pair_sheet(ch3_pairs[16:32], SCRATCH / "p3_compare_2_S86_S101.jpg")
build_pair_sheet(ch3_pairs[32:48], SCRATCH / "p3_compare_3_S102_S117.jpg")
build_pair_sheet(sanity_pairs, SCRATCH / "p3_sanity_ch12.jpg")
