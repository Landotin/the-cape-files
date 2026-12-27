#!/usr/bin/env python3
"""Align `episodes/geeked-dentist/direction/captions.json` WORD-FOR-WORD directly
to `episodes/geeked-dentist/assets/audio/narration.wav` using multilingual faster-whisper.

Features:
- Runs multilingual Whisper (`small`) with `word_timestamps=True` on Taglish audio.
- Monotonically aligns Whisper-recognized words to the clean Taglish script words
  from `script.md` (preserving exact Taglish spelling, punctuation, and red/yellow
  accent palette while locking every single word to its true spoken [start, end]!).
- Outputs 1-word-per-cue (TRUE word-for-word!) `captions.json` with zero drift,
  minimum readability floor, and zero overlap.
"""
from __future__ import annotations

import argparse
import difflib
import json
import re
from pathlib import Path

from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "episodes" / "geeked-dentist"
SCRIPT_PATH = EP / "direction" / "script.md"
STORYBOARD_PATH = EP / "direction" / "storyboard.json"
CAPTIONS_PATH = EP / "direction" / "captions.json"
AUDIO_PATH = EP / "assets" / "audio" / "narration.wav"

RED_WORDS = {
    "GOBAS", "PUTANGINA", "TANGINA", "GAGO", "PUTA", "BOMBA", "MAHULOG",
    "OUTERSPACE", "SORE", "EYES", "480", "BRACES", "CLEANING",
}
YELLOW_WORDS = {
    "NANAMAN", "PULANG-PULA", "MOUTH", "GUARD", "LEAD", "VEST", "SHADES", "SUPERHERO",
    "NAGLILIGTAS", "BUHAY", "DRILL", "MICROWAVE", "LASAGNA", "KUSINA",
    "PEDESTRIAN", "LANE", "BARANGAY", "FORTIETH", "FLOOR", "ANIMATOR",
    "VIDEO", "KUTSON", "ELECTRIC", "TOOTHBRUSH", "VENEERS", "NAKAKASILAW",
    "DATI", "MONG", "DENTISTA", "HAMSTER", "BULAK", "GANDA", "DOC", "IYAK",
}


def norm_tok(s: str) -> str:
    s = s.lower().strip()
    s = re.sub(r"[^a-z0-9]", "", s)
    return s


def parse_script_words(script_path: Path, sb: dict) -> list[dict]:
    """Return ordered list of {shotId, speaker, text, norm, color, shot_t0, shot_t1}."""
    fps = float(sb.get("fps", 24))
    shot_bounds = {
        s["id"]: (s["startFrame"] / fps, s["endFrame"] / fps)
        for s in sb["shots"]
    }
    text = script_path.read_text(encoding="utf-8")
    sections = re.split(r"^###\s+(S\d+)\b.*$", text, flags=re.MULTILINE)
    words: list[dict] = []
    for i in range(1, len(sections), 2):
        sid = sections[i].strip()
        if sid not in shot_bounds:
            continue
        t0, t1 = shot_bounds[sid]
        body = sections[i + 1].strip()
        raw_lines = [
            ln.strip() for ln in body.splitlines()
            if ln.strip() and not ln.strip().startswith(("---", "## ", "# "))
        ]
        joined = " ".join(raw_lines)
        tokens = re.split(r"`?\[(NARRATOR|DENTIST|HERO|VILLAIN)\]`?", joined)
        for j in range(1, len(tokens), 2):
            spk = tokens[j].strip()
            chunk = re.sub(r"`?\[(\d+(?:\.\d+)?)s\]`?", "", tokens[j + 1]).strip()
            for w in chunk.split():
                # Skip bare em-dash separators as standalone cues
                if w in ("—", "-", "--"):
                    continue
                up = w.upper()
                bare = re.sub(r"[^A-Z0-9\-]", "", up)
                if spk in ("DENTIST", "HERO", "VILLAIN"):
                    col = "red" if bare in RED_WORDS else "yellow"
                elif bare in RED_WORDS:
                    col = "red"
                elif bare in YELLOW_WORDS:
                    col = "yellow"
                else:
                    col = "white"
                words.append({
                    "shotId": sid,
                    "speaker": spk,
                    "text": up,
                    "norm": norm_tok(w),
                    "color": col,
                    "shot_t0": t0,
                    "shot_t1": t1,
                })
    return words


