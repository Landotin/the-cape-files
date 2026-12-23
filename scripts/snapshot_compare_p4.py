#!/usr/bin/env python3
"""
Captures all 42 Chapter 4 shots (S118..S159 at 324s + local_mid/peak) plus Ch1-Ch3 sanity frames
via `npx hyperframes snapshot --at ...`, and builds side-by-side / labeled contact sheets in scratch/.
"""
import sys
import re
import subprocess
import os
import pathlib
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent
SCRATCH = pathlib.Path(os.environ.get("SCRATCH_DIR", ROOT / "scratch"))
REF_DIR = SCRATCH / "p4_refs"
OUT_DIR = SCRATCH / "p4_ours"
OUT_DIR.mkdir(parents=True, exist_ok=True)

manifest_src = (ROOT / "episodes/doctor-doom/manifest/ch04_tibet_king.js").read_text(encoding="utf8")
shot_blocks = re.findall(
    r'id:\s*"(S\d+)"\s*,\s*start:\s*F\((\d+)\)\s*,\s*end:\s*F\((\d+)\)',
    manifest_src,
)
assert len(shot_blocks) == 42, f"Expected 42 Ch4 shots, found {len(shot_blocks)}"

# Best matching reference still (from p4_refs/ref_*s.jpg) for side-by-side craft benchmarking
REF_MAP = {
    "S118": "ref_270.5s.jpg",
    "S119": "ref_273s.jpg",
    "S120": "ref_275.5s.jpg",
    "S121": "ref_278s.jpg",
    "S122": "ref_280.5s.jpg",
    "S123": "ref_283s.jpg",
    "S124": "ref_285.5s.jpg",
    "S125": "ref_288s.jpg",
    "S126": "ref_290.5s.jpg",
    "S128": "ref_293s.jpg",
    "S129": "ref_298s.jpg",
    "S130": "ref_300.5s.jpg",
    "S131": "ref_303s.jpg",
    "S132": "ref_305.5s.jpg",
    "S133": "ref_308s.jpg",
    "S134": "ref_310.5s.jpg",
    "S135": "ref_313s.jpg",
    "S137": "ref_318s.jpg",
    "S138": "ref_323s.jpg",
    "S139": "ref_325.5s.jpg",
    "S140": "ref_328s.jpg",
    "S141": "ref_333s.jpg",
    "S142": "ref_330.5s.jpg",
    "S143": "ref_335.5s.jpg",
    "S144": "ref_338s.jpg",
    "S145": "ref_340.5s.jpg",
    "S147": "ref_345.5s.jpg",
    "S148": "ref_350.5s.jpg",
    "S149": "ref_353s.jpg",
    "S150": "ref_355.5s.jpg",
    "S151": "ref_358s.jpg",
    "S152": "ref_360.5s.jpg",
    "S153": "ref_363s.jpg",
    "S156": "ref_370.5s.jpg",
    "S157": "ref_375.5s.jpg",
    "S158": "ref_378s.jpg",
}

SHOTS = []
for sid, f0_s, f1_s in shot_blocks:
    f0, f1 = int(f0_s), int(f1_s)
    local_t = (f0 + (f1 - f0) * 0.55) / 24.0
    if sid == "S121":
        local_t = f0 / 24.0 + 1.85  # After snow collapse lands
    elif sid == "S132":
        local_t = f0 / 24.0 + 1.35  # Blazing sear glow halo before peak flash washes screen!
    elif sid == "S136":
        local_t = f0 / 24.0 + 1.25  # "doctor doom" 2D callout fully popped!
    elif sid == "S143":
        local_t = f0 / 24.0 + 1.80  # Crowned Doom post-gold-snap!
    elif sid == "S148":
        local_t = f0 / 24.0 + 1.85  # After banner switches to "DOOMSTADT"!
    elif sid == "S159":
        local_t = f0 / 24.0 + 1.85  # Angry Doom clutching USA NEWS 4 newspaper!
    SHOTS.append((sid, 324.0 + local_t))

SANITY = [
    ("CH1_S01", 2.00),
    ("CH2_S30_PWR", 78.60),
    ("CH3_S104_DEAN", 262.54),
    ("CH3_S114_THRONE", 316.68),
]
ALL_POINTS = SANITY + SHOTS

if "--skip-snap" not in sys.argv:
    for old_f in OUT_DIR.glob("frame-*.png"):
        old_f.unlink()
    at_arg = ",".join(f"{t:.3f}" for _, t in ALL_POINTS)
    print(f"Snapshotting {len(ALL_POINTS)} frames across Ch1-Ch4...")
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
ch4_pairs = []
for i, (sid, t) in enumerate(SHOTS):
    ref_name = REF_MAP.get(sid)
    ref_p = (REF_DIR / ref_name) if ref_name else None
    ch4_pairs.append((sid, t, ref_p, snaps[len(SANITY) + i]))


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
        else:
            draw.rectangle([x0, y0, x0 + W, y0 + H], fill=(24, 26, 36))
            draw.text((x0 + 18, y0 + 120), "(bespoke transition / continuity shot)", fill=(130, 140, 165))
        if our_p and our_p.exists():
            im_our = Image.open(our_p).convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
            sheet.paste(im_our, (x0 + W + 2, y0))
        draw.rectangle([x0, y0 - 24, x0 + W * 2 + 2, y0], fill=(30, 34, 46))
        draw.text((x0 + 8, y0 - 19), f"{sid} ORIG (ref)", fill=(255, 220, 120))
        draw.text((x0 + W + 10, y0 - 19), f"{sid} OURS (t={t_sec:.2f}s / loc={t_sec-324:.2f}s)", fill=(120, 255, 190))
    sheet.save(out_path, quality=90)
    print(f"Saved: {out_path}")


build_pair_sheet(ch4_pairs[0:14], SCRATCH / "p4_compare_1.jpg")
build_pair_sheet(ch4_pairs[14:28], SCRATCH / "p4_compare_2.jpg")
build_pair_sheet(ch4_pairs[28:42], SCRATCH / "p4_compare_3.jpg")
build_pair_sheet(sanity_pairs, SCRATCH / "p4_sanity_prev.jpg")
