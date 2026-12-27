#!/usr/bin/env python3
"""
Kinetic Caption Overlay, Audio Mastering & Video Assembler for `episodes/geeked-dentist/`.

Features:
  - Accepts Bob v1.3.1 per-shot video outputs (`S01.y4m`..`S22.y4m`), PNG frame sequences
    (`S01_0000.png`.. or `S01/0000.png`..), OR keyframe stills in `--mode preview-reel`.
  - Renders bold rounded `@fried.gary`-style bottom-center kinetic captions via Pillow RGBA
    (thick black outline + drop shadow + white/yellow/red per-word pops + subtle bounce),
    streamed as a cropped transparent overlay strip straight into ffmpeg (zero libass quirks!).
  - Mixes `narration.wav` (front-and-center), `music.wav` (auto-ducked via sidechaincompress),
    and `sfx.wav` into a mastered -14 LUFS / -1.0 dBTP stereo AAC track.
  - Encodes H.264 `1080x1920`, `24fps` (`h264_nvenc` when `--gpu-encode` is supported, else
    `libx264 -crf 17 -pix_fmt yuv420p`).

Usage:
  python3 scripts/assemble_geeked_dentist.py \
    --frames-dir episodes/geeked-dentist/out/raw \
    --episode episodes/geeked-dentist \
    --out episodes/geeked-dentist/out/geeked-dentist.mp4 \
    --burn-captions --gpu-encode

  python3 scripts/assemble_geeked_dentist.py \
    --mode preview-reel \
    --frames-dir episodes/geeked-dentist/out/keyframes \
    --episode episodes/geeked-dentist \
    --out episodes/geeked-dentist/out/preview_reel.mp4 \
    --burn-captions
"""

from __future__ import annotations

import argparse
import json
import math
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
from typing import Any

from PIL import Image, ImageDraw, ImageFont

COLOR_MAP = {
    "white": (255, 255, 255, 255),
    "yellow": (255, 224, 51, 255),
    "red": (255, 42, 42, 255),
    "gold": (255, 214, 48, 255),
    "cyan": (96, 238, 255, 255),
    "green": (90, 255, 130, 255),
}

FONT_CANDIDATES = [
    "episodes/geeked-dentist/assets/fonts/Poppins-ExtraBold.ttf",
    "episodes/geeked-dentist/assets/fonts/Poppins-Bold.ttf",
    "episodes/geeked-dentist/assets/fonts/Fredoka-Bold.ttf",
    "episodes/geeked-dentist/assets/fonts/Nunito-Black.ttf",
    "/usr/share/fonts/truetype/google-fonts/Poppins-ExtraBold.ttf",
    "/usr/share/fonts/truetype/poppins/Poppins-ExtraBold.ttf",
    "/usr/share/fonts/truetype/poppins/Poppins-Bold.ttf",
    "/usr/local/share/fonts/Poppins-ExtraBold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
]


def find_font_path(explicit: pathlib.Path | None = None) -> str | None:
    if explicit and explicit.exists():
        return str(explicit)
    for cand in FONT_CANDIDATES:
        p = pathlib.Path(cand)
        if p.exists():
            return str(p)
    return None


def load_font(font_path: str | None, size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    if font_path:
        try:
            return ImageFont.truetype(font_path, size=size)
        except Exception:
            pass
    return ImageFont.load_default()


def has_nvenc() -> bool:
    try:
        out = subprocess.check_output(["ffmpeg", "-hide_banner", "-encoders"], text=True, stderr=subprocess.DEVNULL)
        return "h264_nvenc" in out
    except Exception:
        return False


def probe_duration(path: pathlib.Path) -> float:
    try:
        out = subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
            text=True, stderr=subprocess.DEVNULL,
        ).strip()
        return float(out)
    except Exception:
        return 0.0


