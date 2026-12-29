#!/usr/bin/env python3
"""
Build Audio Mix & Meme SFX for `episodes/doom-becomes-iron-man/`.

Generates:
  - episodes/doom-becomes-iron-man/assets/audio/music.wav        (via scripts/prep_bgm.py, ducked ~ -13.5 dB rel narration RMS)
  - episodes/doom-becomes-iron-man/assets/audio/sfx.wav          (48 kHz stereo PCM, exact narration duration, meme SFX + EKG beeps)
  - episodes/doom-becomes-iron-man/assets/audio/preview_mix.mp3  (Pure Bob 3-track master audition, -14.5 LUFS target)

Anchors every SFX cue directly to exact Whisper word timestamps in `manifest/narration.json`.
"""
from __future__ import annotations

import json
import math
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import wave
from dataclasses import dataclass
from pathlib import Path
from typing import Optional

ROOT = Path("/home/jed/Large Storage/The Cape Files")
EP_DIR = ROOT / "episodes" / "doom-becomes-iron-man"
AUDIO_DIR = EP_DIR / "assets" / "audio"
MANIFEST_PATH = EP_DIR / "manifest" / "narration.json"
SFX_DIR = ROOT / "sfx"
BGM_TRACK = ROOT / "bgm" / "signature_rant" / "pleasant_porridge.mp3"
PREP_BGM = ROOT / "scripts" / "prep_bgm.py"

NARRATION_WAV = AUDIO_DIR / "narration.wav"
MUSIC_WAV = AUDIO_DIR / "music.wav"
SFX_WAV = AUDIO_DIR / "sfx.wav"
PREVIEW_MP3 = AUDIO_DIR / "preview_mix.mp3"

TARGET_SR = 48000


@dataclass(frozen=True)
class SfxCue:
    name: str          # filename in sfx/ (without .mp3) or "_ekg_beep"
    anchor_word: str   # substring/exact normalized token in narration.json
    after_s: float     # search for anchor word starting at/after this time
    offset_s: float    # small timing nudge relative to word start (s)
    max_d: float       # trimmed active clip length (s)
    vol: float         # linear gain after per-clip loudnorm
    pitch: float = 1.0 # optional asetrate factor (1.0 = original)
    fade_out: float = 0.14
    note: str = ""


# 29 crisp, well-spaced meme SFX hits locked to exact Whisper word timestamps (~1 every 2.17s)
CUE_SPECS: list[SfxCue] = [
    SfxCue("pop",            "tony",          0.5,  0.00, 0.24, 0.56, 1.00, 0.06, "S01 callout: tony stark"),
    SfxCue("_ekg_beep",      "coma",          1.5,  0.00, 0.48, 0.40, 1.00, 0.04, "S01 hospital coma pod EKG"),
    SfxCue("pop",            "doom",          2.5,  0.00, 0.24, 0.60, 0.89, 0.06, "S02 callout: doctor doom"),
    SfxCue("vine_boom",      "steals",        4.4,  0.00, 0.92, 0.78, 1.00, 0.22, "S02 badge flip / steals his job"),
    SfxCue("anime_punch",    "rescues",       6.8,  0.00, 0.78, 0.72, 1.00, 0.16, "S03 Diablo repulsor blast"),
    SfxCue("fast_whoosh",    "flies",         8.3,  0.00, 0.62, 0.62, 1.00, 0.16, "S04 fly-in to Tony's lab"),
    SfxCue("mgs_alert",      "i'm",          10.7,  0.00, 0.68, 0.62, 1.00, 0.16, "S04 'I'm Iron Man now'"),
    SfxCue("bruh",           "bro",          12.2,  0.00, 0.70, 0.74, 1.00, 0.14, "S05 no resume deadpan"),
    SfxCue("punch_hd",       "thing",        15.4,  0.00, 0.76, 0.76, 1.00, 0.18, "S06 Thing punch charge"),
    SfxCue("fast_swoosh",    "teleports",    17.0,  0.00, 0.62, 0.66, 1.33, 0.16, "S07 teleport vanish mid-punch"),
    SfxCue("fast_swish",     "meanwhile",    19.0,  0.00, 0.50, 0.50, 1.00, 0.14, "S08 cut to Herbie's pub"),
    SfxCue("pop",            "supervillains",20.4,  0.00, 0.24, 0.56, 1.12, 0.06, "S08 callout: supervillains"),
    SfxCue("vine_boom",      "finished",     24.2,  0.00, 0.90, 0.78, 1.00, 0.22, "S09 THEY ARE ALL FINISHED"),
    SfxCue("anime_punch",    "crashes",      27.4,  0.00, 0.85, 0.80, 0.89, 0.18, "S11 crashes through roof"),
    SfxCue("slap",           "folds",        28.9,  0.00, 0.56, 0.70, 1.00, 0.14, "S11 folds the entire room"),
    SfxCue("metal_pipe",     "wrecker",      31.0,  0.00, 0.82, 0.56, 1.00, 0.26, "S12 Wrecker surrenders crowbar"),
    SfxCue("apple_pay",      "dinner",       37.2,  0.00, 0.62, 0.48, 1.00, 0.16, "S14 silver cloche reveal chime"),
    SfxCue("record_scratch", "and",          40.2,  0.00, 0.56, 0.72, 1.00, 0.12, "S15 'And still nobody buys it'"),
    SfxCue("win_error",      "kill",         42.4,  0.00, 0.58, 0.54, 1.00, 0.14, "S16 S.H.I.E.L.D. cell red alert"),
    SfxCue("pop",            "mom",          43.8,  0.00, 0.24, 0.56, 0.84, 0.06, "S17 callout: cynthia doom"),
    SfxCue("mgs_alert",      "reed",         44.9,  0.00, 0.64, 0.64, 1.00, 0.16, "S18 'Reed Fraudchards'"),
    SfxCue("fast_swoosh",    "except",       47.3,  0.00, 0.72, 0.66, 0.89, 0.18, "S19 hellfire realm shift"),
    SfxCue("gong",           "mephisto",     49.8,  0.00, 1.85, 0.64, 1.00, 0.45, "S20 grand Mephisto gong"),
    SfxCue("vine_boom",      "mephisto",     49.8,  0.02, 0.90, 0.72, 1.00, 0.24, "S20 Mephisto sub-bass impact"),
    SfxCue("pop",            "dr.",          55.4,  0.00, 0.24, 0.58, 1.19, 0.06, "S22 callout: doctor strange"),
    SfxCue("punch_hd",       "blasts",       56.1,  0.00, 0.82, 0.76, 1.00, 0.18, "S23 chest tri-beam blasts Satan"),
    SfxCue("vine_boom",      "tony's",       57.8,  0.00, 0.88, 0.80, 1.00, 0.22, "S23 ON TONY'S SHIFT"),
    SfxCue("_ekg_beep",      "tony",         59.0,  0.06, 0.48, 0.38, 1.00, 0.04, "S24 loop callback EKG beep"),
    SfxCue("slap",           "better",       62.0,  0.18, 0.44, 0.76, 1.00, 0.12, "S24 final Tony Stank roast sting"),
]


