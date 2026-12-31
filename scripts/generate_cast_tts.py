#!/usr/bin/env python3
"""Dual-engine multi-character TTS pipeline for Colab T4 & local GPU.

Combines:
  1. Qwen3-TTS 1.7B VoiceDesign  -> invents persistent character voice references from text
  2. Qwen3-TTS 1.7B Base         -> crisp, consistent voice-cloned narration & dialogue
  3. Chatterbox Turbo / Standard -> expressive comedy acting ([laugh], [cough], [sigh], [gasp],
                                    plus exaggeration control) cloning those exact same voices
  4. FFmpeg Mastering            -> trims dead air, applies optional radio/robot/phone FX,
                                    inserts exact comedic silence holds, normalizes to -15 LUFS,
                                    and exports timeline.json for captions & lip-sync.

Because `qwen-tts` and `chatterbox-tts` require different `transformers` versions,
run `--stage qwen` inside the Qwen venv and `--stage chatterbox` inside the Chatterbox venv,
or use `--stage all --qwen-python ... --chatterbox-python ...` to orchestrate automatically.
"""
from __future__ import annotations

import argparse
import gc
import json
import os
import re
import subprocess
import sys
import time
from pathlib import Path


DEFAULT_QWEN_DESIGN_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"
DEFAULT_QWEN_BASE_MODEL = "Qwen/Qwen3-TTS-12Hz-1.7B-Base"


def parse_args() -> argparse.Namespace:
    ap = argparse.ArgumentParser(description="Multi-character Qwen3-TTS + Chatterbox generator")
    ap.add_argument("--script", required=True, help="Path to cast_script.json")
    ap.add_argument("--voices-dir", required=True, help="Persistent directory for voice reference WAVs")
    ap.add_argument("--out-dir", required=True, help="Output directory for lines/, narration.wav, timeline.json")
    ap.add_argument(
        "--stage",
        choices=["all", "qwen", "chatterbox", "rvc", "stitch"],
        default="all",
        help="Pipeline stage to run",
    )
    ap.add_argument("--qwen-python", default="", help="Python binary for Qwen venv (used with --stage all)")
    ap.add_argument("--chatterbox-python", default="", help="Python binary for Chatterbox venv (used with --stage all)")
    ap.add_argument("--rvc-cache-dir", default="", help="Path to tools/rvc containing Applio/ and models/")
    ap.add_argument("--use-rvc", action="store_true", help="During stitch, prefer lines_rvc/<id>.wav over raw lines/<id>.wav")
    ap.add_argument("--out-name", default="narration", help="Base filename for stitched WAV/MP3/timeline (default: narration)")
    ap.add_argument("--qwen-design-model", default=DEFAULT_QWEN_DESIGN_MODEL)
    ap.add_argument("--qwen-base-model", default=DEFAULT_QWEN_BASE_MODEL)
    ap.add_argument("--force-voices", action="store_true", help="Regenerate character voice reference clips even if cached")
    ap.add_argument("--force-lines", action="store_true", help="Regenerate line WAVs even if already present")
    ap.add_argument("--only-lines", default="", help="Comma-separated line IDs to regenerate (e.g. L01,L04)")
    ap.add_argument("--ab-test", action="store_true", help="Also generate Qwen vs Chatterbox A/B comparison samples")
    ap.add_argument("--target-lufs", type=float, default=-15.0, help="Master output loudness in LUFS")
    ap.add_argument("--pad-fps", type=int, default=24, help="Pad final master duration cleanly to integer FPS frames (0 to disable)")
    return ap.parse_args()


