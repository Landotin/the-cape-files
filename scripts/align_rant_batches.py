#!/usr/bin/env python3
"""
Align expected script lines within batched TTS WAVs using faster_whisper word timestamps.
Always decodes audio via ffmpeg -> wave -> float32 numpy array to avoid PyAV metadata_errors bug.
"""
import argparse
import difflib
import json
import os
import re
import subprocess
import tempfile
import wave
import numpy as np
from faster_whisper import WhisperModel


def norm_word(w: str) -> str:
    return re.sub(r"[^a-z0-9']+", "", w.lower()).strip("'")


def tokenize(text: str):
    return [n for n in (norm_word(t) for t in re.split(r"\s+", text)) if n]


def word_sim(a: str, b: str) -> float:
    if a == b:
        return 1.0
    if not a or not b:
        return 0.0
    return difflib.SequenceMatcher(None, a, b).ratio()


def load_wav_16k(wav_path: str):
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = tmp.name
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", wav_path, "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", tmp_path],
            check=True,
        )
        with wave.open(tmp_path, "rb") as w:
            sr = w.getframerate()
            frames = w.readframes(w.getnframes())
            y = np.frombuffer(frames, dtype=np.int16).astype(np.float32) / 32768.0
        return y, len(y) / sr
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)


def align_lines_to_words(lines, words, batch_dur):
    """
    Monotonically aligns each expected line to a contiguous slice of Whisper words
    using exact/fuzzy prefix+suffix dynamic matching.
    """
    n_lines = len(lines)
    n_words = len(words)
    if n_words == 0:
        raise RuntimeError("Whisper returned zero words for batch audio.")

    w_norms = [w[2] for w in words]
    line_tokens = [tokenize(ln["text"]) for ln in lines]

    # Choose split boundaries b[0..n_lines] in word indices so line k maps to words[b[k]:b[k+1]]
    # Score each candidate start index for line k>0 against expected tokens using small context window.
    # Start of line 0 is matched to the start of the first line (in case anything extra leaked before).
    def match_score_at(pos: int, toks, from_end=False):
        if from_end:
            # match last K tokens ending right before pos
            k = min(3, len(toks))
            if pos - k < 0:
                return -1.0
            s = 0.0
            for j in range(k):
                s += word_sim(w_norms[pos - k + j], toks[-k + j])
            return s / k
        else:
            k = min(3, len(toks))
            if pos + k > n_words:
                return -1.0
            s = 0.0
            for j in range(k):
                s += word_sim(w_norms[pos + j], toks[j])
            return s / k

    # Find DP best partition points b[0] < b[1] < ... < b[n_lines]
    # Constrain b[k] near expected cumulative token proportion while allowing generous drift (+/- 10 words)
    cum = [0]
    for toks in line_tokens:
        cum.append(cum[-1] + max(1, len(toks)))
    total_exp = cum[-1]

    # Precompute word-alignment DP over (line_idx, word_pos)
    NEG_INF = -1e9
    dp = [[NEG_INF] * (n_words + 1) for _ in range(n_lines + 1)]
    parent = [[-1] * (n_words + 1) for _ in range(n_lines + 1)]

    # Start index b[0]: allow starting at 0..min(8, n_words-1) strongly preferring match to line 0 start
    for p in range(min(12, n_words)):
        sc = match_score_at(p, line_tokens[0], from_end=False)
        # small penalty for skipping leading words so we don't drop legitimate first words
        dp[0][p] = sc * 3.0 - 0.03 * p

    for k in range(n_lines):
        toks = line_tokens[k]
        exp_len = len(toks)
        for start_p in range(n_words):
            if dp[k][start_p] <= NEG_INF / 2:
                continue
            min_len = max(1, int(exp_len * 0.55))
            max_len = max(min_len + 4, int(exp_len * 1.65) + 4)
            end_lo = start_p + min_len
            end_hi = min(n_words, start_p + max_len)
            for end_p in range(end_lo, end_hi + 1):
                if k == n_lines - 1 and end_p < max(start_p + 1, n_words - 4):
                    pass
                seg_len = end_p - start_p
                len_pen = -0.06 * abs(seg_len - exp_len)
                end_sc = match_score_at(end_p, toks, from_end=True) * 3.0
                next_sc = 0.0
                if k < n_lines - 1:
                    next_sc = match_score_at(end_p, line_tokens[k + 1], from_end=False) * 3.0
                else:
                    # mild penalty for leaving trailing unrecognized words at batch end
                    next_sc = -0.04 * (n_words - end_p)
                total = dp[k][start_p] + len_pen + end_sc + next_sc
                if total > dp[k + 1][end_p]:
                    dp[k + 1][end_p] = total
                    parent[k + 1][end_p] = start_p

    # Pick best end boundary for final line
    best_end = max(range(1, n_words + 1), key=lambda p: dp[n_lines][p])
    if dp[n_lines][best_end] <= NEG_INF / 2:
        raise RuntimeError("DP alignment failed to find valid monotonic partition.")

    bounds = [0] * (n_lines + 1)
    cur = best_end
    for k in range(n_lines, -1, -1):
        bounds[k] = cur
        if k > 0:
            cur = parent[k][cur]

    raw_spans = []
    for k in range(n_lines):
        i0, i1 = bounds[k], bounds[k + 1]
        if i1 <= i0:
            raise RuntimeError(f"Empty alignment slice for line {lines[k]['index']}: {bounds}")
        raw_start = words[i0][0]
        raw_end = words[i1 - 1][1]
        matched = " ".join(words[j][3] for j in range(i0, i1)).strip()
        raw_spans.append([raw_start, raw_end, matched, i0, i1])

    # Apply safety padding (-0.02s / +0.03s) without overlapping adjacent lines
    out = []
    for k in range(n_lines):
        s, e, matched, i0, i1 = raw_spans[k]
        pad_s = max(0.0, s - 0.02)
        pad_e = min(batch_dur, e + 0.03)
        if k > 0:
            prev_e = raw_spans[k - 1][1]
            if pad_s < prev_e:
                pad_s = 0.5 * (prev_e + s)
        if k < n_lines - 1:
            next_s = raw_spans[k + 1][0]
            if pad_e > next_s:
                pad_e = 0.5 * (e + next_s)
        if pad_e <= pad_s:
            pad_e = min(batch_dur, pad_s + 0.05)
        out.append({
            "index": lines[k]["index"],
            "tag": lines[k]["tag"],
            "text": lines[k]["text"],
            "gapAfter": lines[k]["gapAfter"],
            "start": round(pad_s, 4),
            "end": round(pad_e, 4),
            "rawStart": round(s, 4),
            "rawEnd": round(e, 4),
            "matchedText": matched,
        })
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--manifest", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    with open(args.manifest, "r", encoding="utf-8") as f:
        batches = json.load(f)

    device = os.environ.get("WHISPER_DEVICE", "cpu")
    compute_type = os.environ.get("WHISPER_COMPUTE_TYPE", "float16" if device == "cuda" else "int8")
    model = WhisperModel("small", device=device, compute_type=compute_type)
    all_lines = []
    batch_transcripts = []

    for b in batches:
        y, dur = load_wav_16k(b["wavPath"])
        segments, _ = model.transcribe(y, word_timestamps=True, language="en")
        words = []
        seg_texts = []
        for seg in segments:
            seg_texts.append(seg.text.strip())
            if seg.words:
                for w in seg.words:
                    nw = norm_word(w.word)
                    if nw:
                        words.append((float(w.start), float(w.end), nw, w.word.strip()))
        full_tx = " ".join(seg_texts).strip()
        batch_transcripts.append({"batch": b["batchIndex"], "dur": round(dur, 3), "transcript": full_tx, "wordCount": len(words)})
        print(f"[ALIGN B{b['batchIndex']:02d}] dur={dur:.2f}s words={len(words)} | {full_tx[:140]}")

        aligned = align_lines_to_words(b["lines"], words, dur)
        for item in aligned:
            item["batch"] = b["batchIndex"]
            all_lines.append(item)

    all_lines.sort(key=lambda x: x["index"])
    result = {"batches": batch_transcripts, "lines": all_lines}
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(result, f, indent=2)
    print(f"[ALIGN] Wrote {len(all_lines)} aligned lines -> {args.out}")


if __name__ == "__main__":
    main()