def load_storyboard(episode_dir: pathlib.Path) -> tuple[list[dict[str, Any]], float, int]:
    sb_path = episode_dir / "direction" / "storyboard.json"
    if not sb_path.exists():
        return [], 75.0, 24
    data = json.loads(sb_path.read_text(encoding="utf-8"))
    fps = int(round(float(data.get("fps", 24))))
    duration = float(data.get("duration", 75.0))
    shots: list[dict[str, Any]] = []
    cursor = 0.0
    for idx, sh in enumerate(data.get("shots", [])):
        sid = sh.get("id", f"S{idx+1:02d}")
        if "startFrame" in sh and "endFrame" in sh:
            s0 = float(sh["startFrame"]) / fps
            s1 = float(sh["endFrame"]) / fps
            dur = max(0.04, s1 - s0)
        elif "durationSec" in sh:
            dur = float(sh["durationSec"])
            s0, s1 = cursor, cursor + dur
        else:
            dur = 3.4
            s0, s1 = cursor, cursor + dur
        cursor = s1
        shots.append({"id": sid, "startSec": s0, "endSec": s1, "durationSec": dur})
    if shots:
        duration = max(duration, shots[-1]["endSec"])
    return shots, duration, fps


# ---------------------------------------------------------------------------
# Kinetic Caption Loader & Renderer (Pillow RGBA)
# ---------------------------------------------------------------------------

def load_caption_chunks(captions_path: pathlib.Path) -> list[dict[str, Any]]:
    if not captions_path.exists():
        return []
    raw = json.loads(captions_path.read_text(encoding="utf-8"))
    if isinstance(raw, dict):
        items = raw.get("chunks") or raw.get("cues") or raw.get("captions") or raw.get("items") or []
    elif isinstance(raw, list):
        items = raw
    else:
        items = []

    chunks: list[dict[str, Any]] = []
    for item in items:
        if not isinstance(item, dict):
            continue
        start = float(item.get("start", item.get("t0", item.get("startSec", 0.0))))
        end = float(item.get("end", item.get("t1", item.get("endSec", start + 1.0))))
        if end <= start:
            continue
        words_raw = item.get("words")
        words: list[dict[str, Any]] = []
        if isinstance(words_raw, list) and words_raw:
            for w in words_raw:
                if isinstance(w, str):
                    words.append({"text": w, "color": "white", "start": None, "end": None})
                elif isinstance(w, dict):
                    txt = str(w.get("text") or w.get("word") or "").strip()
                    if not txt:
                        continue
                    words.append({
                        "text": txt,
                        "color": str(w.get("color", "white")).lower().strip(),
                        "start": float(w["start"]) if w.get("start") is not None else None,
                        "end": float(w["end"]) if w.get("end") is not None else None,
                    })
        else:
            text = str(item.get("text", "")).strip()
            color = str(item.get("color", "white")).lower().strip()
            for tok in text.split():
                words.append({"text": tok, "color": color, "start": None, "end": None})
        if words:
            chunks.append({"start": start, "end": end, "words": words})

    chunks.sort(key=lambda c: c["start"])
    return chunks


