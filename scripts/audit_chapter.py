#!/usr/bin/env python3
"""
Universal Chapter Visual, Close-Up & Narration Pacing Auditor
for The Cape Files / southpark-3d-diorama.

Replaces one-off `snapshot_compare_pN.py` scripts!
  - Auto-parses any chapter manifest (`id: "S...", start: F(...), end: F(...)`)
  - Checks WhisperX narration pacing (avg WPM, fastest/slowest segments)
  - Captures ALL chapter shots + prior-chapter sanity frames in ONE `hyperframes snapshot` call
  - Builds labeled 16:9 side-by-side comparison contact sheets (`compare_1/2/3.jpg`, `sanity_prev.jpg`)
  - Auto-generates crisp zoomed Close-Up Verification Strips (`closeups_verify.jpg`) for hero props,
    masks, blueprints, banners, and wide harbor/castle staging!

Usage:
  python3 scripts/audit_chapter.py \
    --episode doctor-doom --chapter ch04_tibet_king --offset 324 \
    --refs /path/to/p4_refs --out-dir /path/to/scratch \
    --closeups S118,S128,S129,S131,S140,S145,S148,S149,S150,S152 \
    --sanity CH1_S01:2.0,CH2_S62_HARBOR:166.5,CH3_S115_HARBOR:321.5,CH3_S104_DEAN:262.54
"""
import argparse
import json
import pathlib
import re
import subprocess
import sys
from PIL import Image, ImageDraw

# Optional default reference mapping for doctor-doom ch04 when --ref-map not provided
DEFAULT_CH04_REFS = {
    "S118": "ref_270.5s.jpg", "S119": "ref_273s.jpg", "S120": "ref_275.5s.jpg", "S121": "ref_278s.jpg",
    "S122": "ref_280.5s.jpg", "S123": "ref_283s.jpg", "S124": "ref_285.5s.jpg", "S125": "ref_288s.jpg",
    "S126": "ref_290.5s.jpg", "S128": "ref_293s.jpg", "S129": "ref_298s.jpg", "S130": "ref_300.5s.jpg",
    "S131": "ref_303s.jpg", "S132": "ref_305.5s.jpg", "S133": "ref_308s.jpg", "S134": "ref_310.5s.jpg",
    "S135": "ref_313s.jpg", "S137": "ref_318s.jpg", "S138": "ref_323s.jpg", "S139": "ref_325.5s.jpg",
    "S140": "ref_328s.jpg", "S141": "ref_333s.jpg", "S142": "ref_330.5s.jpg", "S143": "ref_335.5s.jpg",
    "S144": "ref_338s.jpg", "S145": "ref_340.5s.jpg", "S147": "ref_345.5s.jpg", "S148": "ref_350.5s.jpg",
    "S149": "ref_353s.jpg", "S150": "ref_355.5s.jpg", "S151": "ref_358s.jpg", "S152": "ref_360.5s.jpg",
    "S153": "ref_363s.jpg", "S156": "ref_370.5s.jpg", "S157": "ref_375.5s.jpg", "S158": "ref_378s.jpg",
}

# Shot-specific peak timestamps (relative to shot start in seconds) for animated/swap beats
PEAK_OFFSETS = {
    "S121": 1.85,
    "S129": 0.45,  # Captures tight blueprint start before camera tilts down to molten mask!
    "S132": 1.35,
    "S136": 1.25,
    "S143": 1.80,
    "S148": 1.85,
    "S159": 1.85,
}


def snap_sort_key(p: pathlib.Path):
    m_idx = re.search(r"frame-(\d+)", p.stem)
    if m_idx:
        return int(m_idx.group(1))
    m_t = re.search(r"(\d+(?:\.\d+)?)", p.stem)
    return float(m_t.group(1)) if m_t else 0.0


def audit_whisperx(narration_json: pathlib.Path):
    if not narration_json.exists():
        return
    data = json.loads(narration_json.read_text(encoding="utf8"))
    words = []
    segs = data.get("segments", [])
    seg_wpms = []
    for seg in segs:
        ws = [w for w in seg.get("words", []) if isinstance(w.get("start"), (int, float)) and isinstance(w.get("end"), (int, float))]
        words.extend(ws)
        if len(ws) >= 5:
            d = ws[-1]["end"] - ws[0]["start"]
            if d > 0:
                seg_wpms.append((len(ws) / (d / 60.0), seg.get("text", "").strip()[:56]))
    if words:
        span = words[-1]["end"] - words[0]["start"]
        avg_wpm = len(words) / (span / 60.0) if span > 0 else 0
        print(f"[pacing] {narration_json.name}: {len(words)} words across {span:.1f}s ({avg_wpm:.1f} WPM avg)")
        if seg_wpms:
            seg_wpms.sort(reverse=True)
            print(f"[pacing]   Fastest chunk: {seg_wpms[0][0]:.0f} WPM — \"{seg_wpms[0][1]}\"")
            print(f"[pacing]   Slowest chunk: {seg_wpms[-1][0]:.0f} WPM — \"{seg_wpms[-1][1]}\"")


