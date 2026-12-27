#!/usr/bin/env python3
"""Update captions.json + storyboard.json spokenText from Taglish script.md,
and synthesize high-energy Filipino Taglish Gemini TTS audio (`narration.wav`).

Usage:
  GEMINI_API_KEY=... python3 scripts/generate_geeked_dentist_tts.py
  python3 scripts/generate_geeked_dentist_tts.py --captions-only
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "episodes" / "geeked-dentist"
SCRIPT_PATH = EP / "direction" / "script.md"
STORYBOARD_PATH = EP / "direction" / "storyboard.json"
CAPTIONS_PATH = EP / "direction" / "captions.json"
OUT_WAV = EP / "assets" / "audio" / "narration.wav"

MODEL_CANDIDATES = [
    "gemini-3.1-flash-tts-preview",
    "gemini-2.5-flash-preview-tts",
]

# High-energy, fun voices for Filipino Taglish comedy
SPEAKER_VOICES = {
    "NARRATOR": "Puck",    # super bouncy, fun, hype male storyteller
    "DENTIST": "Charon",   # crisp, deadpan straight-man dentist
    "HERO": "Fenrir",      # loud hyped superhero delusion
    "VILLAIN": "Orus",     # dramatic deep space-villain pediatric dentist
}

SPEAKER_STYLE = {
    "NARRATOR": (
        "Read the following Filipino Taglish comedy narration in a SUPER HIGH-ENERGY, FUN, "
        "expressive, fast-talking Pinoy viral TikTok narrator voice (Manila Taglish accent, "
        "playful Atoy Gobas energy, laughing/amused hype, crisp comedic punchlines, zero robotic tone). "
        "Pause clearly (~0.6s) at every ' ... ' break. Speak ONLY the spoken words below:\n"
    ),
    "DENTIST": (
        "Read the following Filipino Taglish line as a calm, deadpan, overly polite Pinoy dentist "
        "(Manila accent). Speak ONLY the exact words below:\n"
    ),
    "HERO": (
        "Read the following Filipino Taglish line in an overly hyped, loud, goofy delusional "
        "Filipino superhero voice. Speak ONLY the exact words below:\n"
    ),
    "VILLAIN": (
        "Read the following Filipino Taglish line in a dramatic, betrayed, theatrical Filipino "
        "teleserye villain voice. Speak ONLY the exact words below:\n"
    ),
}

RED_WORDS = {
    "GOBAS", "PUTANGINA!", "PUTANGINA", "TANGINA,", "TANGINA", "GAGO,", "GAGO!", "GAGO",
    "PUTA,", "PUTA", "BOMBA", "MAHULOG", "NA,", "OUTERSPACE!", "SORE", "EYES,", "EYES",
    "480!", "BRACES!", "CLEANING?!", "CLEANING",
}
YELLOW_WORDS = {
    "NANAMAN,", "PULANG-PULA", "MOUTH", "GUARD!", "LEAD", "VEST", "SHADES", "SUPERHERO",
    "NAGLILIGTAS", "NG", "BUHAY!", "DRILL!", "MICROWAVE", "LASAGNA!", "KUSINA",
    "PEDESTRIAN", "LANE", "'YAN!", "BARANGAY!", "FORTIETH", "FLOOR!", "ANIMATOR",
    "VIDEO", "KUTSON!", "ELECTRIC", "TOOTHBRUSH", "VENEERS", "NAKAKASILAW!",
    "DATI", "MONG", "DENTISTA!", "HAMSTER", "BULAK!", "GANDA,", "DOC!", "IYAK",
}


def parse_script_by_shot(script_path: Path) -> dict[str, list[tuple[str, str, float]]]:
    """Return {shot_id: [(speaker, text, pause_after_sec), ...]}."""
    text = script_path.read_text(encoding="utf-8")
    sections = re.split(r"^###\s+(S\d+)\b.*$", text, flags=re.MULTILINE)
    out: dict[str, list[tuple[str, str, float]]] = {}
    for i in range(1, len(sections), 2):
        sid = sections[i].strip()
        body = sections[i + 1].strip()
        raw_lines = []
        for ln in body.splitlines():
            s = ln.strip()
            if not s or s.startswith("---") or s.startswith("## ") or s.startswith("# "):
                continue
            raw_lines.append(s)
        joined = " ".join(raw_lines)
        tokens = re.split(r"`?\[(NARRATOR|DENTIST|HERO|VILLAIN)\]`?", joined)
        segs: list[tuple[str, str, float]] = []
        for j in range(1, len(tokens), 2):
            spk = tokens[j].strip()
            chunk = tokens[j + 1].strip()
            pause = 0.0
            pauses = re.findall(r"`?\[(\d+(?:\.\d+)?)s\]`?", chunk)
            if pauses:
                pause = sum(float(p) for p in pauses)
            clean = re.sub(r"`?\[(\d+(?:\.\d+)?)s\]`?", "", chunk).strip()
            clean = re.sub(r"\s+", " ", clean)
            if clean:
                segs.append((spk, clean, pause))
        out[sid] = segs
    return out


def rebuild_captions_and_storyboard(shot_segs: dict[str, list[tuple[str, str, float]]]) -> None:
    sb = json.loads(STORYBOARD_PATH.read_text(encoding="utf-8"))
    fps = int(sb.get("fps", 24))
    cues = []

    for shot in sb["shots"]:
        sid = shot["id"]
        t0 = shot["startFrame"] / fps
        t1 = shot["endFrame"] / fps
        segs = shot_segs.get(sid, [])
        full_spoken = " ".join(txt for _, txt, _ in segs)
        shot["spokenText"] = full_spoken

        all_words: list[tuple[str, str]] = []
        for spk, txt, _ in segs:
            for w in txt.split():
                up = w.upper()
                if spk in ("DENTIST", "HERO", "VILLAIN"):
                    col = "red" if up in RED_WORDS else "yellow"
                elif up in RED_WORDS:
                    col = "red"
                elif up in YELLOW_WORDS:
                    col = "yellow"
                else:
                    col = "white"
                all_words.append((up, col))

        n_words = len(all_words)
        if n_words == 0:
            continue
        if n_words <= 6:
            n_chunks = 2
        elif n_words <= 11:
            n_chunks = 3
        else:
            n_chunks = 4
        chunk_sizes = [n_words // n_chunks + (1 if k < n_words % n_chunks else 0) for k in range(n_chunks)]
        idx = 0
        dur = t1 - t0
        cur_t = t0
        for c_i, sz in enumerate(chunk_sizes):
            if sz <= 0:
                continue
            sub = all_words[idx : idx + sz]
            idx += sz
            frac = sz / n_words
            nxt_t = t1 if c_i == len(chunk_sizes) - 1 else round(cur_t + dur * frac, 3)
            cues.append({
                "shotId": sid,
                "start": round(cur_t, 3),
                "end": round(nxt_t, 3),
                "words": [{"text": w, "color": col} for w, col in sub],
            })
            cur_t = nxt_t

    STORYBOARD_PATH.write_text(json.dumps(sb, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    cap_obj = {
        "episode": "geeked-dentist",
        "style": "gobas_fried_gary_allcaps_kinetic",
        "fps": fps,
        "duration": sb.get("duration", 75.0),
        "palette": {
            "white": "#FFFFFF",
            "yellow": "#FFE033",
            "red": "#FF2A2A",
            "outline": "#0B0B0F",
        },
        "cues": cues,
    }
    CAPTIONS_PATH.write_text(json.dumps(cap_obj, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    total_w = sum(len(c["words"]) for c in cues)
    print(f"[sync] Updated storyboard.json & captions.json: {len(cues)} cues, {total_w} single-word tokens")


def call_gemini_tts(api_key: str, text: str, speaker: str, out_wav: Path, model_order: list[str] | None = None) -> str:
    voice = SPEAKER_VOICES.get(speaker, "Puck")
    prompt = SPEAKER_STYLE.get(speaker, SPEAKER_STYLE["NARRATOR"]) + text
    payload = json.dumps({
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": voice}
                }
            },
        },
    }).encode("utf-8")

    models = model_order or MODEL_CANDIDATES
    last_err = None
    for model in models:
        for attempt in range(3):
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
            req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
            try:
                with urllib.request.urlopen(req, timeout=60) as resp:
                    res = json.loads(resp.read().decode("utf-8"))
                parts = res["candidates"][0]["content"]["parts"]
                inline = next((p["inlineData"] for p in parts if "inlineData" in p), None)
                if not inline or not inline.get("data"):
                    raise RuntimeError(f"Empty audio payload: {res}")
                pcm = base64.b64decode(inline["data"])
                mime = inline.get("mimeType", "audio/L16;codec=pcm;rate=24000")
                m = re.search(r"rate=(\d+)", mime)
                rate = int(m.group(1)) if m else 24000
                with wave.open(str(out_wav), "wb") as wf:
                    wf.setnchannels(1)
                    wf.setsampwidth(2)
                    wf.setframerate(rate)
                    wf.writeframes(pcm)
                return model
            except urllib.error.HTTPError as e:
                body = e.read().decode("utf-8", errors="ignore")[:240]
                last_err = f"{model} HTTP {e.code}: {body}"
                if e.code == 429 and "PerDay" in body:
                    print(f"  [{model}] daily quota exhausted, trying next model...", flush=True)
                    break
                wait_s = 12.0 * (attempt + 1) if e.code == 429 else 2.5 * (attempt + 1)
                print(f"  [{model} retry {attempt+1}] HTTP {e.code} -> sleeping {wait_s:.1f}s", flush=True)
                time.sleep(wait_s)
            except Exception as e:
                last_err = f"{model} {type(e).__name__}: {e}"
                time.sleep(2.5 * (attempt + 1))
    raise RuntimeError(f"Gemini TTS failed: {last_err}")


def wav_duration(p: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
        text=True,
    ).strip()
    return float(out)


def trim_and_fit(in_wav: Path, out_wav: Path, target_dur: float) -> float:
    """Trim silence and fit cleanly to target_dur (speed up if over, or mild stretch/pad)."""
    trimmed = in_wav.with_suffix(".trim.wav")
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(in_wav),
            "-af", "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,"
                   "areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse,"
                   "aresample=44100",
            "-ac", "1", "-c:a", "pcm_s16le", str(trimmed),
        ],
        check=True,
    )
    dur = wav_duration(trimmed)
    target = max(0.5, target_dur - 0.15)
    af = "highpass=f=75,acompressor=threshold=-18dB:ratio=3:attack=5:release=60,alimiter=limit=0.92"
    if dur > target:
        tempo = min(1.55, max(1.02, dur / target))
        af = f"atempo={tempo:.4f},{af}"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(trimmed),
            "-af", af, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", str(out_wav),
        ],
        check=True,
    )
    return wav_duration(out_wav)


def synthesize_narration(api_key: str, shot_segs: dict[str, list[tuple[str, str, float]]]) -> None:
    """4-Batch Gemini TTS (only 4 API calls total — fits easily inside Free Tier 10 req/day!)."""
    sb = json.loads(STORYBOARD_PATH.read_text(encoding="utf-8"))
    fps = int(sb.get("fps", 24))
    total_dur = float(sb.get("duration", 75.0))
    OUT_WAV.parent.mkdir(parents=True, exist_ok=True)

    # 5 Act-aligned batches (fits easily inside Free Tier 10 req/day!):
    # Batch 1: Act 1 (S01..S04, 0.0..14.0s)
    # Batch 2: Act 2 (S05..S10, 14.0..33.0s)
    # Batch 3: Act 3 (S11..S15, 33.0..49.5s)
    # Batch 4: Act 4 (S16..S20, 49.5..67.0s)
    # Batch 5: Act 5 (S21..S22, 67.0..75.0s)
    batch_groups = [
        ("B1_Act1", ["S01", "S02", "S03", "S04"]),
        ("B2_Act2", ["S05", "S06", "S07", "S08", "S09", "S10"]),
        ("B3_Act3", ["S11", "S12", "S13", "S14", "S15"]),
        ("B4_Act4", ["S16", "S17", "S18", "S19", "S20"]),
        ("B5_Act5", ["S21", "S22"]),
    ]
    shot_map = {s["id"]: s for s in sb["shots"]}

    with tempfile.TemporaryDirectory(prefix="gd_tts_") as td:
        tmp = Path(td)
        placed: list[tuple[Path, float]] = []

        for bname, sids in batch_groups:
            t0 = shot_map[sids[0]]["startFrame"] / fps
            t1 = shot_map[sids[-1]]["endFrame"] / fps
            slot_dur = t1 - t0
            lines_txt = []
            for sid in sids:
                segs = shot_segs.get(sid, [])
                shot_line = " ".join(txt for _, txt, _ in segs)
                if shot_line:
                    lines_txt.append(shot_line)
            batch_text = " ... ".join(lines_txt)
            raw = tmp / f"{bname}_raw.wav"
            print(f"[tts] {bname} ({t0:.1f}s..{t1:.1f}s, {slot_dur:.1f}s): {batch_text[:90]}...", flush=True)
            used_model = call_gemini_tts(api_key, batch_text, "NARRATOR", raw)
            fit = tmp / f"{bname}_fit.wav"
            fdur = trim_and_fit(raw, fit, slot_dur)
            print(f"      -> [{used_model}] placed @ {t0:.2f}s ({fdur:.2f}s / {slot_dur:.2f}s)", flush=True)
            placed.append((fit, t0))
            time.sleep(2.0)

        inputs = ["-f", "lavfi", "-i", f"anullsrc=r=44100:cl=stereo:d={total_dur:.3f}"]
        filters = []
        mix_labels = ["[0:a]"]
        for idx, (wav_p, start_s) in enumerate(placed, start=1):
            inputs += ["-i", str(wav_p)]
            ms = int(round(start_s * 1000))
            lbl = f"[a{idx}]"
            filters.append(f"[{idx}:a]adelay={ms}|{ms},aformat=channel_layouts=stereo{lbl}")
            mix_labels.append(lbl)

        filter_complex = ";".join(filters) + f";{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=9[out]"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", *inputs,
                "-filter_complex", filter_complex, "-map", "[out]",
                "-t", f"{total_dur:.3f}", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le",
                str(OUT_WAV),
            ],
            check=True,
        )
    print(f"[tts] Done -> {OUT_WAV} ({wav_duration(OUT_WAV):.2f}s)")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--captions-only", action="store_true")
    args = ap.parse_args()

    shot_segs = parse_script_by_shot(SCRIPT_PATH)
    assert len(shot_segs) == 22, f"Expected 22 shots in script.md, got {len(shot_segs)}"
    rebuild_captions_and_storyboard(shot_segs)

    if args.captions_only:
        return
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise SystemExit("GEMINI_API_KEY environment variable is required.")
    synthesize_narration(api_key, shot_segs)


if __name__ == "__main__":
    main()
