#!/usr/bin/env python3
"""
The Cape Files — Fast GPU Batch Reels Pipeline & Legacy Exporter (9:16, 1080x1920).

Workflow subcommands:
  digest          Compress chapter WhisperX JSONs into a tiny segment transcript (~1.5 KB/ch)
  preview         Generate HyperFrames Studio preview projects (no video encoding)
  preview-server  Start, list, or stop background HyperFrames Studio servers for a plan
  approve         Mark previewed reels as approved for GPU export
  render          Parallel FFmpeg (NVENC/CPU) export — hard-gated to approved reels only

Legacy single-clip usage remains supported:
  python3 scripts/export_fb_reel.py --input <mp4> --whisper <json> --hook "..." --out <mp4>
"""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
import hashlib
import html
import json
import math
import os
import pathlib
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import time
from typing import Any

from PIL import Image, ImageDraw, ImageFont

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
WORKSPACE_ROOT = pathlib.Path(os.path.abspath(__file__)).parent.parent
STYLE_VERSION = "v2"
SUBCOMMANDS = {"digest", "preview", "preview-server", "approve", "render"}

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf",
]


def utc_iso_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def find_font_path() -> pathlib.Path | None:
    for candidate in FONT_CANDIDATES:
        p = pathlib.Path(candidate)
        if p.exists():
            return p
    return None


def load_font(size: int):
    font_path = find_font_path()
    if font_path is not None:
        return ImageFont.truetype(str(font_path), size)
    return ImageFont.load_default()


def hex_to_rgb(h: str) -> tuple[int, int, int]:
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))  # type: ignore[return-value]


def hex_to_ass_bgr(h: str) -> str:
    r, g, b = hex_to_rgb(h)
    return f"&H00{b:02X}{g:02X}{r:02X}&"


def resolve_path(raw: str | pathlib.Path, base_dir: pathlib.Path | None = None) -> pathlib.Path:
    p = pathlib.Path(raw)
    if p.is_absolute():
        return p.resolve()
    candidates = [pathlib.Path.cwd() / p, WORKSPACE_ROOT / p, REPO_ROOT / p]
    if base_dir is not None:
        candidates.insert(1, base_dir / p)
    for cand in candidates:
        if cand.exists():
            return cand.resolve()
    return (base_dir / p if base_dir is not None else WORKSPACE_ROOT / p).resolve()


def resolve_out_path(raw: str | pathlib.Path, base_dir: pathlib.Path | None = None) -> pathlib.Path:
    p = pathlib.Path(raw)
    if p.is_absolute():
        return p.resolve()
    if base_dir is not None and not raw_starts_with_repo_prefix(p):
        return (base_dir / p).resolve()
    return (WORKSPACE_ROOT / p).resolve()


def raw_starts_with_repo_prefix(p: pathlib.Path) -> bool:
    return bool(p.parts) and (REPO_ROOT / p.parts[0]).exists()


def rel_display_path(path: pathlib.Path) -> str:
    resolved = path.resolve()
    for root in (REPO_ROOT, WORKSPACE_ROOT.resolve()):
        try:
            return resolved.relative_to(root).as_posix()
        except ValueError:
            pass
    return str(resolved)


def save_json_atomic(path: pathlib.Path, payload: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
    tmp_path = pathlib.Path(tmp_name)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            json.dump(payload, fh, indent=2, ensure_ascii=False)
            fh.write("\n")
        tmp_path.replace(path)
    except BaseException:
        tmp_path.unlink(missing_ok=True)
        raise


def _parse_hook_lines(hook_text: str, max_width: int = 26, max_lines: int = 3) -> list[list[tuple[str, bool]]]:
    """Parse hook text with optional *accent* markers and wrap cleanly into styled runs."""
    raw_lines = [ln.strip() for ln in hook_text.replace("\\n", "\n").splitlines() if ln.strip()]
    wrapped_lines: list[list[list[tuple[str, bool]]]] = []

    for raw in raw_lines:
        # Tokenize by whitespace while preserving intra-word *accent* spans (so *MASK*? has no extra space)
        words: list[list[tuple[str, bool]]] = []
        cur_runs: list[tuple[str, bool]] = []
        in_accent = False

        for ch in raw:
            if ch == "*":
                in_accent = not in_accent
            elif ch.isspace():
                if cur_runs:
                    words.append(cur_runs)
                    cur_runs = []
            else:
                if cur_runs and cur_runs[-1][1] == in_accent:
                    cur_runs[-1] = (cur_runs[-1][0] + ch, in_accent)
                else:
                    cur_runs.append((ch, in_accent))
        if cur_runs:
            words.append(cur_runs)

        if not words:
            continue

        cur_line: list[list[tuple[str, bool]]] = []
        cur_len = 0
        for word_runs in words:
            wlen = sum(len(txt) for txt, _ in word_runs)
            add_len = wlen + (1 if cur_line else 0)
            if cur_line and cur_len + add_len > max_width:
                wrapped_lines.append(cur_line)
                cur_line = [word_runs]
                cur_len = wlen
            else:
                cur_line.append(word_runs)
                cur_len += add_len
        if cur_line:
            wrapped_lines.append(cur_line)

    merged_lines: list[list[tuple[str, bool]]] = []
    for line_words in wrapped_lines[:max_lines]:
        runs: list[tuple[str, bool]] = []
        for idx, word_runs in enumerate(line_words):
            if idx > 0:
                if runs and not runs[-1][1]:
                    runs[-1] = (runs[-1][0] + " ", False)
                else:
                    runs.append((" ", False))
            for piece, is_accent in word_runs:
                if runs and runs[-1][1] == is_accent:
                    runs[-1] = (runs[-1][0] + piece, is_accent)
                else:
                    runs.append((piece, is_accent))
        merged_lines.append(runs)
    return merged_lines


def make_banner_png(
    out_png: pathlib.Path | str,
    series_label: str,
    part_label: str,
    hook_text: str,
    accent_hex: str = "#38C172",
    keyword_hex: str = "#FFE066",
) -> None:
    W, H = 1080, 1920
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    acc = hex_to_rgb(accent_hex)
    kw_rgb = hex_to_rgb(keyword_hex)

    # Top pill badge (safely below FB top status/search bar: y=248)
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

    # Hook headline (y=342..565) with optional *keyword* accent runs
    hook_font = load_font(56)
    styled_lines = _parse_hook_lines(hook_text, max_width=26, max_lines=3)
    y_cur = 342
    for runs in styled_lines:
        plain = "".join(txt for txt, _ in runs)
        lb = draw.textbbox((0, 0), plain, font=hook_font)
        lh = lb[3] - lb[1]
        total_w = sum(draw.textlength(txt, font=hook_font) for txt, _ in runs)
        x_cur = (W - total_w) / 2.0
        for txt, is_accent in runs:
            fill = (*kw_rgb, 255) if is_accent else (250, 248, 242, 255)
            draw.text((x_cur + 4, y_cur + 5), txt, font=hook_font, fill=(0, 0, 0, 220))
            draw.text((x_cur, y_cur), txt, font=hook_font, fill=fill)
            x_cur += draw.textlength(txt, font=hook_font)
        y_cur += lh + 20

    # Thin glowing cinema frame trim lines above & below 16:9 video (y=630..1238)
    draw.rectangle([0, 626, W, 630], fill=(*acc, 220))
    draw.rectangle([0, 1238, W, 1242], fill=(*acc, 220))

    pathlib.Path(out_png).parent.mkdir(parents=True, exist_ok=True)
    img.save(out_png)


def find_narration_wav(whisper_path: pathlib.Path, explicit_wav: str | pathlib.Path | None = None, base_dir: pathlib.Path | None = None) -> pathlib.Path | None:
    if explicit_wav:
        wav_path = resolve_path(explicit_wav, base_dir)
        if not wav_path.is_file():
            raise FileNotFoundError(f"Narration audio not found: {wav_path}")
        return wav_path
    candidate = whisper_path.resolve().parent.parent / "assets" / "audio" / f"{whisper_path.stem}.wav"
    return candidate if candidate.is_file() else None


def _probe_duration(media_path: pathlib.Path) -> float:
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(media_path)],
        capture_output=True,
        text=True,
        check=True,
    )
    return float(res.stdout.strip() or 0.0)


def _load_pcm_envelope(media_path: pathlib.Path, start: float, dur: float, sr: int = 2000, bin_samples: int = 20) -> list[float]:
    cmd = [
        "ffmpeg", "-v", "error",
        "-ss", f"{max(0.0, start):.3f}",
        "-t", f"{max(0.1, dur):.3f}",
        "-i", str(media_path),
        "-ac", "1", "-ar", str(sr), "-f", "s16le", "-",
    ]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    count = len(raw) // 2
    if count < bin_samples:
        return []
    samples = struct.unpack(f"<{count}h", raw[: count * 2])
    return [
        sum(abs(samples[j]) for j in range(i, i + bin_samples)) / bin_samples
        for i in range(0, count - bin_samples + 1, bin_samples)
    ]


