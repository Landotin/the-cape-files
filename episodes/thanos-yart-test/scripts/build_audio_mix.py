#!/usr/bin/env python3
"""Build Kratod-style ZERO-BGM audio mix (`narration.wav` + `sfx.wav`) dynamically synced
to `thanos_yart_rvc_story_timeline.json` & `manifest/narration.json`!

- Copies stitched `thanos_yart_rvc_story.wav` -> `narration.wav`
- Computes EVERY diegetic SFX cue relative to the exact current line/word timestamps
- Preserves 100% DEAD SILENCE during the 1.65s Infinity Snap suspense hold (`L20.end -> L21.start`,
  with the razor-crisp metallic Snap crack landing right at `L20.end` and decaying in 0.26s!)
"""
from __future__ import annotations

import json
import math
import pathlib
import shutil
import struct
import subprocess
import tempfile
import wave

ROOT = pathlib.Path("/home/jed/Large Storage/The Cape Files")
EP = ROOT / "episodes" / "thanos-yart-test"
AUDIO_DIR = EP / "assets" / "audio"
SFX_DIR = ROOT / "sfx"

SRC_NARR = AUDIO_DIR / "thanos_yart_rvc_story.wav"
TL_PATH = AUDIO_DIR / "thanos_yart_rvc_story_timeline.json"
NARR_PATH = EP / "manifest" / "narration.json"
DST_NARR = AUDIO_DIR / "narration.wav"
DST_SFX = AUDIO_DIR / "sfx.wav"

SR = 48000


def synth_snap_crack(path: pathlib.Path, dur: float = 0.26) -> None:
    """Crisp metallic Infinity Gauntlet finger-snap + short shimmering tail (zero tail past 0.26s)."""
    n = int(SR * dur)
    buf = bytearray()
    for i in range(n):
        t = i / SR
        click = math.exp(-t * 95.0) * (
            math.sin(2 * math.pi * 1680 * t) * 0.55 +
            math.sin(2 * math.pi * 3420 * t) * 0.45
        )
        ping = math.exp(-t * 16.0) * (
            math.sin(2 * math.pi * 880 * t) * 0.32 +
            math.sin(2 * math.pi * 1318.5 * t) * 0.24 +
            math.sin(2 * math.pi * 1760 * t) * 0.16
        )
        fade = min(1.0, max(0.0, (dur - t) / 0.04))
        v = max(-0.98, min(0.98, (click + ping) * fade))
        s = int(v * 32767)
        buf.extend(struct.pack("<hh", s, s))
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(bytes(buf))


def find_word(words: list[dict], line_id: str, needle: str, fallback: float) -> float:
    nl = needle.lower()
    for w in words:
        if w.get("line_id") == line_id and nl in w.get("word", "").lower():
            return float(w["start"])
    return fallback


