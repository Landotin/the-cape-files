"""Generate standalone pure Bob v1.3.1 `.pipe` scripts for all 27 shots (+ FG occlusion passes)."""
from __future__ import annotations

import argparse
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from bob_scene_lib import build_shot_pipe  # noqa: E402

MANIFEST = ROOT / "episodes" / "nightcrawler-plothole" / "direction" / "bob_shots.json"
OUT_DIR = ROOT / "episodes" / "nightcrawler-plothole" / "bob_shots"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--size", default="1080x1920", help="WxH, e.g. 1080x1920 or 720x1280 or 540x960")
    ap.add_argument("--spp", type=int, default=16)
    ap.add_argument("--bounces", type=int, default=4)
    ap.add_argument("--only", default="", help="Comma-separated shot IDs to emit")
    args = ap.parse_args()

    w, h = [int(x) for x in args.size.lower().split("x")]
    data = json.loads(MANIFEST.read_text())
    only = {s.strip() for s in args.only.split(",") if s.strip()}

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    count = 0
    for shot in data["shots"]:
        sid = shot["id"]
        if only and sid not in only:
            continue
        p = OUT_DIR / f"{sid}.pipe"
        p.write_text(build_shot_pipe(shot, size=(w, h), spp=args.spp, bounces=args.bounces, fps=data["fps"], fg_only=False))
        count += 1
        if shot.get("fgOcclusion"):
            p_fg = OUT_DIR / f"{sid}_fg.pipe"
            p_fg.write_text(build_shot_pipe(shot, size=(w, h), spp=args.spp, bounces=args.bounces, fps=data["fps"], fg_only=True))
            count += 1
    print(f"Generated {count} Bob v1.3.1 .pipe scripts in {OUT_DIR} ({w}x{h}, spp={args.spp}, bounces={args.bounces})")


if __name__ == "__main__":
    main()
