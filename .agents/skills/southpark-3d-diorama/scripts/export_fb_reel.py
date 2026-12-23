#!/usr/bin/env python3
"""
1-Command Facebook Reels (9:16, 1080x1920) Exporter for The Cape Files.
Wraps any 16:9 rendered chapter MP4 into a vertical FB Reel with:
  - Subtle dark blurred motion backdrop
  - Bold top Part badge + Hook headline banner (FB safe zone)
  - Crisp 16:9 cinema diorama frame with thin accent trim
  - Word-by-word active-highlighted WhisperX captions (above FB bottom UI)

Example:
  python3 scripts/export_fb_reel.py \
    --input episodes/doctor-doom/out/phase1_vertical_slice.mp4 \
    --whisper episodes/doctor-doom/manifest/narration_p1.json \
    --part "PART 1" \
    --hook "HE HAD THE POWER OF A GOD...\nWHY KEEP THE IRON MASK?" \
    --out episodes/doctor-doom/out/fb_reel_part1.mp4
"""
import argparse
import json
import pathlib
import subprocess
import tempfile
import textwrap
from PIL import Image, ImageDraw, ImageFont

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
]


def load_font(size):
    for p in FONT_CANDIDATES:
        if pathlib.Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def hex_to_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def hex_to_ass_bgr(h):
    r, g, b = hex_to_rgb(h)
    return f"&H00{b:02X}{g:02X}{r:02X}&"


def make_banner_png(out_png, series_label, part_label, hook_text, accent_hex="#38C172"):
    W, H = 1080, 1920
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    acc = hex_to_rgb(accent_hex)

    # Top pill badge (safely below FB top status/search bar: y=240)
    badge_font = load_font(30)
    badge_text = f"{series_label}  •  {part_label}".upper()
    bbox = draw.textbbox((0, 0), badge_text, font=badge_font)
    bw, bh = bbox[2] - bbox[0], bbox[3] - bbox[1]
    px, py = 30, 14
    bx0 = (W - (bw + px * 2)) // 2
    by0 = 248
    draw.rounded_rectangle(
        [bx0, by0, bx0 + bw + px * 2, by0 + bh + py * 2],
        radius=24,
        fill=(14, 18, 26, 215),
    )
    draw.text((bx0 + px, by0 + py - 2), badge_text, font=badge_font, fill=(245, 243, 236, 255))

    # Hook headline (y=335..565)
    hook_font = load_font(56)
    raw_lines = [ln.strip() for ln in hook_text.replace("\\n", "\n").splitlines() if ln.strip()]
    lines = []
    for ln in raw_lines:
        lines.extend(textwrap.wrap(ln, width=26))
    lines = lines[:3]

    y_cur = 342
    for ln in lines:
        lb = draw.textbbox((0, 0), ln, font=hook_font)
        lw, lh = lb[2] - lb[0], lb[3] - lb[1]
        tx = (W - lw) // 2
        # Soft dark drop shadow for instant mobile readability
        draw.text((tx + 4, y_cur + 5), ln, font=hook_font, fill=(0, 0, 0, 220))
        draw.text((tx, y_cur), ln, font=hook_font, fill=(250, 248, 242, 255))
        y_cur += lh + 20

    # Thin glowing cinema frame trim lines above & below 16:9 video (y=630..1238)
    draw.rectangle([0, 626, W, 630], fill=(*acc, 220))
    draw.rectangle([0, 1238, W, 1242], fill=(*acc, 220))

    img.save(out_png)


