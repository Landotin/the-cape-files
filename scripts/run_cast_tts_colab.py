#!/usr/bin/env python3
"""1-command turnkey runner: Colab CLI (Qwen3-TTS 1.7B + Chatterbox) -> Local GPU RVC v2 -> Master WAV/MP3.

Replaces manual Google AI Studio generation completely with zero rate limits:
  1. Reuses an active Colab session if warm (skips 4.5-min venv setup & weight downloads on batch runs!),
     or provisions a fresh T4/L4 GPU via `google-colab-cli`.
  2. Uploads cached voice references from `tools/rvc/voices/` so Qwen3-TTS VoiceDesign is skipped
     for returning cast members (0s instead of ~3.5 min).
  3. Runs ONLY the TTS engines actually referenced in `cast_script.json` (Qwen3-TTS in fast native FP16
     with per-speaker micro-batching; Chatterbox Turbo / Standard only when requested).
  4. Downloads `lines/` and any newly designed `voices/` back locally, then IMMEDIATELY stops Colab
     (unless `--keep-session` is set for a multi-episode batch).
  5. Runs local GPU Applio RVC v2 (`--stage rvc`) on any speakers with `"rvc"` presets, and stitches
     the final `-15 LUFS` WAV + MP3 + integer-24fps `timeline.json`.

Usage:
  python3 scripts/run_cast_tts_colab.py \
    --script episodes/thanos-yart-test/direction/cast_script.json \
    --out-dir episodes/thanos-yart-test/assets/audio \
    --out-name narration
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAST_SCRIPT_PY = ROOT / "scripts" / "generate_cast_tts.py"
DEFAULT_VOICES_DIR = ROOT / "tools" / "rvc" / "voices"


def find_colab_bin() -> str:
    for cand in (shutil.which("colab"), str(Path.home() / ".local" / "bin" / "colab")):
        if cand and Path(cand).is_file():
            return cand
    raise SystemExit("google-colab-cli (`colab`) not found. Install with: pipx install google-colab-cli && pipx inject google-colab-cli keyrings.alt")


def run(cmd: list[str], stdin_text: str | None = None, check: bool = True) -> subprocess.CompletedProcess:
    print(">>", " ".join(cmd), flush=True)
    return subprocess.run(cmd, input=stdin_text, text=True, check=check)


def session_exists(colab_bin: str, session: str) -> bool:
    res = subprocess.run([colab_bin, "status", "-s", session], capture_output=True, text=True)
    return res.returncode == 0 and ("IDLE" in res.stdout or "BUSY" in res.stdout)


def parse_args() -> argparse.Namespace:
    ap = argparse.ArgumentParser(description="Turnkey Colab CLI (Qwen3-TTS + Chatterbox) + Local GPU RVC v2 pipeline")
    ap.add_argument("--script", required=True, type=Path, help="Path to cast_script.json")
    ap.add_argument("--out-dir", required=True, type=Path, help="Episode audio output dir (e.g. episodes/<slug>/assets/audio)")
    ap.add_argument("--voices-dir", type=Path, default=DEFAULT_VOICES_DIR, help="Shared local voice ref cache (default: tools/rvc/voices)")
    ap.add_argument("--out-name", default="narration", help="Final stitched basename (default: narration)")
    ap.add_argument("--session", default="cast-tts", help="Colab CLI session name (default: cast-tts)")
    ap.add_argument("--gpu", default="T4", choices=["T4", "L4", "A100"], help="Colab GPU type (default: T4; L4 falls back to T4 on 503)")
    ap.add_argument("--keep-session", action="store_true", help="Keep Colab VM running after download for fast back-to-back episodes")
    ap.add_argument("--skip-rvc", action="store_true", help="Skip local RVC stage even if speakers define rvc presets")
    ap.add_argument("--force-voices", action="store_true", help="Regenerate cached voice reference clips")
    ap.add_argument("--force-lines", action="store_true", help="Regenerate line WAVs even if cached")
    ap.add_argument("--only-lines", default="", help="Comma-separated line IDs to regenerate (e.g. L01,L08)")
    ap.add_argument("--target-lufs", type=float, default=-15.0)
    return ap.parse_args()


def main() -> None:
    args = parse_args()
    colab = find_colab_bin()
    script_path = args.script.resolve()
    out_dir = args.out_dir.resolve()
    voices_dir = args.voices_dir.resolve()
    out_dir.mkdir(parents=True, exist_ok=True)
    voices_dir.mkdir(parents=True, exist_ok=True)

    spec = json.loads(script_path.read_text(encoding="utf-8"))
    voices_cfg = spec["voices"]
    engines_needed = {
        (ln.get("engine") or voices_cfg[ln["speaker"]].get("default_engine", "qwen_clone"))
        for ln in spec["lines"]
    }
    need_chatterbox = bool(engines_needed & {"chatterbox_turbo", "chatterbox"})
    need_rvc = (not args.skip_rvc) and any(
        bool(ln.get("rvc") or voices_cfg[ln["speaker"]].get("rvc"))
        for ln in spec["lines"]
    )
    print(f"[plan] engines={sorted(engines_needed)} | chatterbox={need_chatterbox} | local_rvc={need_rvc}", flush=True)

    # 1. Reuse warm session or create a new GPU session
    created_here = False
    if session_exists(colab, args.session):
        print(f"[colab] Reusing warm session '{args.session}' (skips setup!)", flush=True)
    else:
        res = run([colab, "new", "-s", args.session, "--gpu", args.gpu], check=False)
        if res.returncode != 0 and args.gpu != "T4":
            print(f"[colab] {args.gpu} unavailable; falling back to T4...", flush=True)
            run([colab, "new", "-s", args.session, "--gpu", "T4"])
        elif res.returncode != 0:
            raise SystemExit(res.returncode)
        created_here = True

    try:
        # 2. Upload runner, script, and any cached local voice refs (tarball for 1-shot upload)
        run([colab, "upload", "-s", args.session, str(CAST_SCRIPT_PY), "/content/generate_cast_tts.py"])
        run([colab, "upload", "-s", args.session, str(script_path), "/content/cast_script.json"])

        cached_files = sorted(list(voices_dir.glob("*.wav")) + list(voices_dir.glob("*.txt")))
        if cached_files and not args.force_voices:
            with tempfile.NamedTemporaryFile(suffix=".tar.gz", delete=False) as tf_tmp:
                vtar = Path(tf_tmp.name)
            try:
                with tarfile.open(vtar, "w:gz") as tf:
                    for fp in cached_files:
                        tf.add(fp, arcname=fp.name)
                run([colab, "upload", "-s", args.session, str(vtar), "/content/voices_seed.tar.gz"])
            finally:
                vtar.unlink(missing_ok=True)

        # 3. Ensure isolated uv venvs exist on the VM (instant no-op on warm session!)
        setup_code = f"""