def build_pair_sheet(items, out_path: pathlib.Path, offset: float):
    w, h = 480, 270
    rows = (len(items) + 1) // 2
    sheet = Image.new("RGB", (w * 4 + 24, (h + 28) * rows + 12), (16, 18, 24))
    draw = ImageDraw.Draw(sheet)
    for idx, (sid, t_sec, ref_p, our_p) in enumerate(items):
        r, c = idx // 2, idx % 2
        x0 = c * (w * 2 + 16) + 4
        y0 = r * (h + 28) + 28
        if ref_p and ref_p.exists():
            im_ref = Image.open(ref_p).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)
            sheet.paste(im_ref, (x0, y0))
        else:
            draw.rectangle([x0, y0, x0 + w, y0 + h], fill=(24, 26, 36))
            draw.text((x0 + 18, y0 + 120), "(no reference image)", fill=(130, 140, 165))
        if our_p and our_p.exists():
            im_our = Image.open(our_p).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)
            sheet.paste(im_our, (x0 + w + 2, y0))
        draw.rectangle([x0, y0 - 24, x0 + w * 2 + 2, y0], fill=(30, 34, 46))
        draw.text((x0 + 8, y0 - 19), f"{sid} ORIG (ref)", fill=(255, 220, 120))
        loc_str = f" / loc={t_sec - offset:.2f}s" if t_sec >= offset else ""
        draw.text((x0 + w + 10, y0 - 19), f"{sid} OURS (t={t_sec:.2f}s{loc_str})", fill=(120, 255, 190))
    sheet.save(out_path, quality=92)
    print(f"Saved: {out_path}")


def build_closeup_sheet(items, out_path: pathlib.Path, offset: float):
    """High-resolution 2-column close-up sheet (800x450 per frame) so props, masks & blueprints read crisply!"""
    if not items:
        return
    w, h = 800, 450
    cols = 2
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new("RGB", (w * cols + 24, (h + 32) * rows + 12), (14, 16, 22))
    draw = ImageDraw.Draw(sheet)
    for idx, (sid, t_sec, _ref_p, our_p) in enumerate(items):
        r, c = idx // cols, idx % cols
        x0 = c * (w + 12) + 6
        y0 = r * (h + 32) + 32
        if our_p and our_p.exists():
            im = Image.open(our_p).convert("RGB").resize((w, h), Image.Resampling.LANCZOS)
            sheet.paste(im, (x0, y0))
        draw.rectangle([x0, y0 - 28, x0 + w, y0], fill=(28, 34, 48))
        draw.text((x0 + 10, y0 - 22), f"CLOSE-UP VERIFY :: {sid}  (t={t_sec:.2f}s / loc={t_sec - offset:.2f}s)", fill=(130, 255, 200))
    sheet.save(out_path, quality=93)
    print(f"Saved: {out_path}")