def _draw_chunk_strip(
    chunk: dict[str, Any],
    strip_w: int,
    strip_h: int,
    font_path: str | None,
    base_font_size: int,
    scale_factor: float = 1.0,
    active_word_idx: int = -1,
) -> Image.Image:
    """Render one transparent RGBA caption strip with bold rounded outline + shadow."""
    img = Image.new("RGBA", (strip_w, strip_h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    is_single_word = len(chunk["words"]) == 1
    eff_base = int(round(base_font_size * 1.38)) if is_single_word else base_font_size
    font_size = max(20, int(round(eff_base * scale_factor)))
    font = load_font(font_path, font_size)
    stroke_w = max(3, int(round(font_size * 0.13)))
    shadow_dx = max(2, int(round(font_size * 0.06)))
    shadow_dy = max(3, int(round(font_size * 0.08)))
    max_line_w = int(strip_w * 0.90)

    space_bbox = draw.textbbox((0, 0), " ", font=font)
    space_w = max(8, space_bbox[2] - space_bbox[0])

    # Measure words and wrap cleanly into max 2 lines
    word_entries: list[tuple[int, str, tuple[int, int, int, int], int, int]] = []
    for idx, w in enumerate(chunk["words"]):
        txt = w["text"]
        color = COLOR_MAP.get(w["color"], COLOR_MAP["white"])
        bb = draw.textbbox((0, 0), txt, font=font, stroke_width=stroke_w)
        word_entries.append((idx, txt, color, bb[2] - bb[0], bb[3] - bb[1]))

    lines: list[list[tuple[int, str, tuple[int, int, int, int], int, int]]] = [[]]
    cur_w = 0
    for entry in word_entries:
        ww = entry[3]
        add_w = ww if not lines[-1] else space_w + ww
        if lines[-1] and cur_w + add_w > max_line_w:
            lines.append([entry])
            cur_w = ww
        else:
            lines[-1].append(entry)
            cur_w += add_w

    line_h = int(font_size * 1.28)
    total_h = line_h * len(lines)
    y_cursor = (strip_h - total_h) // 2

    def _word_layout(idx: int, txt: str, ww: int):
        if idx == active_word_idx:
            f_use = load_font(font_path, int(round(font_size * 1.07)))
            sw_use = max(3, int(round(stroke_w * 1.07)))
            bb_pop = draw.textbbox((0, 0), txt, font=f_use, stroke_width=sw_use)
            dx_pop = -((bb_pop[2] - bb_pop[0]) - ww) // 2
            dy_pop = -int(font_size * 0.04)
            return f_use, sw_use, dx_pop, dy_pop
        return font, stroke_w, 0, 0

    # Pass 1: crisp drop shadow across all words
    y_tmp = y_cursor
    for line in lines:
        lw = sum(e[3] for e in line) + space_w * max(0, len(line) - 1)
        x = (strip_w - lw) // 2
        for idx, txt, _col, ww, _wh in line:
            f_use, sw_use, dx_pop, dy_pop = _word_layout(idx, txt, ww)
            draw.text(
                (x + shadow_dx + dx_pop, y_tmp + shadow_dy + dy_pop),
                txt,
                font=f_use,
                fill=(0, 0, 0, 215),
                stroke_width=sw_use,
                stroke_fill=(0, 0, 0, 215),
            )
            x += ww + space_w
        y_tmp += line_h

    # Pass 2: vibrant outlined word fills
    y_tmp = y_cursor
    for line in lines:
        lw = sum(e[3] for e in line) + space_w * max(0, len(line) - 1)
        x = (strip_w - lw) // 2
        for idx, txt, col, ww, _wh in line:
            f_use, sw_use, dx_pop, dy_pop = _word_layout(idx, txt, ww)
            draw.text(
                (x + dx_pop, y_tmp + dy_pop),
                txt,
                font=f_use,
                fill=col,
                stroke_width=sw_use,
                stroke_fill=(0, 0, 0, 255),
            )
            x += ww + space_w
        y_tmp += line_h

    return img


def stream_caption_overlay_frames(
    proc_stdin,
    chunks: list[dict[str, Any]],
    total_frames: int,
    fps: int,
    strip_w: int,
    strip_h: int,
    font_path: str | None,
) -> None:
    """Streams raw RGBA caption strip frames straight into ffmpeg stdin (cached per state)."""
    base_font_size = max(30, int(round(strip_w * 0.062)))
    blank_bytes = bytes(strip_w * strip_h * 4)
    cache: dict[tuple[int, int, int], bytes] = {}
    c_idx = 0
    n_chunks = len(chunks)

    for frame_idx in range(total_frames):
        t = frame_idx / float(fps)
        while c_idx < n_chunks and chunks[c_idx]["end"] <= t:
            c_idx += 1
        if c_idx >= n_chunks or t < chunks[c_idx]["start"]:
            proc_stdin.write(blank_bytes)
            continue

        ch = chunks[c_idx]
        age_frames = int(round((t - ch["start"]) * fps))
        # Snappy pop-in bounce: 0.86 -> 1.08 -> 1.00
        if age_frames == 0:
            scale_q = 86
        elif age_frames == 1:
            scale_q = 108
        elif age_frames == 2:
            scale_q = 103
        else:
            scale_q = 100

        active_idx = -1
        for wi, w in enumerate(ch["words"]):
            ws, we = w.get("start"), w.get("end")
            if ws is not None and we is not None and ws <= t < we:
                active_idx = wi
                break

        key = (c_idx, scale_q, active_idx)
        data = cache.get(key)
        if data is None:
            img = _draw_chunk_strip(
                ch, strip_w, strip_h, font_path, base_font_size,
                scale_factor=scale_q / 100.0, active_word_idx=active_idx,
            )
            data = img.tobytes()
            if len(cache) > 96:
                cache.clear()
            cache[key] = data
        proc_stdin.write(data)

    proc_stdin.flush()
    proc_stdin.close()


# ---------------------------------------------------------------------------
# Frame / Shot Discovery & Base Video Assembly
# ---------------------------------------------------------------------------

def _natural_key(p: pathlib.Path):
    return [int(tok) if tok.isdigit() else tok.lower() for tok in re.split(r"(\d+)", p.name)]


def discover_shot_videos(frames_dir: pathlib.Path) -> list[pathlib.Path]:
    vids = sorted(
        [p for p in frames_dir.iterdir() if p.is_file() and p.suffix.lower() in (".y4m", ".mp4", ".mkv", ".mov")],
        key=_natural_key,
    )
    return vids


def discover_png_sequence(frames_dir: pathlib.Path) -> dict[str, list[pathlib.Path]]:
    groups: dict[str, list[pathlib.Path]] = {}
    for p in sorted(frames_dir.rglob("*.png"), key=_natural_key):
        m = re.match(r"^(S\d+)[_\-\.]", p.name, re.IGNORECASE)
        if m:
            sid = m.group(1).upper()
        elif re.match(r"^S\d+$", p.parent.name, re.IGNORECASE):
            sid = p.parent.name.upper()
        elif re.match(r"^(S\d+)\.png$", p.name, re.IGNORECASE):
            sid = re.match(r"^(S\d+)\.png$", p.name, re.IGNORECASE).group(1).upper()
        else:
            sid = "ALL"
        groups.setdefault(sid, []).append(p)
    return groups


def build_base_video(
    frames_dir: pathlib.Path,
    shots_meta: list[dict[str, Any]],
    width: int,
    height: int,
    fps: int,
    mode: str,
    tmp_dir: pathlib.Path,
) -> tuple[pathlib.Path, float]:
    base_mp4 = tmp_dir / "base_video.mp4"
    scale_vf = f"scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height},fps={fps},format=yuv420p"

    # Case 1: Preview reel from keyframe PNGs + gentle kinetic zoom
    if mode == "preview-reel":
        groups = discover_png_sequence(frames_dir)
        all_imgs: list[tuple[pathlib.Path, float, str]] = []
        meta_by_id = {m["id"].upper(): m["durationSec"] for m in shots_meta}

        if "ALL" in groups and len(groups) == 1:
            imgs = groups["ALL"]
            per_dur = (sum(meta_by_id.values()) or 75.0) / max(1, len(imgs))
            for im in imgs:
                all_imgs.append((im, per_dur, im.stem))
        else:
            for sid in sorted(groups.keys(), key=lambda s: _natural_key(pathlib.Path(s))):
                im = groups[sid][0]
                dur = meta_by_id.get(sid, 3.4)
                all_imgs.append((im, dur, sid))

        if not all_imgs:
            raise FileNotFoundError(f"No PNG keyframes found under {frames_dir}")

        seg_files: list[pathlib.Path] = []
        for idx, (im, dur, sid) in enumerate(all_imgs):
            seg_out = tmp_dir / f"seg_{idx:03d}_{sid}.mp4"
            n_frames = max(2, int(round(dur * fps)))
            # Gentle push-in or pull-out motion so preview feels alive!
            zoom_expr = f"1+0.07*on/{n_frames}" if idx % 2 == 0 else f"1.07-0.07*on/{n_frames}"
            vf = (
                f"scale={int(width*1.12)}:{int(height*1.12)}:force_original_aspect_ratio=increase,"
                f"crop={int(width*1.12)}:{int(height*1.12)},"
                f"zoompan=z='{zoom_expr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n_frames}:s={width}x{height}:fps={fps},"
                f"format=yuv420p"
            )
            subprocess.run(
                [
                    "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-loop", "1", "-i", str(im),
                    "-vf", vf, "-frames:v", str(n_frames),
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
                    str(seg_out),
                ],
                check=True,
            )
            seg_files.append(seg_out)

        concat_txt = tmp_dir / "concat.txt"
        concat_txt.write_text("\n".join(f"file '{p.as_posix()}'" for p in seg_files) + "\n", encoding="utf-8")
        subprocess.run(
            [
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-f", "concat", "-safe", "0", "-i", str(concat_txt),
                "-c", "copy", str(base_mp4),
            ],
            check=True,
        )
        return base_mp4, probe_duration(base_mp4)

    # Case 2: Bob per-shot videos (.y4m / .mp4 / .mkv / .mov)
    shot_vids = discover_shot_videos(frames_dir)
    if shot_vids:
        concat_list = tmp_dir / "concat_vids.txt"
        norm_segs: list[pathlib.Path] = []
        for idx, v in enumerate(shot_vids):
            norm = tmp_dir / f"vseg_{idx:03d}.mp4"
            subprocess.run(
                [
                    "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                    "-i", str(v), "-vf", scale_vf,
                    "-c:v", "libx264", "-preset", "ultrafast", "-crf", "14", "-pix_fmt", "yuv420p",
                    "-an", str(norm),
                ],
                check=True,
            )
            norm_segs.append(norm)
        concat_list.write_text("\n".join(f"file '{p.as_posix()}'" for p in norm_segs) + "\n", encoding="utf-8")
        subprocess.run(
            [
                "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                "-f", "concat", "-safe", "0", "-i", str(concat_list),
                "-c", "copy", str(base_mp4),
            ],
            check=True,
        )
        return base_mp4, probe_duration(base_mp4)

    # Case 3: PNG frame sequence
    groups = discover_png_sequence(frames_dir)
    ordered_pngs: list[pathlib.Path] = []
    for sid in sorted(groups.keys(), key=lambda s: _natural_key(pathlib.Path(s))):
        ordered_pngs.extend(sorted(groups[sid], key=_natural_key))
    if not ordered_pngs:
        raise FileNotFoundError(f"No .y4m/.mp4 videos or .png frames found under {frames_dir}")

    frame_dur = 1.0 / float(fps)
    concat_txt = tmp_dir / "frames.txt"
    lines = []
    for p in ordered_pngs:
        lines.append(f"file '{p.as_posix()}'")
        lines.append(f"duration {frame_dur:.6f}")
    lines.append(f"file '{ordered_pngs[-1].as_posix()}'")
    concat_txt.write_text("\n".join(lines) + "\n", encoding="utf-8")

    subprocess.run(
        [
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-f", "concat", "-safe", "0", "-i", str(concat_txt),
            "-vf", scale_vf, "-r", str(fps),
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p",
            str(base_mp4),
        ],
        check=True,
    )
    return base_mp4, probe_duration(base_mp4)


# ---------------------------------------------------------------------------
# Audio Mastering (Narration + Sidechain-Ducked Music + SFX -> -14 LUFS)
# ---------------------------------------------------------------------------

def mix_master_audio(
    audio_dir: pathlib.Path,
    duration: float,
    out_wav: pathlib.Path,
) -> pathlib.Path | None:
    narr = audio_dir / "narration.wav"
    music = audio_dir / "music.wav"
    sfx = audio_dir / "sfx.wav"

    has_narr = narr.exists()
    has_music = music.exists()
    has_sfx = sfx.exists()
    if not (has_narr or has_music or has_sfx):
        print(f"[assemble] WARNING: no audio stems found in {audio_dir}; outputting silent video.")
        return None

    inputs: list[str] = []
    fc_parts: list[str] = []
    mix_labels: list[str] = []
    idx = 0

    def add_in(path: pathlib.Path) -> int:
        nonlocal idx
        inputs.extend(["-i", str(path)])
        cur = idx
        idx += 1
        return cur

    i_narr = add_in(narr) if has_narr else None
    i_music = add_in(music) if has_music else None
    i_sfx = add_in(sfx) if has_sfx else None

    if i_narr is not None:
        fc_parts.append(
            f"[{i_narr}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"highpass=f=80,equalizer=f=3200:t=q:w=1.2:g=2.5,"
            f"acompressor=threshold=0.11:ratio=3.2:attack=8:release=140:makeup=1.7,"
            f"volume=1.18,apad,atrim=0:{duration:.3f},asplit=2[narr_mix][narr_sc]"
        )
        mix_labels.append("[narr_mix]")

    if i_music is not None:
        fc_parts.append(
            f"[{i_music}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"apad,atrim=0:{duration:.3f},volume={'0.44' if has_narr else '0.68'}[mus_raw]"
        )
        if i_narr is not None:
            fc_parts.append(
                "[mus_raw][narr_sc]sidechaincompress=threshold=0.035:ratio=5.2:attack=22:release=310:makeup=1.0[mus_duck]"
            )
            mix_labels.append("[mus_duck]")
        else:
            mix_labels.append("[mus_raw]")

    if i_sfx is not None:
        fc_parts.append(
            f"[{i_sfx}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"apad,atrim=0:{duration:.3f},volume=0.88[sfx_mix]"
        )
        mix_labels.append("[sfx_mix]")

    n_mix = len(mix_labels)
    fc_parts.append(
        f"{''.join(mix_labels)}amix=inputs={n_mix}:duration=first:dropout_transition=2:normalize=0,"
        f"loudnorm=I=-14:TP=-1.0:LRA=11,"
        f"alimiter=limit=0.87:attack=5:release=50:level=disabled,"
        f"afade=t=out:st={max(0.0, duration - 0.30):.3f}:d=0.30[aout]"
    )

    cmd = [
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        *inputs,
        "-filter_complex", ";".join(fc_parts),
        "-map", "[aout]",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
        str(out_wav),
    ]
    subprocess.run(cmd, check=True)
    return out_wav


# ---------------------------------------------------------------------------
# Final Encode with Optional Kinetic Caption Stream
# ---------------------------------------------------------------------------

def encode_final(
    base_mp4: pathlib.Path,
    master_wav: pathlib.Path | None,
    chunks: list[dict[str, Any]],
    out_mp4: pathlib.Path,
    width: int,
    height: int,
    fps: int,
    duration: float,
    burn_captions: bool,
    gpu_encode: bool,
    font_path: str | None,
) -> None:
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    use_nvenc = gpu_encode and has_nvenc()
    if gpu_encode and not use_nvenc:
        print("[assemble] h264_nvenc unavailable; falling back to libx264.")

    v_codec = (
        ["-c:v", "h264_nvenc", "-preset", "p5", "-cq", "18", "-b:v", "0", "-pix_fmt", "yuv420p"]
        if use_nvenc
        else ["-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p"]
    )

    cmd: list[str] = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(base_mp4)]
    strip_h = int(round(height * 0.16))
    strip_y = int(round(height * 0.72))  # 72%..88% vertical safe band: clear of faces & TikTok UI
    total_frames = max(1, int(round(duration * fps)))

    overlay_active = burn_captions and bool(chunks)
    if overlay_active:
        cmd.extend([
            "-f", "rawvideo", "-pix_fmt", "rgba",
            "-s", f"{width}x{strip_h}", "-r", str(fps), "-i", "-",
        ])
        cap_idx = 1
        audio_idx = 2 if master_wav else None
    else:
        cap_idx = None
        audio_idx = 1 if master_wav else None

    if master_wav:
        cmd.extend(["-i", str(master_wav)])

    if overlay_active:
        cmd.extend(["-filter_complex", f"[0:v][{cap_idx}:v]overlay=0:{strip_y}:shortest=1[vout]", "-map", "[vout]"])
    else:
        cmd.extend(["-map", "0:v"])

    if audio_idx is not None:
        cmd.extend(["-map", f"{audio_idx}:a", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest"])
    else:
        cmd.extend(["-an"])

    cmd.extend([*v_codec, "-movflags", "+faststart", str(out_mp4)])

    if overlay_active:
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        assert proc.stdin is not None
        try:
            stream_caption_overlay_frames(
                proc.stdin, chunks, total_frames, fps, width, strip_h, font_path
            )
        except BrokenPipeError:
            pass
        ret = proc.wait()
        if ret != 0:
            raise subprocess.CalledProcessError(ret, cmd)
    else:
        subprocess.run(cmd, check=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="Assemble geeked-dentist frames, audio, and kinetic captions.")
    parser.add_argument("--frames-dir", type=pathlib.Path, required=True, help="Directory with Bob .y4m/.mp4 or PNG frames")
    parser.add_argument("--episode", type=pathlib.Path, default=pathlib.Path("episodes/geeked-dentist"))
    parser.add_argument("--audio-dir", type=pathlib.Path, default=None, help="Defaults to <episode>/assets/audio")
    parser.add_argument("--captions", type=pathlib.Path, default=None, help="Defaults to <episode>/direction/captions.json")
    parser.add_argument("--font", type=pathlib.Path, default=None, help="Optional TTF/OTF font path")
    parser.add_argument("--out", type=pathlib.Path, required=True, help="Output MP4 path")
    parser.add_argument("--burn-captions", action="store_true", help="Burn bold rounded kinetic captions")
    parser.add_argument("--gpu-encode", action="store_true", help="Use h264_nvenc when available")
    parser.add_argument("--mode", choices=["full", "preview-reel"], default="full")
    parser.add_argument("--width", type=int, default=None)
    parser.add_argument("--height", type=int, default=None)
    parser.add_argument("--fps", type=int, default=None)
    args = parser.parse_args()

    shots_meta, sb_dur, sb_fps = load_storyboard(args.episode)
    width = args.width or (540 if args.mode == "preview-reel" else 1080)
    height = args.height or (960 if args.mode == "preview-reel" else 1920)
    fps = args.fps or sb_fps
    audio_dir = args.audio_dir or (args.episode / "assets" / "audio")
    captions_path = args.captions or (args.episode / "direction" / "captions.json")
    font_path = find_font_path(args.font)

    print(f"[assemble] mode={args.mode} | size={width}x{height}@{fps}fps | font={font_path or 'default'}")
    chunks = load_caption_chunks(captions_path) if args.burn_captions else []
    if args.burn_captions:
        print(f"[assemble] Loaded {len(chunks)} caption chunks from {captions_path}")

    with tempfile.TemporaryDirectory(prefix="geeked_asm_") as td:
        tmp_dir = pathlib.Path(td)
        base_mp4, vid_dur = build_base_video(args.frames_dir, shots_meta, width, height, fps, args.mode, tmp_dir)
        duration = vid_dur if vid_dur > 0.5 else sb_dur
        print(f"[assemble] Base video ready: {duration:.2f}s")

        master_wav = mix_master_audio(audio_dir, duration, tmp_dir / "master.wav")
        encode_final(
            base_mp4=base_mp4,
            master_wav=master_wav,
            chunks=chunks,
            out_mp4=args.out,
            width=width,
            height=height,
            fps=fps,
            duration=duration,
            burn_captions=args.burn_captions,
            gpu_encode=args.gpu_encode,
            font_path=font_path,
        )

    size_mb = args.out.stat().st_size / (1024 * 1024)
    print(f"[assemble] Done -> {args.out} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
