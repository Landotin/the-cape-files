#!/usr/bin/env python3
"""Render native 16:9 and 9:16 Pure Bob v1.3.3 BG + transparent FG plates and composite thumbnails."""
import argparse
import pathlib
import re
import subprocess

EP = pathlib.Path(__file__).resolve().parent.parent
THUMBS = EP / "bob_thumbs"
PLATES = THUMBS / "plates"
OUT = EP / "out"


def apply_vars(src: str, overrides: dict) -> str:
    out = src
    for k, v in overrides.items():
        pat = re.compile(rf"^({re.escape(k)}\s*=\s*).*$", re.MULTILINE)
        val = f'"{v}"' if isinstance(v, str) else str(v)
        if pat.search(out):
            out = pat.sub(rf"\g<1>{val}", out, count=1)
        else:
            out = f"{k} = {val}\n" + out
    return out


def run(cmd: list[str]):
    print(">>", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True)


def render_bob(pipe_path: pathlib.Path, out_png: pathlib.Path, overrides: dict):
    src = pipe_path.read_text(encoding="utf-8")
    tmp = PLATES / f"_tmp_{out_png.stem}.pipe"
    tmp.write_text(apply_vars(src, overrides), encoding="utf-8")
    run(["bob-gpu", "eval", "-q", "--gpu", "--render", str(out_png), str(tmp)])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--spp", type=int, default=64)
    ap.add_argument("--bounces", type=int, default=6)
    ap.add_argument("--only", choices=["all", "16x9", "9x16", "composite"], default="all")
    ap.add_argument("--skip-bob", action="store_true")
    ap.add_argument("--suffix", default="")
    args = ap.parse_args()

    PLATES.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)

    bg_pipe = THUMBS / "wakanda_feast_bg.pipe"
    fg_pipe = THUMBS / "wakanda_feast_fg.pipe"

    do_16 = args.only in ("all", "16x9", "composite")
    do_9 = args.only in ("all", "9x16", "composite")

    if not args.skip_bob and args.only != "composite":
        if do_16:
            render_bob(bg_pipe, PLATES / "bg_16x9.png", {"spp": args.spp, "bounces": args.bounces})
            render_bob(fg_pipe, PLATES / "fg_16x9.png", {"spp": args.spp, "bounces": args.bounces})
        if do_9:
            render_bob(
                bg_pipe,
                PLATES / "bg_9x16.png",
                {
                    "w": 1080, "h": 1920, "spp": args.spp, "bounces": args.bounces,
                    "cam_y": -4.95, "cam_z": 1.58, "look_z": 1.48, "fov": 44.0, "foc": 5.15,
                },
            )
            render_bob(
                fg_pipe,
                PLATES / "fg_9x16.png",
                {
                    "w": 1080, "h": 1920, "spp": args.spp, "bounces": args.bounces,
                    "cam_y": -4.95, "cam_z": 1.58, "look_z": 1.48, "fov": 44.0,
                    "fy": -2.20, "fz": 0.476, "fs": 0.50, "spread": 0.88,
                    "gx_mul": 0.64, "sh_r_mul": 1.08, "sh_l_mul": -1.21,
                },
            )

    suf = f"_{args.suffix}" if args.suffix else ""
    if do_16:
        run([
            "node", str(EP / "scripts" / "render_pure_bob_thumb.mjs"),
            "--bg", str(PLATES / "bg_16x9.png"),
            "--fg", str(PLATES / "fg_16x9.png"),
            "--cfg", str(THUMBS / "cfg_16x9.json"),
            "--out", str(OUT / f"thumbnail_thanos_yart_16x9{suf}.png"),
        ])
    if do_9:
        run([
            "node", str(EP / "scripts" / "render_pure_bob_thumb.mjs"),
            "--bg", str(PLATES / "bg_9x16.png"),
            "--fg", str(PLATES / "fg_9x16.png"),
            "--cfg", str(THUMBS / "cfg_9x16.json"),
            "--out", str(OUT / f"thumbnail_thanos_yart_9x16{suf}.png"),
        ])


if __name__ == "__main__":
    main()