def main():
    p = argparse.ArgumentParser(description="Universal chapter visual, close-up & WPM pacing auditor")
    p.add_argument("--episode", required=True, help="Episode slug under episodes/")
    p.add_argument("--chapter", required=True, help="Chapter manifest stem (e.g. ch04_tibet_king)")
    p.add_argument("--offset", type=float, default=0.0, help="Chapter start offset in root timeline (seconds)")
    p.add_argument("--root", default=".", help="Workspace root directory")
    p.add_argument("--refs", default="", help="Optional directory containing ref_*.jpg stills")
    p.add_argument("--ref-map", default="", help="Optional JSON mapping shot id -> ref filename")
    p.add_argument("--out-dir", default="", help="Output directory for contact sheets (default: scratch/audit_<chapter>)")
    p.add_argument("--prefix", default="", help="Filename prefix for sheets (e.g. p4)")
    p.add_argument("--closeups", default="", help="Comma-separated shot IDs for high-res close-up verification sheet")
    p.add_argument("--sanity", default="CH1_S01:2.0,CH2_S62_HARBOR:166.5,CH3_S104_DEAN:262.54,CH3_S115_HARBOR:321.5",
                   help="Comma-separated label:seconds sanity points across earlier chapters")
    p.add_argument("--skip-snap", action="store_true", help="Reuse existing frame-*.png snapshots")
    args = p.parse_args()

    root = pathlib.Path(args.root).resolve()
    ep_dir = root / "episodes" / args.episode
    manifest_path = ep_dir / "manifest" / f"{args.chapter}.js"
    if not manifest_path.exists():
        print(f"ERROR: Manifest not found: {manifest_path}", file=sys.stderr)
        sys.exit(1)

    m_phase = re.search(r"ch0*(\d+)", args.chapter)
    if m_phase:
        audit_whisperx(ep_dir / "manifest" / f"narration_p{m_phase.group(1)}.json")

    manifest_src = manifest_path.read_text(encoding="utf8")
    shot_blocks = re.findall(
        r'id:\s*"(S\d+)"\s*,\s*start:\s*F\((\d+)\)\s*,\s*end:\s*F\((\d+)\)',
        manifest_src,
    )
    if not shot_blocks:
        print(f"ERROR: No shots matched in {manifest_path}", file=sys.stderr)
        sys.exit(1)
    print(f"[manifest] Found {len(shot_blocks)} shots in {manifest_path.name}")

    ref_dir = pathlib.Path(args.refs) if args.refs else None
    ref_map = {}
    if args.ref_map:
        ref_map = json.loads(pathlib.Path(args.ref_map).read_text(encoding="utf8"))
    elif args.chapter.startswith("ch04") and args.episode == "doctor-doom":
        ref_map = DEFAULT_CH04_REFS

    out_root = pathlib.Path(args.out_dir) if args.out_dir else (root / "scratch" / f"audit_{args.chapter}")
    out_root.mkdir(parents=True, exist_ok=True)
    snap_dir = out_root / f"{args.prefix or args.chapter}_ours"
    snap_dir.mkdir(parents=True, exist_ok=True)
    prefix = f"{args.prefix}_" if args.prefix else f"{args.chapter}_"

    shots = []
    for sid, f0_s, f1_s in shot_blocks:
        f0, f1 = int(f0_s), int(f1_s)
        if sid in PEAK_OFFSETS:
            local_t = f0 / 24.0 + PEAK_OFFSETS[sid]
        else:
            local_t = (f0 + (f1 - f0) * 0.55) / 24.0
        shots.append((sid, args.offset + local_t))

    sanity = []
    if args.sanity.strip():
        for tok in args.sanity.split(","):
            if ":" in tok:
                lbl, ts = tok.split(":", 1)
                sanity.append((lbl.strip(), float(ts)))

    all_points = sanity + shots
    if not args.skip_snap:
        for old_f in snap_dir.glob("frame-*.png"):
            old_f.unlink()
        at_arg = ",".join(f"{t:.3f}" for _, t in all_points)
        print(f"[snapshot] Capturing {len(all_points)} frames across {args.episode}...")
        subprocess.run(
            ["npx", "hyperframes", "snapshot", str(ep_dir), "--at", at_arg, "--out", str(snap_dir)],
            cwd=str(root),
            check=True,
        )

    snaps = sorted(snap_dir.glob("frame-*.png"), key=snap_sort_key)
    assert len(snaps) >= len(all_points), f"Mismatch: {len(snaps)} PNGs < {len(all_points)} timestamps"
    snaps = snaps[:len(all_points)]

    sanity_pairs = [(sid, t, None, snaps[i]) for i, (sid, t) in enumerate(sanity)]
    ch_pairs = []
    by_id = {}
    for i, (sid, t) in enumerate(shots):
        ref_name = ref_map.get(sid)
        ref_p = (ref_dir / ref_name) if (ref_dir and ref_name) else None
        item = (sid, t, ref_p, snaps[len(sanity) + i])
        ch_pairs.append(item)
        by_id[sid] = item

    # Write 14-shot comparison sheets
    chunk = 14
    for s_idx in range(0, len(ch_pairs), chunk):
        part = s_idx // chunk + 1
        build_pair_sheet(ch_pairs[s_idx:s_idx + chunk], out_root / f"{prefix}compare_{part}.jpg", args.offset)

    if sanity_pairs:
        build_pair_sheet(sanity_pairs, out_root / f"{prefix}sanity_prev.jpg", args.offset)

    if args.closeups.strip():
        wanted = [s.strip() for s in args.closeups.split(",") if s.strip() in by_id]
        build_closeup_sheet([by_id[s] for s in wanted], out_root / f"{prefix}closeups_verify.jpg", args.offset)


if __name__ == "__main__":
    main()
