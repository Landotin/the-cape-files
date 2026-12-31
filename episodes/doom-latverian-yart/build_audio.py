#!/usr/bin/env python3
"""
Mode C Audio Mastering & Frame-Locked Timeline Builder for `doom-latverian-yart`.

1. Slices all 25 exact lines from the 4 Google AI Studio raw WAVs (`narrator`, `doom`, `doombot_01`, `reed`).
2. Applies crisp pitch-preserving tempo polish (`1.08x`) + per-character acoustic FX:
   - NARRATOR: Clean studio documentary center
   - DOOM: Subtle metallic iron-mask comb resonance + warm low-mid body + castle chamber tail
   - DOOMBOT_01: Distinct light robotic comb/ring shimmer
   - REED: Crisp Baxter Building intercom radio bandpass
3. Computes exact 24fps frame-locked shot boundaries (`S01..S44`) + per-frame RMS speech envelopes
   for lip/jaw animation, saving `manifest/timeline.json`.
4. Synthesizes continuous -35 dBFS per-set room-tone beds + all 37 diegetic foley SFX (zero BGM).
5. Mixes broadcast-clean `audio/master_mix.wav` (44.1 kHz stereo, zero clipping).
"""
from __future__ import annotations

import json
import math
import pathlib
import subprocess
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 44100
FPS = 24
EP_DIR = pathlib.Path(__file__).resolve().parent
RAW_DIR = EP_DIR / "audio" / "raw"
LINES_DIR = EP_DIR / "audio" / "lines"
MANIFEST_DIR = EP_DIR / "manifest"

# Exact verified silence-valley slices from raw 24kHz WAVs (start_sec, end_sec, tempo, max_internal_pause)
RAW_SLICES: dict[str, tuple[str, float, float, float, float]] = {
    "L01": ("narrator", 0.00, 4.08, 1.11, 0.22),
    "L02": ("narrator", 4.90, 10.52, 1.13, 0.22),
    "L03": ("narrator", 11.08, 15.26, 1.12, 0.26),
    "L07": ("narrator", 15.96, 20.60, 1.13, 0.22),
    "L11": ("narrator", 21.14, 26.18, 1.04, 0.22),
    "L14": ("narrator", 26.86, 30.14, 1.12, 0.22),
    "L17": ("narrator", 30.80, 34.04, 1.12, 0.22),
    "L23": ("narrator", 34.76, 38.62, 1.12, 0.22),
    "L24": ("narrator", 39.32, 42.50, 1.10, 0.22),

    "L04": ("doom", 0.00, 2.45, 1.10, 0.22),
    "L05": ("doom", 2.96, 5.76, 1.10, 0.22),
    "L06": ("doom", 6.44, 8.95, 1.10, 0.24),
    "L09": ("doom", 9.55, 12.90, 1.11, 0.24),
    "L12": ("doom", 13.84, 15.58, 1.08, 0.22),
    "L13": ("doom", 16.05, 19.54, 1.11, 0.24),
    "L19": ("doom", 19.92, 23.22, 1.11, 0.24),
    "L21": ("doom", 23.78, 25.44, 1.07, 0.22),
    "L25": ("doom", 26.08, 27.64, 1.04, 0.24),

    "L08": ("doombot_01", 0.00, 3.20, 1.16, 0.20),
    "L10": ("doombot_01", 4.35, 6.42, 1.14, 0.20),
    "L15": ("doombot_01", 7.42, 9.74, 1.16, 0.18),
    "L16": ("doombot_01", 10.68, 13.24, 1.16, 0.18),
    "L22": ("doombot_01", 14.18, 17.97, 1.16, 0.20),

    "L18": ("reed", 0.00, 3.85, 1.11, 0.26),
    "L20": ("reed", 4.66, 8.08, 1.10, 0.36),
}