def load_spec(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def slug_voice(name: str) -> str:
    return re.sub(r"[^a-z0-9_]+", "_", name.strip().lower()).strip("_")


def clean_tags_for_qwen(text: str) -> str:
    """Convert Chatterbox bracket tags into natural punctuation for Qwen3-TTS."""
    repl = {
        "[laugh]": "Haha, ",
        "[laughter]": "Hahaha, ",
        "[chuckle]": "Heh, ",
        "[sigh]": "... ",
        "[cough]": "... ",
        "[gasp]": "Whoa— ",
        "[groan]": "Ugh, ",
        "[clear throat]": "... ",
        "[snort]": "Pfft, ",
        "[shush]": "Shh, ",
    }
    out = text
    for k, v in repl.items():
        out = re.sub(re.escape(k), v, out, flags=re.IGNORECASE)
    out = re.sub(r"\[[^\]]+\]", "", out)
    out = re.sub(r"\s+", " ", out).strip()
    return out


def clean_tags_for_chatterbox_std(text: str) -> str:
    """Standard ChatterboxTTS doesn't use Turbo bracket tags; strip brackets cleanly."""
    out = re.sub(r"\[[^\]]+\]", "", text)
    return re.sub(r"\s+", " ", out).strip()


def normalize_voice_ref(raw_wav: Path, out_wav: Path) -> None:
    """Trim silence and convert reference clip to crisp 24 kHz mono PCM16 WAV."""
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw_wav),
            "-af", (
                "highpass=f=70,"
                "silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB,"
                "areverse,silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB,areverse,"
                "loudnorm=I=-18:TP=-2:LRA=9"
            ),
            "-ar", "24000", "-ac", "1", "-c:a", "pcm_s16le", str(out_wav),
        ],
        check=True,
    )


def _load_qwen_model(model_id: str):
    import torch
    from qwen_tts import Qwen3TTSModel

    device = "cuda:0" if torch.cuda.is_available() else "cpu"
    if device.startswith("cuda"):
        # Turing (T4, sm_75) emulates bf16 slowly; use native fp16 on < Ampere (sm_80)
        major, _ = torch.cuda.get_device_capability(0)
        dtype = torch.bfloat16 if (major >= 8 and torch.cuda.is_bf16_supported()) else torch.float16
        attn = "sdpa"  # Works reliably on Colab T4 (sm_75) without flash-attn build issues
    else:
        dtype = torch.float32
        attn = "eager"

    print(f"[qwen] Loading {model_id} on {device} (dtype={dtype}, attn={attn})...", flush=True)
    # Handle transformers>=5 (`dtype=`) vs transformers 4.x (`torch_dtype=`) cleanly
    for kw_key in ("dtype", "torch_dtype"):
        try:
            kwargs = {"device_map": device, kw_key: dtype}
            if attn != "eager":
                kwargs["attn_implementation"] = attn
            return Qwen3TTSModel.from_pretrained(model_id, **kwargs)
        except TypeError:
            continue
    return Qwen3TTSModel.from_pretrained(model_id, device_map=device)


def _free_gpu(model=None) -> None:
    if model is not None:
        del model
    gc.collect()
    try:
        import torch
        if torch.cuda.is_available():
            torch.cuda.empty_cache()
            torch.cuda.ipc_collect()
    except Exception:
        pass