def _find_best_lag_corr(ref_env: list[float], target_env: list[float]) -> tuple[int, float]:
    m = len(ref_env)
    n = len(target_env)
    if m < 20 or n < m:
        return 0, 0.0

    ref_mean = sum(ref_env) / m
    ref_zero = [x - ref_mean for x in ref_env]
    ref_ss = sum(x * x for x in ref_zero)
    if ref_ss <= 1e-9:
        return 0, 0.0
    ref_norm = math.sqrt(ref_ss)

    pref = [0.0] * (n + 1)
    pref2 = [0.0] * (n + 1)
    for idx, val in enumerate(target_env):
        pref[idx + 1] = pref[idx] + val
        pref2[idx + 1] = pref2[idx] + val * val

    best_lag = 0
    best_corr = -1.0
    for lag in range(0, n - m + 1):
        sum_t = pref[lag + m] - pref[lag]
        sum_t2 = pref2[lag + m] - pref2[lag]
        t_ss = sum_t2 - (sum_t * sum_t) / m
        if t_ss <= 1e-9:
            continue
        t_mean = sum_t / m
        num = sum(ref_zero[i] * (target_env[lag + i] - t_mean) for i in range(m))
        corr = num / (ref_norm * math.sqrt(t_ss))
        if corr > best_corr:
            best_corr = corr
            best_lag = lag
    return best_lag, best_corr


def detect_audio_sync_offset(
    input_path: pathlib.Path,
    whisper_path: pathlib.Path,
    *,
    explicit_offset: float | None = None,
    explicit_wav: pathlib.Path | None = None,
    cache: dict[tuple[pathlib.Path, int, pathlib.Path, int], tuple[float, str]] | None = None,
) -> tuple[float, str, pathlib.Path | None]:
    """Measure constant lead-in offset (seconds) between narration WAV/WhisperX and chapter MP4."""
    wav_path = explicit_wav or find_narration_wav(whisper_path)
    if explicit_offset is not None:
        return round(float(explicit_offset), 3), "manual", wav_path

    if wav_path is None:
        return 0.0, "none", None

    in_res = input_path.resolve()
    wav_res = wav_path.resolve()
    cache_key = (in_res, in_res.stat().st_mtime_ns, wav_res, wav_res.stat().st_mtime_ns)
    if cache is not None and cache_key in cache:
        off, src = cache[cache_key]
        return off, src, wav_res

    wav_dur = _probe_duration(wav_res)
    mp4_dur = _probe_duration(in_res)
    win = min(10.0, max(3.0, wav_dur * 0.35))
    max_lag = max(12.0, max(0.0, mp4_dur - wav_dur) + 5.0)
    bin_dt = 0.01  # 20 samples @ 2kHz = 10ms

    def _measure_anchor(ref_t: float) -> tuple[float, float]:
        ref_env = _load_pcm_envelope(wav_res, ref_t, win)
        search_start = max(0.0, ref_t - 2.0)
        search_dur = min(mp4_dur - search_start, (ref_t - search_start) + win + max_lag)
        tgt_env = _load_pcm_envelope(in_res, search_start, search_dur)
        lag_idx, corr = _find_best_lag_corr(ref_env, tgt_env)
        lag_s = (search_start + lag_idx * bin_dt) - ref_t
        return lag_s, corr

    off1, corr1 = _measure_anchor(0.0)
    if wav_dur >= 30.0:
        off2, corr2 = _measure_anchor(round(wav_dur * 0.55, 2))
        if corr1 >= 0.40 and corr2 >= 0.40:
            if abs(off1 - off2) > 0.08:
                raise RuntimeError(
                    f"Audio sync drift detected in {input_path.name} vs {wav_path.name}: "
                    f"start offset {off1:+.3f}s (r={corr1:.2f}) vs mid {off2:+.3f}s (r={corr2:.2f})."
                )
            raw_off = (off1 + off2) / 2.0
            min_corr = min(corr1, corr2)
        elif max(corr1, corr2) >= 0.40:
            raw_off = off1 if corr1 >= corr2 else off2
            min_corr = max(corr1, corr2)
        else:
            raw_off = 0.0
            min_corr = max(corr1, corr2)
            print(
                f"  [WARN] Low audio correlation (r={min_corr:.2f}) between {input_path.name} and {wav_path.name}; defaulting offset=0.000s.",
                file=sys.stderr,
            )
    else:
        if corr1 >= 0.40:
            raw_off = off1
            min_corr = corr1
        else:
            raw_off = 0.0
            min_corr = corr1
            print(
                f"  [WARN] Low audio correlation (r={min_corr:.2f}) between {input_path.name} and {wav_path.name}; defaulting offset=0.000s.",
                file=sys.stderr,
            )

    offset = 0.0 if abs(raw_off) <= 0.02 else round(raw_off, 3)
    src_label = f"auto-wav (r={min_corr:.2f})"
    if cache is not None:
        cache[cache_key] = (offset, src_label)
    return offset, src_label, wav_res


def verify_reel_audio_sync(
    out_mp4: pathlib.Path,
    wav_path: pathlib.Path,
    *,
    resolved_start: float,
    audio_offset: float,
    reel_duration: float,
    max_drift_s: float = 0.08,
) -> tuple[float, float]:
    """Verify rendered reel audio matches expected narration WAV slice within max_drift_s."""
    wav_dur = _probe_duration(wav_path)
    reel_t = min(1.5, reel_duration * 0.15)
    win = min(8.0, max(2.5, reel_duration - reel_t - 0.5))
    expected_wav_t = max(0.0, (resolved_start - audio_offset) + reel_t)

    if expected_wav_t + win > wav_dur:
        overflow = (expected_wav_t + win) - wav_dur
        reel_t = max(0.2, reel_t - overflow - 0.1)
        expected_wav_t = max(0.0, (resolved_start - audio_offset) + reel_t)
        win = min(win, max(2.0, wav_dur - expected_wav_t))

    reel_env = _load_pcm_envelope(out_mp4, reel_t, win)
    search_start = max(0.0, expected_wav_t - 3.0)
    search_dur = min(wav_dur - search_start, (expected_wav_t - search_start) + win + 3.0)
    wav_env = _load_pcm_envelope(wav_path, search_start, search_dur)

    lag_idx, corr = _find_best_lag_corr(reel_env, wav_env)
    measured_wav_t = search_start + lag_idx * 0.01
    drift = round(measured_wav_t - expected_wav_t, 3)

    if corr >= 0.40 and abs(drift) > max_drift_s:
        raise RuntimeError(
            f"Post-render subtitle/audio sync check FAILED for {out_mp4.name}: "
            f"drift={drift:+.3f}s (r={corr:.2f}, limit=±{max_drift_s:.3f}s)."
        )
    return drift, round(corr, 2)


def load_whisper(whisper_path: pathlib.Path, audio_offset: float = 0.0) -> list[dict[str, Any]]:
    data = json.loads(whisper_path.read_text(encoding="utf-8"))
    segments: list[dict[str, Any]] = []
    for idx, seg in enumerate(data.get("segments", [])):
        words = []
        for w in seg.get("words", []):
            txt = (w.get("word") or "").strip()
            if not txt:
                continue
            st = max(0.0, float(w.get("start", seg.get("start", 0.0))) + audio_offset)
            en = max(st + 0.04, float(w.get("end", st + 0.25)) + audio_offset)
            words.append({"word": txt, "start": st, "end": en})
        if not words and (seg.get("text") or "").strip():
            # Fallback if a segment ever lacks word alignment
            st = max(0.0, float(seg.get("start", 0.0)) + audio_offset)
            en = max(st + 0.25, float(seg.get("end", st + 0.5)) + audio_offset)
            tokens = seg["text"].strip().split()
            step = (en - st) / max(1, len(tokens))
            for j, tok in enumerate(tokens):
                words.append({"word": tok, "start": st + j * step, "end": st + (j + 1) * step})
        seg_start = max(0.0, float(seg.get("start", words[0]["start"] - audio_offset if words else 0.0)) + audio_offset)
        seg_end = max(seg_start, float(seg.get("end", words[-1]["end"] - audio_offset if words else seg_start)) + audio_offset)
        segments.append(
            {
                "idx": idx,
                "start": seg_start,
                "end": seg_end,
                "text": (seg.get("text") or " ".join(w["word"] for w in words)).strip(),
                "words": words,
            }
        )
    return segments


