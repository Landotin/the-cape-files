#!/usr/bin/env python3
"""
Reusable post-processor for manually generated Google AI Studio WAVs (Option C workflow).

Default preset is `orus_analog` (zero-robotic Comic Flash pitch lift, zero `rubberband` warble):
  - Main narration (RANT / ASIDE / END): gentle breath trim
    (`silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_duration=0.22:stop_threshold=-40dB:stop_silence=0.09`),
    `aresample=44100`, pure analog `asetrate=round(44100*1.18),aresample=44100` (`+2.87 st`,
    `atempo=1.000` omitted when `analog_speed == analog_pitch` — zero time-stretch or vocoder artifacts!),
    warm body EQ (`180 Hz +1.2 dB`), gentle de-ess (`3.2 kHz -0.8 dB`, `6.0 kHz -1.2 dB`),
    clean broadcast comp (`ratio=2.5`, `attack=10`, `release=80`, `makeup=1.6`), zero `asoftclip`/`tanh`, `-18.5 dB` RMS.
  - Deep slow-mo highlight (RAGE/DEEP, <= 3 words MAX per hit — KEPT ON):
    deep formant drop (0.64x, -7.7 st), 0.90x crisp slow-mo, gritty midrange bite (1.8 kHz +7.5 dB,
    tanh overdrive) at -15.2 dB RMS so punchlines hit hard without dragging.
  - Transparent master limiter (`alimiter=limit=-1.5dB:level=false:attack=5:release=50`); legacy
    `orus_clean` (rubberband), `refmatch`, `chipmunk`, and `normal` presets remain opt-in via `--voice-style`.

Usage:
  python3 postprocess_aistudio_wav.py \
    --input "episodes/<slug>/assets/audio/narration_ai_studio_raw.wav" \
    --segments "episodes/<slug>/assets/audio/edit_segments.json" \
    --out-dir "episodes/<slug>/assets/audio" \
    [--voice-style orus_analog|orus_clean|refmatch|chipmunk|normal] \
    [--analog-pitch 1.18] [--analog-speed 1.18] \
    [--rb-pitch 1.22] [--rb-tempo 1.18] [--no-trim-silence] [--pad-tail 0.45] \
    [--ref-pitch 1.185] [--ref-speed 1.07] \
    [--chip-pitch 1.50] [--speed 1.08] \
    [--deep-pitch 0.64] [--deep-speed 0.90] \
    [--verify-whisper] [--allow-long-deep]
"""
import argparse
import json
import re
import shutil
import subprocess
import os
import pathlib
import sys
import tempfile
from pathlib import Path

TARGET_RMS = {
    "RANT": -20.5,
    "RAGE": -15.2,
    "DEEP": -15.2,
    "ASIDE": -23.5,
    "END": -21.5,
}


