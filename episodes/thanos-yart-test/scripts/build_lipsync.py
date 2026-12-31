#!/usr/bin/env python3
"""Deterministic Phoneme + Audio-RMS Lip-Sync & Speech-Energy Compiler for `thanos-yart-test`.

Reads:
  - `assets/audio/narration.wav` (mastered audio track for real frame-accurate RMS loudness)
  - `assets/audio/thanos_yart_rvc_story_timeline.json` (exact speaker ownership per line!)
  - `manifest/narration.json` (word-level timestamps)

Writes:
  - `manifest/lipsync.json` — per-frame (24 fps, cleanly held to 12 fps "on 2s") speaker ID,
    exact lineless South Park viseme (`viseme_ah`, `viseme_oh`, `viseme_ee`, `viseme_fv`,
    `viseme_mbp`, `viseme_mid`, `viseme_shout`, or `null` on silence/narrator), plus
    normalized `energy` (0..1) to drive speech-locked micro head/body bounce!
"""
from __future__ import annotations

import json
import math
import pathlib
import re
import subprocess
import numpy as np

EP = pathlib.Path(__file__).resolve().parent.parent
WAV_PATH = EP / "assets" / "audio" / "narration.wav"
TL_PATH = EP / "assets" / "audio" / "thanos_yart_rvc_story_timeline.json"
NARR_PATH = EP / "manifest" / "narration.json"
OUT_PATH = EP / "manifest" / "lipsync.json"

FPS = 24
SR = 16000

SPEAKER_TO_ACTOR = {
    "THANOS": "thanos_chill",
    "MAW": "ebony_maw",
    "TONY": "tony_stark",
    "THOR": "thor",
    "NARRATOR": None,
}

# Loud shout lines where high-RMS peaks trigger `viseme_shout`
SHOUT_LINES = {"L08", "L11", "L13", "L19"}


def load_mono_audio(path: pathlib.Path) -> np.ndarray:
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    )
    return np.frombuffer(raw, dtype=np.float32)


def word_to_visemes(word: str) -> list[str]:
    """Map an English word to a sequence of South Park speech visemes."""
    w = re.sub(r"[^a-z]", "", word.lower())
    if not w:
        return ["viseme_mid"]
    seq: list[str] = []
    i = 0
    n = len(w)
    while i < n:
        two = w[i : i + 2]
        ch = w[i]
        if two in ("th", "ph"):
            v = "viseme_fv"
            i += 2
        elif two in ("oo", "ou", "ow", "aw", "au", "oa"):
            v = "viseme_oh"
            i += 2
        elif two in ("ee", "ea", "ie", "ey", "ch", "sh"):
            v = "viseme_ee"
            i += 2
        elif two in ("ai", "ay", "ah", "ar"):
            v = "viseme_ah"
            i += 2
        elif ch in "mbp":
            v = "viseme_mbp"
            i += 1
        elif ch in "fv":
            v = "viseme_fv"
            i += 1
        elif ch in "ou":
            v = "viseme_oh"
            i += 1
        elif ch in "w":
            v = "viseme_oh"
            i += 1
        elif ch in "ei":
            v = "viseme_ee"
            i += 1
        elif ch in "a":
            v = "viseme_ah"
            i += 1
        elif ch in "szcxj":
            v = "viseme_ee"
            i += 1
        else:
            v = "viseme_mid"
            i += 1
        # Avoid back-to-back identical consonant clutter, but keep vowel holds!
        if not seq or seq[-1] != v or v in ("viseme_ah", "viseme_oh", "viseme_ee"):
            seq.append(v)
    return seq or ["viseme_mid"]


