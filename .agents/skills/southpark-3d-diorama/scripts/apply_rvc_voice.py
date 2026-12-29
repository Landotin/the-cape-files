#!/usr/bin/env python3
"""
Reusable RVC v2 voice-preset converter for `southpark-3d-diorama`.

Workflow:
  1. Generate a clean, normal-paced, expressive narration WAV in Google AI Studio
     (or Gemini TTS API, e.g., `Orus`) with ZERO rasp/distortion/deep-drop FX baked in.
  2. Run this script to slice into VRAM-safe chunks (<= 8s, runs cleanly on 4 GB GPUs),
     convert every chunk through an open-source RVC v2 preset via headless Applio CLI,
     stitch with snappy Comic-Rant gaps, loudness-normalize (`loudnorm`), optionally adjust
     tempo (`--speed`), and pad cleanly to an exact 24 fps integer frame duration.

Default preset: `cartman` (`CartmanClassico` RVC v2, pitch +3, index_rate 0.55,
protect 0.33, volume_envelope 0.25, rmvpe + contentvec).

Examples:
  # One-time setup (clones shallow Applio + downloads CartmanClassico, rmvpe.pt, contentvec)
  python3 apply_rvc_voice.py --setup --preset cartman

  # Convert a clean Google AI Studio WAV using the Cartman preset
  python3 apply_rvc_voice.py \
    --input "episodes/<slug>/assets/audio/narration_ai_studio_raw.wav" \
    --out-dir "episodes/<slug>/assets/audio" \
    --preset cartman \
    --out-name narration_cartman_rvc

  # Convert pre-aligned slices from `generate_tts.mjs` (`rant_batches/`)
  python3 apply_rvc_voice.py \
    --alignment "episodes/<slug>/assets/audio/rant_batches/alignment.json" \
    --slices-dir "episodes/<slug>/assets/audio/rant_batches/slices" \
    --out-dir "episodes/<slug>/assets/audio" \
    --preset cartman \
    --out-name narration_cartman_rvc
"""
import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
import zipfile
from pathlib import Path

APPLIO_REPO = "https://github.com/IAHispano/Applio.git"
RMVPE_URL = "https://huggingface.co/IAHispano/Applio/resolve/main/Resources/predictors/rmvpe.pt"
CONTENTVEC_BIN_URL = "https://huggingface.co/IAHispano/Applio/resolve/main/Resources/embedders/contentvec/pytorch_model.bin"
CONTENTVEC_CFG_URL = "https://huggingface.co/IAHispano/Applio/resolve/main/Resources/embedders/contentvec/config.json"

EXTRA_PIPS = [
    "faiss-cpu", "librosa", "soundfile", "soxr", "stftpitchshift",
    "lazy-loader", "pooch", "decorator", "audioread", "msgpack",
]

PRESETS = {
    "cartman": {
        "description": "Eric Cartman Classic (Season 1 South Park RVC v2, CartmanClassico)",
        "zip_url": "https://huggingface.co/stanmalkinson199/CartmanClassico/resolve/main/CartmanClassico.zip",
        "dir_name": "cartman_classico",
        "pth_glob": "*.pth",
        "index_glob": "*.index",
        "pitch": 3,
        "index_rate": 0.55,
        "protect": 0.33,
        "volume_envelope": 0.25,
        "f0_method": "rmvpe",
        "embedder_model": "contentvec",
    },
    "cartman_high": {
        "description": "Eric Cartman Classic higher/squeakier variant (pitch +6, index_rate 0.72)",
        "zip_url": "https://huggingface.co/stanmalkinson199/CartmanClassico/resolve/main/CartmanClassico.zip",
        "dir_name": "cartman_classico",
        "pth_glob": "*.pth",
        "index_glob": "*.index",
        "pitch": 6,
        "index_rate": 0.72,
        "protect": 0.33,
        "volume_envelope": 0.25,
        "f0_method": "rmvpe",
        "embedder_model": "contentvec",
    },
}