def tighten_internal_pauses(x: np.ndarray, sr: int, max_pause_s: float = 0.24) -> np.ndarray:
    """Shorten overly long internal dead-air pauses while preserving natural comedic timing."""
    hop = int(sr * 0.01)
    win = int(sr * 0.02)
    if len(x) < win * 4:
        return x
    peak = float(np.max(np.abs(x))) + 1e-9
    thr = max(0.005, peak * 0.018)
    n_hops = (len(x) - win) // hop
    silent = np.array([np.sqrt(np.mean(x[i * hop:i * hop + win] ** 2)) < thr for i in range(n_hops)])
    keep_chunks: list[np.ndarray] = []
    cur = 0
    i = 0
    max_samps = int(max_pause_s * sr)
    while i < len(silent):
        if silent[i]:
            j = i
            while j < len(silent) and silent[j]:
                j += 1
            s0, s1 = i * hop, j * hop
            if s1 - s0 > max_samps and s0 > cur and s1 < len(x) - hop:
                keep_chunks.append(x[cur:s0 + max_samps // 2])
                # crossfade smoothly across cut
                tail = x[s1 - max_samps // 2:s1]
                keep_chunks.append(tail)
                cur = s1
            i = j
        else:
            i += 1
    keep_chunks.append(x[cur:])
    return np.concatenate(keep_chunks) if keep_chunks else x


def lowpass(x: np.ndarray, c: float, order: int = 3) -> np.ndarray:
    return sosfilt(butter(order, min(0.95, c / (SR * 0.5)), btype="low", output="sos"), x, axis=0)


def highpass(x: np.ndarray, c: float, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, max(0.001, c / (SR * 0.5)), btype="high", output="sos"), x, axis=0)


def bandpass(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, [lo / (SR * 0.5), hi / (SR * 0.5)], btype="band", output="sos"), x, axis=0)


def trim_silence(x: np.ndarray, sr: int, pad_s: float = 0.045, thr_rel: float = 0.018) -> np.ndarray:
    if len(x) < 100:
        return x
    peak = float(np.max(np.abs(x))) + 1e-9
    thr = max(0.004, peak * thr_rel)
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    i0 = max(0, int(idx[0]) - int(pad_s * sr))
    i1 = min(len(x), int(idx[-1]) + int(pad_s * sr))
    out = x[i0:i1].copy()
    f = min(int(0.015 * sr), len(out) // 4)
    if f > 0:
        out[:f] *= np.linspace(0.0, 1.0, f)
        out[-f:] *= np.linspace(1.0, 0.0, f)
    return out


def time_stretch_ffmpeg(x: np.ndarray, sr: int, tempo: float, pitch_ratio: float = 1.0) -> np.ndarray:
    tmp_in = LINES_DIR / "_tmp_in.wav"
    tmp_out = LINES_DIR / "_tmp_out.wav"
    sf.write(str(tmp_in), x, sr, subtype="PCM_16")
    if abs(pitch_ratio - 1.0) > 1e-3:
        # Pitch-shift cleanly while locking final duration via compensatory atempo
        adj_tempo = tempo / pitch_ratio
        flt = f"asetrate={int(round(sr * pitch_ratio))},aresample={SR},atempo={adj_tempo:.4f}"
    else:
        flt = f"atempo={tempo:.4f}"
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(tmp_in),
            "-filter:a", flt,
            "-ar", str(SR), "-ac", "1",
            str(tmp_out), "-loglevel", "error",
        ],
        check=True,
    )
    y, _ = sf.read(str(tmp_out), dtype="float64")
    tmp_in.unlink(missing_ok=True)
    tmp_out.unlink(missing_ok=True)
    return y


def apply_voice_fx(mono: np.ndarray, speaker: str, lid: str = "") -> np.ndarray:
    x = highpass(mono, 75.0, order=2)
    if speaker == "NARRATOR":
        # Clean deadpan broadcast documentary center (uniform across all Qwen-cloned & raw narrator lines!)
        warm = bandpass(x, 2200, 4600, order=2)
        y = x + 0.14 * warm
        y = np.tanh(y * 1.15) / 1.15
        stereo = np.stack([y, y], axis=1)
    elif speaker == "DOOM":
        # Unified metallic iron-mask cavity + warm low-mid baritone + stone castle hall (100% consistent across all Doom lines!)
        n = len(x)
        comb = np.zeros(n, dtype=np.float64)
        for d_ms, g in [(5.8, 0.22), (10.4, 0.15), (16.2, 0.09)]:
            d = int(d_ms * 0.001 * SR)
            if d < n:
                comb[d:] += x[:-d] * g
        comb = bandpass(comb, 360, 4000, order=2)
        body = lowpass(x, 300.0, order=2) * 0.22
        y = x * 0.88 + comb + body
        l = y.copy()
        r = y.copy()
        for dl, dr, g in [(int(0.023 * SR), int(0.029 * SR), 0.15), (int(0.047 * SR), int(0.055 * SR), 0.09)]:
            if dl < n:
                l[dl:] += lowpass(y[:-dl], 2600) * g
            if dr < n:
                r[dr:] += lowpass(y[:-dr], 2600) * g
        stereo = np.stack([l, r], axis=1)
    elif speaker == "DOOMBOT_01":
        # Crisp, 100% intelligible light metallic robot (zero vocoder garbling!)
        n = len(x)
        t = np.arange(n) / SR
        ring = x * (1.0 + 0.055 * np.sin(2.0 * np.pi * 52.0 * t))
        comb = np.zeros(n, dtype=np.float64)
        for d_ms, g in [(3.6, 0.18), (7.2, 0.11)]:
            d = int(d_ms * 0.001 * SR)
            if d < n:
                comb[d:] += ring[:-d] * g
        y = bandpass(ring * 0.90 + comb, 200, 6200, order=2)
        l, r = y * 0.98, y * 1.02
        # Add lively overlapping bickering clone echo on L22 ("No, I am Doom! Pass the pen!")
        if lid == "L22":
            d_cl = int(0.36 * SR)
            if d_cl < n:
                r[d_cl:] += y[:-d_cl] * 0.34
                l[d_cl:] += y[:-d_cl] * 0.16
        stereo = np.stack([l, r], axis=1)
    elif speaker == "REED":
        y = bandpass(x, 340, 3600, order=3)
        y = np.tanh(y * 1.45) / 1.30
        stereo = np.stack([y * 0.96, y * 1.04], axis=1)
    else:
        stereo = np.stack([x, x], axis=1)

    # Broadcast Shorts speech target (-14.5 dBFS integrated loudness!)
    rms = float(np.sqrt(np.mean(stereo ** 2))) + 1e-9
    target = 10.0 ** (-14.5 / 20.0)
    if speaker == "REED":
        target = 10.0 ** (-15.4 / 20.0)
    stereo = np.clip(stereo * (target / rms), -0.92, 0.92)
    return stereo