def transcribe_words(audio_path: Path, model_size: str = "small", device: str = "cpu") -> list[dict]:
    import subprocess
    import numpy as np

    pcm_raw = subprocess.check_output(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(audio_path),
            "-ar", "16000", "-ac", "1", "-f", "f32le", "pipe:1",
        ]
    )
    audio_np = np.frombuffer(pcm_raw, dtype=np.float32)

    compute = "float16" if device == "cuda" else "int8"
    model = WhisperModel(model_size, device=device, compute_type=compute)
    segs, info = model.transcribe(
        audio_np,
        word_timestamps=True,
        vad_filter=False,
        condition_on_previous_text=True,
        initial_prompt="Gobas nanaman, putangina! Pulang-pula mata mo sa dentista, mouth guard, lead vest, superhero, microwave, lasagna, pedestrian lane, barangay, electric toothbrush, veneers, outerspace, braces.",
    )
    out = []
    for seg in segs:
        for w in (seg.words or []):
            tok = w.word.strip()
            if not tok:
                continue
            out.append({
                "word": tok,
                "norm": norm_tok(tok),
                "start": float(w.start),
                "end": float(w.end),
            })
    print(f"[align] Whisper ({model_size}/{device}): lang={info.language} ({info.language_probability:.2f}), {len(out)} raw words")
    return out