def build_filters(voice_style: str, chip_pitch: float, speed: float, deep_pitch: float, deep_speed: float, ref_pitch: float = 1.185, ref_speed: float = 1.07, rb_pitch: float = 1.22, rb_tempo: float = 1.18, analog_pitch: float = 1.18, analog_speed: float = 1.18):
    deep_atempo = round(deep_speed / deep_pitch, 4)
    deep = (
        "aresample=44100,"
        f"asetrate={round(44100 * deep_pitch)},aresample=44100,atempo={deep_atempo},"
        "highpass=f=85,lowpass=f=5000,"
        "equalizer=f=145:t=q:w=1.1:g=4.0,"
        "equalizer=f=1800:t=q:w=1.0:g=7.5,"
        "asoftclip=type=tanh:param=2.6"
    )
    if voice_style == "orus_analog":
        # Approved zero-robotic Comic Flash preset: pure analog asetrate lift (1.18x @ 1.000x atempo,
        # zero rubberband vocoder warble, zero tanh grit), warm body EQ, gentle de-ess, light comp.
        analog_atempo = analog_speed / analog_pitch
        atempo_part = f"atempo={analog_atempo:.4f}," if abs(analog_atempo - 1.0) > 0.002 else ""
        base_analog = (
            "aresample=44100,"
            f"asetrate={round(44100 * analog_pitch)},aresample=44100,{atempo_part}"
            "highpass=f=90,lowpass=f=11000,"
            "equalizer=f=180:t=q:w=1.3:g=1.2,"
            "equalizer=f=3200:t=q:w=1.2:g=-0.8,"
            "equalizer=f=6000:t=q:w=1.2:g=-1.2,"
            "acompressor=threshold=-18dB:ratio=2.5:attack=10:release=80:makeup=1.6"
        )
        return {"RANT": base_analog, "ASIDE": base_analog, "END": base_analog, "RAGE": deep, "DEEP": deep}
    if voice_style == "orus_clean":
        # Zero-rasp, zero-chipmunk fast-paced Orus preset:
        # aresample=44100 FIRST, formant-preserved rubberband pitch lift, NO asoftclip/tanh, smooth de-rasp EQ.
        base_orus = (
            "aresample=44100,"
            f"rubberband=pitch={rb_pitch:.4f}:tempo={rb_tempo:.4f}:formant=preserved:pitchq=quality,"
            "highpass=f=95,lowpass=f=9500,"
            "equalizer=f=200:t=q:w=1.2:g=-1.2,"
            "equalizer=f=1200:t=q:w=1.3:g=0.8,"
            "equalizer=f=2800:t=q:w=1.1:g=-1.5,"
            "equalizer=f=4200:t=q:w=1.1:g=-1.5,"
            "highshelf=f=6800:g=-1.5,"
            "acompressor=threshold=-17dB:ratio=3.2:attack=8:release=75:makeup=2.2"
        )
        return {"RANT": base_orus, "ASIDE": base_orus, "END": base_orus, "RAGE": deep, "DEEP": deep}
    if voice_style == "refmatch":
        # Legacy preset calibrated against Comic flash (G5oYD9QKDiY) via asetrate + softclip.
        ref_atempo = round(ref_speed / ref_pitch, 4)
        base_ref = (
            "aresample=44100,"
            f"asetrate={round(44100 * ref_pitch)},aresample=44100,atempo={ref_atempo},"
            "highpass=f=95,lowpass=f=11000,"
            "equalizer=f=125:t=q:w=1.6:g=3.6,"
            "equalizer=f=250:t=q:w=1.6:g=-1.8,"
            "equalizer=f=500:t=q:w=1.5:g=-4.1,"
            "equalizer=f=700:t=q:w=1.5:g=-0.8,"
            "equalizer=f=1400:t=q:w=1.5:g=-4.2,"
            "equalizer=f=2000:t=q:w=1.4:g=2.4,"
            "equalizer=f=2800:t=q:w=1.4:g=2.5,"
            "equalizer=f=4000:t=q:w=1.4:g=0.5,"
            "equalizer=f=5600:t=q:w=1.4:g=5.2,"
            "equalizer=f=8000:t=q:w=1.4:g=-2.5,"
            "acompressor=threshold=-21dB:ratio=3.0:attack=5:release=55:makeup=1.35,"
            "asoftclip=type=tanh:param=1.40"
        )
        return {"RANT": base_ref, "ASIDE": base_ref, "END": base_ref, "RAGE": deep, "DEEP": deep}
    elif voice_style == "chipmunk":
        chip_atempo = round(speed / chip_pitch, 4)
        end_pitch = round(chip_pitch - 0.04, 2)
        end_speed = round(max(0.98, speed - 0.04), 2)
        end_atempo = round(end_speed / end_pitch, 4)
        rant = (
            f"asetrate={round(44100 * chip_pitch)},aresample=44100,atempo={chip_atempo},"
            "highpass=f=240,lowpass=f=9000,"
            "equalizer=f=320:t=q:w=1.0:g=-4.0,"
            "equalizer=f=2500:t=q:w=1.0:g=6.5,"
            "equalizer=f=4200:t=q:w=1.2:g=3.0,"
            "acompressor=threshold=-21dB:ratio=4.5:attack=4:release=50"
        )
        aside = (
            f"asetrate={round(44100 * chip_pitch)},aresample=44100,atempo={chip_atempo},"
            "highpass=f=250,lowpass=f=8800,"
            "equalizer=f=320:t=q:w=1.0:g=-3.5,"
            "equalizer=f=2400:t=q:w=1.0:g=5.0"
        )
        end = (
            f"asetrate={round(44100 * end_pitch)},aresample=44100,atempo={end_atempo},"
            "highpass=f=210,lowpass=f=8500,"
            "equalizer=f=320:t=q:w=1.0:g=-2.5,"
            "equalizer=f=2400:t=q:w=1.0:g=4.5,"
            "acompressor=threshold=-22dB:ratio=3.5:attack=5:release=60"
        )
    else:
        rant = (
            f"atempo={speed:.4f},highpass=f=120,lowpass=f=9500,"
            "equalizer=f=300:t=q:w=1.0:g=-2.5,"
            "equalizer=f=2600:t=q:w=1.1:g=4.5,"
            "acompressor=threshold=-21dB:ratio=4:attack=5:release=55"
        )
        aside = (
            f"atempo={speed:.4f},highpass=f=150,lowpass=f=9000,"
            "equalizer=f=2400:t=q:w=1.2:g=3.0"
        )
        end = (
            f"atempo={max(0.96, speed - 0.04):.4f},highpass=f=110,lowpass=f=8500,"
            "equalizer=f=2400:t=q:w=1.1:g=3.0,"
            "acompressor=threshold=-22dB:ratio=3:attack=5:release=60"
        )

    # Restore DEEP/RAGE slow-mo highlight return for chipmunk/normal modes
    return {"RANT": rant, "ASIDE": aside, "END": end, "RAGE": deep, "DEEP": deep}