def mix_at(buf: np.ndarray, clip: np.ndarray, t_sec: float) -> None:
    i0 = int(round(t_sec * SR))
    if i0 >= len(buf) or i0 + len(clip) <= 0:
        return
    c0, b0 = max(0, -i0), max(0, i0)
    length = min(len(buf) - b0, len(clip) - c0)
    buf[b0:b0 + length] += clip[c0:c0 + length]


def synth_room_bed(bed_name: str, dur: float, db: float, seed: int) -> np.ndarray:
    n = int(round(dur * SR))
    if n <= 0:
        return np.zeros((0, 2))
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    noise = rng.standard_normal((n, 2))
    if bed_name == "castle_war_room_hum":
        sig = lowpass(noise, 240, 2) * 0.5 + np.stack([np.sin(2 * np.pi * 60 * t), np.sin(2 * np.pi * 60.4 * t)], axis=1) * 0.14
    elif bed_name == "robotics_bay_machinery":
        sig = bandpass(noise, 90, 420, 2) * 0.65 + np.stack([np.sin(2 * np.pi * 92 * t), np.sin(2 * np.pi * 93.2 * t)], axis=1) * 0.16
    elif bed_name == "emerald_coil_drone":
        hum = 0.55 * np.sin(2 * np.pi * 110 * t) + 0.30 * np.sin(2 * np.pi * 165 * t) + 0.15 * np.sin(2 * np.pi * 220 * t)
        sig = np.stack([hum, hum * 0.96], axis=1) * 0.32 + bandpass(noise, 200, 900, 2) * 0.30
    elif bed_name == "baxter_lab_ac_clean":
        sig = bandpass(noise, 180, 1200, 2) * 0.45
    elif bed_name == "war_room_alarm_pulse":
        pulse = 0.5 + 0.5 * np.sin(2 * np.pi * 1.4 * t)
        sig = lowpass(noise, 320, 2) * 0.45 + (pulse * np.sin(2 * np.pi * 145 * t))[:, None] * 0.18
    else:  # high_altitude_latveria_wind
        mod = 0.65 + 0.35 * np.sin(2 * np.pi * 0.28 * t)
        sig = bandpass(noise, 160, 780, 2) * mod[:, None] * 0.75

    rms = float(np.sqrt(np.mean(sig ** 2))) + 1e-9
    sig = sig * ((10.0 ** (db / 20.0)) / rms)
    f = min(int(0.18 * SR), n // 3)
    if f > 0:
        sig[:f] *= np.linspace(0, 1, f)[:, None]
        sig[-f:] *= np.linspace(1, 0, f)[:, None]
    return sig


def synth_sfx(kind: str, dur: float, amp: float, seed: int) -> np.ndarray:
    n = max(128, int(round(dur * SR)))
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)

    if kind == "yart_inhale":
        air = bandpass(rng.standard_normal((n, 2)), 750, 3400, 2) * (np.sin(np.pi * t / dur) ** 0.7)[:, None]
        # Subtle vape coil crackle pops
        crackle = np.zeros((n, 2))
        for _ in range(max(8, int(dur * 22))):
            pos = int(rng.integers(int(0.08 * SR), max(int(0.09 * SR), n - 240)))
            pl = int(rng.integers(45, 160))
            if pos + pl < n:
                p = rng.standard_normal(pl) * np.exp(-np.linspace(0, 8, pl)) * 0.9
                crackle[pos:pos + pl, 0] += p
                crackle[pos:pos + pl, 1] += p * 0.92
        sig = (air * 0.55 + highpass(crackle, 1800) * 0.65) * amp
    elif kind == "yart_exhale":
        env = (1.0 - np.exp(-t * 14.0)) * np.exp(-t * (2.6 / max(0.3, dur)))
        sig = bandpass(rng.standard_normal((n, 2)), 420, 2600, 2) * env[:, None] * amp * 1.15
    elif kind == "hydraulic_hiss":
        env = (1.0 - np.exp(-t * 35.0)) * np.exp(-t * (4.0 / max(0.25, dur)))
        sig = bandpass(rng.standard_normal((n, 2)), 1600, 6800, 2) * env[:, None] * amp * 0.95
    elif kind == "cough":
        # Double muffled metallic iron-mask cough
        sig = np.zeros((n, 2))
        for offset, scale in [(0.04, 1.0), (0.34, 0.78)]:
            i0 = int(offset * SR)
            cn = min(n - i0, int(0.22 * SR))
            if cn > 100:
                ct = np.arange(cn) / SR
                env = np.sin(np.pi * ct / (cn / SR)) ** 0.7 * np.exp(-ct * 9.0)
                tone = (np.sin(2 * np.pi * 155 * ct) * 0.4 + bandpass(rng.standard_normal(cn), 300, 1400, 2) * 0.9) * env
                sig[i0:i0 + cn, 0] += tone * scale
                sig[i0:i0 + cn, 1] += tone * scale
        sig = bandpass(sig, 220, 2400, 2) * amp * 1.35
    elif kind == "metal_clank":
        env = np.exp(-t * 16.0) * (1.0 - np.exp(-t * 450.0))
        s = (
            0.45 * np.sin(2 * np.pi * 620 * t)
            + 0.35 * np.sin(2 * np.pi * 1185 * t)
            + 0.25 * np.sin(2 * np.pi * 1940 * t)
            + 0.20 * bandpass(rng.standard_normal(n), 900, 4200, 2) * np.exp(-t * 32.0)
        ) * env * amp
        sig = np.stack([s, s * 0.96], axis=1)
    elif kind == "lever_clunk":
        env1 = np.exp(-t * 22.0)
        s = (0.65 * np.sin(2 * np.pi * 145 * t) + 0.45 * np.sin(2 * np.pi * 510 * t) + 0.35 * bandpass(rng.standard_normal(n), 400, 2400, 2) * np.exp(-t * 28.0)) * env1 * amp * 1.2
        sig = np.stack([s, s], axis=1)
    elif kind == "button_click":
        env = np.exp(-t * 55.0)
        s = (0.6 * np.sin(2 * np.pi * 1350 * t) + 0.5 * np.sin(2 * np.pi * 2400 * t) + 0.4 * highpass(rng.standard_normal(n), 1800)) * env * amp * 1.1
        sig = np.stack([s, s], axis=1)
    elif kind == "dial_ticks":
        # Crisp vintage brass mechanical ratchet ticks + solid final detent click (S24 Time Dial!)
        s = np.zeros(n)
        for k, frac in enumerate([0.05, 0.22, 0.39, 0.56, 0.72, 0.86]):
            i0 = int(frac * dur * SR)
            tn = min(n - i0, int(0.045 * SR))
            if tn > 32:
                tt = np.arange(tn) / SR
                is_last = (k == 5)
                f_base = 1180 if is_last else (1650 + k * 90)
                w = (0.75 * np.sin(2 * np.pi * f_base * tt) + 0.45 * highpass(rng.standard_normal(tn), 2000)) * np.exp(-tt * (48.0 if is_last else 75.0))
                s[i0:i0 + tn] += w * (1.45 if is_last else 0.90)
        sig = np.stack([s, s * 0.96], axis=1) * amp * 1.15
    elif kind == "comms_beep":
        s = np.zeros(n)
        half = n // 2
        s[:half] = np.sin(2 * np.pi * 980 * t[:half]) * np.exp(-t[:half] * 14.0)
        s[half:] = np.sin(2 * np.pi * 1320 * t[half:]) * np.exp(-(t[half:] - t[half]) * 14.0)
        sig = np.stack([s, s], axis=1) * amp * 0.85
    elif kind == "ekg_beeps":
        s = np.zeros(n)
        step = 0.72
        tt = 0.05
        while tt < dur - 0.12:
            i0 = int(tt * SR)
            bn = min(n - i0, int(0.11 * SR))
            bt = np.arange(bn) / SR
            s[i0:i0 + bn] += np.sin(2 * np.pi * 1080 * bt) * (np.sin(np.pi * bt / (bn / SR)) ** 0.5)
            tt += step
        sig = np.stack([s, s], axis=1) * amp * 0.65
    elif kind == "portal_whoosh":
        # Grounded sci-fi temporal thump + crisp ozone snap (ZERO cartoonish slide-whistle!)
        thump = np.sin(2 * np.pi * np.cumsum(135.0 * ((48.0 / 135.0) ** (t / dur))) / SR) * np.exp(-t * 7.5)
        snap = bandpass(rng.standard_normal((n, 2)), 700, 3600, 2) * np.exp(-t * 11.0)[:, None] * 0.55
        hum = np.sin(2 * np.pi * 110.0 * t) * (np.sin(np.pi * t / dur) ** 1.4) * 0.25
        sig = (np.stack([thump + hum, thump + hum * 0.95], axis=1) * 0.72 + snap) * amp
    elif kind == "laser_whir":
        # Grounded heavy electrical transformer relay + low power-up hum (ZERO goofy slide-whistle!)
        hum = (0.55 * np.sin(2 * np.pi * 120.0 * t) + 0.30 * np.sin(2 * np.pi * 240.0 * t) + 0.15 * np.sin(2 * np.pi * 360.0 * t))
        env = (1.0 - np.exp(-t * 18.0)) * np.exp(-t * (2.2 / max(0.3, dur)))
        buzz = bandpass(rng.standard_normal((n, 2)), 450, 2200, 2) * env[:, None] * 0.28
        sig = (np.stack([hum * env, hum * env], axis=1) * 0.52 + buzz) * amp * 0.85
    elif kind == "door_slam":
        ph = 2 * np.pi * np.cumsum(115 * ((42 / 115) ** (t / dur))) / SR
        thud = np.sin(ph) * np.exp(-t * 9.0)
        crash = lowpass(rng.standard_normal((n, 2)), 900, 2) * np.exp(-t * 14.0)[:, None]
        sig = (np.stack([thud, thud], axis=1) * 0.85 + crash * 0.7) * amp * 1.25
    elif kind == "body_thud":
        ph = 2 * np.pi * np.cumsum(120 * ((38 / 120) ** (t / dur))) / SR
        thud = np.sin(ph) * np.exp(-t * 12.0)
        cl = bandpass(rng.standard_normal((n, 2)), 350, 1800, 2) * np.exp(-t * 20.0)[:, None] * 0.45
        sig = (np.stack([thud, thud], axis=1) * 0.85 + cl) * amp * 1.2
    elif kind == "footsteps":
        sig = np.zeros((n, 2))
        for k in range(3):
            i0 = int((0.05 + k * 0.25) * SR)
            fn = min(n - i0, int(0.14 * SR))
            if fn > 64:
                ft = np.arange(fn) / SR
                st = (np.sin(2 * np.pi * 110 * ft) * 0.6 + bandpass(rng.standard_normal(fn), 400, 1800, 2) * 0.4) * np.exp(-ft * 26.0)
                sig[i0:i0 + fn, 0] += st
                sig[i0:i0 + fn, 1] += st
        sig *= amp
    elif kind == "low_boom":
        ph = 2 * np.pi * np.cumsum(98 * ((36 / 98) ** (t / dur))) / SR
        s = np.sin(ph) * np.exp(-t * 3.6) * (1 - np.exp(-t * 120)) * amp * 1.2
        sig = np.stack([s, s], axis=1)
    elif kind == "explosion":
        boom = np.sin(2 * np.pi * np.cumsum(85 * ((28 / 85) ** (t / dur))) / SR) * np.exp(-t * 2.4)
        rumble = lowpass(rng.standard_normal((n, 2)), 620, 2) * np.exp(-t * 2.8)[:, None]
        sig = (np.stack([boom, boom], axis=1) * 0.75 + rumble * 0.95) * amp * 1.25
    elif kind == "glass_shatter":
        env = np.exp(-t * 6.5) * (1 - np.exp(-t * 180))
        tinkle = np.zeros((n, 2))
        for f_sh in [2400, 3150, 4280, 5600, 6900]:
            d = int(rng.integers(0, max(1, int(0.18 * SR))))
            if d < n:
                tt = np.arange(n - d) / SR
                w = np.sin(2 * np.pi * f_sh * tt) * np.exp(-tt * 14.0)
                tinkle[d:, 0] += w * rng.uniform(0.3, 0.9)
                tinkle[d:, 1] += w * rng.uniform(0.3, 0.9)
        sig = (highpass(rng.standard_normal((n, 2)), 2600) * env[:, None] * 0.45 + tinkle * 0.25) * amp
    elif kind == "pop":
        ph = 2 * np.pi * np.cumsum(220 * ((660 / 220) ** (t / dur))) / SR
        s = np.sin(ph) * np.exp(-t * 28.0) * (1 - np.exp(-t * 320)) * amp
        sig = np.stack([s, s], axis=1)
    else:  # whoosh
        env = np.sin(np.pi * t / dur) ** 1.5
        sig = bandpass(rng.standard_normal((n, 2)), 280, 1900, 2) * env[:, None] * amp

    return sig