def norm_token(text: str) -> str:
    return re.sub(r"[^a-z0-9'.]", "", text.lower()).strip("'")


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    ).strip()
    return float(out)


def find_word_timestamp(narration: dict, target: str, after_s: float) -> tuple[str, float]:
    needle = norm_token(target)
    for seg in narration.get("segments", []):
        for w in seg.get("words", []):
            st = float(w["start"])
            if st < after_s:
                continue
            wt = norm_token(w["word"])
            if wt == needle or wt.rstrip(".") == needle.rstrip("."):
                return w["word"], st
    raise ValueError(f"Could not find anchor word {target!r} at/after {after_s:.2f}s in narration.json")


def synthesize_ekg_beep(out_path: Path, sr: int = TARGET_SR, duration_s: float = 0.48) -> None:
    """Clean twin hospital monitor sine pip (1050 Hz + soft 2100 Hz harmonic), zero harsh clicks."""
    n_samples = int(round(duration_s * sr))
    pips = [(0.00, 0.075), (0.19, 0.075)]
    attack = 0.008
    release = 0.012

    frames = bytearray()
    for i in range(n_samples):
        t = i / sr
        sample = 0.0
        for start, length in pips:
            if start <= t < start + length:
                local = t - start
                env = 1.0
                if local < attack:
                    env = local / attack
                elif local > length - release:
                    env = (length - local) / release
                env = max(0.0, min(1.0, env))
                tone = (
                    0.82 * math.sin(2.0 * math.pi * 1050.0 * local)
                    + 0.18 * math.sin(2.0 * math.pi * 2100.0 * local)
                )
                sample += 0.45 * env * tone
        val = max(-32767, min(32767, int(round(sample * 32767.0))))
        frames += struct.pack("<hh", val, val)

    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(frames))