def probe_duration(path: Path) -> float:
    return float(
        subprocess.check_output(
            [
                "ffprobe", "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                str(path),
            ],
            text=True,
        ).strip()
    )


def get_audio_stats(path: Path):
    proc = subprocess.run(
        ["ffmpeg", "-nostats", "-i", str(path), "-af", "astats=metadata=1:reset=0", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    txt = (proc.stderr or "") + "\n" + (proc.stdout or "")
    rms_m = re.findall(r"RMS level dB:\s*([-0-9.]+|-inf)", txt)
    pk_m = re.findall(r"Peak level dB:\s*([-0-9.]+|-inf)", txt)
    rms = float(rms_m[-1]) if rms_m and rms_m[-1] != "-inf" else float("-inf")
    pk = float(pk_m[-1]) if pk_m and pk_m[-1] != "-inf" else float("-inf")
    return rms, pk


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True, help="Raw Google AI Studio WAV path")
    ap.add_argument("--segments", required=True, help="JSON list of {id, start, end, tag, gap_after, text/desc}")
    ap.add_argument("--out-dir", required=True, help="Output directory for narration.wav / .mp3 / narration_words.json")
    ap.add_argument("--voice-style", choices=["orus_analog", "orus_clean", "refmatch", "chipmunk", "normal"], default="orus_analog")
    ap.add_argument("--analog-pitch", type=float, default=1.18)
    ap.add_argument("--analog-speed", type=float, default=1.18)
    ap.add_argument("--rb-pitch", type=float, default=1.22)
    ap.add_argument("--rb-tempo", type=float, default=1.18)
    ap.add_argument("--no-trim-silence", action="store_true", help="Disable internal RANT/ASIDE/END dead-air trimming (Comic Flash trim is ON by default).")
    ap.add_argument("--pad-tail", type=float, default=0.0, help="Optional tail silence (sec) padded up to the next integer 24fps frame boundary.")
    ap.add_argument("--chip-pitch", type=float, default=1.50)
    ap.add_argument("--speed", type=float, default=1.08)
    ap.add_argument("--ref-pitch", type=float, default=1.185)
    ap.add_argument("--ref-speed", type=float, default=1.07)
    ap.add_argument("--deep-pitch", type=float, default=0.64)
    ap.add_argument("--deep-speed", type=float, default=0.90)
    ap.add_argument("--verify-whisper", action="store_true")
    ap.add_argument("--allow-long-deep", action="store_true")
    args = ap.parse_args()

    raw_wav = Path(args.input)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    out_wav = out_dir / "narration.wav"
    out_mp3 = out_dir / "narration.mp3"
    segments = json.loads(Path(args.segments).read_text(encoding="utf-8"))

    # Enforce <= 3 words max guardrail on RAGE / DEEP highlights when 'text' is provided
    for seg in segments:
        tag = seg["tag"].upper()
        if tag in ("RAGE", "DEEP") and seg.get("text"):
            wc = len(re.findall(r"[A-Za-z0-9']+", seg["text"]))
            if wc > 3 and not args.allow_long_deep:
                raise SystemExit(
                    f"[ERROR] Segment {seg['id']} ({tag}) has {wc} words ('{seg['text']}'). "
                    "Deep slow-mo highlights are capped at 3 words max for clarity. "
                    "Slice only the 1-3 peak words (or pass --allow-long-deep)."
                )

    filters = build_filters(args.voice_style, args.chip_pitch, args.speed, args.deep_pitch, args.deep_speed, args.ref_pitch, args.ref_speed, args.rb_pitch, args.rb_tempo, args.analog_pitch, args.analog_speed)
    raw_dur = probe_duration(raw_wav)
    print(
        f"Input: {raw_wav.name} ({raw_dur:.2f}s) | style={args.voice_style} "
        f"analog={args.analog_pitch}x@{args.analog_speed}x rb={args.rb_pitch}x@{args.rb_tempo}x chip={args.chip_pitch}x@{args.speed}x deep={args.deep_pitch}x@{args.deep_speed}x"
    )
    print(f"{'ID':6} {'TAG':5} {'DUR':>5} {'GAIN':>6} {'RMS':>6} {'PEAK':>6} {'GAP':>5}  DESC")

    by_tag = {}
    with tempfile.TemporaryDirectory(prefix="aistudio_pp_") as tmp:
        tmp_dir = Path(tmp)
        norm_wav = tmp_dir / "norm.wav"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error",
                "-i", str(raw_wav),
                "-af", "loudnorm=I=-18:TP=-2:LRA=11",
                "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le",
                str(norm_wav),
            ],
            check=True,
        )

        concat_files = []
        for idx, seg in enumerate(segments):
            seg_id = seg["id"]
            s = float(seg["start"])
            e = float(seg["end"])
            tag = seg["tag"].upper()
            if tag == "SOFT":
                tag = "END"
            gap_after = float(seg.get("gap_after", 0.14))
            desc = seg.get("desc") or seg.get("text") or ""
            fade_ms = 0.006 if gap_after == 0 else 0.012

            raw_fx = tmp_dir / f"{idx:02d}_{seg_id}_rawfx.wav"
            final_slice = tmp_dir / f"{idx:02d}_{seg_id}_fx.wav"
            af_parts = [
                f"atrim=start={s:.4f}:end={e:.4f}",
                "asetpts=PTS-STARTPTS",
            ]
            # Trim internal dead-air pauses on RANT/ASIDE/END (FFmpeg 6.1 uses stop_silence, NOT leave_silence)
            if not args.no_trim_silence and tag not in ("RAGE", "DEEP"):
                if args.voice_style == "orus_analog":
                    af_parts.append(
                        "silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_duration=0.22:stop_threshold=-40dB:stop_silence=0.09"
                    )
                else:
                    af_parts.append(
                        "silenceremove=start_periods=1:start_threshold=-38dB:stop_periods=-1:stop_duration=0.11:stop_threshold=-35dB:stop_silence=0.045"
                    )
            af_parts += [
                f"afade=t=in:st=0:d={fade_ms}",
                filters[tag],
            ]
            af = ",".join(af_parts)
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error",
                    "-i", str(norm_wav),
                    "-af", af,
                    "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le",
                    str(raw_fx),
                ],
                check=True,
            )

            rms, pk = get_audio_stats(raw_fx)
            target = (-15.2 if tag in ("RAGE", "DEEP") else -18.5) if args.voice_style in ("orus_analog", "orus_clean", "refmatch") else TARGET_RMS[tag]
            gain_db = (target - rms) if rms != float("-inf") else 0.0
            if pk != float("-inf") and pk + gain_db > -1.2:
                gain_db = -1.2 - pk

            d = probe_duration(raw_fx)
            fade_out_st = max(0.0, d - fade_ms)
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error",
                    "-i", str(raw_fx),
                    "-af", f"volume={gain_db:.2f}dB,afade=t=out:st={fade_out_st:.4f}:d={fade_ms}",
                    "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le",
                    str(final_slice),
                ],
                check=True,
            )

            f_rms, f_pk = get_audio_stats(final_slice)
            by_tag.setdefault(tag, []).append(f_rms)
            print(f"{seg_id:6} {tag:5} {d:5.2f} {gain_db:+5.1f}d {f_rms:6.1f} {f_pk:6.1f} {gap_after:5.2f}  {desc}")
            concat_files.append(final_slice)

            if gap_after > 0:
                gap_p = tmp_dir / f"{idx:02d}_gap.wav"
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-v", "error",
                        "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
                        "-t", f"{gap_after:.3f}",
                        "-c:a", "pcm_s16le",
                        str(gap_p),
                    ],
                    check=True,
                )
                concat_files.append(gap_p)

        cmd = ["ffmpeg", "-y", "-v", "error"]
        for p in concat_files:
            cmd += ["-i", str(p)]
        inputs = "".join(f"[{i}:a]" for i in range(len(concat_files)))
        cmd += [
            "-filter_complex",
            f"{inputs}concat=n={len(concat_files)}:v=0:a=1,alimiter=limit=-1.5dB:level=false:attack=5:release=50[out]",
            "-map", "[out]",
            "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le",
            str(out_wav),
        ]
        subprocess.run(cmd, check=True)

        if args.pad_tail > 0:
            import math
            pre_dur = probe_duration(out_wav)
            total_dur = math.ceil((pre_dur + args.pad_tail) * 24) / 24
            pad_sec = max(0.0, total_dur - pre_dur)
            padded = tmp_dir / "narration_padded.wav"
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error", "-i", str(out_wav),
                    "-af", f"apad=pad_dur={pad_sec:.6f},atrim=0:{total_dur:.6f}",
                    "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(padded),
                ],
                check=True,
            )
            shutil.move(str(padded), str(out_wav))

    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(out_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(out_mp3)],
        check=True,
    )

    out_dur = probe_duration(out_wav)
    m_rms, m_pk = get_audio_stats(out_wav)
    print("\n=== TAG RMS AVERAGES ===")
    for tag in ("RANT", "RAGE", "DEEP", "ASIDE", "END"):
        vals = by_tag.get(tag, [])
        if vals:
            print(f"  {tag:5}: {sum(vals)/len(vals):.1f} dB ({len(vals)} segments)")
    print(f"\nDONE: {raw_dur:.2f}s -> {out_dur:.2f}s | Master RMS={m_rms:.1f} dB | Peak={m_pk:.1f} dB")
    print(f"WAV: {out_wav}\nMP3: {out_mp3}")

    if args.verify_whisper:
        sys.path.insert(0, str(pathlib.Path.cwd() / "scripts"))
        from align_rant_batches import load_wav_16k
        from faster_whisper import WhisperModel

        y, dur = load_wav_16k(str(out_wav))
        model = WhisperModel("small", device=os.environ.get("WHISPER_DEVICE", "cpu"), compute_type=os.environ.get("WHISPER_COMPUTE_TYPE", "float16" if os.environ.get("WHISPER_DEVICE") == "cuda" else "int8"))
        segs, _ = model.transcribe(y, language="en", word_timestamps=True)
        words, lines = [], []
        for s in segs:
            lines.append({"start": round(s.start, 3), "end": round(s.end, 3), "text": s.text.strip()})
            for w in s.words:
                words.append({"start": round(w.start, 3), "end": round(w.end, 3), "word": w.word.strip()})
        out_json = out_dir / "narration_words.json"
        out_json.write_text(json.dumps({"duration": round(dur, 3), "segments": lines, "words": words}, indent=2))
        print(f"WHISPER: {len(words)} words ({len(words)/(dur/60):.1f} WPM) -> {out_json}")


if __name__ == "__main__":
    main()