def run_stage_qwen(args: argparse.Namespace, spec: dict) -> None:
    import soundfile as sf

    voices_dir = Path(args.voices_dir)
    out_dir = Path(args.out_dir)
    lines_dir = out_dir / "lines"
    ab_dir = out_dir / "ab_test"
    voices_dir.mkdir(parents=True, exist_ok=True)
    lines_dir.mkdir(parents=True, exist_ok=True)

    voices_cfg: dict = spec["voices"]
    only = {s.strip() for s in args.only_lines.split(",") if s.strip()}

    # ------------------------------------------------------------------
    # 1. Design any missing persistent character reference clips
    # ------------------------------------------------------------------
    missing_voices = []
    for spk, vcfg in voices_cfg.items():
        vslug = slug_voice(vcfg.get("voice_id", spk))
        ref_wav = voices_dir / f"{vslug}.wav"
        if args.force_voices or not ref_wav.exists():
            missing_voices.append((spk, vcfg, vslug, ref_wav))

    # Also collect any lines explicitly using qwen_design
    design_lines = [
        ln for ln in spec["lines"]
        if (ln.get("engine") or voices_cfg[ln["speaker"]].get("default_engine", "qwen_clone")) == "qwen_design"
        and (not only or ln["id"] in only)
        and (args.force_lines or not (lines_dir / f"{ln['id']}.wav").exists())
    ]

    if missing_voices or design_lines:
        t0 = time.time()
        design_model = _load_qwen_model(args.qwen_design_model)

        for spk, vcfg, vslug, ref_wav in missing_voices:
            ref_text = vcfg["ref_text"].strip()
            instruct = vcfg["design_instruct"].strip()
            lang = vcfg.get("language", "English")
            print(f"[qwen:design] Creating voice ref '{vslug}' ({spk})...", flush=True)
            wavs, sr = design_model.generate_voice_design(
                text=ref_text,
                language=lang,
                instruct=instruct,
            )
            raw_tmp = voices_dir / f"{vslug}_raw.wav"
            sf.write(str(raw_tmp), wavs[0], sr)
            normalize_voice_ref(raw_tmp, ref_wav)
            raw_tmp.unlink(missing_ok=True)
            (voices_dir / f"{vslug}.txt").write_text(ref_text + "\n", encoding="utf-8")
            print(f"  -> saved {ref_wav}", flush=True)

        for ln in design_lines:
            spk = ln["speaker"]
            vcfg = voices_cfg[spk]
            raw_txt = ln.get("tts_text") or ln["text"]
            txt = clean_tags_for_qwen(raw_txt)
            instruct = (ln.get("instruct") or vcfg["design_instruct"]).strip()
            lang = ln.get("language") or vcfg.get("language", "English")
            out_p = lines_dir / f"{ln['id']}.wav"
            takes = max(1, int(ln.get("takes", 1)))
            for tk in range(1, takes + 1):
                print(f"[qwen:design] {ln['id']} t{tk}/{takes} ({spk}): {txt[:70]}", flush=True)
                wavs, sr = design_model.generate_voice_design(text=txt, language=lang, instruct=instruct)
                if takes > 1:
                    sf.write(str(lines_dir / f"{ln['id']}_t{tk}.wav"), wavs[0], sr)
                if tk == 1:
                    sf.write(str(out_p), wavs[0], sr)

        print(f"[qwen:design] Finished in {time.time() - t0:.1f}s", flush=True)
        _free_gpu(design_model)

    # ------------------------------------------------------------------
    # 2. Generate all qwen_clone lines with consistent character refs
    # ------------------------------------------------------------------
    clone_lines = [
        ln for ln in spec["lines"]
        if (ln.get("engine") or voices_cfg[ln["speaker"]].get("default_engine", "qwen_clone")) == "qwen_clone"
        and (not only or ln["id"] in only)
        and (args.force_lines or not (lines_dir / f"{ln['id']}.wav").exists())
    ]

    ab_lines = []
    if args.ab_test:
        ab_dir.mkdir(parents=True, exist_ok=True)
        ab_ids = set(spec.get("ab_test_lines", ["L02", "L09"]))
        ab_lines = [ln for ln in spec["lines"] if ln["id"] in ab_ids]

    if clone_lines or ab_lines:
        t0 = time.time()
        base_model = _load_qwen_model(args.qwen_base_model)
        prompt_cache: dict[str, object] = {}

        # Batch clone lines by (speaker, language) for ~2x faster GPU throughput on T4/L4
        from collections import defaultdict
        grouped: dict[tuple[str, str], list[tuple[dict, Path]]] = defaultdict(list)
        for ln in clone_lines:
            spk = ln["speaker"]
            lang = ln.get("language") or voices_cfg[spk].get("language", "English")
            grouped[(spk, lang)].append((ln, lines_dir / f"{ln['id']}.wav"))
        for ln in ab_lines:
            spk = ln["speaker"]
            lang = ln.get("language") or voices_cfg[spk].get("language", "English")
            grouped[(spk, lang)].append((ln, ab_dir / f"{ln['id']}_qwen.wav"))

        def _get_prompt(spk: str):
            vcfg = voices_cfg[spk]
            vslug = slug_voice(vcfg.get("voice_id", spk))
            ref_wav = voices_dir / f"{vslug}.wav"
            ref_txt_p = voices_dir / f"{vslug}.txt"
            ref_text = ref_txt_p.read_text(encoding="utf-8").strip() if ref_txt_p.exists() else vcfg["ref_text"].strip()
            if hasattr(base_model, "create_voice_clone_prompt"):
                if vslug not in prompt_cache:
                    prompt_cache[vslug] = base_model.create_voice_clone_prompt(
                        ref_audio=str(ref_wav),
                        ref_text=ref_text,
                    )
                return prompt_cache[vslug], ref_wav, ref_text
            return None, ref_wav, ref_text

        for (spk, lang), items in grouped.items():
            prompt_obj, ref_wav, ref_text = _get_prompt(spk)
            # Run in micro-batches of 4 (safe on 15GB T4 VRAM) with per-line fallback
            for i in range(0, len(items), 4):
                chunk = items[i : i + 4]
                texts = [clean_tags_for_qwen(ln.get("tts_text") or ln["text"]) for ln, _ in chunk]
                ids_lbl = ",".join(ln["id"] for ln, _ in chunk)
                try:
                    if len(chunk) > 1 and prompt_obj is not None:
                        print(f"[qwen:clone:batch] {ids_lbl} ({spk}, n={len(chunk)})...", flush=True)
                        wavs, sr = base_model.generate_voice_clone(
                            text=texts,
                            language=[lang] * len(chunk),
                            voice_clone_prompt=prompt_obj,
                        )
                        if len(wavs) != len(chunk):
                            raise RuntimeError(f"Batch len mismatch {len(wavs)} != {len(chunk)}")
                        for (_, out_p), wav in zip(chunk, wavs):
                            sf.write(str(out_p), wav, sr)
                        continue
                except Exception as e:
                    print(f"  [qwen:batch fallback -> per-line] {e}", flush=True)

                for (ln, out_p), txt in zip(chunk, texts):
                    print(f"[qwen:clone] {ln['id']} ({spk}): {txt[:70]}", flush=True)
                    if prompt_obj is not None:
                        wavs, sr = base_model.generate_voice_clone(
                            text=txt,
                            language=lang,
                            voice_clone_prompt=prompt_obj,
                        )
                    else:
                        wavs, sr = base_model.generate_voice_clone(
                            text=txt,
                            language=lang,
                            ref_audio=str(ref_wav),
                            ref_text=ref_text,
                        )
                    sf.write(str(out_p), wavs[0], sr)

        print(f"[qwen:clone] Finished in {time.time() - t0:.1f}s", flush=True)
        _free_gpu(base_model)