def build_cues(tl: dict, words: list[dict]) -> list[tuple[str, float, float, float, float]]:
    L = {ln["id"]: ln for ln in tl["lines"]}
    s = lambda lid: float(L[lid]["start"])
    e = lambda lid: float(L[lid]["end"])
    m = lambda lid, f: float(L[lid]["start"]) + float(L[lid]["duration"]) * f

    t_l02_mid = find_word(words, "L02", "completely", m("L02", 0.48))
    t_l06_del = find_word(words, "L06", "deleting", m("L06", 0.38))
    t_l06_dbl = find_word(words, "L06", "doubling", m("L06", 0.72))
    t_l14_rep = find_word(words, "L14", "replaced", m("L14", 0.48))
    t_l14_thr = find_word(words, "L14", "threw", m("L14", 0.75))
    t_l21_dbl = find_word(words, "L21", "double", m("L21", 0.45))

    return [
        ("fast_whoosh",  s("L01") + 0.85, 0.55, 0.34, 1.15),  # S01 yart inhale
        ("vine_boom",    e("L01") + 0.04, 0.72, 0.58, 1.00),  # S01 red-eye snap hit!
        ("pop",          t_l02_mid + 0.65, 0.24, 0.44, 1.08), # S03 balance scale -> burger swap
        ("apple_pay",    e("L03") - 0.50, 0.50, 0.44, 1.05),  # S05 lightbulb epiphany ding!
        ("pop",          s("L05") + 0.06, 0.22, 0.42, 0.94),  # S07 callout: ebony maw
        ("fast_swish",   t_l06_del,       0.42, 0.38, 1.00),  # S09 50% wipe holo
        ("pop",          t_l06_dbl - 0.30, 0.20, 0.42, 1.10), # S10 2x food pop 1
        ("pop",          t_l06_dbl,       0.20, 0.44, 1.22),  # S10 2x food pop 2
        ("apple_pay",    t_l06_dbl + 0.30, 0.48, 0.46, 1.00), # S10 2x food checkmark ding!
        ("vine_boom",    s("L08") + 0.04, 0.75, 0.62, 0.95),  # S13 Thanos RAGE console slam!
        ("fast_whoosh",  s("L09") + 0.08, 0.45, 0.48, 0.85),  # S14 moon dropping from sky
        ("punch_hd",     s("L09") + 0.62, 0.78, 0.74, 0.88),  # S14 MOON SPLAT on minion!
        ("vine_boom",    s("L10") + 0.22, 0.68, 0.56, 1.02),  # S16 Iron Man landing slam
        ("pop",          s("L11") + 0.08, 0.22, 0.44, 1.05),  # S18 callout: iron man
        ("win_error",    s("L13") - 0.12, 0.42, 0.40, 0.92),  # S21 repulsor power down on "What?"
        ("anime_punch",  m("L14", 0.24),  0.55, 0.50, 1.12),  # S22 Gamora vs Nebula blade clash
        ("metal_pipe",   t_l14_rep + 0.35, 0.65, 0.42, 1.15), # S23 giant wrench bolting Nebula!
        ("fast_swoosh",  t_l14_thr + 0.10, 0.72, 0.46, 0.85), # S24 Vormir cliff yeet
        ("fast_whoosh",  s("L18") + 0.20, 0.62, 0.44, 1.05),  # S29 Wakanda 6-stone surge
        ("gong",         s("L19") + 0.05, 1.20, 0.58, 1.18),  # S31 Thor lightning thunderclap!
        ("vine_boom",    s("L19") + 0.22, 0.75, 0.62, 1.00),  # S31 Thor landing impact
        ("pop",          s("L19") + 0.42, 0.22, 0.44, 1.00),  # S31 callout: thor
        ("_snap_crack",  e("L20") + 0.02, 0.26, 0.88, 1.00),  # S34 THE INFINITY SNAP -> 1.65s DEAD SILENCE!
        ("pop",          t_l21_dbl,       0.20, 0.48, 1.02),  # S36 food mountain pop 1
        ("pop",          t_l21_dbl + 0.25, 0.20, 0.48, 1.14), # S36 food mountain pop 2
        ("pop",          t_l21_dbl + 0.50, 0.20, 0.50, 1.26), # S36 food mountain pop 3
        ("apple_pay",    m("L22", 0.28),  0.58, 0.46, 0.96),  # S37 heavenly EXTRA GARLIC SAUCE reveal!
        ("pop",          m("L22", 0.68),  0.22, 0.44, 0.84),  # S37 garlic sauce squirt pop
        ("apple_pay",    m("L23", 0.45),  0.46, 0.36, 1.08),  # S38 universe saved ding
    ]


def main() -> None:
    shutil.copy2(SRC_NARR, DST_NARR)
    tl = json.loads(TL_PATH.read_text(encoding="utf-8"))
    words = json.loads(NARR_PATH.read_text(encoding="utf-8"))["words"] if NARR_PATH.exists() else []
    dur = float(tl["total_duration"])
    cues = build_cues(tl, words)
    print(f"Synced locked narration -> {DST_NARR} ({dur:.2f}s)")

    with tempfile.TemporaryDirectory(prefix="sfx_mix_") as td:
        tdir = pathlib.Path(td)
        snap_wav = tdir / "snap_crack.wav"
        synth_snap_crack(snap_wav)

        inputs = ["-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo:d={dur:.4f}"]
        fparts = [f"[0:a]atrim=0:{dur:.4f}[base]"]
        mix_tags = ["[base]"]

        idx = 1
        for name, at_s, max_d, gain, pitch in cues:
            at_s = max(0.0, min(dur - 0.10, at_s))
            if name == "_snap_crack":
                fp = snap_wav
            else:
                fp = SFX_DIR / f"{name}.mp3"
                if not fp.exists():
                    print(f"[WARN] missing SFX {fp}, skipping")
                    continue
            inputs.extend(["-i", str(fp)])
            ms = int(round(at_s * 1000))
            fade_st = max(0.02, max_d - 0.08)
            chain = (
                f"[{idx}:a]aformat=sample_rates={SR}:channel_layouts=stereo,"
                f"asetrate={int(SR * pitch)},aresample={SR},"
                f"atrim=0:{max_d:.3f},afade=t=out:st={fade_st:.3f}:d=0.08,"
                f"loudnorm=I=-16:TP=-2:LRA=7,volume={gain:.3f},"
                f"adelay={ms}|{ms}[s{idx}]"
            )
            fparts.append(chain)
            mix_tags.append(f"[s{idx}]")
            idx += 1

        fparts.append(
            f"{''.join(mix_tags)}amix=inputs={len(mix_tags)}:duration=first:dropout_transition=0:normalize=0,"
            f"alimiter=limit=0.89:level=false,atrim=0:{dur:.4f}[out]"
        )
        cmd = [
            "ffmpeg", "-y", "-v", "warning",
            *inputs,
            "-filter_complex", ";".join(fparts),
            "-map", "[out]",
            "-c:a", "pcm_s16le", "-ar", str(SR), "-ac", "2",
            str(DST_SFX),
        ]
        subprocess.run(cmd, check=True)
        print(f"Built {DST_SFX} ({len(cues)} dynamically synced Kratod SFX + 1.65s silent Snap hold)")


if __name__ == "__main__":
    main()