def probe_video_info(video_path: pathlib.Path, cache: dict[pathlib.Path, dict[str, Any]] | None = None) -> dict[str, Any]:
    resolved = video_path.resolve()
    if cache is not None and resolved in cache:
        return cache[resolved]
    cmd = [
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-show_entries", "stream=codec_type,width,height,r_frame_rate",
        "-of", "json",
        str(resolved),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    info = json.loads(res.stdout)
    duration = float(info.get("format", {}).get("duration", 0.0))
    width, height, fps = 1920, 1080, 24.0
    has_audio = False
    for stream in info.get("streams", []):
        ctype = stream.get("codec_type")
        if ctype == "video":
            width = int(stream.get("width") or width)
            height = int(stream.get("height") or height)
            rate = stream.get("r_frame_rate", "24/1")
            if "/" in rate:
                num, den = rate.split("/", 1)
                if float(den) > 0:
                    fps = float(num) / float(den)
        elif ctype == "audio":
            has_audio = True
    parsed = {"duration": duration, "width": width, "height": height, "fps": fps, "has_audio": has_audio}
    if cache is not None:
        cache[resolved] = parsed
    return parsed


def _flatten_words(segments: list[dict[str, Any]]) -> list[dict[str, Any]]:
    words: list[dict[str, Any]] = []
    for seg in segments:
        words.extend(seg["words"])
    words.sort(key=lambda w: w["start"])
    return words


def resolve_cut_window(
    reel: dict[str, Any],
    segments: list[dict[str, Any]],
    source_duration: float,
    audio_offset: float = 0.0,
) -> dict[str, Any]:
    """Resolve exact [start, end] cut window with clean word/silence boundary snapping."""
    words = _flatten_words(segments)
    chapter_floor = max(0.0, audio_offset)
    has_seg_cut = reel.get("start_seg") is not None or reel.get("end_seg") is not None

    if has_seg_cut:
        if not segments:
            raise ValueError(f"Reel '{reel.get('id', '?')}' uses segment indices, but transcript has 0 segments.")
        s_idx = int(reel.get("start_seg", 0))
        e_idx = int(reel.get("end_seg", len(segments) - 1))
        if not (0 <= s_idx <= e_idx < len(segments)):
            raise ValueError(
                f"Reel '{reel.get('id', '?')}' invalid segment range {s_idx}..{e_idx} "
                f"(valid 0..{len(segments) - 1})."
            )
        raw_start = float(segments[s_idx]["start"])
        raw_end = float(segments[e_idx]["end"])

        if reel.get("start_pad") is not None:
            start = max(chapter_floor, raw_start - float(reel["start_pad"]))
        elif s_idx == 0 and (raw_start - chapter_floor) < 0.8:
            start = chapter_floor
        else:
            prev_end = float(segments[s_idx - 1]["end"]) if s_idx > 0 else chapter_floor
            pre_pad = min(0.18, max(0.0, raw_start - prev_end - 0.04))
            start = max(chapter_floor, raw_start - pre_pad)

        if reel.get("end_pad") is not None:
            end = min(source_duration, raw_end + float(reel["end_pad"]))
        elif e_idx == len(segments) - 1:
            end = min(source_duration, raw_end + 0.65)
        else:
            next_start = float(segments[e_idx + 1]["start"])
            post_pad = min(0.35, max(0.0, next_start - raw_end - 0.04))
            end = min(source_duration, raw_end + post_pad)
    elif reel.get("start") is not None:
        start = max(0.0, float(reel["start"]))
        if reel.get("end") is not None:
            end = min(source_duration, float(reel["end"]))
        elif reel.get("duration") is not None:
            end = min(source_duration, start + float(reel["duration"]))
        else:
            end = source_duration

        if reel.get("snap_words", True) and words:
            for idx, w in enumerate(words):
                if w["start"] < start < w["end"]:
                    prev_end = words[idx - 1]["end"] if idx > 0 else 0.0
                    if start - w["start"] <= 0.45:
                        start = max(prev_end + 0.02, w["start"] - 0.12)
                    else:
                        next_st = words[idx + 1]["start"] if idx + 1 < len(words) else start
                        start = max(start, next_st - 0.10)
                    break
            for idx, w in enumerate(words):
                if w["start"] < end < w["end"]:
                    next_st = words[idx + 1]["start"] if idx + 1 < len(words) else source_duration
                    if w["end"] - end <= 0.50:
                        end = min(next_st - 0.02, w["end"] + 0.25)
                    else:
                        prev_end = words[idx - 1]["end"] if idx > 0 else end
                        end = min(end, prev_end + 0.20)
                    break
    else:
        start = 0.0
        end = source_duration

    start = round(max(0.0, start), 3)
    end = round(min(source_duration, end), 3)
    duration = round(end - start, 3)
    if duration <= 0.2:
        raise ValueError(f"Reel '{reel.get('id', '?')}' resolved to invalid duration ({start}..{end}).")

    active_words = [w["word"] for w in words if w["end"] > start + 0.02 and w["start"] < end - 0.02]
    first_line = " ".join(active_words[:8]) if active_words else "(instrumental / no speech)"
    last_line = " ".join(active_words[-8:]) if active_words else "(instrumental / no speech)"

    return {
        "start": start,
        "end": end,
        "duration": duration,
        "first_line": first_line,
        "last_line": last_line,
    }


def fmt_ass_time(sec: float) -> str:
    sec = max(0.0, sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    cs = int(round((sec - int(sec)) * 100))
    if cs >= 100:
        cs = 99
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def build_caption_events(
    segments: list[dict[str, Any]],
    start: float = 0.0,
    duration: float | None = None,
) -> list[dict[str, Any]]:
    """Build strictly clipped, non-overlapping active-word caption events shared by ASS & HyperFrames."""
    words: list[dict[str, Any]] = []
    for seg in segments:
        for w in seg.get("words", []):
            txt = (w.get("word") or "").strip()
            if not txt:
                continue
            st = float(w["start"]) - start
            en = float(w["end"]) - start
            if en <= 0.0:
                continue
            if duration is not None and st >= duration - 0.02:
                continue
            st = max(0.0, st)
            en = max(st + 0.04, en)
            if duration is not None:
                en = min(duration, en)
            words.append({"word": txt, "start": st, "end": en})

    chunks: list[list[dict[str, Any]]] = []
    cur: list[dict[str, Any]] = []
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

    raw_events: list[dict[str, Any]] = []
    for ch in chunks:
        chunk_words = [w["word"] for w in ch]
        for i, active_w in enumerate(ch):
            st = active_w["start"]
            en = ch[i + 1]["start"] if i + 1 < len(ch) else active_w["end"] + 0.06
            if duration is not None:
                en = min(en, duration)
            raw_events.append({"start": st, "end": en, "words": chunk_words, "active_idx": i})

    events: list[dict[str, Any]] = []
    for idx, ev in enumerate(raw_events):
        st = ev["start"]
        en = ev["end"]
        if idx + 1 < len(raw_events):
            en = min(en, raw_events[idx + 1]["start"])
        if duration is not None:
            en = min(en, duration)
            if st >= duration - 0.02:
                continue
        if en <= st + 0.02:
            en = st + 0.04
            if duration is not None:
                en = min(en, duration)
        if en - st < 0.015:
            continue
        events.append(
            {
                "start": round(st, 3),
                "end": round(en, 3),
                "words": ev["words"],
                "active_idx": ev["active_idx"],
            }
        )
    return events


def write_ass_captions(
    events: list[dict[str, Any]],
    out_ass: pathlib.Path | str,
    highlight_hex: str = "#FFE066",
) -> None:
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
    lines = [header]
    for ev in events:
        parts = []
        for j, word in enumerate(ev["words"]):
            safe = word.replace("{", "(").replace("}", ")")
            if j == ev["active_idx"]:
                parts.append(f"{{\\c{hi_bgr}}}{safe}{{\\c&H00FFFFFF&}}")
            else:
                parts.append(safe)
        text = "{\\an5\\pos(540,1360)}" + " ".join(parts)
        lines.append(f"Dialogue: 0,{fmt_ass_time(ev['start'])},{fmt_ass_time(ev['end'])},ReelCap,,0,0,0,,{text}\n")

    pathlib.Path(out_ass).write_text("".join(lines), encoding="utf-8")


def compute_reel_hash(
    *,
    input_path: pathlib.Path,
    whisper_path: pathlib.Path,
    out_path: pathlib.Path,
    start: float,
    end: float,
    series: str,
    part: str,
    hook: str,
    accent: str,
    highlight: str,
    audio_offset: float = 0.0,
) -> str:
    in_st = input_path.stat()
    wh_st = whisper_path.stat()
    payload = {
        "style": STYLE_VERSION,
        "input": str(input_path.resolve()),
        "input_mtime_ns": in_st.st_mtime_ns,
        "input_size": in_st.st_size,
        "whisper": str(whisper_path.resolve()),
        "whisper_mtime_ns": wh_st.st_mtime_ns,
        "out": str(out_path.resolve()),
        "start": round(start, 3),
        "end": round(end, 3),
        "audio_offset": round(audio_offset, 3),
        "series": series,
        "part": part,
        "hook": hook,
        "accent": accent.upper(),
        "highlight": highlight.upper(),
    }
    raw = json.dumps(payload, sort_keys=True, separators=(",", ":")).encode("utf-8")
    return hashlib.sha256(raw).hexdigest()[:16]


def _extract_act_headers(manifest_dir: pathlib.Path, chapter_num: int) -> list[str]:
    headers: list[str] = []
    for js_file in sorted(manifest_dir.glob(f"ch0*{chapter_num}_*.js")):
        try:
            text = js_file.read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue
        for m in re.finditer(r"//\s*=+\s*(ACT\s+[^=\n]+)", text):
            headers.append(m.group(1).strip())
    return headers


def _discover_episode_chapters(episode_dir: pathlib.Path, chapter_filter: set[str] | None = None) -> tuple[list[dict[str, Any]], list[str]]:
    out_dir = episode_dir / "out"
    manifest_dir = episode_dir / "manifest"
    chapters: list[dict[str, Any]] = []
    unrendered_notes: list[str] = []
    seen_nums: set[int] = set()

    videos = sorted(p for p in out_dir.glob("*.mp4") if not p.name.startswith("fb_reel_"))
    probe_cache: dict[pathlib.Path, dict[str, Any]] = {}

    for vid in videos:
        m = re.search(r"(?:phase|ch)0*(\d+)", vid.stem)
        if not m:
            continue
        num = int(m.group(1))
        if chapter_filter and f"p{num}" not in chapter_filter and str(num) not in chapter_filter:
            continue
        whisper_candidates = [
            manifest_dir / f"narration_p{num}.json",
            manifest_dir / f"narration_p{num:02d}.json",
        ]
        whisper_path = next((c for c in whisper_candidates if c.is_file()), None)
        if whisper_path is None:
            continue
        seen_nums.add(num)
        info = probe_video_info(vid, cache=probe_cache)
        chapters.append(
            {
                "chapter": f"p{num}",
                "num": num,
                "name": vid.stem,
                "input": vid,
                "whisper": whisper_path,
                "duration": round(info["duration"], 2),
                "acts": _extract_act_headers(manifest_dir, num),
            }
        )

    for wfile in sorted(manifest_dir.glob("narration_p*.json")):
        m = re.search(r"narration_p0*(\d+)", wfile.stem)
        if not m:
            continue
        num = int(m.group(1))
        if chapter_filter and f"p{num}" not in chapter_filter and str(num) not in chapter_filter:
            continue
        if num not in seen_nums:
            unrendered_notes.append(f"p{num}: {rel_display_path(wfile)} (chapter video not yet rendered in out/)")

    chapters.sort(key=lambda c: c["num"])
    return chapters, unrendered_notes


def cmd_digest(args: argparse.Namespace) -> int:
    chapter_filter = {c.strip().lower() for c in args.chapters.split(",") if c.strip()} if args.chapters else None
    unrendered_notes: list[str] = []

    if args.input and args.whisper:
        vid = resolve_path(args.input)
        wh = resolve_path(args.whisper)
        info = probe_video_info(vid)
        chapters = [
            {
                "chapter": vid.stem,
                "num": 0,
                "name": vid.stem,
                "input": vid,
                "whisper": wh,
                "duration": round(info["duration"], 2),
                "acts": [],
            }
        ]
    elif args.target:
        ep_dir = resolve_path(args.target)
        chapters, unrendered_notes = _discover_episode_chapters(ep_dir, chapter_filter)
    else:
        raise SystemExit("Provide an <episode_dir> or both --input and --whisper.")

    sync_cache: dict[tuple[pathlib.Path, int, pathlib.Path, int], tuple[float, str]] = {}
    explicit_wav = resolve_path(args.narration_wav) if getattr(args, "narration_wav", None) else None
    explicit_off = getattr(args, "audio_offset", None)

    payload_chapters = []
    for ch in chapters:
        audio_offset, sync_source, _ = detect_audio_sync_offset(
            ch["input"],
            ch["whisper"],
            explicit_offset=explicit_off,
            explicit_wav=explicit_wav,
            cache=sync_cache,
        )
        segments = load_whisper(ch["whisper"], audio_offset=audio_offset)
        seg_rows = []
        for idx, seg in enumerate(segments):
            prev_end = segments[idx - 1]["end"] if idx > 0 else audio_offset
            gap = round(max(0.0, seg["start"] - prev_end), 2)
            seg_rows.append(
                {
                    "idx": idx,
                    "start": round(seg["start"], 2),
                    "end": round(seg["end"], 2),
                    "dur": round(seg["end"] - seg["start"], 2),
                    "gap_before": gap,
                    "text": seg["text"],
                }
            )
        payload_chapters.append(
            {
                "chapter": ch["chapter"],
                "name": ch["name"],
                "input": rel_display_path(ch["input"]),
                "whisper": rel_display_path(ch["whisper"]),
                "duration": ch["duration"],
                "audio_offset": audio_offset,
                "sync_source": sync_source,
                "acts": ch["acts"],
                "segments": seg_rows,
            }
        )

    if args.json:
        print(json.dumps({"chapters": payload_chapters, "unrendered": unrendered_notes}, indent=2, ensure_ascii=False))
        return 0

    for ch in payload_chapters:
        print(
            f"=== {ch['chapter']} | {ch['input']} | {ch['duration']:.1f}s | "
            f"offset={ch['audio_offset']:+.3f}s ({ch['sync_source']}) | {ch['whisper']} ==="
        )
        if ch["acts"]:
            print("Acts: " + "  |  ".join(ch["acts"]))
        for s in ch["segments"]:
            gap_note = f" [gap {s['gap_before']:.1f}s]" if s["gap_before"] >= 0.8 else ""
            print(f"#{s['idx']:02d}  {s['start']:6.2f}-{s['end']:6.2f} ({s['dur']:4.1f}s){gap_note} | {s['text']}")
        print()

    if unrendered_notes:
        print("Unrendered narration only:")
        for note in unrendered_notes:
            print(f"  - {note}")
    return 0


def _ensure_symlink_or_copy(src: pathlib.Path, dst: pathlib.Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    src_resolved = src.resolve()
    if dst.is_symlink():
        try:
            if dst.resolve() == src_resolved:
                return
        except OSError:
            pass
        dst.unlink()
    elif dst.exists():
        dst.unlink()
    try:
        dst.symlink_to(src_resolved)
    except OSError:
        shutil.copy2(src_resolved, dst)


def _generate_hf_preview_project(
    *,
    hf_dir: pathlib.Path,
    reel_id: str,
    input_path: pathlib.Path,
    duration: float,
    media_start: float,
    fps: float,
    series: str,
    part: str,
    hook: str,
    accent: str,
    highlight: str,
    events: list[dict[str, Any]],
) -> None:
    assets_dir = hf_dir / "assets"
    assets_dir.mkdir(parents=True, exist_ok=True)

    make_banner_png(
        assets_dir / "banner.png",
        series_label=series,
        part_label=part,
        hook_text=hook,
        accent_hex=accent,
        keyword_hex=highlight,
    )
    _ensure_symlink_or_copy(input_path, assets_dir / "source.mp4")

    font_path = find_font_path()
    font_face_css = ""
    font_family_css = "sans-serif"
    if font_path is not None:
        _ensure_symlink_or_copy(font_path, assets_dir / "ReelFont.ttf")
        font_face_css = (
            '@font-face { font-family: "ReelFont"; src: url("assets/ReelFont.ttf") format("truetype"); '
            "font-weight: 700; font-style: normal; }"
        )
        font_family_css = '"ReelFont", sans-serif'

    safe_id = re.sub(r"[^a-zA-Z0-9_-]", "_", reel_id)
    caption_divs = []
    for idx, ev in enumerate(events):
        ev_dur = max(0.03, ev["end"] - ev["start"])
        spans = []
        for j, word in enumerate(ev["words"]):
            esc_word = html.escape(word)
            if j == ev["active_idx"]:
                spans.append(f'<span class="active-word">{esc_word}</span>')
            else:
                spans.append(f'<span>{esc_word}</span>')
        caption_divs.append(
            f'      <div id="cap-{idx}" class="clip cap-line" '
            f'data-start="{ev["start"]:.3f}" data-duration="{ev_dur:.3f}" '
            f'data-track-index="3" data-layout-allow-caption-zone>{"".join(spans)}</div>'
        )
    captions_block = "\n".join(caption_divs)
    fps_int = max(1, int(round(fps)))

    index_html = f"""<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>{html.escape(series)} — {html.escape(part)} ({html.escape(reel_id)})</title>
    <style>
      {font_face_css}
      * {{ box-sizing: border-box; margin: 0; padding: 0; }}
      html, body {{ width: 100%; height: 100%; overflow: hidden; background: #0a0c12; }}
      #root {{ position: relative; width: 100%; height: 100%; overflow: hidden; background: #0a0c12; }}
      #bg-video {{
        position: absolute;
        inset: -40px;
        width: calc(100% + 80px);
        height: calc(100% + 80px);
        object-fit: cover;
        filter: blur(28px) brightness(0.68) saturate(0.8);
        z-index: 1;
      }}
      #fg-video {{
        position: absolute;
        left: 0;
        top: 630px;
        width: 1080px;
        height: 608px;
        object-fit: cover;
        z-index: 2;
      }}
      #banner-overlay {{
        position: absolute;
        inset: 0;
        width: 1080px;
        height: 1920px;
        z-index: 3;
        pointer-events: none;
      }}
      .cap-line {{
        position: absolute;
        left: 70px;
        right: 70px;
        top: 1320px;
        height: 80px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        font-family: {font_family_css};
        font-size: 56px;
        font-weight: 700;
        color: #FFFFFF;
        text-shadow:
          -3px -3px 0 #12141A,
           3px -3px 0 #12141A,
          -3px  3px 0 #12141A,
           3px  3px 0 #12141A,
           0    5px 10px rgba(0, 0, 0, 0.75);
        white-space: nowrap;
        z-index: 4;
        pointer-events: none;
      }}
      .cap-line .active-word {{ color: {html.escape(highlight)}; }}
    </style>
  </head>
  <body>
    <div
      id="root"
      data-composition-id="reel_{safe_id}"
      data-start="0"
      data-duration="{duration:.3f}"
      data-width="1080"
      data-height="1920"
      data-fps="{fps_int}"
      data-no-timeline
    >
      <video
        id="bg-video"
        src="assets/source.mp4"
        muted
        playsinline
        data-start="0"
        data-duration="{duration:.3f}"
        data-media-start="{media_start:.3f}"
        data-track-index="0"
        data-layout-ignore
      ></video>
      <video
        id="fg-video"
        src="assets/source.mp4"
        playsinline
        data-has-audio="true"
        data-volume="1"
        data-start="0"
        data-duration="{duration:.3f}"
        data-media-start="{media_start:.3f}"
        data-track-index="1"
        data-layout-ignore
      ></video>
      <img
        id="banner-overlay"
        class="clip"
        src="assets/banner.png"
        alt="Reel Banner"
        data-start="0"
        data-duration="{duration:.3f}"
        data-track-index="2"
        data-layout-ignore
      />
{captions_block}
    </div>
  </body>
</html>
"""
    (hf_dir / "index.html").write_text(index_html, encoding="utf-8")


def _load_plan(plan_path: pathlib.Path) -> dict[str, Any]:
    data = json.loads(plan_path.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or not isinstance(data.get("reels"), list):
        raise ValueError(f"Invalid reels plan JSON: {plan_path}")
    return data


def _reel_context(plan: dict[str, Any], reel: dict[str, Any], plan_dir: pathlib.Path) -> dict[str, Any]:
    ep_raw = reel.get("episode_dir") or plan.get("episode_dir")
    ep_dir = resolve_path(ep_raw, plan_dir) if ep_raw else plan_dir.parent

    in_raw = reel.get("input") or plan.get("input")
    wh_raw = reel.get("whisper") or plan.get("whisper")
    if not in_raw or not wh_raw:
        raise ValueError(f"Reel '{reel.get('id', '?')}' is missing 'input' or 'whisper'.")

    input_path = resolve_path(in_raw, ep_dir)
    whisper_path = resolve_path(wh_raw, ep_dir)
    reel_id = str(reel["id"])
    default_out = (ep_dir / "out" / f"fb_{reel_id}.mp4") if ep_dir else (plan_dir / f"fb_{reel_id}.mp4")
    out_path = resolve_out_path(reel["out"], plan_dir) if reel.get("out") else default_out.resolve()

    reels_root = resolve_out_path(plan["reels_dir"], plan_dir) if plan.get("reels_dir") else (ep_dir / "reels").resolve()
    hf_dir = resolve_out_path(reel["hf_project_dir"], plan_dir) if reel.get("hf_project_dir") else (reels_root / f"hf_{reel_id}")

    wav_raw = reel.get("narration_audio") or plan.get("narration_audio")
    explicit_wav = find_narration_wav(whisper_path, wav_raw, ep_dir) if wav_raw else None
    explicit_off = reel.get("audio_offset")
    if explicit_off is None:
        explicit_off = plan.get("audio_offset")

    return {
        "id": reel_id,
        "episode_dir": ep_dir,
        "input_path": input_path,
        "whisper_path": whisper_path,
        "explicit_wav": explicit_wav,
        "explicit_offset": float(explicit_off) if explicit_off is not None else None,
        "out_path": out_path,
        "hf_dir": hf_dir,
        "series": str(reel.get("series") or plan.get("series") or "THE CAPE FILES"),
        "part": str(reel.get("part") or "PART 1"),
        "hook": str(reel["hook"]),
        "accent": str(reel.get("accent") or plan.get("accent") or "#38C172"),
        "highlight": str(reel.get("highlight") or plan.get("highlight") or "#FFE066"),
    }


def _resolve_reel_timing(
    ctx: dict[str, Any],
    reel: dict[str, Any],
    probe_cache: dict[pathlib.Path, dict[str, Any]],
    sync_cache: dict[tuple[pathlib.Path, int, pathlib.Path, int], tuple[float, str]],
    whisper_cache: dict[tuple[pathlib.Path, float], list[dict[str, Any]]],
) -> dict[str, Any]:
    vinfo = probe_video_info(ctx["input_path"], cache=probe_cache)
    audio_offset, sync_source, wav_path = detect_audio_sync_offset(
        ctx["input_path"],
        ctx["whisper_path"],
        explicit_offset=ctx["explicit_offset"],
        explicit_wav=ctx["explicit_wav"],
        cache=sync_cache,
    )
    wh_key = (ctx["whisper_path"].resolve(), audio_offset)
    if wh_key not in whisper_cache:
        whisper_cache[wh_key] = load_whisper(wh_key[0], audio_offset=audio_offset)
    segments = whisper_cache[wh_key]
    cut = resolve_cut_window(reel, segments, vinfo["duration"], audio_offset=audio_offset)
    spec_hash = compute_reel_hash(
        input_path=ctx["input_path"],
        whisper_path=ctx["whisper_path"],
        out_path=ctx["out_path"],
        start=cut["start"],
        end=cut["end"],
        series=ctx["series"],
        part=ctx["part"],
        hook=ctx["hook"],
        accent=ctx["accent"],
        highlight=ctx["highlight"],
        audio_offset=audio_offset,
    )
    return {
        "vinfo": vinfo,
        "audio_offset": audio_offset,
        "sync_source": sync_source,
        "wav_path": wav_path,
        "segments": segments,
        "cut": cut,
        "spec_hash": spec_hash,
    }


def _select_reels(plan: dict[str, Any], ids_arg: str | None) -> list[dict[str, Any]]:
    reels = plan["reels"]
    if not ids_arg:
        return reels
    wanted = {x.strip() for x in ids_arg.split(",") if x.strip()}
    selected = [r for r in reels if str(r.get("id")) in wanted]
    missing = wanted - {str(r.get("id")) for r in selected}
    if missing:
        raise ValueError(f"Unknown reel id(s): {', '.join(sorted(missing))}")
    return selected


def cmd_preview(args: argparse.Namespace) -> int:
    plan_path = resolve_path(args.plan)
    plan_dir = plan_path.parent
    plan = _load_plan(plan_path)
    selected = _select_reels(plan, args.ids)

    probe_cache: dict[pathlib.Path, dict[str, Any]] = {}
    sync_cache: dict[tuple[pathlib.Path, int, pathlib.Path, int], tuple[float, str]] = {}
    whisper_cache: dict[tuple[pathlib.Path, float], list[dict[str, Any]]] = {}

    t0 = time.monotonic()
    rows: list[tuple[str, str, str, float, str, str, str]] = []

    for reel in selected:
        ctx = _reel_context(plan, reel, plan_dir)
        resolved = _resolve_reel_timing(ctx, reel, probe_cache, sync_cache, whisper_cache)
        cut = resolved["cut"]
        spec_hash = resolved["spec_hash"]
        events = build_caption_events(resolved["segments"], start=cut["start"], duration=cut["duration"])

        _generate_hf_preview_project(
            hf_dir=ctx["hf_dir"],
            reel_id=ctx["id"],
            input_path=ctx["input_path"],
            duration=cut["duration"],
            media_start=cut["start"],
            fps=resolved["vinfo"]["fps"],
            series=ctx["series"],
            part=ctx["part"],
            hook=ctx["hook"],
            accent=ctx["accent"],
            highlight=ctx["highlight"],
            events=events,
        )

        prev_status = reel.get("status")
        if prev_status in {"approved", "rendered"} and reel.get("approved_hash") == spec_hash:
            new_status = prev_status
        else:
            new_status = "previewed"
            reel.pop("approved_hash", None)
            reel.pop("approved_at", None)

        reel["resolved_start"] = cut["start"]
        reel["resolved_end"] = cut["end"]
        reel["resolved_duration"] = cut["duration"]
        reel["resolved_audio_offset"] = resolved["audio_offset"]
        reel["sync_source"] = resolved["sync_source"]
        reel["first_line"] = cut["first_line"]
        reel["last_line"] = cut["last_line"]
        reel["hf_project_dir"] = rel_display_path(ctx["hf_dir"])
        reel["spec_hash"] = spec_hash
        reel["status"] = new_status

        rows.append(
            (
                ctx["id"],
                new_status,
                f"{cut['start']:.2f}-{cut['end']:.2f} ({cut['duration']:.1f}s)",
                resolved["audio_offset"],
                ctx["hook"].replace("\n", " / "),
                cut["first_line"],
                cut["last_line"],
            )
        )

    save_json_atomic(plan_path, plan)
    elapsed = time.monotonic() - t0
    print(f"Prepared {len(rows)} HyperFrames preview project(s) in {elapsed:.2f}s ({rel_display_path(plan_path)}):")
    for rid, status, span, off, hook, first_ln, last_ln in rows:
        print(f"  - {rid} [{status}] | {span} | sync={off:+.3f}s | {hook}")
        print(f"      starts: \"{first_ln}\"")
        print(f"      ends:   \"{last_ln}\"")
    return 0


def _run_hf_preview_cli(hf_args: list[str], target_dir: pathlib.Path | None = None, timeout: int = 45) -> dict[str, Any]:
    cmd = ["npx", "hyperframes", "preview", *hf_args]
    if target_dir is not None:
        cmd.append(str(target_dir))
    res = subprocess.run(cmd, cwd=str(REPO_ROOT), capture_output=True, text=True, timeout=timeout)
    if res.returncode != 0:
        detail = (res.stderr or res.stdout).strip()
        raise RuntimeError(f"hyperframes preview failed ({' '.join(hf_args)}): {detail}")
    raw = res.stdout.strip()
    if not raw:
        return {}
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {"raw": raw}


def _running_hf_sessions() -> dict[pathlib.Path, dict[str, Any]]:
    data = _run_hf_preview_cli(["--list", "--json"])
    sessions = data.get("result", {}).get("sessions", []) if isinstance(data, dict) else []
    out: dict[pathlib.Path, dict[str, Any]] = {}
    for sess in sessions:
        pdir = sess.get("projectDir")
        if pdir:
            out[pathlib.Path(pdir).resolve()] = sess
    return out


def cmd_preview_server(args: argparse.Namespace) -> int:
    plan_path = resolve_path(args.plan)
    plan_dir = plan_path.parent
    plan = _load_plan(plan_path)

    if args.list:
        running = _running_hf_sessions()
        for reel in plan["reels"]:
            ctx = _reel_context(plan, reel, plan_dir)
            sess = running.get(ctx["hf_dir"].resolve())
            if sess:
                print(f"  {ctx['id']}: RUNNING -> {sess.get('studioUrl') or sess.get('serverUrl')} (pid {sess.get('pid')})")
            else:
                exists = (ctx["hf_dir"] / "index.html").is_file()
                print(f"  {ctx['id']}: {'stopped' if exists else 'not generated yet'} ({rel_display_path(ctx['hf_dir'])})")
        return 0

    if args.stop or args.stop_all:
        targets = plan["reels"] if args.stop_all else _select_reels(plan, args.stop)
        running = _running_hf_sessions()
        stopped = 0
        for reel in targets:
            ctx = _reel_context(plan, reel, plan_dir)
            if ctx["hf_dir"].resolve() in running:
                _run_hf_preview_cli(["--stop", "--json"], target_dir=ctx["hf_dir"])
                print(f"  Stopped preview server for {ctx['id']}")
                stopped += 1
        if stopped == 0:
            print("No running preview servers matched this plan.")
        return 0

    if args.all:
        targets = plan["reels"]
    elif args.id:
        targets = _select_reels(plan, args.id)
    elif args.ids:
        targets = _select_reels(plan, args.ids)
    else:
        raise SystemExit("Specify --id, --ids, --all, --list, --stop, or --stop-all.")

    running = _running_hf_sessions()
    for reel in targets:
        ctx = _reel_context(plan, reel, plan_dir)
        if not (ctx["hf_dir"] / "index.html").is_file():
            raise SystemExit(
                f"HyperFrames preview project missing for '{ctx['id']}'. Run 'preview' first."
            )
        resolved_hf = ctx["hf_dir"].resolve()
        sess = running.get(resolved_hf)
        if not sess:
            _run_hf_preview_cli(["--background", "--no-open", "--json"], target_dir=ctx["hf_dir"])
            running = _running_hf_sessions()
            sess = running.get(resolved_hf)
            if not sess:
                status_data = _run_hf_preview_cli(["--status", "--json"], target_dir=ctx["hf_dir"])
                sess = status_data.get("result") or status_data
        url = (sess or {}).get("studioUrl") or (sess or {}).get("serverUrl") or "(running)"
        print(f"  {ctx['id']}: {url}")
    return 0


def cmd_approve(args: argparse.Namespace) -> int:
    if not args.all and not args.ids:
        raise SystemExit("Specify --ids <id1,id2> or --all.")
    plan_path = resolve_path(args.plan)
    plan_dir = plan_path.parent
    plan = _load_plan(plan_path)
    targets = plan["reels"] if args.all else _select_reels(plan, args.ids)

    probe_cache: dict[pathlib.Path, dict[str, Any]] = {}
    sync_cache: dict[tuple[pathlib.Path, int, pathlib.Path, int], tuple[float, str]] = {}
    whisper_cache: dict[tuple[pathlib.Path, float], list[dict[str, Any]]] = {}

    if args.unapprove:
        for reel in targets:
            reel["status"] = "previewed" if reel.get("hf_project_dir") else "proposed"
            reel.pop("approved_hash", None)
            reel.pop("approved_at", None)
            print(f"  Unapproved: {reel['id']} -> {reel['status']}")
        save_json_atomic(plan_path, plan)
        return 0

    blocked = 0
    for reel in targets:
        ctx = _reel_context(plan, reel, plan_dir)
        if not (ctx["hf_dir"] / "index.html").is_file() or reel.get("status") == "proposed":
            print(f"  [SKIP] {ctx['id']}: not previewed yet. Run 'preview' first.")
            blocked += 1
            continue

        resolved = _resolve_reel_timing(ctx, reel, probe_cache, sync_cache, whisper_cache)
        cut = resolved["cut"]
        spec_hash = resolved["spec_hash"]
        if reel.get("spec_hash") and reel["spec_hash"] != spec_hash:
            print(f"  [SKIP] {ctx['id']}: modified since last preview. Re-run 'preview' before approving.")
            blocked += 1
            continue

        reel["resolved_start"] = cut["start"]
        reel["resolved_end"] = cut["end"]
        reel["resolved_duration"] = cut["duration"]
        reel["resolved_audio_offset"] = resolved["audio_offset"]
        reel["sync_source"] = resolved["sync_source"]
        reel["spec_hash"] = spec_hash
        reel["status"] = "approved"
        reel["approved_hash"] = spec_hash
        reel["approved_at"] = utc_iso_now()
        print(
            f"  Approved: {ctx['id']} ({cut['start']:.2f}-{cut['end']:.2f}, {cut['duration']:.1f}s, "
            f"offset={resolved['audio_offset']:+.3f}s)"
        )

    save_json_atomic(plan_path, plan)
    return 2 if blocked and blocked == len(targets) else 0


def detect_video_encoder(mode: str = "auto") -> str:
    if mode == "cpu":
        return "libx264"
    probe = subprocess.run(
        [
            "ffmpeg", "-v", "error",
            "-f", "lavfi", "-i", "color=c=black:s=320x240:d=0.1",
            "-c:v", "h264_nvenc", "-f", "null", "-",
        ],
        capture_output=True,
        text=True,
    )
    if probe.returncode == 0:
        return "h264_nvenc"
    if mode == "nvenc":
        raise RuntimeError(f"Requested NVENC encoder failed probe: {probe.stderr.strip()}")
    return "libx264"


def _video_codec_flags(encoder: str) -> list[str]:
    if encoder == "h264_nvenc":
        return ["-c:v", "h264_nvenc", "-preset", "p4", "-rc", "vbr", "-cq", "20", "-b:v", "0", "-pix_fmt", "yuv420p"]
    return ["-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p"]


def _escape_ass_filter_path(path: pathlib.Path) -> str:
    return str(path).replace("\\", "/").replace(":", "\\:").replace("'", "\\'")


def render_single_reel(
    *,
    input_path: pathlib.Path,
    whisper_segments: list[dict[str, Any]],
    out_path: pathlib.Path,
    source_duration: float,
    has_audio: bool,
    start: float,
    duration: float,
    series: str,
    part: str,
    hook: str,
    accent: str,
    highlight: str,
    encoder: str,
    allow_cpu_fallback: bool,
    reusable_banner: pathlib.Path | None = None,
    wav_path: pathlib.Path | None = None,
    audio_offset: float = 0.0,
) -> tuple[str, float, float, float | None]:
    """Render one 9:16 reel with fast downscaled blur + NVENC/x264 and atomic file write."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_out = out_path.with_name(f".{out_path.stem}.tmp{out_path.suffix}")
    end = min(source_duration, start + duration)

    t0 = time.monotonic()
    sync_drift: float | None = None
    try:
        with tempfile.TemporaryDirectory(prefix="fb_reel_") as td:
            td_p = pathlib.Path(td)
            banner_png = reusable_banner if (reusable_banner and reusable_banner.is_file()) else (td_p / "banner.png")
            if banner_png != reusable_banner:
                make_banner_png(banner_png, series, part, hook, accent_hex=accent, keyword_hex=highlight)

            ass_path = td_p / "captions.ass"
            events = build_caption_events(whisper_segments, start=start, duration=duration)
            write_ass_captions(events, ass_path, highlight_hex=highlight)

            ass_escaped = _escape_ass_filter_path(ass_path)
            fc_parts = [
                "[0:v]split=2[vbg][vfg]",
                "[vbg]scale=135:240:force_original_aspect_ratio=increase,crop=135:240,"
                "gblur=sigma=4,scale=1080:1920:flags=fast_bilinear,eq=brightness=-0.22:saturation=0.80[bg]",
                "[vfg]scale=1080:608:flags=lanczos[fg]",
                "[bg][fg]overlay=0:630[mid]",
                "[mid][1:v]overlay=0:0[with_banner]",
                f"[with_banner]ass='{ass_escaped}'[vout]",
            ]

            audio_map = "0:a:0?"
            if has_audio:
                afades = []
                if start > 0.1:
                    afades.append("afade=t=in:st=0:d=0.12")
                if end < source_duration - 0.1 and duration > 0.25:
                    afades.append(f"afade=t=out:st={max(0.0, duration - 0.15):.3f}:d=0.15")
                if afades:
                    fc_parts.append(f"[0:a]{','.join(afades)}[aout]")
                    audio_map = "[aout]"

            fc = ";".join(fc_parts)

            def _run_ffmpeg(enc_name: str) -> None:
                cmd = ["ffmpeg", "-y", "-v", "error"]
                if start > 0.0:
                    cmd += ["-ss", f"{start:.3f}"]
                cmd += ["-i", str(input_path), "-i", str(banner_png)]
                if duration > 0.0 and (start > 0.0 or end < source_duration - 0.05):
                    cmd += ["-t", f"{duration:.3f}"]
                cmd += [
                    "-filter_complex", fc,
                    "-map", "[vout]",
                    "-map", audio_map,
                    *_video_codec_flags(enc_name),
                    "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart",
                    "-f", "mp4",
                    str(tmp_out),
                ]
                subprocess.run(cmd, check=True, capture_output=True, text=True)

            used_encoder = encoder
            try:
                _run_ffmpeg(encoder)
            except subprocess.CalledProcessError as exc:
                if encoder == "h264_nvenc" and allow_cpu_fallback:
                    used_encoder = "libx264"
                    _run_ffmpeg(used_encoder)
                else:
                    raise RuntimeError(f"FFmpeg failed for {out_path.name}: {exc.stderr.strip()}") from exc

        if wav_path is not None and has_audio:
            sync_drift, _ = verify_reel_audio_sync(
                tmp_out,
                wav_path,
                resolved_start=start,
                audio_offset=audio_offset,
                reel_duration=duration,
            )

        tmp_out.replace(out_path)
    except BaseException:
        tmp_out.unlink(missing_ok=True)
        raise

    elapsed = round(time.monotonic() - t0, 2)
    size_mb = round(out_path.stat().st_size / (1024 * 1024), 2)
    return used_encoder, elapsed, size_mb, sync_drift


def cmd_render(args: argparse.Namespace) -> int:
    plan_path = resolve_path(args.plan)
    plan_dir = plan_path.parent
    plan = _load_plan(plan_path)
    targets = _select_reels(plan, args.ids)

    probe_cache: dict[pathlib.Path, dict[str, Any]] = {}
    sync_cache: dict[tuple[pathlib.Path, int, pathlib.Path, int], tuple[float, str]] = {}
    whisper_cache: dict[tuple[pathlib.Path, float], list[dict[str, Any]]] = {}

    jobs: list[dict[str, Any]] = []
    blocked_count = 0
    cached_count = 0

    for reel in targets:
        ctx = _reel_context(plan, reel, plan_dir)
        resolved = _resolve_reel_timing(ctx, reel, probe_cache, sync_cache, whisper_cache)
        vinfo = resolved["vinfo"]
        segments = resolved["segments"]
        cut = resolved["cut"]
        spec_hash = resolved["spec_hash"]

        status = reel.get("status", "proposed")
        approved_ok = status in {"approved", "rendered"} and reel.get("approved_hash") == spec_hash
        if not approved_ok and not args.force_unapproved:
            reason = (
                "modified since approval — re-run 'preview' and 'approve'"
                if status in {"approved", "rendered"}
                else f"status is '{status}' — preview and approve first"
            )
            print(f"  [BLOCKED] {ctx['id']}: {reason}")
            blocked_count += 1
            continue

        if (
            not args.force
            and status == "rendered"
            and reel.get("rendered_hash") == spec_hash
            and ctx["out_path"].is_file()
        ):
            print(f"  [SKIP cached] {ctx['id']} -> {rel_display_path(ctx['out_path'])}")
            cached_count += 1
            continue

        banner_candidate = ctx["hf_dir"] / "assets" / "banner.png"
        reusable_banner = banner_candidate if (banner_candidate.is_file() and reel.get("spec_hash") == spec_hash) else None
        jobs.append(
            {
                "reel": reel,
                "ctx": ctx,
                "vinfo": vinfo,
                "segments": segments,
                "cut": cut,
                "spec_hash": spec_hash,
                "audio_offset": resolved["audio_offset"],
                "sync_source": resolved["sync_source"],
                "wav_path": resolved["wav_path"],
                "reusable_banner": reusable_banner,
            }
        )

    if not jobs:
        if blocked_count and not cached_count:
            print("No approved reels ready to render.")
            return 2
        return 0

    encoder = detect_video_encoder(args.encoder)
    allow_fallback = args.encoder == "auto"
    workers = max(1, min(args.workers, 4, len(jobs)))
    print(f"Rendering {len(jobs)} approved reel(s) with {encoder} (workers={workers})...")

    wall_t0 = time.monotonic()
    failures = 0

    def _run_job(job: dict[str, Any]) -> tuple[dict[str, Any], str, float, float, float | None]:
        ctx = job["ctx"]
        cut = job["cut"]
        enc_used, elapsed, size_mb, sync_drift = render_single_reel(
            input_path=ctx["input_path"],
            whisper_segments=job["segments"],
            out_path=ctx["out_path"],
            source_duration=job["vinfo"]["duration"],
            has_audio=job["vinfo"]["has_audio"],
            start=cut["start"],
            duration=cut["duration"],
            series=ctx["series"],
            part=ctx["part"],
            hook=ctx["hook"],
            accent=ctx["accent"],
            highlight=ctx["highlight"],
            encoder=encoder,
            allow_cpu_fallback=allow_fallback,
            reusable_banner=job["reusable_banner"],
            wav_path=job["wav_path"],
            audio_offset=job["audio_offset"],
        )
        return job, enc_used, elapsed, size_mb, sync_drift

    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = [pool.submit(_run_job, job) for job in jobs]
        for fut in as_completed(futures):
            try:
                job, enc_used, elapsed, size_mb, sync_drift = fut.result()
                reel = job["reel"]
                ctx = job["ctx"]
                cut = job["cut"]
                reel["resolved_start"] = cut["start"]
                reel["resolved_end"] = cut["end"]
                reel["resolved_duration"] = cut["duration"]
                reel["resolved_audio_offset"] = job["audio_offset"]
                reel["sync_source"] = job["sync_source"]
                reel["spec_hash"] = job["spec_hash"]
                reel["status"] = "rendered"
                reel["rendered_hash"] = job["spec_hash"]
                reel["rendered_at"] = utc_iso_now()
                reel["render_seconds"] = elapsed
                reel["file_size_mb"] = size_mb
                reel["encoder_used"] = enc_used
                if sync_drift is not None:
                    reel["sync_drift_s"] = sync_drift
                sync_note = f", sync={sync_drift * 1000:+.0f}ms" if sync_drift is not None else ""
                print(
                    f"  [DONE] {ctx['id']} ({enc_used}, {elapsed:.1f}s, {size_mb:.1f} MB{sync_note}) -> {rel_display_path(ctx['out_path'])}"
                )
            except Exception as exc:
                failures += 1
                print(f"  [ERROR] {exc}", file=sys.stderr)

    save_json_atomic(plan_path, plan)
    wall_elapsed = time.monotonic() - wall_t0
    print(f"Batch render finished in {wall_elapsed:.1f}s (done={len(jobs) - failures}, cached={cached_count}, blocked={blocked_count}, errors={failures}).")
    return 1 if failures else (2 if blocked_count and len(jobs) == failures else 0)


def run_legacy_single_clip(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description="Export a 16:9 chapter MP4 as a 9:16 Facebook Reel with hook banner + WhisperX captions.")
    ap.add_argument("--input", required=True, help="Input 16:9 MP4 path")
    ap.add_argument("--whisper", required=True, help="WhisperX JSON path for word-synced captions")
    ap.add_argument("--out", required=True, help="Output 9:16 MP4 path")
    ap.add_argument("--part", default="PART 1", help="Part badge label (e.g. 'PART 1')")
    ap.add_argument("--series", default="THE CAPE FILES", help="Series name in badge")
    ap.add_argument("--hook", required=True, help="Top hook headline (use \\n for manual line break, *word* to highlight)")
    ap.add_argument("--accent", default="#38C172", help="Accent hex color (default Doom emerald #38C172)")
    ap.add_argument("--highlight", default="#FFE066", help="Active caption/keyword hex color")
    ap.add_argument("--start", type=float, default=None, help="Optional trim start in seconds")
    ap.add_argument("--duration", type=float, default=None, help="Optional trim duration in seconds")
    ap.add_argument("--audio-offset", type=float, default=None, help="Manual lead-in offset in seconds (auto-detected if omitted)")
    ap.add_argument("--narration-wav", default=None, help="Optional narration WAV path for automatic audio sync detection/verification")
    ap.add_argument("--encoder", choices=["auto", "nvenc", "cpu"], default="auto", help="Video encoder (default auto)")
    args = ap.parse_args(argv)

    in_path = resolve_path(args.input)
    wh_path = resolve_path(args.whisper)
    out_path = resolve_out_path(args.out)

    vinfo = probe_video_info(in_path)
    explicit_wav = find_narration_wav(wh_path, args.narration_wav) if args.narration_wav else None
    audio_offset, sync_source, wav_path = detect_audio_sync_offset(
        in_path,
        wh_path,
        explicit_offset=args.audio_offset,
        explicit_wav=explicit_wav,
    )
    segments = load_whisper(wh_path, audio_offset=audio_offset)
    start = max(0.0, float(args.start)) if args.start is not None else max(0.0, audio_offset)
    duration = float(args.duration) if args.duration is not None else max(0.2, vinfo["duration"] - start)
    duration = min(duration, max(0.2, vinfo["duration"] - start))

    encoder = detect_video_encoder(args.encoder)
    print(f"Running FFmpeg FB Reel export ({encoder}, offset={audio_offset:+.3f}s [{sync_source}])...")
    enc_used, elapsed, size_mb, sync_drift = render_single_reel(
        input_path=in_path,
        whisper_segments=segments,
        out_path=out_path,
        source_duration=vinfo["duration"],
        has_audio=vinfo["has_audio"],
        start=start,
        duration=duration,
        series=args.series,
        part=args.part,
        hook=args.hook,
        accent=args.accent,
        highlight=args.highlight,
        encoder=encoder,
        allow_cpu_fallback=(args.encoder == "auto"),
        wav_path=wav_path,
        audio_offset=audio_offset,
    )
    sync_note = f", sync={sync_drift * 1000:+.0f}ms" if sync_drift is not None else ""
    print(f"Exported FB Reel ({enc_used}, {elapsed:.1f}s{sync_note}): {out_path} ({size_mb:.1f} MB)")
    return 0


def build_subcommand_parser() -> argparse.ArgumentParser:
    ap = argparse.ArgumentParser(
        prog="export_fb_reel.py",
        description="The Cape Files Reels Pipeline: digest -> preview (HyperFrames Studio) -> approve -> GPU render.",
    )
    sub = ap.add_subparsers(dest="command", required=True)

    p_dig = sub.add_parser("digest", help="Compress chapter WhisperX transcripts into a compact segment digest.")
    p_dig.add_argument("target", nargs="?", help="Episode directory (e.g. episodes/doctor-doom)")
    p_dig.add_argument("--input", help="Ad-hoc input MP4 (paired with --whisper)")
    p_dig.add_argument("--whisper", help="Ad-hoc WhisperX JSON (paired with --input)")
    p_dig.add_argument("--chapters", help="Comma-separated chapter filter (e.g. p1,p3)")
    p_dig.add_argument("--audio-offset", type=float, default=None, help="Manual lead-in offset in seconds (auto-detected if omitted)")
    p_dig.add_argument("--narration-wav", default=None, help="Optional narration WAV path for automatic sync offset detection")
    p_dig.add_argument("--json", action="store_true", help="Output compact JSON instead of plain text")

    p_prev = sub.add_parser("preview", help="Generate instant HyperFrames Studio preview projects from reels_plan.json.")
    p_prev.add_argument("plan", help="Path to reels_plan.json")
    p_prev.add_argument("--ids", help="Comma-separated reel IDs to preview")

    p_srv = sub.add_parser("preview-server", help="Start, list, or stop HyperFrames Studio preview servers for a plan.")
    p_srv.add_argument("plan", help="Path to reels_plan.json")
    p_srv.add_argument("--id", help="Start/get Studio server for one reel ID")
    p_srv.add_argument("--ids", help="Start/get Studio servers for comma-separated reel IDs")
    p_srv.add_argument("--all", action="store_true", help="Start Studio servers for all reels in plan")
    p_srv.add_argument("--list", action="store_true", help="List Studio preview status for reels in plan")
    p_srv.add_argument("--stop", help="Stop Studio server for one or more comma-separated reel IDs")
    p_srv.add_argument("--stop-all", action="store_true", help="Stop all Studio servers belonging to this plan")

    p_app = sub.add_parser("approve", help="Approve previewed reels so they can be GPU-rendered.")
    p_app.add_argument("plan", help="Path to reels_plan.json")
    p_app.add_argument("--ids", help="Comma-separated reel IDs to approve")
    p_app.add_argument("--all", action="store_true", help="Approve all previewed reels in plan")
    p_app.add_argument("--unapprove", action="store_true", help="Revoke approval for selected reels")

    p_ren = sub.add_parser("render", help="Batch-render approved reels in parallel via FFmpeg GPU/CPU.")
    p_ren.add_argument("plan", help="Path to reels_plan.json")
    p_ren.add_argument("--ids", help="Comma-separated reel IDs to render")
    p_ren.add_argument("--workers", type=int, default=2, help="Concurrent FFmpeg workers (1-4, default 2)")
    p_ren.add_argument("--encoder", choices=["auto", "nvenc", "cpu"], default="auto", help="Video encoder (default auto)")
    p_ren.add_argument("--force", action="store_true", help="Re-render even if output hash is already cached")
    p_ren.add_argument("--force-unapproved", action="store_true", help="Bypass the approval gate (use only when explicitly asked)")

    return ap


def main(argv: list[str] | None = None) -> int:
    args_list = list(sys.argv[1:] if argv is None else argv)
    if args_list and args_list[0] not in SUBCOMMANDS and args_list[0] not in {"-h", "--help"}:
        return run_legacy_single_clip(args_list)

    if args_list and args_list[0] in {"-h", "--help"} and "--input" in args_list:
        return run_legacy_single_clip(args_list)

    parser = build_subcommand_parser()
    if not args_list:
        parser.print_help()
        print("\nLegacy single-clip mode also supported: --input <mp4> --whisper <json> --hook <text> --out <mp4>")
        return 0

    parsed = parser.parse_args(args_list)
    dispatch = {
        "digest": cmd_digest,
        "preview": cmd_preview,
        "preview-server": cmd_preview_server,
        "approve": cmd_approve,
        "render": cmd_render,
    }
    return dispatch[parsed.command](parsed)


if __name__ == "__main__":
    raise SystemExit(main())