def run_stage_chatterbox(args: argparse.Namespace, spec: dict) -> None:
    import soundfile as sf
    import torch

    voices_dir = Path(args.voices_dir)
    out_dir = Path(args.out_dir)
    lines_dir = out_dir / "lines"
    ab_dir = out_dir / "ab_test"
    lines_dir.mkdir(parents=True, exist_ok=True)

    voices_cfg: dict = spec["voices"]
    only = {s.strip() for s in args.only_lines.split(",") if s.strip()}
    device = "cuda" if torch.cuda.is_available() else "cpu"

    turbo_lines = [
        ln for ln in spec["lines"]
        if (ln.get("engine") or voices_cfg[ln["speaker"]].get("default_engine", "qwen_clone")) == "chatterbox_turbo"
        and (not only or ln["id"] in only)
        and (args.force_lines or not (lines_dir / f"{ln['id']}.wav").exists())
    ]
    std_lines = [
        ln for ln in spec["lines"]
        if (ln.get("engine") or voices_cfg[ln["speaker"]].get("default_engine", "qwen_clone")) == "chatterbox"
        and (not only or ln["id"] in only)
        and (args.force_lines or not (lines_dir / f"{ln['id']}.wav").exists())
    ]

    ab_lines = []
    if args.ab_test:
        ab_dir.mkdir(parents=True, exist_ok=True)
        ab_ids = set(spec.get("ab_test_lines", ["L02", "L09"]))
        ab_lines = [ln for ln in spec["lines"] if ln["id"] in ab_ids]

    def _save_tensor(wav, sr: int, out_p: Path) -> None:
        arr = wav.squeeze().detach().cpu().float().numpy()
        sf.write(str(out_p), arr, sr)

    # Guard against resemble-perth setting PerthImplicitWatermarker=None when setuptools/pkg_resources is absent
    try:
        import perth
        if getattr(perth, "PerthImplicitWatermarker", None) is None:
            perth.PerthImplicitWatermarker = perth.DummyWatermarker
    except Exception:
        pass

    if turbo_lines or ab_lines:
        from chatterbox.tts_turbo import ChatterboxTurboTTS

        t0 = time.time()
        print(f"[chatterbox:turbo] Loading ChatterboxTurboTTS on {device}...", flush=True)
        turbo = ChatterboxTurboTTS.from_pretrained(device=device)

        def _synth_turbo(ln: dict, out_p: Path, allow_takes: bool = True) -> None:
            spk = ln["speaker"]
            vcfg = voices_cfg[spk]
            vslug = slug_voice(vcfg.get("voice_id", spk))
            ref_wav = voices_dir / f"{vslug}.wav"
            txt = (ln.get("tts_text") or ln["text"]).strip()
            temp = float(ln.get("temperature", 0.8))
            takes = max(1, int(ln.get("takes", 1))) if allow_takes else 1
            for tk in range(1, takes + 1):
                print(f"[chatterbox:turbo] {ln['id']} t{tk}/{takes} ({spk}): {txt[:70]}", flush=True)
                wav = turbo.generate(
                    txt,
                    audio_prompt_path=str(ref_wav) if ref_wav.exists() else None,
                    temperature=temp,
                )
                if takes > 1:
                    _save_tensor(wav, turbo.sr, lines_dir / f"{ln['id']}_t{tk}.wav")
                if tk == 1:
                    _save_tensor(wav, turbo.sr, out_p)

        for ln in turbo_lines:
            _synth_turbo(ln, lines_dir / f"{ln['id']}.wav", allow_takes=True)
        for ln in ab_lines:
            _synth_turbo(ln, ab_dir / f"{ln['id']}_chatterbox_turbo.wav", allow_takes=False)

        print(f"[chatterbox:turbo] Finished in {time.time() - t0:.1f}s", flush=True)
        _free_gpu(turbo)

    if std_lines:
        from chatterbox.tts import ChatterboxTTS

        t0 = time.time()
        print(f"[chatterbox:std] Loading ChatterboxTTS on {device}...", flush=True)
        std_model = ChatterboxTTS.from_pretrained(device=device)

        for ln in std_lines:
            spk = ln["speaker"]
            vcfg = voices_cfg[spk]
            vslug = slug_voice(vcfg.get("voice_id", spk))
            ref_wav = voices_dir / f"{vslug}.wav"
            txt = clean_tags_for_chatterbox_std(ln.get("tts_text") or ln["text"])
            exag = float(ln.get("exaggeration", 0.65))
            cfg_w = float(ln.get("cfg_weight", 0.45))
            temp = float(ln.get("temperature", 0.8))
            takes = max(1, int(ln.get("takes", 1)))
            for tk in range(1, takes + 1):
                print(f"[chatterbox:std] {ln['id']} t{tk}/{takes} ({spk}, exag={exag}): {txt[:70]}", flush=True)
                wav = std_model.generate(
                    txt,
                    audio_prompt_path=str(ref_wav) if ref_wav.exists() else None,
                    exaggeration=exag,
                    cfg_weight=cfg_w,
                    temperature=temp,
                )
                if takes > 1:
                    _save_tensor(wav, std_model.sr, lines_dir / f"{ln['id']}_t{tk}.wav")
                if tk == 1:
                    _save_tensor(wav, std_model.sr, lines_dir / f"{ln['id']}.wav")

        print(f"[chatterbox:std] Finished in {time.time() - t0:.1f}s", flush=True)
        _free_gpu(std_model)