def default_cache_dir() -> Path:
    env = os.environ.get("CAPE_RVC_CACHE")
    if env:
        return Path(env)
    # Prefer `<repo>/tools/rvc` (gitignored) when inside The Cape Files repo
    here = Path(__file__).resolve()
    for parent in here.parents:
        if (parent / "engine").is_dir() and (parent / "package.json").is_file():
            return parent / "tools" / "rvc"
    return Path.home() / ".cache" / "cape_rvc"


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


def download_file(url: str, dst: Path):
    if dst.exists() and dst.stat().st_size > 1024:
        print(f"[SKIP] Already downloaded: {dst}")
        return
    dst.parent.mkdir(parents=True, exist_ok=True)
    print(f"[DL] {url}\n  -> {dst}", flush=True)
    tmp = dst.with_suffix(dst.suffix + ".part")
    urllib.request.urlretrieve(url, tmp)
    shutil.move(str(tmp), str(dst))


def find_first(root: Path, pattern: str) -> Path:
    matches = sorted(root.rglob(pattern))
    if not matches:
        raise FileNotFoundError(f"No file matching '{pattern}' under {root}")
    return matches[0]


def inject_pythonpaths(extra_pkgs: Path | None):
    candidates = []
    if extra_pkgs:
        candidates.append(extra_pkgs)
    # Check existing local Clipping/.venv site-packages if present so PyTorch/CUDA isn't duplicated
    for root in (Path.cwd().parent, Path.home() / "Large Storage"):
        for sp in sorted(root.glob("Clipping/.venv/lib/python*/site-packages")):
            if sp.is_dir():
                candidates.append(sp)
    for p in reversed(candidates):
        s = str(p)
        if p.is_dir() and s not in sys.path:
            sys.path.insert(0, s)


def ensure_setup(cache_dir: Path, preset_name: str, extra_pkgs: Path | None):
    preset = PRESETS[preset_name]
    applio_dir = cache_dir / "Applio"
    model_dir = cache_dir / "models" / preset["dir_name"]
    extra_dir = extra_pkgs or (cache_dir / "extra_pkgs")

    cache_dir.mkdir(parents=True, exist_ok=True)
    if not (applio_dir / "core.py").is_file():
        print(f"[SETUP] Cloning shallow Applio -> {applio_dir}", flush=True)
        subprocess.run(["git", "clone", "--depth", "1", APPLIO_REPO, str(applio_dir)], check=True)

    # Download RVC base predictors & embedders (support both new Applio models/ and legacy rvc/models/)
    models_root = (applio_dir / "models") if (applio_dir / "backend").is_dir() else (applio_dir / "rvc" / "models")
    download_file(RMVPE_URL, models_root / "predictors" / "rmvpe.pt")
    download_file(CONTENTVEC_BIN_URL, models_root / "embedders" / "contentvec" / "pytorch_model.bin")
    download_file(CONTENTVEC_CFG_URL, models_root / "embedders" / "contentvec" / "config.json")

    # Download character preset weights
    if not any(model_dir.rglob(preset["pth_glob"])):
        zip_path = cache_dir / "models" / f"{preset['dir_name']}.zip"
        download_file(preset["zip_url"], zip_path)
        model_dir.mkdir(parents=True, exist_ok=True)
        print(f"[UNZIP] Extracting {zip_path.name} -> {model_dir}", flush=True)
        with zipfile.ZipFile(zip_path, "r") as zf:
            zf.extractall(model_dir)

    # Install lightweight missing RVC audio deps without touching existing PyTorch/CUDA
    inject_pythonpaths(extra_dir)
    missing = []
    for mod, pkg in [
        ("faiss", "faiss-cpu"),
        ("librosa", "librosa"),
        ("soundfile", "soundfile"),
        ("soxr", "soxr"),
        ("stftpitchshift", "stftpitchshift"),
    ]:
        try:
            __import__(mod)
        except Exception:
            missing.append(pkg)
    if missing:
        print(f"[PIP] Installing lightweight RVC deps into {extra_dir}: {EXTRA_PIPS}", flush=True)
        extra_dir.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [sys.executable, "-m", "pip", "install", "--target", str(extra_dir), "--no-deps", *EXTRA_PIPS],
            check=True,
        )

    pth = find_first(model_dir, preset["pth_glob"])
    idx = find_first(model_dir, preset["index_glob"])
    return applio_dir, pth, idx, extra_dir