import pathlib, shutil, subprocess, tarfile

def run(cmd):
    print(">>", " ".join(cmd), flush=True)
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
    for line in proc.stdout:
        print(line, end="", flush=True)
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"rc={{rc}}: {{' '.join(cmd)}}")

pathlib.Path("/content/voices").mkdir(parents=True, exist_ok=True)
vseed = pathlib.Path("/content/voices_seed.tar.gz")
if vseed.exists():
    with tarfile.open(vseed, "r:gz") as tf:
        tf.extractall("/content/voices")
    vseed.unlink(missing_ok=True)
    print("[voices] Restored cached voice refs:", sorted(p.name for p in pathlib.Path("/content/voices").glob("*.wav")), flush=True)

if not shutil.which("sox"):
    run(["apt-get", "-qq", "update"])
    run(["apt-get", "-qq", "install", "-y", "ffmpeg", "sox", "libsox-fmt-all"])
if not shutil.which("uv"):
    run(["pip", "install", "-q", "uv"])

if not pathlib.Path("/content/venv_qwen/bin/python").exists():
    run(["uv", "venv", "/content/venv_qwen"])
    run(["uv", "pip", "install", "--python", "/content/venv_qwen/bin/python", "-U", "qwen-tts", "soundfile", "accelerate"])

if {need_chatterbox!r} and not pathlib.Path("/content/venv_chatterbox/bin/python").exists():
    run(["uv", "venv", "--python", "3.11", "/content/venv_chatterbox"])
    run(["uv", "pip", "install", "--python", "/content/venv_chatterbox/bin/python",
         "--index-url", "https://download.pytorch.org/whl/cu124", "torch==2.6.0", "torchaudio==2.6.0"])
    run(["uv", "pip", "install", "--python", "/content/venv_chatterbox/bin/python",
         "setuptools<81", "numpy==1.26.4", "transformers==4.46.3", "diffusers==0.29.0",
         "librosa==0.11.0", "s3tokenizer", "resemble-perth==1.0.1", "conformer==0.3.2",
         "safetensors==0.5.3", "pykakasi==2.3.0", "pyloudnorm", "omegaconf", "spacy-pkuseg", "soundfile"])
    run(["uv", "pip", "install", "--python", "/content/venv_chatterbox/bin/python", "--no-deps", "chatterbox-tts"])
