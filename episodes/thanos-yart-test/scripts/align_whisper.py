#!/usr/bin/env python3
"""Align all 24 stitched line WAVs to exact clean script words via faster-whisper (CPU int8).

Reads:
  - `assets/audio/thanos_yart_rvc_story_timeline.json`
  - `assets/audio/narration.wav` (master duration)
Writes:
  - `manifest/narration.json` (monotonic word timestamps mapped to clean caption text)
"""
from __future__ import annotations

import json
import math
import pathlib
import re
import subprocess
import numpy as np
from faster_whisper import WhisperModel

EP = pathlib.Path(__file__).resolve().parent.parent
AUDIO_DIR = EP / "assets" / "audio"
TL_PATH = AUDIO_DIR / "thanos_yart_rvc_story_timeline.json"
OUT_PATH = EP / "manifest" / "narration.json"
FPS = 24


def decode_16k(path: pathlib.Path) -> np.ndarray:
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"]
    )
    return np.frombuffer(raw, dtype=np.float32)


def clean_script_words(text: str) -> list[str]:
    no_tags = re.sub(r"\[[^\]]+\]", " ", text)
    return [w for w in no_tags.strip().split() if w]


def main() -> None:
    tl = json.loads(TL_PATH.read_text(encoding="utf-8"))
    model = WhisperModel("base.en", device="cpu", compute_type="int8")

    all_words: list[dict] = []
    for ln in tl["lines"]:
        lid = ln["id"]
        spk = ln["speaker"]
        lstart = float(ln["start"])
        ldur = float(ln["duration"])
        lend = float(ln["end"])
        target_words = clean_script_words(ln["text"])
        if not target_words:
            continue

        # Prefer processed clip in _proc/ so speed/trim matches stitched master 1:1!
        proc_matches = sorted((AUDIO_DIR / "_proc").glob(f"*_{lid}.wav"))
        src = proc_matches[0] if proc_matches else pathlib.Path(ln["file"])
        audio = decode_16k(src)
        segs, _ = model.transcribe(audio, language="en", word_timestamps=True, vad_filter=False)
        detected = []
        for seg in segs:
            for w in seg.words or []:
                detected.append((float(w.start), float(w.end), w.word.strip()))

        # Map detected word intervals monotonically onto clean script words
        n_t = len(target_words)
        n_d = len(detected)
        prev_end = lstart
        for i, tw in enumerate(target_words):
            if n_d == n_t:
                ws, we = lstart + detected[i][0], lstart + detected[i][1]
            elif n_d > 0:
                idx0 = min(n_d - 1, int(round(i * (n_d - 1) / max(1, n_t - 1)))) if n_t > 1 else 0
                if i == 0:
                    ws = lstart + detected[0][0]
                else:
                    ws = prev_end
                if i == n_t - 1:
                    we = min(lend, lstart + detected[-1][1])
                else:
                    # Proportional interpolation anchored by detected bounds
                    d0 = detected[0][0]
                    d1 = max(d0 + 0.08, detected[-1][1])
                    ws = lstart + d0 + (d1 - d0) * (i / n_t)
                    we = lstart + d0 + (d1 - d0) * ((i + 1) / n_t)
            else:
                ws = lstart + ldur * (i / n_t)
                we = lstart + ldur * ((i + 1) / n_t)

            ws = max(prev_end, min(lend - 0.05, ws))
            we = max(ws + 0.05, min(lend, we))
            prev_end = we
            all_words.append({
                "word": tw,
                "start": round(ws, 3),
                "end": round(we, 3),
                "line_id": lid,
                "speaker": spk,
            })

    total_dur = float(tl["total_duration"])
    total_frames = int(round(total_dur * FPS))
    out = {
        "episode": tl.get("episode", "thanos-yart-test"),
        "fps": FPS,
        "duration_sec": total_dur,
        "total_frames": total_frames,
        "words": all_words,
    }
    OUT_PATH.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Aligned {len(all_words)} words across {len(tl['lines'])} lines -> {OUT_PATH} ({total_dur:.2f}s / {total_frames}f)")


if __name__ == "__main__":
    main()