def wav_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        text=True,
    ).strip()
    return float(out)


def fx_filter_for(fx: str) -> str:
    if fx == "radio":
        return "highpass=f=350,lowpass=f=3200,acrusher=bits=10:mode=log:aa=1,acompressor=threshold=-20dB:ratio=6"
    if fx == "phone":
        return "highpass=f=300,lowpass=f=3400,acompressor=threshold=-18dB:ratio=4"
    if fx == "robot":
        return "highpass=f=120,aecho=0.8:0.7:18:0.45,flanger=delay=4:depth=3:speed=4"
    return ""


def default_rvc_cache_dir() -> Path:
    env = os.environ.get("CAPE_RVC_CACHE")
    if env:
        return Path(env)
    return Path(__file__).resolve().parent.parent / "tools" / "rvc"


def run_stage_rvc(args: argparse.Namespace, spec: dict) -> None:
    """Apply per-character RVC v2 presets via local headless Applio before stitching."""
    out_dir = Path(args.out_dir).resolve()
    lines_dir = out_dir / "lines"
    rvc_dir = out_dir / "lines_rvc"
    rvc_dir.mkdir(parents=True, exist_ok=True)

    cache_dir = (Path(args.rvc_cache_dir) if args.rvc_cache_dir else default_rvc_cache_dir()).resolve()
    applio_dir = cache_dir / "Applio"
    extra_dir = cache_dir / "extra_pkgs"
    if not (applio_dir / "core.py").is_file():
        raise FileNotFoundError(f"Applio not found at {applio_dir}")

    voices_cfg: dict = spec["voices"]
    only = {s.strip() for s in args.only_lines.split(",") if s.strip()}

    jobs = []
    for ln in spec["lines"]:
        lid = ln["id"]
        if only and lid not in only:
            continue
        vcfg = voices_cfg[ln["speaker"]]
        rvc_cfg = ln.get("rvc") or vcfg.get("rvc")
        if not rvc_cfg:
            continue
        dst = rvc_dir / f"{lid}.wav"
        if not args.force_lines and dst.exists() and dst.stat().st_size > 2048:
            continue
        jobs.append((ln, rvc_cfg, lines_dir / f"{lid}.wav", dst))

    if not jobs:
        print("[rvc] Nothing to convert.", flush=True)
        return

    # Inject local CUDA site-packages (Clipping/.venv) + tools/rvc/extra_pkgs
    for p in reversed([
        extra_dir,
        *sorted(Path.home().glob("Large Storage/Clipping/.venv/lib/python*/site-packages")),
    ]):
        if p.is_dir() and str(p) not in sys.path:
            sys.path.insert(0, str(p))

    os.environ.setdefault("PYTORCH_CUDA_ALLOC_CONF", "expandable_segments:True")
    prev_cwd = os.getcwd()
    os.chdir(applio_dir)
    if str(applio_dir) not in sys.path:
        sys.path.insert(0, str(applio_dir))

    try:
        import torch
        try:
            from backend.infer.infer import VoiceConverter
        except ModuleNotFoundError:
            from rvc.infer.infer import VoiceConverter

        vc = VoiceConverter()
        for idx, (ln, rvc_cfg, src, dst) in enumerate(jobs, start=1):
            if not src.exists():
                raise FileNotFoundError(f"Missing raw TTS line: {src}")
            mdir = cache_dir / "models" / rvc_cfg["model_dir"]
            pths = sorted(mdir.rglob("*.pth"))
            idxs = sorted(mdir.rglob("*.index"))
            if not pths:
                raise FileNotFoundError(f"No .pth model found in {mdir}")
            pth_path = pths[0]
            index_path = idxs[0] if idxs else ""
            pitch = int(rvc_cfg.get("pitch", 0))
            index_rate = float(rvc_cfg.get("index_rate", 0.6))
            protect = float(rvc_cfg.get("protect", 0.35))
            vol_env = float(rvc_cfg.get("volume_envelope", 0.25))
            f0 = rvc_cfg.get("f0_method", "rmvpe")
            embedder = rvc_cfg.get("embedder_model", "contentvec")
            print(
                f"[rvc {idx:02d}/{len(jobs)}] {ln['id']} ({ln['speaker']} -> {rvc_cfg['model_dir']}, "
                f"pitch={pitch:+d}, idx={index_rate})",
                flush=True,
            )
            vc.convert_audio(
                audio_input_path=str(src),
                audio_output_path=str(dst),
                model_path=str(pth_path),
                index_path=str(index_path),
                pitch=pitch,
                f0_method=f0,
                index_rate=index_rate,
                volume_envelope=vol_env,
                protect=protect,
                split_audio=False,
                f0_autotune=False,
                f0_autotune_strength=1.0,
                proposed_pitch=False,
                proposed_pitch_threshold=155.0,
                clean_audio=False,
                export_format="WAV",
                embedder_model=embedder,
                sid=0,
            )
            if torch.cuda.is_available():
                torch.cuda.empty_cache()
    finally:
        os.chdir(prev_cwd)
    print(f"[rvc] Converted {len(jobs)} lines -> {rvc_dir}", flush=True)