print("ENV_READY", flush=True)
"""
        run([colab, "exec", "-s", args.session, "--timeout", "360"], stdin_text=setup_code)

        # 4. Run Qwen3-TTS & (optionally) Chatterbox on Colab GPU and bundle outputs
        extra_flags = []
        if args.force_voices:
            extra_flags.append("--force-voices")
        if args.force_lines:
            extra_flags.append("--force-lines")
        if args.only_lines:
            extra_flags += ["--only-lines", args.only_lines]

        gen_code = f"""
import pathlib, shutil, subprocess, tarfile

def run(cmd):
    print("\\n>>", " ".join(cmd), flush=True)
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
    for line in proc.stdout:
        print(line, end="", flush=True)
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"rc={{rc}}: {{' '.join(cmd)}}")

out_dir = pathlib.Path("/content/out")
if {bool(args.force_lines and not args.only_lines)!r} and (out_dir / "lines").exists():
    shutil.rmtree(out_dir / "lines")
out_dir.mkdir(parents=True, exist_ok=True)

flags = {extra_flags!r}
run(["/content/venv_qwen/bin/python", "-u", "/content/generate_cast_tts.py",
     "--script", "/content/cast_script.json", "--voices-dir", "/content/voices",
     "--out-dir", "/content/out", "--stage", "qwen", *flags])

if {need_chatterbox!r}:
    run(["/content/venv_chatterbox/bin/python", "-u", "/content/generate_cast_tts.py",
         "--script", "/content/cast_script.json", "--voices-dir", "/content/voices",
         "--out-dir", "/content/out", "--stage", "chatterbox", *flags])

bundle = pathlib.Path("/content/cast_tts_bundle.tar.gz")
with tarfile.open(bundle, "w:gz") as tf:
    tf.add("/content/voices", arcname="voices")
    tf.add("/content/out/lines", arcname="lines")
print(f"BUNDLE_READY: {{bundle}} ({{bundle.stat().st_size / 1e6:.2f}} MB)", flush=True)
"""
        run([colab, "exec", "-s", args.session, "--timeout", "600"], stdin_text=gen_code)

        # 5. Download bundle locally and sync newly created voices into shared cache
        local_bundle = out_dir / "cast_tts_bundle.tar.gz"
        run([colab, "download", "-s", args.session, "/content/cast_tts_bundle.tar.gz", str(local_bundle)])
        with tarfile.open(local_bundle, "r:gz") as tf:
            tf.extractall(out_dir)
        local_bundle.unlink(missing_ok=True)

        ep_voices = out_dir / "voices"
        if ep_voices.is_dir():
            for fp in ep_voices.iterdir():
                if fp.is_file() and fp.suffix in {".wav", ".txt"}:
                    shutil.copy2(fp, voices_dir / fp.name)
    finally:
        if not args.keep_session:
            print(f"[colab] Stopping session '{args.session}' to protect compute units...", flush=True)
            run([colab, "stop", "-s", args.session], check=False)
            run([colab, "usage"], check=False)
        else:
            print(f"[colab] Keeping warm session '{args.session}' alive (--keep-session). Remember to run `colab stop --all` when done!", flush=True)

    # 6. Local GPU RVC v2 conversion (fast on RTX 3050 Ti, $0, 0 compute units)
    if need_rvc:
        rvc_cmd = [
            sys.executable, "-u", str(CAST_SCRIPT_PY),
            "--script", str(script_path),
            "--voices-dir", str(voices_dir),
            "--out-dir", str(out_dir),
            "--stage", "rvc",
        ]
        if args.force_lines:
            rvc_cmd.append("--force-lines")
        if args.only_lines:
            rvc_cmd += ["--only-lines", args.only_lines]
        run(rvc_cmd)

    # 7. Final FFmpeg stitch & -15 LUFS master (WAV + MP3 + timeline.json)
    stitch_cmd = [
        sys.executable, "-u", str(CAST_SCRIPT_PY),
        "--script", str(script_path),
        "--voices-dir", str(voices_dir),
        "--out-dir", str(out_dir),
        "--stage", "stitch",
        "--out-name", args.out_name,
        "--target-lufs", str(args.target_lufs),
    ]
    if need_rvc:
        stitch_cmd.append("--use-rvc")
    run(stitch_cmd)


if __name__ == "__main__":
    main()