def prep_sfx_clip(cue: SfxCue, out_path: Path) -> None:
    if cue.name == "_ekg_beep":
        raw = out_path.with_suffix(".raw.wav")
        synthesize_ekg_beep(raw, sr=TARGET_SR, duration_s=cue.max_d)
        fade_st = max(0.0, cue.max_d - cue.fade_out)
        af = (
            f"afade=t=out:st={fade_st:.4f}:d={cue.fade_out:.4f},"
            f"volume={cue.vol:.4f}"
        )
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(raw), "-af", af, "-ar", str(TARGET_SR), "-ac", "2", "-c:a", "pcm_s16le", str(out_path)],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True,
        )
        raw.unlink(missing_ok=True)
        return

    src = SFX_DIR / f"{cue.name}.mp3"
    if not src.exists():
        raise FileNotFoundError(f"Missing SFX asset: {src}")

    filters = [
        f"aresample={TARGET_SR}",
        "aformat=channel_layouts=stereo",
        "silenceremove=start_periods=1:start_threshold=-42dB",
    ]
    if abs(cue.pitch - 1.0) > 1e-3:
        new_sr = int(round(TARGET_SR * cue.pitch))
        filters.append(f"asetrate={new_sr}")
        filters.append(f"aresample={TARGET_SR}")

    fade_d = min(cue.fade_out, cue.max_d * 0.65)
    fade_st = max(0.0, cue.max_d - fade_d)
    filters.extend([
        f"atrim=0:{cue.max_d:.4f}",
        "asetpts=PTS-STARTPTS",
        f"afade=t=out:st={fade_st:.4f}:d={fade_d:.4f}",
        "loudnorm=I=-16:TP=-2:LRA=11",
        f"volume={cue.vol:.4f}",
    ])

    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(src),
            "-af", ",".join(filters),
            "-ar", str(TARGET_SR), "-ac", "2",
            "-c:a", "pcm_s16le",
            str(out_path),
        ],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True,
    )


def build_music() -> None:
    print(f"[1/3] Building ducked BGM -> {MUSIC_WAV.name}")
    cmd = [
        sys.executable, str(PREP_BGM),
        "--track", str(BGM_TRACK),
        "--narration", str(NARRATION_WAV),
        "--out", str(MUSIC_WAV),
        "--mode", "rant",
        "--music-db", "-13.5",
        "--duck",
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=True)
    print(res.stdout.strip())


def build_sfx(narration: dict, dur_s: float) -> list[dict]:
    print(f"[2/3] Building meme SFX track ({len(CUE_SPECS)} cues, {dur_s:.4f}s @ 48 kHz stereo) -> {SFX_WAV.name}")
    resolved: list[dict] = []
    tmp_dir = Path(tempfile.mkdtemp(prefix="doom_sfx_"))
    try:
        inputs = [
            "-f", "lavfi",
            "-t", f"{dur_s:.6f}",
            "-i", f"anullsrc=r={TARGET_SR}:cl=stereo",
        ]
        fc_parts = ["[0:a]asetpts=PTS-STARTPTS[base]"]
        mix_labels = ["[base]"]

        for idx, cue in enumerate(CUE_SPECS, start=1):
            matched_word, word_t = find_word_timestamp(narration, cue.anchor_word, cue.after_s)
            hit_t = max(0.0, min(dur_s - 0.05, word_t + cue.offset_s))
            safe_max_d = min(cue.max_d, max(0.05, dur_s - hit_t - 0.02))
            safe_cue = SfxCue(
                name=cue.name,
                anchor_word=cue.anchor_word,
                after_s=cue.after_s,
                offset_s=cue.offset_s,
                max_d=safe_max_d,
                vol=cue.vol,
                pitch=cue.pitch,
                fade_out=cue.fade_out,
                note=cue.note,
            )
            clip_path = tmp_dir / f"cue_{idx:02d}_{cue.name}.wav"
            prep_sfx_clip(safe_cue, clip_path)

            delay_ms = int(round(hit_t * 1000.0))
            inputs.extend(["-i", str(clip_path)])
            lbl = f"s{idx}"
            fc_parts.append(f"[{idx}:a]adelay={delay_ms}|{delay_ms},asetpts=PTS-STARTPTS[{lbl}]")
            mix_labels.append(f"[{lbl}]")

            resolved.append({
                "index": idx,
                "time_s": round(hit_t, 3),
                "word": matched_word,
                "word_start_s": round(word_t, 3),
                "sfx": cue.name,
                "max_d": round(safe_max_d, 3),
                "vol": cue.vol,
                "pitch": cue.pitch,
                "note": cue.note,
            })

        n_inputs = len(mix_labels)
        fc_parts.append(
            f"{''.join(mix_labels)}amix=inputs={n_inputs}:duration=first:dropout_transition=0:normalize=0,"
            f"alimiter=limit=-1.8dB:level=false:attack=4:release=45[out]"
        )

        subprocess.run(
            [
                "ffmpeg", "-y", *inputs,
                "-filter_complex", ";".join(fc_parts),
                "-map", "[out]",
                "-ar", str(TARGET_SR), "-ac", "2",
                "-c:a", "pcm_s16le",
                "-t", f"{dur_s:.6f}",
                str(SFX_WAV),
            ],
            stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, check=True,
        )
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)

    return resolved