def run_stage_stitch(args: argparse.Namespace, spec: dict) -> None:
    out_dir = Path(args.out_dir)
    lines_dir = out_dir / "lines"
    rvc_dir = out_dir / "lines_rvc"
    proc_dir = out_dir / "_proc"
    proc_dir.mkdir(parents=True, exist_ok=True)

    timeline = []
    concat_parts: list[Path] = []
    cur_t = 0.0

    for idx, ln in enumerate(spec["lines"]):
        lid = ln["id"]
        rvc_p = rvc_dir / f"{lid}.wav"
        raw_p = rvc_p if (args.use_rvc and rvc_p.exists()) else (lines_dir / f"{lid}.wav")
        if not raw_p.exists():
            raise FileNotFoundError(f"Missing generated line audio: {raw_p}")

        clean_p = proc_dir / f"{idx:03d}_{lid}.wav"
        af_parts = [
            "highpass=f=70",
            "silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB",
            "areverse,silenceremove=start_periods=1:start_silence=0.04:start_threshold=-42dB,areverse",
        ]
        fx_chain = fx_filter_for(ln.get("fx", "none"))
        if fx_chain:
            af_parts.append(fx_chain)
        speed = float(ln.get("speed", 1.0))
        if abs(speed - 1.0) > 1e-3:
            af_parts.append(f"atempo={max(0.5, min(2.0, speed)):.4f}")
        af_parts.append("loudnorm=I=-16:TP=-1.5:LRA=8")

        subprocess.run(
            [
                "ffmpeg", "-y", "-v", "error", "-i", str(raw_p),
                "-af", ",".join(af_parts),
                "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", str(clean_p),
            ],
            check=True,
        )
        dur = wav_duration(clean_p)
        timeline.append({
            "id": lid,
            "speaker": ln["speaker"],
            "engine": ln.get("engine") or spec["voices"][ln["speaker"]].get("default_engine", "qwen_clone"),
            "text": ln["text"],
            "start": round(cur_t, 3),
            "end": round(cur_t + dur, 3),
            "duration": round(dur, 3),
            "pause_after": float(ln.get("pause_after", 0.25)),
            "file": str(raw_p),
        })
        concat_parts.append(clean_p)
        cur_t += dur

        pause = float(ln.get("pause_after", 0.25))
        if pause > 0.01:
            sil_p = proc_dir / f"{idx:03d}_{lid}_pause.wav"
            subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error",
                    "-f", "lavfi", "-i", f"anullsrc=r=44100:cl=mono:d={pause:.3f}",
                    "-c:a", "pcm_s16le", str(sil_p),
                ],
                check=True,
            )
            concat_parts.append(sil_p)
            cur_t += pause

    concat_list = proc_dir / "concat.txt"
    concat_list.write_text(
        "\n".join(f"file '{p.resolve()}'" for p in concat_parts) + "\n",
        encoding="utf-8",
    )
    raw_mix = proc_dir / "raw_mix.wav"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0",
            "-i", str(concat_list), "-c", "copy", str(raw_mix),
        ],
        check=True,
    )

    out_wav = out_dir / f"{args.out_name}.wav"
    out_mp3 = out_dir / f"{args.out_name}.mp3"
    pad_filter = ""
    if args.pad_fps > 0:
        import math
        raw_d = wav_duration(raw_mix)
        target_d = math.ceil(raw_d * args.pad_fps) / float(args.pad_fps)
        pad_filter = f"apad=whole_dur={target_d:.6f},"
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(raw_mix),
            "-af", f"{pad_filter}loudnorm=I={args.target_lufs:.1f}:TP=-1.5:LRA=9,alimiter=limit=-1.5dB:level=false:attack=5:release=50",
            "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", str(out_wav),
        ],
        check=True,
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(out_wav),
            "-c:a", "libmp3lame", "-b:a", "192k", str(out_mp3),
        ],
        check=True,
    )

    tl_path = out_dir / f"{args.out_name}_timeline.json"
    tl_path.write_text(
        json.dumps(
            {
                "episode": spec.get("episode", "untitled"),
                "total_duration": round(wav_duration(out_wav), 3),
                "target_lufs": args.target_lufs,
                "use_rvc": bool(args.use_rvc),
                "lines": timeline,
            },
            indent=2,
            ensure_ascii=False,
        ) + "\n",
        encoding="utf-8",
    )
    print(f"[stitch] Done -> {out_wav} ({wav_duration(out_wav):.2f}s) | {out_mp3} | {tl_path}", flush=True)