def fmt_ass_time(sec):
    sec = max(0.0, sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    cs = int(round((sec - int(sec)) * 100))
    if cs >= 100:
        cs = 99
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def build_whisper_ass(whisper_json, out_ass, highlight_hex="#FFE066", time_offset=0.0):
    data = json.loads(pathlib.Path(whisper_json).read_text(encoding="utf8"))
    words = []
    for seg in data.get("segments", []):
        for w in seg.get("words", []):
            txt = (w.get("word") or "").strip()
            if not txt:
                continue
            st = float(w.get("start", seg.get("start", 0.0))) - time_offset
            en = float(w.get("end", st + 0.25)) - time_offset
            if en <= 0:
                continue
            words.append({"word": txt, "start": max(0.0, st), "end": max(0.05, en)})

    # Group into tight single-line mobile caption chunks (<= 3 words & <= 22 chars) so height never jumps
    chunks = []
    cur = []
    cur_len = 0
    for w in words:
        wlen = len(w["word"])
        if cur and (len(cur) >= 3 or cur_len + 1 + wlen > 22):
            chunks.append(cur)
            cur = []
            cur_len = 0
        cur.append(w)
        cur_len += (1 if cur_len else 0) + wlen
        if w["word"][-1:] in ".!?,;:" and len(cur) >= 2:
            chunks.append(cur)
            cur = []
            cur_len = 0
    if cur:
        chunks.append(cur)

    hi_bgr = hex_to_ass_bgr(highlight_hex)
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: ReelCap,DejaVu Sans,60,&H00FFFFFF&,{hi_bgr},&H0012141A&,&H88000000&,-1,0,0,0,100,100,0,0,1,6,3,5,70,70,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    # Build flat non-overlapping event list locked to exact fixed screen coordinates \an5\pos(540,1360)
    raw_events = []
    for ch in chunks:
        for i, active_w in enumerate(ch):
            st = active_w["start"]
            en = ch[i + 1]["start"] if i + 1 < len(ch) else active_w["end"] + 0.06
            parts = []
            for j, w in enumerate(ch):
                safe = w["word"].replace("{", "(").replace("}", ")")
                if j == i:
                    parts.append(f"{{\\c{hi_bgr}}}{safe}{{\\c&H00FFFFFF&}}")
                else:
                    parts.append(safe)
            raw_events.append([st, en, "{\\an5\\pos(540,1360)}" + " ".join(parts)])

    # Strictly eliminate any timestamp overlap so libass never shifts/stacks lines vertically
    lines = [header]
    for idx, (st, en, text) in enumerate(raw_events):
        if idx + 1 < len(raw_events):
            next_st = raw_events[idx + 1][0]
            if en > next_st:
                en = next_st
        if en <= st + 0.02:
            en = st + 0.04
        lines.append(f"Dialogue: 0,{fmt_ass_time(st)},{fmt_ass_time(en)},ReelCap,,0,0,0,,{text}\n")

    pathlib.Path(out_ass).write_text("".join(lines), encoding="utf8")


def main():
    ap = argparse.ArgumentParser(description="Export a 16:9 chapter MP4 as a 9:16 Facebook Reel with hook banner + WhisperX captions.")
    ap.add_argument("--input", required=True, help="Input 16:9 MP4 path")
    ap.add_argument("--whisper", required=True, help="WhisperX JSON path for word-synced captions")
    ap.add_argument("--out", required=True, help="Output 9:16 MP4 path")
    ap.add_argument("--part", default="PART 1", help="Part badge label (e.g. 'PART 1')")
    ap.add_argument("--series", default="THE CAPE FILES", help="Series name in badge")
    ap.add_argument("--hook", required=True, help="Top hook headline (use \\n for manual line break)")
    ap.add_argument("--accent", default="#38C172", help="Accent hex color (default Doom emerald #38C172)")
    ap.add_argument("--highlight", default="#FFE066", help="Active caption word hex color")
    ap.add_argument("--start", type=float, default=None, help="Optional trim start in seconds")
    ap.add_argument("--duration", type=float, default=None, help="Optional trim duration in seconds")
    args = ap.parse_args()

    in_path = pathlib.Path(args.input).resolve()
    out_path = pathlib.Path(args.out).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="fb_reel_") as td:
        td_p = pathlib.Path(td)
        banner_png = td_p / "banner.png"
        ass_path = td_p / "captions.ass"

        make_banner_png(banner_png, args.series, args.part, args.hook, accent_hex=args.accent)
        build_whisper_ass(args.whisper, ass_path, highlight_hex=args.highlight, time_offset=args.start or 0.0)

        ass_escaped = str(ass_path).replace("\\", "/").replace(":", "\\:")
        fc = (
            "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,"
            "crop=1080:1920,boxblur=28:4,eq=brightness=-0.22:saturation=0.80[bg];"
            "[0:v]scale=1080:608:flags=lanczos[fg];"
            "[bg][fg]overlay=0:630[mid];"
            "[mid][1:v]overlay=0:0[with_banner];"
            f"[with_banner]ass='{ass_escaped}'[vout]"
        )

        cmd = ["ffmpeg", "-y", "-v", "warning"]
        if args.start is not None:
            cmd += ["-ss", f"{args.start:.3f}"]
        cmd += ["-i", str(in_path), "-i", str(banner_png)]
        if args.duration is not None:
            cmd += ["-t", f"{args.duration:.3f}"]
        cmd += [
            "-filter_complex", fc,
            "-map", "[vout]",
            "-map", "0:a:0?",
            "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart",
            str(out_path),
        ]
        print("Running FFmpeg FB Reel export...")
        subprocess.run(cmd, check=True)
        print(f"Exported FB Reel: {out_path} ({out_path.stat().st_size / (1024*1024):.1f} MB)")


if __name__ == "__main__":
    main()
