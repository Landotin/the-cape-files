"""Build 3-column action motion-strip contact sheets (start | mid | end per shot)
for perfectionist Neon retention critique."""
from __future__ import annotations

import argparse
import pathlib
from PIL import Image, ImageDraw, ImageFont


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--in-dir", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--shots-per-sheet", type=int, default=5)
    ap.add_argument("--tile-w", type=int, default=360)
    args = ap.parse_args()

    in_dir = pathlib.Path(args.in_dir)
    out_dir = pathlib.Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    by_shot: dict[str, list[pathlib.Path]] = {}
    for p in sorted(in_dir.glob("S*_k*.jpg")):
        sid = p.name.split("_k")[0]
        by_shot.setdefault(sid, []).append(p)

    shot_ids = sorted(by_shot.keys())
    tw = args.tile_w
    th = round(tw * 16 / 9)
    pad = 12
    lbl_h = 30

    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
    except Exception:
        font = ImageFont.load_default()

    sheets = []
    for si in range(0, len(shot_ids), args.shots_per_sheet):
        chunk = shot_ids[si : si + args.shots_per_sheet]
        cols = max(len(by_shot[s]) for s in chunk)
        sw = cols * tw + (cols + 1) * pad
        sh = len(chunk) * (th + lbl_h + pad) + pad
        canvas = Image.new("RGB", (sw, sh), (14, 16, 24))
        draw = ImageDraw.Draw(canvas)
        for ri, sid in enumerate(chunk):
            y0 = pad + ri * (th + lbl_h + pad)
            for ci, fp in enumerate(sorted(by_shot[sid])):
                x0 = pad + ci * (tw + pad)
                im = Image.open(fp).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
                canvas.paste(im, (x0, y0 + lbl_h))
                f_tag = fp.stem.split("_f")[-1]
                draw.text((x0 + 6, y0 + 5), f"{sid} k{ci} (f{f_tag})", fill=(255, 224, 102), font=font)
        out_fp = out_dir / f"motion_sheet_{si // args.shots_per_sheet + 1}.jpg"
        canvas.save(out_fp, quality=88)
        sheets.append(out_fp)
        print(f"Wrote {out_fp} ({sw}x{sh}) covering {chunk}")


if __name__ == "__main__":
    main()