def detect_silence_chunks(wav_path: Path, max_chunk_sec: float = 8.0, min_chunk_sec: float = 1.6):
    """Split a single clean WAV into VRAM-safe speech chunks using ffmpeg silencedetect."""
    dur = probe_duration(wav_path)
    proc = subprocess.run(
        ["ffmpeg", "-nostats", "-i", str(wav_path), "-af", "silencedetect=noise=-38dB:d=0.18", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    txt = (proc.stderr or "") + "\n" + (proc.stdout or "")
    starts = [float(x) for x in re.findall(r"silence_start:\s*([0-9.]+)", txt)]
    ends = [float(x) for x in re.findall(r"silence_end:\s*([0-9.]+)", txt)]
    mids = []
    for s, e in zip(starts, ends):
        if 0.05 < s and e < dur - 0.05:
            mids.append((s + e) / 2.0)

    # Greedily cut at silence midpoints keeping chunks <= max_chunk_sec
    bounds = [0.0]
    cur_start = 0.0
    last_good_mid = None
    for m in mids:
        if m - cur_start >= max_chunk_sec and last_good_mid is not None:
            bounds.append(last_good_mid)
            cur_start = last_good_mid
            last_good_mid = None
        if m - cur_start >= min_chunk_sec:
            last_good_mid = m
    if dur - cur_start > max_chunk_sec and last_good_mid is not None:
        bounds.append(last_good_mid)
    bounds.append(dur)

    chunks = []
    for a, b in zip(bounds[:-1], bounds[1:]):
        if b - a > 0.15:
            chunks.append((round(a, 4), round(b, 4), 0.12))
    return chunks


def main():
    ap = argparse.ArgumentParser(description="Apply an open-source RVC v2 voice preset (e.g. Cartman) to clean TTS narration.")
    ap.add_argument("--preset", choices=sorted(PRESETS.keys()), default="cartman")
    ap.add_argument("--setup", action="store_true", help="Ensure Applio, base weights, preset model, and lightweight deps are downloaded.")
    ap.add_argument("--cache-dir", type=Path, default=None, help="Directory holding Applio/ and models/ (default: <repo>/tools/rvc).")
    ap.add_argument("--extra-pkgs", type=Path, default=None, help="Optional site-packages dir for lightweight RVC deps.")
    ap.add_argument("--input", type=Path, default=None, help="Single clean WAV input (Google AI Studio / Gemini TTS).")
    ap.add_argument("--alignment", type=Path, default=None, help="Optional alignment.json from generate_tts.mjs.")
    ap.add_argument("--slices-dir", type=Path, default=None, help="Optional slices dir matching --alignment.")
    ap.add_argument("--out-dir", type=Path, default=None, help="Output directory for converted WAV/MP3.")
    ap.add_argument("--out-name", default="narration_cartman_rvc", help="Base output filename (without extension).")
    ap.add_argument("--pitch", type=int, default=None, help="Override semitone shift (default from preset).")
    ap.add_argument("--index-rate", type=float, default=None, help="Override FAISS index rate [0..1].")
    ap.add_argument("--protect", type=float, default=None, help="Override consonant protect [0..0.5].")
    ap.add_argument("--volume-envelope", type=float, default=None, help="Override RMS volume envelope blend [0..1].")
    ap.add_argument("--f0-method", default=None, help="Override F0 method (default: rmvpe).")
    ap.add_argument("--speed", type=float, default=1.0, help="Optional post-RVC clean atempo speedup (e.g. 1.12).")
    ap.add_argument("--gap-max", type=float, default=0.18, help="Max pause gap (sec) between stitched chunks.")
    ap.add_argument("--pad-tail", type=float, default=0.35, help="Tail silence padded to next integer 24fps frame.")
    ap.add_argument("--chunk-sec", type=float, default=8.0, help="Max chunk seconds when auto-splitting single WAV (VRAM safety).")
    ap.add_argument("--keep-slices", action="store_true", help="Keep per-chunk RVC WAV slices in <out-dir>/<out-name>_slices/.")
    args = ap.parse_args()

    cache_dir = (args.cache_dir or default_cache_dir()).resolve()
    preset = PRESETS[args.preset]
    pitch = preset["pitch"] if args.pitch is None else args.pitch
    index_rate = preset["index_rate"] if args.index_rate is None else args.index_rate
    protect = preset["protect"] if args.protect is None else args.protect
    volume_envelope = preset["volume_envelope"] if args.volume_envelope is None else args.volume_envelope
    f0_method = preset["f0_method"] if args.f0_method is None else args.f0_method

    if args.setup or not (cache_dir / "Applio" / "core.py").is_file() or not any((cache_dir / "models" / preset["dir_name"]).rglob(preset["pth_glob"])):
        applio_dir, pth_path, index_path, extra_dir = ensure_setup(cache_dir, args.preset, args.extra_pkgs)
        print(f"[READY] preset={args.preset} ({preset['description']})\n  pth={pth_path}\n  index={index_path}")
        if not args.input and not args.alignment:
            return
    else:
        applio_dir = cache_dir / "Applio"
        model_dir = cache_dir / "models" / preset["dir_name"]
        pth_path = find_first(model_dir, preset["pth_glob"])
        index_path = find_first(model_dir, preset["index_glob"])
        extra_dir = args.extra_pkgs or (cache_dir / "extra_pkgs")

    if not args.out_dir:
        raise SystemExit("[ERROR] --out-dir is required when running conversion.")
    if bool(args.alignment) != bool(args.slices_dir):
        raise SystemExit("[ERROR] Pass both --alignment and --slices-dir together, or pass --input.")
    if not args.input and not args.alignment:
        raise SystemExit("[ERROR] Pass either --input <wav> or --alignment <json> --slices-dir <dir> (or --setup alone).")

    # Resolve all caller-supplied paths BEFORE chdir(applio_dir) so relative CLI paths work reliably
    out_dir = args.out_dir.resolve()
    in_wav_resolved = args.input.resolve() if args.input else None
    alignment_resolved = args.alignment.resolve() if args.alignment else None
    slices_dir_resolved = args.slices_dir.resolve() if args.slices_dir else None

    os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")
    inject_pythonpaths(extra_dir)
    os.chdir(applio_dir)
    sys.path.insert(0, str(applio_dir))

    import torch
    try:
        from backend.infer.infer import VoiceConverter
    except ModuleNotFoundError:
        from rvc.infer.infer import VoiceConverter

    out_dir.mkdir(parents=True, exist_ok=True)
    out_wav = out_dir / f"{args.out_name}.wav"
    out_mp3 = out_dir / f"{args.out_name}.mp3"

    keep_dir = (out_dir / f"{args.out_name}_slices") if args.keep_slices else None
    if keep_dir:
        keep_dir.mkdir(parents=True, exist_ok=True)

    vc = VoiceConverter()
    print(
        f"[RVC] preset={args.preset} pitch={pitch:+d} index_rate={index_rate} "
        f"protect={protect} f0={f0_method} speed={args.speed:.2f}x"
    )

    with tempfile.TemporaryDirectory(prefix="cape_rvc_") as td:
        tmp = Path(td)
        items = []
        if alignment_resolved:
            align = json.loads(alignment_resolved.read_text(encoding="utf-8"))
            slices_dir = slices_dir_resolved
            for i, line in enumerate(align["lines"]):
                idx = line["index"]
                tag = line["tag"].lower()
                src = slices_dir / f"l{idx:02d}_{tag}_slice.wav"
                if not src.is_file():
                    raise FileNotFoundError(f"Missing pre-DSP slice: {src}")
                base_gap = float(line.get("gapAfter", 0.12))
                gap = 0.0 if base_gap <= 0.001 or i == len(align["lines"]) - 1 else round(min(args.gap_max, max(0.08, base_gap)), 3)
                items.append((f"l{idx:02d}_{tag}", src, gap))
        else:
            in_wav = in_wav_resolved
            # Ensure clean 44.1kHz mono PCM before slicing
            clean_in = tmp / "clean_in.wav"
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-i", str(in_wav), "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", str(clean_in)],
                check=True,
            )
            chunks = detect_silence_chunks(clean_in, max_chunk_sec=args.chunk_sec)
            print(f"[SPLIT] Auto-split {in_wav.name} into {len(chunks)} VRAM-safe chunk(s).")
            for i, (a, b, gap) in enumerate(chunks, start=1):
                cpath = tmp / f"chunk_{i:02d}_src.wav"
                subprocess.run(
                    [
                        "ffmpeg", "-y", "-v", "error", "-ss", f"{a:.4f}", "-to", f"{b:.4f}",
                        "-i", str(clean_in), "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", str(cpath),
                    ],
                    check=True,
                )
                items.append((f"chunk_{i:02d}", cpath, 0.0 if i == len(chunks) else min(args.gap_max, gap)))

        concat_parts = []
        for i, (label, src, gap) in enumerate(items, start=1):
            dst = (keep_dir / f"{label}_rvc.wav") if keep_dir else (tmp / f"{label}_rvc.wav")
            print(f"[{i:02d}/{len(items)}] {label} -> {dst.name}", flush=True)
            vc.convert_audio(
                audio_input_path=str(src),
                audio_output_path=str(dst),
                model_path=str(pth_path),
                index_path=str(index_path),
                pitch=pitch,
                f0_method=f0_method,
                index_rate=index_rate,
                volume_envelope=volume_envelope,
                protect=protect,
                split_audio=False,
                f0_autotune=False,
                f0_autotune_strength=1.0,
                proposed_pitch=False,
                proposed_pitch_threshold=155.0,
                clean_audio=False,
                export_format="WAV",
                embedder_model=preset["embedder_model"],
                sid=0,
            )
            if torch.cuda.is_available():
                torch.cuda.empty_cache()

            norm = tmp / f"{label}_norm.wav"
            subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-i", str(dst), "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", str(norm)],
                check=True,
            )
            concat_parts.append(norm)
            if gap > 0.0:
                gp = tmp / f"{label}_gap.wav"
                subprocess.run(
                    ["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", f"{gap:.3f}", "-c:a", "pcm_s16le", str(gp)],
                    check=True,
                )
                concat_parts.append(gp)

        lst = tmp / "concat.txt"
        lst.write_text("\n".join(f"file '{p}'" for p in concat_parts) + "\n", encoding="utf-8")
        joined = tmp / "joined.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c:a", "pcm_s16le", str(joined)],
            check=True,
        )

        speed_chain = f"atempo={args.speed:.4f}," if abs(args.speed - 1.0) > 0.005 else ""
        est_dur = probe_duration(joined) / max(0.5, args.speed)
        target_dur = math.ceil((est_dur + args.pad_tail) * 24.0) / 24.0
        master = tmp / "master.wav"
        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", "-i", str(joined),
                "-af", f"{speed_chain}apad=whole_dur={target_dur:.6f},loudnorm=I=-16.5:TP=-1.5:LRA=9",
                "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", str(master),
            ],
            check=True,
        )
        shutil.move(str(master), str(out_wav))
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(out_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(out_mp3)],
            check=True,
        )

    final_dur = probe_duration(out_wav)
    print(f"[DONE] {out_wav} ({final_dur:.3f}s, {round(final_dur * 24)} frames @ 24fps)")
    print(f"[DONE] {out_mp3}")


if __name__ == "__main__":
    main()