def run_subprocess_stage(python_bin: str, stage: str, args: argparse.Namespace) -> None:
    cmd = [
        python_bin,
        str(Path(__file__).resolve()),
        "--script", args.script,
        "--voices-dir", args.voices_dir,
        "--out-dir", args.out_dir,
        "--stage", stage,
        "--qwen-design-model", args.qwen_design_model,
        "--qwen-base-model", args.qwen_base_model,
        "--target-lufs", str(args.target_lufs),
    ]
    if args.force_voices:
        cmd.append("--force-voices")
    if args.force_lines:
        cmd.append("--force-lines")
    if args.only_lines:
        cmd += ["--only-lines", args.only_lines]
    if args.ab_test:
        cmd.append("--ab-test")
    print(f"[orchestrator] Running stage={stage} with {python_bin}", flush=True)
    subprocess.run(cmd, check=True)


def main() -> None:
    args = parse_args()
    spec = load_spec(Path(args.script))

    if args.stage == "qwen":
        run_stage_qwen(args, spec)
    elif args.stage == "chatterbox":
        run_stage_chatterbox(args, spec)
    elif args.stage == "rvc":
        run_stage_rvc(args, spec)
    elif args.stage == "stitch":
        run_stage_stitch(args, spec)
    else:
        q_py = args.qwen_python or sys.executable
        c_py = args.chatterbox_python or sys.executable
        run_subprocess_stage(q_py, "qwen", args)
        run_subprocess_stage(c_py, "chatterbox", args)
        if args.use_rvc:
            run_stage_rvc(args, spec)
        run_stage_stitch(args, spec)


if __name__ == "__main__":
    main()