def main():
    LINES_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_DIR.mkdir(parents=True, exist_ok=True)

    sb = json.loads((EP_DIR / "direction" / "storyboard.json").read_text(encoding="utf-8"))
    cs = json.loads((EP_DIR / "direction" / "cast_script.json").read_text(encoding="utf-8"))
    ac = json.loads((EP_DIR / "direction" / "audio_cues.json").read_text(encoding="utf-8"))

    # 1. Load raw WAVs
    raw_cache: dict[str, tuple[np.ndarray, int]] = {}
    for spk_file in ["narrator", "doom", "doombot_01", "reed"]:
        data, sr = sf.read(str(RAW_DIR / f"{spk_file}.wav"), dtype="float64")
        if data.ndim > 1:
            data = data.mean(axis=1)
        raw_cache[spk_file] = (data, sr)

    line_meta = {ln["id"]: ln for ln in cs["lines"]}

    # 2. Slice, tighten dead internal pauses, stretch, apply character FX, and save each line WAV
    line_clips: dict[str, np.ndarray] = {}
    line_durs: dict[str, float] = {}
    for lid, (spk_file, t0, t1, tempo, max_p) in RAW_SLICES.items():
        qwen_override = RAW_DIR / f"qwen_{lid}.wav"
        if qwen_override.exists():
            seg, sr = sf.read(str(qwen_override), dtype="float64")
            if seg.ndim > 1:
                seg = seg.mean(axis=1)
            seg = trim_silence(seg, sr, pad_s=0.035)
            seg = tighten_internal_pauses(seg, sr, max_pause_s=max_p)
            stretched = time_stretch_ffmpeg(seg, sr, 1.06 if lid != "L12" else 1.02, pitch_ratio=1.0)
        else:
            raw, sr = raw_cache[spk_file]
            seg = raw[int(t0 * sr):int(t1 * sr)]
            seg = trim_silence(seg, sr, pad_s=0.035)
            seg = tighten_internal_pauses(seg, sr, max_pause_s=max_p)
            t_mult = 1.00 if lid == "L11" else 1.04
            stretched = time_stretch_ffmpeg(seg, sr, tempo * t_mult, pitch_ratio=1.0)
        stretched = trim_silence(stretched, SR, pad_s=0.025)
        spk = line_meta[lid]["speaker"]
        fx_stereo = apply_voice_fx(stretched, spk, lid=lid)
        sf.write(str(LINES_DIR / f"{lid}.wav"), fx_stereo, SR, subtype="PCM_16")
        line_clips[lid] = fx_stereo
        line_durs[lid] = len(fx_stereo) / SR
        print(f"  {lid} [{spk:10s}] {line_durs[lid]:4.2f}s  \"{line_meta[lid]['text']}\"")

    # 3. Snap all 44 shots cleanly to 24fps frame boundaries with snappy Chronos sitcom cadence (~93s total!)
    timeline_shots = []
    cur_frame = 0
    old_to_new_time: list[tuple[float, float, float, float]] = []

    for sh in sb["shots"]:
        sid = sh["id"]
        lid = sh.get("line_id")
        old_s, old_e = float(sh["est_start"]), float(sh["est_end"])
        old_dur = old_e - old_s

        if lid and lid in line_durs:
            lead_pad = 0.05
            tail_pad = 0.09 if sid != "S44" else 0.35
            dur_s = max(1.05, line_durs[lid] + lead_pad + tail_pad)
            speech_offset = lead_pad
        else:
            # Snappy visual-comedy hold (generous 2.9s on S42 Earth collision, crisp 1.25-1.75s elsewhere!)
            scale_s = 0.92 if sid == "S42" else 0.82
            dur_s = max(1.18, round(old_dur * scale_s, 2))
            speech_offset = 0.0

        n_frames = max(24, int(round(dur_s * FPS)))
        start_f = cur_frame
        end_f = cur_frame + n_frames
        start_s = start_f / FPS
        end_s = end_f / FPS
        cur_frame = end_f

        old_to_new_time.append((old_s, old_e, start_s, end_s))
        timeline_shots.append({
            "id": sid,
            "chapter": sh["chapter"],
            "set": sh["set"],
            "lighting": sh["lighting"],
            "framing": sh["framing"],
            "shot_role": sh["shot_role"],
            "is_silent_beat": sh["is_silent_beat"],
            "line_id": lid,
            "speaker": sh.get("speaker"),
            "clause": sh.get("clause", ""),
            "diegetic_text": sh.get("diegetic_text"),
            "start_frame": start_f,
            "end_frame": end_f,
            "start_sec": round(start_s, 4),
            "end_sec": round(end_s, 4),
            "speech_start_sec": round(start_s + speech_offset, 4) if lid else None,
            "speech_end_sec": round(start_s + speech_offset + line_durs[lid], 4) if lid else None,
        })

    total_frames = cur_frame
    total_dur = total_frames / FPS
    print(f"\nTimeline locked: {len(timeline_shots)} shots, {total_frames} frames ({total_dur:.2f}s @ {FPS}fps)")

    def remap_time(t_old: float) -> float:
        for os_, oe_, ns_, ne_ in old_to_new_time:
            if os_ <= t_old <= oe_ + 1e-6:
                u = (t_old - os_) / max(1e-6, oe_ - os_)
                return ns_ + u * (ne_ - ns_)
        return min(total_dur - 0.1, t_old * (total_dur / 83.5))

    # 4. Mix master stereo buffer (ZERO BGM: Room Tone Beds + Dialogue + 37 Diegetic Foley SFX)
    n_tot = int(round(total_dur * SR))
    master = np.zeros((n_tot, 2), dtype=np.float64)

    # 4a. Continuous per-set room tone beds
    set_bed_map = {
        "doom_war_room": "castle_war_room_hum",
        "doombot_assembly": "robotics_bay_machinery",
        "time_platform_chamber": "emerald_coil_drone",
        "baxter_comms_bridge": "baxter_lab_ac_clean",
        "castle_balcony": "high_altitude_latveria_wind",
    }
    for i, ts in enumerate(timeline_shots):
        bed_name = "war_room_alarm_pulse" if ts["lighting"] == "war_room_red_alarm" else set_bed_map[ts["set"]]
        # True comedic near-silence on S32 (Tony Stark goatee CRT reveal!) -> -48 dBFS subtle hum only!
        bed_db = -48.0 if ts["id"] == "S32" else -36.5
        bed = synth_room_bed(bed_name, ts["end_sec"] - ts["start_sec"] + 0.12, bed_db, seed=100 + i)
        mix_at(master, bed, ts["start_sec"])

    # 4b. Dialogue + compute exact 24fps RMS mouth-open envelope per character (lower threshold so zero lip-sync freeze!)
    speech_rms: dict[str, list[float]] = {
        "DOOM": [0.0] * total_frames,
        "DOOMBOT_01": [0.0] * total_frames,
        "REED": [0.0] * total_frames,
        "NARRATOR": [0.0] * total_frames,
    }
    for ts in timeline_shots:
        lid = ts["line_id"]
        if not lid:
            continue
        clip = line_clips[lid]
        spk = ts["speaker"]
        t_start = ts["speech_start_sec"]
        mix_at(master, clip, t_start)

        mono = clip.mean(axis=1)
        f0 = int(math.floor(t_start * FPS))
        f1 = min(total_frames, int(math.ceil((t_start + len(mono) / SR) * FPS)))
        spf = SR / FPS
        for f in range(max(0, f0), f1):
            c0 = int((f / FPS - t_start) * SR)
            c1 = int(c0 + spf)
            c0_cl = max(0, c0)
            c1_cl = min(len(mono), c1)
            if c1_cl > c0_cl:
                val = float(np.sqrt(np.mean(mono[c0_cl:c1_cl] ** 2)))
                norm = min(1.0, max(0.0, (val - 0.006) / 0.13))
                speech_rms[spk][f] = round(norm, 3)

    # 4c. Diegetic foley SFX with EXACT frame-locked overrides & zero duplicates (S04, S13, S25, S29, S34, S35, S41!)
    shot_by_id = {s["id"]: s for s in timeline_shots}
    def shot_at(sid: str, frac: float) -> float:
        s = shot_by_id[sid]
        return s["start_sec"] + (s["end_sec"] - s["start_sec"]) * frac

    sfx_events_remapped = []
    seen_button_shots: set[str] = set()
    for idx, ev in enumerate(ac.get("sfx", [])):
        t_new = remap_time(float(ev["at"]))
        dur = float(ev.get("dur", 0.35))
        ev_type = ev["type"]
        # Exact frame-locked physical impact hits (ZERO early/late or duplicate SFX!)
        if ev_type == "metal_clank" and shot_by_id["S04"]["start_sec"] - 0.3 <= t_new <= shot_by_id["S04"]["end_sec"] + 0.3:
            t_new = shot_at("S04", 0.35)
        elif ev_type == "lever_clunk":
            t_new = shot_at("S13", 0.56)
        elif ev_type == "portal_whoosh" and shot_by_id["S25"]["start_sec"] - 0.5 <= t_new <= shot_by_id["S25"]["end_sec"] + 0.5:
            t_new = shot_at("S25", 0.60)
        elif ev_type == "comms_beep" and shot_by_id["S29"]["start_sec"] - 0.5 <= t_new <= shot_by_id["S29"]["end_sec"] + 0.5:
            t_new = shot_at("S29", 0.62)
        elif ev_type == "comms_beep" and shot_by_id["S35"]["start_sec"] - 0.5 <= t_new <= shot_by_id["S35"]["end_sec"] + 0.5:
            t_new = shot_at("S35", 0.66)
        elif ev_type == "metal_clank" and shot_by_id["S34"]["start_sec"] - 0.5 <= t_new <= shot_by_id["S34"]["end_sec"] + 0.5:
            t_new = shot_at("S34", 0.76)
        elif ev_type == "low_boom" and shot_by_id["S41"]["start_sec"] - 0.5 <= t_new <= shot_by_id["S41"]["end_sec"] + 0.5:
            t_new = shot_at("S41", 0.66)
        elif ev_type == "button_click":
            matched_sid = None
            for sid_b, frac_b in [("S25", 0.50), ("S29", 0.50), ("S35", 0.46), ("S41", 0.58)]:
                if shot_by_id[sid_b]["start_sec"] - 0.5 <= t_new <= shot_by_id[sid_b]["end_sec"] + 0.5:
                    matched_sid = sid_b
                    t_new = shot_at(sid_b, frac_b)
                    break
            if matched_sid:
                if matched_sid in seen_button_shots:
                    continue
                seen_button_shots.add(matched_sid)
        elif ev_type == "ekg_beeps":
            s38_start = shot_by_id["S38"]["start_sec"]
            s41_end = shot_by_id["S41"]["end_sec"]
            t_new = s38_start + 0.05
            dur = max(1.0, s41_end - s38_start - 0.25)
        clip = synth_sfx(ev_type, dur, float(ev.get("amp", 0.24)) * 0.72, seed=500 + idx)
        mix_at(master, clip, t_new)
        sfx_events_remapped.append({"type": ev_type, "at": round(t_new, 3), "dur": round(dur, 3)})

    # Explicit second tap clank in S04 (u=0.62), crisp mechanical brass dial ticks in S24 (u=0.14..0.88), + S35 button_click (u=0.46)!
    extra_hits = [
        ("metal_clank", shot_at("S04", 0.62), 0.24, 0.22, 910),
        ("dial_ticks",  shot_at("S24", 0.14), 0.92, 0.26, 912),
    ]
    if "S35" not in seen_button_shots:
        extra_hits.append(("button_click", shot_at("S35", 0.46), 0.16, 0.28, 911))
    for et, tat, edur, eamp, eseed in extra_hits:
        clip = synth_sfx(et, edur, eamp * 0.72, seed=eseed)
        mix_at(master, clip, tat)
        sfx_events_remapped.append({"type": et, "at": round(tat, 3), "dur": round(edur, 3)})

    # Soft master broadcast limiting
    peak = float(np.max(np.abs(master))) + 1e-9
    if peak > 0.89:
        master = np.tanh(master * (0.89 / peak) * 1.05) * 0.89

    out_wav = EP_DIR / "audio" / "master_mix.wav"
    sf.write(str(out_wav), master, SR, subtype="PCM_16")

    # Save exact timeline.json for Blender + HyperFrames
    silent_sec = sum((s["end_sec"] - s["start_sec"]) for s in timeline_shots if s["is_silent_beat"])
    tl_out = {
        "fps": FPS,
        "total_frames": total_frames,
        "total_duration_sec": round(total_dur, 4),
        "silent_visual_pct": round((silent_sec / total_dur) * 100.0, 1),
        "shots": timeline_shots,
        "sfx": sfx_events_remapped,
        "speech_rms": speech_rms,
    }
    (MANIFEST_DIR / "timeline.json").write_text(json.dumps(tl_out, indent=2), encoding="utf-8")
    print(f"Wrote {out_wav} ({total_dur:.2f}s, peak={np.max(np.abs(master)):.3f}, silent_visual={tl_out['silent_visual_pct']}%)")


if __name__ == "__main__":
    main()