def build_preview_mix(dur_s: float) -> None:
    print(f"[3/3] Building Pure Bob master preview -> {PREVIEW_MP3.name}")
    # Preserve stereo width from music/sfx by explicitly formatting all 3 streams before amix
    fc = (
        f"[0:a]aformat=sample_rates={TARGET_SR}:channel_layouts=stereo[v];"
        f"[1:a]aformat=sample_rates={TARGET_SR}:channel_layouts=stereo[m];"
        f"[2:a]aformat=sample_rates={TARGET_SR}:channel_layouts=stereo[s];"
        f"[v][m][s]amix=inputs=3:duration=first:dropout_transition=0:normalize=0,"
        f"aformat=sample_rates={TARGET_SR}:channel_layouts=stereo,"
        f"loudnorm=I=-14.5:TP=-1.5:LRA=7.0[out]"
    )
    subprocess.run(
        [
            "ffmpeg", "-y",
            "-i", str(NARRATION_WAV),
            "-i", str(MUSIC_WAV),
            "-i", str(SFX_WAV),
            "-filter_complex", fc,
            "-map", "[out]",
            "-ar", str(TARGET_SR), "-ac", "2",
            "-c:a", "libmp3lame", "-b:a", "192k",
            "-t", f"{dur_s:.6f}",
            str(PREVIEW_MP3),
        ],
        stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, check=True,
    )


def audit_mix(path: Path) -> tuple[Optional[float], Optional[float], float]:
    res = subprocess.run(
        ["ffmpeg", "-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    text = res.stderr
    i_vals = re.findall(r"^\s*I:\s*(-?[\d.]+)\s*LUFS", text, flags=re.MULTILINE)
    pk_vals = re.findall(r"^\s*Peak:\s*(-?[\d.]+)\s*dBFS", text, flags=re.MULTILINE)
    lufs = float(i_vals[-1]) if i_vals else None
    tpk = float(pk_vals[-1]) if pk_vals else None

    # Check 1-second RMS windows across 0..61s for silent drops
    rms_res = subprocess.run(
        [
            "ffmpeg", "-i", str(path),
            "-af", "asetnsamples=n=48000:p=0,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level",
            "-f", "null", "-",
        ],
        capture_output=True, text=True, check=True,
    )
    sec_rms: list[float] = []
    for line in rms_res.stderr.splitlines():
        if "lavfi.astats.Overall.RMS_level=" in line:
            val_str = line.split("=", 1)[-1].strip()
            try:
                val = float(val_str)
            except ValueError:
                val = -120.0
            sec_rms.append(val)
    active_rms = sec_rms[:61] if len(sec_rms) >= 61 else sec_rms
    min_rms = min(active_rms) if active_rms else -120.0
    silent_secs = [i for i, v in enumerate(active_rms) if v < -32.0]
    print(f"  ebur128: I={lufs} LUFS | True Peak={tpk} dBFS")
    print(f"  1s RMS (0..{len(active_rms)-1}s): min={min_rms:.2f} dB | silent(<-32dB)={silent_secs}")
    return lufs, tpk, min_rms


def main() -> None:
    if not NARRATION_WAV.exists():
        sys.exit(f"Missing narration: {NARRATION_WAV}")
    if not MANIFEST_PATH.exists():
        sys.exit(f"Missing narration manifest: {MANIFEST_PATH}")

    narration = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    dur_s = probe_duration(NARRATION_WAV)
    print(f"Narration duration: {dur_s:.6f}s (manifest: {narration.get('duration')}s)")

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    build_music()
    resolved = build_sfx(narration, dur_s)
    build_preview_mix(dur_s)

    print("\n--- SFX CUE MANIFEST ---")
    for r in resolved:
        print(
            f"  #{r['index']:02d}  t={r['time_s']:6.3f}s  word={r['word']:<14}  "
            f"sfx={r['sfx']:<14}  d={r['max_d']:.2f}s  vol={r['vol']:.2f}  p={r['pitch']:.2f}  // {r['note']}"
        )

    print("\n--- DURATION & AUDIT ---")
    for p in (NARRATION_WAV, MUSIC_WAV, SFX_WAV, PREVIEW_MP3):
        print(f"  {p.name:<18} dur={probe_duration(p):.6f}s  size={p.stat().st_size:,} B")

    print("\n--- PREVIEW_MIX EBUR128 ---")
    lufs, tpk, min_rms = audit_mix(PREVIEW_MP3)
    ok = (
        lufs is not None and -16.0 <= lufs <= -13.0
        and tpk is not None and tpk <= -1.4
        and min_rms > -32.0
    )
    print(f"\nAUDIT PASS: {ok} (cues={len(resolved)})")
    if not ok:
        sys.exit(2)


if __name__ == "__main__":
    main()