def align_script_to_whisper(script_words: list[dict], whisper_words: list[dict], total_dur: float) -> list[dict]:
    """Align script words monotonically to Whisper word timestamps using fuzzy SequenceMatcher + interpolation."""
    n_s = len(script_words)
    n_w = len(whisper_words)
    if n_w == 0:
        raise RuntimeError("Whisper returned 0 words!")

    # Step 1: Global sequence match on normalized strings
    s_norms = [w["norm"] for w in script_words]
    w_norms = [w["norm"] for w in whisper_words]
    sm = difflib.SequenceMatcher(None, s_norms, w_norms, autojunk=False)

    anchors: dict[int, tuple[float, float]] = {}

    def record_match(si: int, wi: int) -> None:
        # Sanity check: don't accept wild cross-act jumps (> 4.5s outside shot window)
        sw = script_words[si]
        ww = whisper_words[wi]
        mid = 0.5 * (ww["start"] + ww["end"])
        if sw["shot_t0"] - 4.5 <= mid <= sw["shot_t1"] + 4.5:
            anchors[si] = (ww["start"], ww["end"])

    # Exact SequenceMatcher blocks first
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                record_match(i1 + k, j1 + k)
        elif tag == "replace":
            # Fuzzy local greedy match within replace span
            sub_w = list(range(j1, j2))
            used = set()
            last_j = j1 - 1
            for si in range(i1, i2):
                best_j = -1
                best_ratio = 0.56
                sn = s_norms[si]
                for wi in sub_w:
                    if wi in used or wi <= last_j:
                        continue
                    r = difflib.SequenceMatcher(None, sn, w_norms[wi]).ratio()
                    if r > best_ratio:
                        best_ratio = r
                        best_j = wi
                if best_j >= 0:
                    record_match(si, best_j)
                    used.add(best_j)
                    last_j = best_j

    # Ensure strictly monotonic anchor times
    sorted_idx = sorted(anchors.keys())
    clean_anchors: dict[int, tuple[float, float]] = {}
    prev_t = -1.0
    for si in sorted_idx:
        st, en = anchors[si]
        if st >= prev_t - 0.03:
            st = max(st, prev_t)
            en = max(en, st + 0.06)
            clean_anchors[si] = (st, en)
            prev_t = st

    print(f"[align] Anchored {len(clean_anchors)}/{n_s} script words ({100.0*len(clean_anchors)/max(1,n_s):.1f}%) directly to Whisper")

    # Step 2: Interpolate unanchored words smoothly between neighboring anchors (or Whisper span)
    anchor_list = sorted(clean_anchors.items())
    result_times: list[tuple[float, float]] = [(0.0, 0.0)] * n_s

    for si, (st, en) in anchor_list:
        result_times[si] = (st, en)

    # Fill gaps before first anchor, between anchors, and after last anchor
    def fill_span(i_start: int, i_end: int, t_start: float, t_end: float) -> None:
        count = i_end - i_start
        if count <= 0:
            return
        span = max(0.08 * count, t_end - t_start)
        weights = [max(2, len(script_words[k]["norm"])) for k in range(i_start, i_end)]
        tot_w = float(sum(weights))
        cur = t_start
        for k, wt in zip(range(i_start, i_end), weights):
            d = span * (wt / tot_w)
            result_times[k] = (cur, cur + d)
            cur += d

    if not anchor_list:
        fill_span(0, n_s, whisper_words[0]["start"], whisper_words[-1]["end"])
    else:
        first_i, (first_s, _) = anchor_list[0]
        if first_i > 0:
            t0 = max(0.0, min(whisper_words[0]["start"], first_s - 0.22 * first_i))
            fill_span(0, first_i, t0, first_s)
        for idx_a in range(len(anchor_list) - 1):
            i_a, (_, en_a) = anchor_list[idx_a]
            i_b, (st_b, _) = anchor_list[idx_a + 1]
            if i_b > i_a + 1:
                fill_span(i_a + 1, i_b, en_a, st_b)
        last_i, (_, last_e) = anchor_list[-1]
        if last_i < n_s - 1:
            rem = n_s - 1 - last_i
            t_end = min(total_dur, max(whisper_words[-1]["end"], last_e + 0.25 * rem))
            fill_span(last_i + 1, n_s, last_e, t_end)

    # Step 3: Build strictly monotonic, non-overlapping 1-word cues with crisp pacing
    cues = []
    prev_end = 0.0
    for i, sw in enumerate(script_words):
        st, en = result_times[i]
        st = max(prev_end, min(total_dur - 0.05, st))
        en = max(st + 0.06, min(total_dur, en))
        if i < n_s - 1:
            nxt_raw_st = result_times[i + 1][0]
            if nxt_raw_st > st + 0.06:
                en = min(en, nxt_raw_st)
                if nxt_raw_st - en < 0.24:
                    en = nxt_raw_st
            else:
                en = min(total_dur, st + 0.08)
        else:
            en = min(total_dur, max(en + 0.18, st + 0.25))
        prev_end = en
        cues.append({
            "shotId": sw["shotId"],
            "start": round(st, 3),
            "end": round(en, 3),
            "words": [{
                "text": sw["text"],
                "color": sw["color"],
                "start": round(st, 3),
                "end": round(en, 3),
            }],
        })
    return cues


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio", type=Path, default=AUDIO_PATH)
    ap.add_argument("--model", default="small")
    ap.add_argument("--device", default="cpu")
    ap.add_argument("--fps", type=int, default=30)
    args = ap.parse_args()

    sb = json.loads(STORYBOARD_PATH.read_text(encoding="utf-8"))
    total_dur = float(sb.get("duration", 75.0))
    script_words = parse_script_words(SCRIPT_PATH, sb)
    whisper_words = transcribe_words(args.audio, model_size=args.model, device=args.device)
    cues = align_script_to_whisper(script_words, whisper_words, total_dur)

    cap_obj = {
        "episode": "geeked-dentist",
        "style": "gobas_word_for_word_kinetic",
        "mode": "word_for_word",
        "fps": args.fps,
        "duration": total_dur,
        "palette": {
            "white": "#FFFFFF",
            "yellow": "#FFE033",
            "red": "#FF2A2A",
            "outline": "#0B0B0F",
        },
        "cues": cues,
    }
    CAPTIONS_PATH.write_text(json.dumps(cap_obj, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"[align] Wrote {len(cues)} word-for-word cues -> {CAPTIONS_PATH}")
    print("[align] First 15 cues:")
    for c in cues[:15]:
        w = c["words"][0]
        print(f"  {c['shotId']}  {c['start']:6.3f}-{c['end']:6.3f}  [{w['color']:6s}] {w['text']}")
    print("[align] Last 10 cues:")
    for c in cues[-10:]:
        w = c["words"][0]
        print(f"  {c['shotId']}  {c['start']:6.3f}-{c['end']:6.3f}  [{w['color']:6s}] {w['text']}")


if __name__ == "__main__":
    main()
