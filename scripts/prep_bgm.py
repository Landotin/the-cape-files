#!/usr/bin/env python3
"""
Download-First BGM Prepper & Vocal-Pocket Mixer for The Cape Files / southpark-3d-diorama.

Replaces procedural sine-wave pads (`compose_soundtrack.py`) as the default for Comic-Rant Shorts:
picks ONE continuous real track from `bgm/<bucket>/<track>.mp3`, trims/loops to the exact duration
of `narration.wav` (rounded to 24 fps), carves a subtle vocal pocket so narration stays crisp on
phone speakers, and outputs `music.wav` (44.1 kHz stereo PCM) calibrated cleanly underneath VO.

Optional `--preview-mix` writes a quick `preview_with_bgm.mp3` (narration + music + sfx if present)
so you can audition tracks in seconds without rebuilding visuals.

Usage:
  python3 scripts/prep_bgm.py \
    --track bgm/signature_rant/pleasant_porridge.mp3 \
    --narration episodes/<slug>/assets/audio/narration.wav \
    --out episodes/<slug>/assets/audio/music.wav \
    [--mode rant|drama|comedy|action] \
    [--start 0.0] [--music-db -14.0] \
    [--fade-in 0.15] [--fade-out 0.60] \
    [--duck] [--preview-mix episodes/<slug>/assets/audio/preview_with_bgm.mp3]
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

# Mode-specific EQ presets tuned against Comic Flash reference Shorts:
# - High-pass clears rumble/mud on non-action tracks; keeps 40 Hz punch on action beats.
# - Gentle 1.8 kHz vocal-pocket cut lets piano/strings stay bright without fighting speech consonants.
# - Subtle air lift preserves presence on phone/laptop speakers.
MODE_PRESETS = {
    "rant":   {"hp": 100, "lp": 12500, "pocket_freq": 1800, "pocket_db": -3.2, "air_db": 1.4, "default_rel_db": -12.5},
    "drama":  {"hp": 95,  "lp": 13500, "pocket_freq": 1900, "pocket_db": -3.5, "air_db": 1.2, "default_rel_db": -12.0},
    "comedy": {"hp": 110, "lp": 12000, "pocket_freq": 1750, "pocket_db": -3.0, "air_db": 1.2, "default_rel_db": -13.0},
    "action": {"hp": 42,  "lp": 13000, "pocket_freq": 1800, "pocket_db": -4.0, "air_db": 1.0, "default_rel_db": -13.0},
}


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


def measure_rms_db(path: Path, filter_chain: str = "") -> float:
    cmd = ["ffmpeg", "-i", str(path)]
    if filter_chain:
        cmd += ["-af", f"{filter_chain},astats=metadata=0:reset=0"]
    else:
        cmd += ["-af", "astats=metadata=0:reset=0"]
    cmd += ["-f", "null", "-"]
    res = subprocess.run(cmd, capture_output=True, text=True)
    # Grab the overall RMS level dB from the last summary block
    rms_vals = []
    for line in res.stderr.splitlines():
        if "RMS level dB:" in line:
            val = line.split("RMS level dB:")[-1].strip()
            try:
                rms_vals.append(float(val))
            except ValueError:
                pass
    if not rms_vals:
        return -20.0
    return rms_vals[-1]


def infer_mode(track_path: Path) -> str:
    s = str(track_path).lower()
    if "dramatic" in s or "string" in s:
        return "drama"
    if "comedy" in s or "ironic" in s:
        return "comedy"
    if "action" in s or "trap" in s or "beat" in s:
        return "action"
    return "rant"


def main():
    ap = argparse.ArgumentParser(description="Prep downloaded BGM track to match episode narration.")
    ap.add_argument("--track", required=True, help="Path to downloaded BGM file (.mp3/.wav/.m4a)")
    ap.add_argument("--narration", help="Path to episode narration.wav (used to match exact duration & loudness)")
    ap.add_argument("--duration", type=float, help="Target duration in seconds (if --narration is omitted)")
    ap.add_argument("--out", required=True, help="Output music.wav path")
    ap.add_argument("--mode", choices=sorted(MODE_PRESETS.keys()), help="EQ preset (auto-inferred from folder name)")
    ap.add_argument("--start", type=float, default=0.0, help="Start offset inside source BGM (seconds)")
    ap.add_argument("--music-db", type=float, default=None,
                    help="Relative dB below narration RMS (e.g. -13.5), OR absolute RMS if no --narration")
    ap.add_argument("--fade-in", type=float, default=0.15, help="Fade-in seconds")
    ap.add_argument("--fade-out", type=float, default=0.60, help="Fade-out seconds")
    ap.add_argument("--duck", action="store_true", help="Apply light narration-driven sidechain ducking")
    ap.add_argument("--preview-mix", help="Optional path to render quick narration + music (+ sfx) preview MP3")
    ap.add_argument("--sfx", help="Optional sfx.wav path to include in --preview-mix")
    ap.add_argument("--sfx-vol", type=float, default=0.88, help="SFX linear gain for --preview-mix")
    args = ap.parse_args()

    track = Path(args.track).resolve()
    if not track.exists():
        sys.exit(f"Track not found: {track}")

    nar = Path(args.narration).resolve() if args.narration else None
    if nar and not nar.exists():
        sys.exit(f"Narration not found: {nar}")

    if nar:
        dur = probe_duration(nar)
        nar_rms = measure_rms_db(nar)
    elif args.duration:
        dur = args.duration
        nar_rms = -18.5
    else:
        sys.exit("Provide either --narration or --duration")

    mode = args.mode or infer_mode(track)
    p = MODE_PRESETS[mode]
    rel_db = args.music_db if args.music_db is not None else p["default_rel_db"]
    target_rms = (nar_rms + rel_db) if nar else rel_db

    out = Path(args.out).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)

    # First-pass EQ & trim/loop filter chain (before gain calibration)
    eq_chain = (
        f"aresample=44100,"
        f"atrim=start={args.start:.4f},"
        f"asetpts=PTS-STARTPTS,"
        f"aloop=loop=-1:size=2000000000,"
        f"atrim=0:{dur:.6f},"
        f"asetpts=PTS-STARTPTS,"
        f"highpass=f={p['hp']},"
        f"lowpass=f={p['lp']},"
        f"equalizer=f={p['pocket_freq']}:t=q:w=1.2:g={p['pocket_db']},"
        f"highshelf=f=5500:g={p['air_db']}"
    )

    # Measure RMS of just the trimmed/EQ'd track segment (exact length) via temp wav
    tmp_wav = out.with_suffix(".pre_gain.tmp.wav")
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(track), "-af", eq_chain, "-ac", "2", "-ar", "44100", "-t", f"{dur:.6f}", str(tmp_wav)],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True,
        )
        cur_rms = measure_rms_db(tmp_wav)
        gain_db = target_rms - cur_rms
        fade_out_st = max(0.0, dur - args.fade_out)

        if args.duck and nar:
            # Gentle sidechain ducking (~2.5-3.5 dB on loud peaks) + makeup=1.4 so BGM stays present
            fc = (
                f"[0:a]volume={gain_db:.2f}dB,afade=t=in:st=0:d={args.fade_in:.3f},"
                f"afade=t=out:st={fade_out_st:.3f}:d={args.fade_out:.3f}[m];"
                f"[1:a]aresample=44100,aformat=channel_layouts=stereo[sc];"
                f"[m][sc]sidechaincompress=threshold=0.06:ratio=2.2:attack=18:release=240:makeup=1.4,"
                f"alimiter=limit=-2.0dB:level=false:attack=5:release=50[out]"
            )
            subprocess.run(
                [
                    "ffmpeg", "-y", "-i", str(tmp_wav), "-i", str(nar),
                    "-filter_complex", fc, "-map", "[out]",
                    "-ac", "2", "-ar", "44100", "-c:a", "pcm_s16le",
                    "-t", f"{dur:.6f}", str(out),
                ],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True,
            )
        else:
            af = (
                f"volume={gain_db:.2f}dB,"
                f"afade=t=in:st=0:d={args.fade_in:.3f},"
                f"afade=t=out:st={fade_out_st:.3f}:d={args.fade_out:.3f},"
                f"alimiter=limit=-2.0dB:level=false:attack=5:release=50"
            )
            subprocess.run(
                [
                    "ffmpeg", "-y", "-i", str(tmp_wav),
                    "-af", af, "-ac", "2", "-ar", "44100", "-c:a", "pcm_s16le",
                    "-t", f"{dur:.6f}", str(out),
                ],
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True,
            )
    finally:
        if tmp_wav.exists():
            tmp_wav.unlink()

    final_rms = measure_rms_db(out)
    print(json.dumps({
        "track": str(track),
        "mode": mode,
        "duration_s": round(dur, 4),
        "narration_rms_db": round(nar_rms, 2) if nar else None,
        "target_music_rms_db": round(target_rms, 2),
        "final_music_rms_db": round(final_rms, 2),
        "gain_applied_db": round(gain_db, 2),
        "ducked": bool(args.duck and nar),
        "out": str(out),
    }, indent=2))

    if args.preview_mix and nar:
        prev = Path(args.preview_mix).resolve()
        prev.parent.mkdir(parents=True, exist_ok=True)
        sfx_path = Path(args.sfx).resolve() if args.sfx else None
        if sfx_path and sfx_path.exists():
            fc = (
                f"[0:a]aresample=44100,aformat=channel_layouts=stereo[v];"
                f"[1:a]aresample=44100,aformat=channel_layouts=stereo[m];"
                f"[2:a]aresample=44100,aformat=channel_layouts=stereo,volume={args.sfx_vol:.3f}[s];"
                f"[v][m][s]amix=inputs=3:duration=first:normalize=0,"
                f"alimiter=limit=-1.5dB:level=false:attack=5:release=50[out]"
            )
            inputs = ["-i", str(nar), "-i", str(out), "-i", str(sfx_path)]
        else:
            fc = (
                f"[0:a]aresample=44100,aformat=channel_layouts=stereo[v];"
                f"[1:a]aresample=44100,aformat=channel_layouts=stereo[m];"
                f"[v][m]amix=inputs=2:duration=first:normalize=0,"
                f"alimiter=limit=-1.5dB:level=false:attack=5:release=50[out]"
            )
            inputs = ["-i", str(nar), "-i", str(out)]
        subprocess.run(
            ["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[out]", "-b:a", "192k", str(prev)],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True,
        )
        print(f"Preview mix saved: {prev}")


if __name__ == "__main__":
    main()