def main() -> None:
    audio = load_mono_audio(WAV_PATH)
    tl = json.loads(TL_PATH.read_text(encoding="utf-8"))
    narr = json.loads(NARR_PATH.read_text(encoding="utf-8"))

    total_frames = int(narr.get("total_frames") or round(float(tl["total_duration"]) * FPS))
    lines = tl["lines"]
    words = narr["words"]

    # Index words by line_id for fast lookup
    words_by_line: dict[str, list[dict]] = {}
    for wd in words:
        words_by_line.setdefault(wd.get("line_id", ""), []).append(wd)

    # Compute per-frame RMS energy (24 fps window) and normalize per line
    spf = SR / FPS
    raw_rms = np.zeros(total_frames, dtype=np.float32)
    for f in range(total_frames):
        s0 = int(f * spf)
        s1 = min(len(audio), int((f + 1) * spf))
        if s1 > s0:
            seg = audio[s0:s1]
            raw_rms[f] = float(np.sqrt(np.mean(seg * seg) + 1e-12))

    # Global 95th percentile loudness for clean dynamic scaling
    nonzero = raw_rms[raw_rms > 0.008]
    ref_rms = float(np.percentile(nonzero, 92)) if len(nonzero) else 0.12
    ref_rms = max(ref_rms, 0.04)

    frames_out: list[dict] = []
    # Quantize mouth swaps cleanly to 12fps ("on 2s": even frame computes, odd frame holds!)
    for f in range(total_frames):
        f_eval = f - (f % 2)  # 12fps step lock!
        t = (f_eval + 0.5) / FPS
        rms_pair = float(0.5 * (raw_rms[f_eval] + raw_rms[min(total_frames - 1, f_eval + 1)]))
        energy = max(0.0, min(1.0, rms_pair / ref_rms))

        active_line = None
        for ln in lines:
            if float(ln["start"]) - 0.02 <= t <= float(ln["end"]) + 0.02:
                active_line = ln
                break

        if not active_line:
            frames_out.append({"s": None, "m": None, "e": 0.0})
            continue

        actor_id = SPEAKER_TO_ACTOR.get(active_line["speaker"])
        if not actor_id:
            frames_out.append({"s": None, "m": None, "e": round(energy, 3)})
            continue

        # Strictly gate silence / breath pauses so mouth closes cleanly!
        if rms_pair < 0.014:
            frames_out.append({"s": actor_id, "m": None, "e": 0.0})
            continue

        # Find active word at time t inside this line
        lid = active_line["id"]
        line_words = words_by_line.get(lid, [])
        active_word = None
        for wd in line_words:
            if float(wd["start"]) - 0.03 <= t <= float(wd["end"]) + 0.03:
                active_word = wd
                break

        # Non-word vocal sounds inside line (e.g., [sigh], [cough], [gasp], [chuckle], [groan])
        if active_word is None:
            ltxt = active_line.get("text", "").lower()
            if "[gasp]" in ltxt or "[sigh]" in ltxt or "[groan]" in ltxt:
                vis = "viseme_oh" if energy < 0.55 else "viseme_ah"
            elif "[chuckle]" in ltxt or "[laugh]" in ltxt:
                vis = "open_happy" if (f_eval // 2) % 2 == 0 else "viseme_ee"
            elif "[cough]" in ltxt:
                vis = "viseme_ah" if energy > 0.35 else "viseme_mid"
            else:
                vis = "viseme_mid" if energy < 0.45 else "viseme_ah"
        else:
            seq = word_to_visemes(active_word["word"])
            w_dur = max(0.06, float(active_word["end"]) - float(active_word["start"]))
            frac = max(0.0, min(0.999, (t - float(active_word["start"])) / w_dur))
            vis = seq[int(frac * len(seq))]
            # Elevate wide open vowels on loud shout lines!
            if lid in SHOUT_LINES and energy > 0.72 and vis in ("viseme_ah", "viseme_mid"):
                vis = "viseme_shout"
            elif energy < 0.14 and vis not in ("viseme_mbp", "viseme_fv"):
                vis = "viseme_mid"

        frames_out.append({"s": actor_id, "m": vis, "e": round(energy, 3)})

    out = {
        "fps": FPS,
        "totalFrames": total_frames,
        "frames": frames_out,
    }
    OUT_PATH.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
    speaking_frames = sum(1 for x in frames_out if x["m"] is not None)
    print(f"Wrote {OUT_PATH}: {total_frames} frames ({speaking_frames} active lip-sync frames across {len(lines)} lines)")


if __name__ == "__main__":
    main()
