#!/usr/bin/env python3
"""
Procedural Music & Comedic SFX Synthesizer for `episodes/geeked-dentist/` ("Lead Vest Hero").

Generates two deterministic, zero-copyright, 44.1 kHz stereo 16-bit PCM stems:
  - music.wav : Catchy 122 BPM 90s house/funk groove (inspired by classic NY house vibe)
                that shifts arrangement dynamically per `musicState` in storyboard.json.
  - sfx.wav   : Crisp procedural comedic SFX placed at every `sfxCues` timestamp
                in storyboard.json.

Usage:
  python3 scripts/compose_geeked_dentist_audio.py
  python3 scripts/compose_geeked_dentist_audio.py \
    --storyboard episodes/geeked-dentist/direction/storyboard.json \
    --out-dir episodes/geeked-dentist/assets/audio
"""

from __future__ import annotations

import argparse
import json
import math
import pathlib
import re
from typing import Any

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
BPM = 122.0
BEAT_SEC = 60.0 / BPM
BAR_SEC = BEAT_SEC * 4.0
SIXTEENTH_SEC = BEAT_SEC / 4.0
SWING_RATIO = 0.08  # Subtle 90s MPC swing on even 16ths / off-beats

DEFAULT_STORYBOARD = pathlib.Path("episodes/geeked-dentist/direction/storyboard.json")
DEFAULT_OUT_DIR = pathlib.Path("episodes/geeked-dentist/assets/audio")
DEFAULT_DURATION = 75.0


# ---------------------------------------------------------------------------
# DSP helpers
# ---------------------------------------------------------------------------

def _clamp_norm(cutoff: float) -> float:
    return float(np.clip(cutoff / (SR * 0.5), 1e-4, 0.96))


def lowpass(x: np.ndarray, cutoff: float, order: int = 3) -> np.ndarray:
    sos = butter(order, _clamp_norm(cutoff), btype="low", output="sos")
    return sosfilt(sos, x, axis=0)


def highpass(x: np.ndarray, cutoff: float, order: int = 2) -> np.ndarray:
    sos = butter(order, _clamp_norm(cutoff), btype="high", output="sos")
    return sosfilt(sos, x, axis=0)


def bandpass(x: np.ndarray, lo: float, hi: float, order: int = 2) -> np.ndarray:
    n_lo = _clamp_norm(lo)
    n_hi = max(n_lo + 1e-4, _clamp_norm(hi))
    sos = butter(order, [n_lo, min(0.96, n_hi)], btype="band", output="sos")
    return sosfilt(sos, x, axis=0)


def soft_clip(x: np.ndarray, drive: float = 1.4) -> np.ndarray:
    return np.tanh(x * drive) / math.tanh(drive)


def pan_stereo(mono: np.ndarray, pan: float = 0.0) -> np.ndarray:
    """Equal-power pan: pan in [-1, 1] (-1 left, 0 center, +1 right)."""
    angle = (np.clip(pan, -1.0, 1.0) + 1.0) * (math.pi * 0.25)
    return np.stack([mono * math.cos(angle), mono * math.sin(angle)], axis=1)


def mix_at(buf: np.ndarray, clip: np.ndarray, t_sec: float, gain: float = 1.0) -> None:
    if clip.ndim == 1:
        clip = pan_stereo(clip, 0.0)
    i0 = int(round(t_sec * SR))
    if i0 >= len(buf) or i0 + len(clip) <= 0:
        return
    c0 = max(0, -i0)
    b0 = max(0, i0)
    length = min(len(buf) - b0, len(clip) - c0)
    if length > 0:
        buf[b0 : b0 + length] += clip[c0 : c0 + length] * gain


def add_stereo_delay_reverb(stereo: np.ndarray, wet_gain: float = 0.22) -> np.ndarray:
    wet = np.zeros_like(stereo)
    taps_l = [
        (int(BEAT_SEC * 0.75 * SR), 0.30),
        (int(0.041 * SR), 0.28),
        (int(0.089 * SR), 0.18),
        (int(0.143 * SR), 0.12),
    ]
    taps_r = [
        (int(BEAT_SEC * 0.50 * SR), 0.28),
        (int(0.053 * SR), 0.28),
        (int(0.107 * SR), 0.18),
        (int(0.167 * SR), 0.12),
    ]
    for d, g in taps_l:
        if 0 < d < len(stereo):
            wet[d:, 0] += stereo[:-d, 0] * g
            wet[d:, 1] += stereo[:-d, 0] * g * 0.32
    for d, g in taps_r:
        if 0 < d < len(stereo):
            wet[d:, 1] += stereo[:-d, 1] * g
            wet[d:, 0] += stereo[:-d, 1] * g * 0.32
    wet = highpass(lowpass(wet, 4200, order=2), 180, order=2)
    return stereo + wet * wet_gain


def write_wav_16(path: pathlib.Path, stereo: np.ndarray, target_peak_db: float = -2.5) -> dict[str, float]:
    peak = float(np.max(np.abs(stereo))) if stereo.size else 0.0
    if peak > 1e-6:
        target = 10.0 ** (target_peak_db / 20.0)
        stereo = stereo * (target / peak)
    stereo = np.clip(stereo, -0.99, 0.99)
    rms = float(np.sqrt(np.mean(stereo * stereo))) if stereo.size else 0.0
    rms_db = 20.0 * math.log10(max(rms, 1e-9))
    peak_db = 20.0 * math.log10(max(float(np.max(np.abs(stereo))), 1e-9))
    pcm = (stereo * 32767.0).astype(np.int16)
    path.parent.mkdir(parents=True, exist_ok=True)
    wavfile.write(str(path), SR, pcm)
    return {"duration": len(stereo) / SR, "peak_db": peak_db, "rms_db": rms_db}


def midi_to_hz(note: float) -> float:
    return 440.0 * (2.0 ** ((note - 69.0) / 12.0))


def _env_adsr(n: int, atk: float = 0.004, dec: float = 0.08, sus: float = 0.5, rel: float = 0.08) -> np.ndarray:
    if n <= 4:
        return np.ones(n, dtype=np.float64)
    na = max(1, int(atk * SR))
    nd = max(1, int(dec * SR))
    nr = max(1, int(rel * SR))
    if na + nd + nr >= n:
        scale = n / float(na + nd + nr + 1)
        na = max(1, int(na * scale))
        nd = max(1, int(nd * scale))
        nr = max(1, int(nr * scale))
    ns = max(0, n - na - nd - nr)
    e = np.concatenate([
        np.linspace(0.0, 1.0, na, endpoint=False),
        np.linspace(1.0, sus, nd, endpoint=False),
        np.full(ns, sus, dtype=np.float64),
        np.linspace(sus, 0.0, nr),
    ])
    if len(e) < n:
        e = np.pad(e, (0, n - len(e)))
    return e[:n]


# ---------------------------------------------------------------------------
# 122 BPM 90s House/Funk Instrument Synthesizers
# ---------------------------------------------------------------------------

def synth_house_kick(rng: np.random.Generator, punch: float = 1.0, muted: bool = False) -> np.ndarray:
    dur = 0.38 if not muted else 0.28
    n = int(SR * dur)
    t = np.arange(n) / SR
    f_start = 162.0 if not muted else 108.0
    f_end = 49.0 if not muted else 44.0
    f_curve = f_end + (f_start - f_end) * np.exp(-t * (28.0 if not muted else 22.0))
    phase = 2.0 * math.pi * np.cumsum(f_curve) / SR
    amp = np.exp(-t * (7.2 if not muted else 9.5))
    body = np.sin(phase) * amp
    if not muted:
        click = rng.normal(0.0, 1.0, n) * np.exp(-t * 140.0) * 0.24
        click = bandpass(click, 1400, 5200, order=2)
        body = soft_clip(body * 1.35 + click, drive=1.65)
    else:
        body = lowpass(body, 220, order=2)
    return pan_stereo(body * 0.85 * punch, 0.0)


def synth_house_clap(rng: np.random.Generator, bright: float = 1.0) -> np.ndarray:
    dur = 0.22
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.zeros(n)
    # Classic 909 multi-burst handclap
    for delay_ms, gain in [(0.0, 0.85), (11.0, 0.72), (22.0, 0.68)]:
        idx = int(delay_ms * 0.001 * SR)
        tt = np.maximum(0.0, t - delay_ms * 0.001)
        burst = np.where(t >= delay_ms * 0.001, np.exp(-tt * 95.0) * gain, 0.0)
        env += burst
    tail = np.where(t >= 0.025, np.exp(-(t - 0.025) * 18.0) * 0.55, 0.0)
    noise = rng.normal(0.0, 1.0, (n, 2))
    clap = bandpass(noise, 850, 3900 * bright, order=2) * (env + tail)[:, None]
    # Crisp snare body layer
    snap = np.sin(2.0 * math.pi * (185.0 + 75.0 * np.exp(-t * 45.0)) * t) * np.exp(-t * 28.0) * 0.25
    clap += pan_stereo(snap, 0.0)
    return soft_clip(clap, drive=1.3) * 0.42


def synth_hat(rng: np.random.Generator, open_hat: bool = False, pan: float = 0.22) -> np.ndarray:
    dur = 0.24 if open_hat else 0.065
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Classic metallic harmonic cluster mixed with white noise
    metal = np.zeros(n)
    for f in (312.0, 417.0, 563.0, 742.0, 912.0, 1218.0):
        metal += np.sign(np.sin(2.0 * math.pi * f * t)) * 0.16
    noise = rng.normal(0.0, 1.0, n)
    raw = 0.55 * noise + 0.45 * metal
    decay = 14.5 if open_hat else 58.0
    env = np.exp(-t * decay) * np.minimum(1.0, t / 0.002)
    h = highpass(raw, 6200 if open_hat else 7400, order=2) * env
    return pan_stereo(h * (0.28 if open_hat else 0.17), pan)


def synth_shaker(rng: np.random.Generator, accent: float = 1.0, pan: float = -0.26) -> np.ndarray:
    dur = 0.075
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = (1.0 - np.exp(-t * 220.0)) * np.exp(-t * 36.0)
    x = bandpass(rng.normal(0.0, 1.0, n), 4500, 11000, order=2) * env
    return pan_stereo(x * 0.11 * accent, pan)


def synth_house_bass(midi_note: float, dur: float, bright: float = 1.0) -> np.ndarray:
    """Warm punchy SH-101 / M1 style funky house bass."""
    n = max(64, int(SR * dur))
    t = np.arange(n) / SR
    f = midi_to_hz(midi_note)
    # Slight FM growl + saw-ish punch
    mod = np.sin(2.0 * math.pi * f * 2.0 * t) * np.exp(-t * 16.0) * (1.25 * bright)
    sig = (
        0.78 * np.sin(2.0 * math.pi * f * t + mod)
        + 0.34 * np.sin(4.0 * math.pi * f * t + 0.2)
        + 0.18 * np.tanh(2.2 * np.sin(2.0 * math.pi * f * 0.5 * t))
    )
    env = _env_adsr(n, atk=0.003, dec=0.11, sus=0.38, rel=min(0.09, dur * 0.35))
    sig = lowpass(sig, 420.0 + 780.0 * bright * np.mean(env), order=2)
    sig = soft_clip(sig * env, drive=1.55)
    return pan_stereo(sig * 0.44, 0.0)


def synth_rhodes_stab(midi_notes: list[int], dur: float, brightness: float = 1.0, soft: bool = False) -> np.ndarray:
    """Classic 90s electric piano / M1 house organ chord stab with stereo chorus."""
    n = max(64, int(SR * dur))
    t = np.arange(n) / SR
    l = np.zeros(n)
    r = np.zeros(n)
    for idx, mn in enumerate(midi_notes):
        f = midi_to_hz(mn)
        pan_pos = 0.22 + 0.56 * (idx / max(1, len(midi_notes) - 1))
        for detune, w in [(-0.0035, 0.45), (0.0, 0.6), (0.0035, 0.45)]:
            ff = f * (1.0 + detune)
            # Rhodes bell attack + warm organ harmonic body
            bell = np.sin(2.0 * math.pi * ff * 4.0 * t) * np.exp(-t * (14.0 if not soft else 7.5)) * (0.28 * brightness)
            organ = (
                0.68 * np.sin(2.0 * math.pi * ff * t)
                + 0.24 * np.sin(2.0 * math.pi * ff * 2.0 * t + 0.15)
                + (0.14 if not soft else 0.05) * np.sin(2.0 * math.pi * ff * 3.0 * t)
            )
            voice = (organ + bell) * w
            l += voice * (1.0 - pan_pos)
            r += voice * pan_pos
    l /= max(1.0, len(midi_notes) * 0.72)
    r /= max(1.0, len(midi_notes) * 0.72)
    if soft:
        env = _env_adsr(n, atk=0.035, dec=0.45, sus=0.55, rel=min(0.6, dur * 0.4))
    else:
        env = _env_adsr(n, atk=0.004, dec=0.18, sus=0.22, rel=min(0.14, dur * 0.4))
    st = np.stack([l * env, r * env], axis=1)
    cutoff = 1750.0 if soft else (3400.0 * brightness)
    st = lowpass(st, cutoff, order=2)
    return soft_clip(st, drive=1.2) * (0.28 if soft else 0.34)


def synth_scifi_pad(midi_notes: list[int], dur: float) -> np.ndarray:
    n = max(64, int(SR * dur))
    t = np.arange(n) / SR
    l = np.zeros(n)
    r = np.zeros(n)
    for i, mn in enumerate(midi_notes):
        f = midi_to_hz(mn)
        for dt, pan_pos in [(-0.007, 0.18), (0.0, 0.5), (0.007, 0.82)]:
            ff = f * (1.0 + dt)
            # Soft detuned sawtooth-like stack (bandlimited harmonics)
            w = (
                0.55 * np.sin(2.0 * math.pi * ff * t)
                + 0.25 * np.sin(4.0 * math.pi * ff * t + i * 0.4)
                + 0.14 * np.sin(6.0 * math.pi * ff * t + 0.3)
                + 0.08 * np.sin(8.0 * math.pi * ff * t)
            )
            l += w * (1.0 - pan_pos)
            r += w * pan_pos
    l /= max(1.0, len(midi_notes) * 0.9)
    r /= max(1.0, len(midi_notes) * 0.9)
    env = _env_adsr(n, atk=0.28, dec=0.35, sus=0.78, rel=0.45)
    # Slow breathing filter motion
    st = np.stack([l * env, r * env], axis=1)
    return lowpass(st, 1650.0, order=2) * 0.24


def synth_scifi_arp(midi_note: int, dur: float, pan: float = 0.0) -> np.ndarray:
    n = max(32, int(SR * dur))
    t = np.arange(n) / SR
    f = midi_to_hz(midi_note)
    sig = (
        0.65 * np.sin(2.0 * math.pi * f * t)
        + 0.28 * np.sin(4.0 * math.pi * f * t)
        + 0.12 * np.sin(6.0 * math.pi * f * t)
    )
    env = np.exp(-t * 14.0) * np.minimum(1.0, t / 0.003)
    return pan_stereo(sig * env * 0.17, pan)


def synth_rain_city_tail(rng: np.random.Generator, dur: float) -> np.ndarray:
    n = max(64, int(SR * dur))
    noise = rng.normal(0.0, 1.0, (n, 2))
    rain = bandpass(noise, 1200, 6200, order=2) * 0.045
    rumble = lowpass(rng.normal(0.0, 1.0, (n, 2)), 140, order=2) * 0.06
    t = np.arange(n) / SR
    fade = np.minimum(1.0, t / 0.6) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 1.4))
    return (rain + rumble) * fade[:, None]


# ---------------------------------------------------------------------------
# Procedural Comedic SFX Bank
# ---------------------------------------------------------------------------

def sfx_dental_polisher(rng: np.random.Generator, dur: float = 0.95) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    wobble = 140.0 * np.sin(2.0 * math.pi * 19.0 * t) + 60.0 * np.sin(2.0 * math.pi * 5.2 * t)
    freq = 920.0 + 480.0 * np.minimum(1.0, t / 0.18) + wobble
    phase = 2.0 * math.pi * np.cumsum(freq) / SR
    whine = 0.55 * np.sin(phase) + 0.30 * np.sin(2.0 * phase) + 0.18 * np.sin(3.0 * phase)
    buzz = bandpass(rng.normal(0.0, 1.0, n), 1600, 4800, order=2) * 0.25
    env = np.minimum(1.0, t / 0.04) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.09))
    return pan_stereo(soft_clip((whine + buzz) * env, 1.8) * 0.42, 0.25)


def sfx_whoosh(rng: np.random.Generator, dur: float = 0.34, direction: float = 1.0) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    u = t / max(dur, 1e-4)
    noise = rng.normal(0.0, 1.0, n)
    lo_band = bandpass(noise, 280, 900, order=2)
    mid_band = bandpass(noise, 900, 2600, order=2)
    hi_band = bandpass(noise, 2400, 6800, order=2)
    w_lo = np.sin(math.pi * np.clip(u * 1.4, 0, 1))
    w_mid = np.sin(math.pi * u) ** 1.4
    w_hi = np.sin(math.pi * np.clip((u - 0.15) * 1.3, 0, 1))
    if direction < 0:
        w_lo, w_hi = w_hi, w_lo
    sig = (lo_band * w_lo * 0.7 + mid_band * w_mid * 0.95 + hi_band * w_hi * 0.8)
    # Subtle tonal zip
    f = np.linspace(190.0, 720.0, n) if direction > 0 else np.linspace(720.0, 190.0, n)
    zip_tone = np.sin(2.0 * math.pi * np.cumsum(f) / SR) * (np.sin(math.pi * u) ** 2) * 0.16
    pan_curve = np.linspace(-0.7 * direction, 0.7 * direction, n)
    mono = soft_clip(sig + zip_tone, 1.4) * 0.58
    l = mono * np.cos((pan_curve + 1.0) * math.pi * 0.25)
    r = mono * np.sin((pan_curve + 1.0) * math.pi * 0.25)
    return np.stack([l, r], axis=1)


def sfx_tire_screech(rng: np.random.Generator, dur: float = 0.72) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    vib = 110.0 * np.sin(2.0 * math.pi * 24.0 * t) + 55.0 * np.sin(2.0 * math.pi * 9.0 * t)
    f1 = 1980.0 - 460.0 * (t / dur) + vib
    f2 = 2810.0 - 590.0 * (t / dur) + vib * 1.25
    screech = (
        0.48 * np.sin(2.0 * math.pi * np.cumsum(f1) / SR)
        + 0.34 * np.sin(2.0 * math.pi * np.cumsum(f2) / SR)
    )
    scrape = bandpass(rng.normal(0.0, 1.0, n), 1400, 5200, order=2) * 0.52
    env = np.minimum(1.0, t / 0.03) * np.exp(-np.maximum(0.0, t - dur * 0.35) * 3.8)
    return pan_stereo(soft_clip((screech * 0.65 + scrape) * env, 2.1) * 0.42, -0.15)


def sfx_crowd_cheer(rng: np.random.Generator, dur: float = 1.9) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    swell = np.sin(math.pi * np.clip(t / dur, 0, 1)) ** 0.7
    crowd = np.zeros((n, 2))
    # Formant-like cheering layers
    for lo, hi, g in [(450, 1100, 0.35), (900, 2200, 0.48), (1900, 3800, 0.30)]:
        crowd += bandpass(rng.normal(0.0, 1.0, (n, 2)), lo, hi, order=2) * g
    # Random crisp clap bursts
    for _ in range(int(dur * 32)):
        pos = rng.uniform(0.08, dur - 0.12)
        pan = rng.uniform(-0.9, 0.9)
        cl = synth_house_clap(rng, bright=rng.uniform(0.9, 1.3))
        cl_mono = (cl[:, 0] + cl[:, 1]) * 0.5 * rng.uniform(0.18, 0.45)
        mix_at(crowd, pan_stereo(cl_mono[: int(0.09 * SR)], pan), pos)
    return crowd * swell[:, None] * 0.52


def sfx_wind_rush(rng: np.random.Generator, dur: float = 1.25) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.18) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.25))
    noise = rng.normal(0.0, 1.0, (n, 2))
    rush = bandpass(noise, 260, 1900, order=2) * 0.58 + highpass(noise, 2500, order=2) * 0.15
    whistle_f = 620.0 + 340.0 * np.sin(math.pi * t / dur)
    whistle = np.sin(2.0 * math.pi * np.cumsum(whistle_f) / SR) * 0.08
    return (rush + pan_stereo(whistle, 0.0)) * env[:, None] * 0.62


def sfx_boing_thud(rng: np.random.Generator, dur: float = 0.68) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Bouncy spring boing
    f_boing = 175.0 + 185.0 * np.exp(-t * 4.5) * np.sin(2.0 * math.pi * 8.5 * t)
    boing = np.sin(2.0 * math.pi * np.cumsum(np.maximum(60.0, f_boing)) / SR) * np.exp(-t * 4.2) * 0.52
    # Punchy mattress thud
    f_thud = 118.0 * np.exp(-t * 22.0) + 42.0
    thud = np.sin(2.0 * math.pi * np.cumsum(f_thud) / SR) * np.exp(-t * 11.0) * 0.72
    puff = lowpass(rng.normal(0.0, 1.0, n), 450, order=2) * np.exp(-t * 18.0) * 0.28
    return pan_stereo(soft_clip(boing + thud + puff, 1.5) * 0.65, 0.0)


def sfx_scifi_boom(rng: np.random.Generator, dur: float = 1.45) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 96.0 * np.exp(-t * 3.8) + 33.0
    sub = np.sin(2.0 * math.pi * np.cumsum(f) / SR) * np.exp(-t * 2.1)
    shimmer = bandpass(rng.normal(0.0, 1.0, (n, 2)), 250, 2800, order=2) * np.exp(-t * 2.8)[:, None] * 0.30
    punch = np.exp(-t * 35.0) * np.sin(2.0 * math.pi * 140.0 * t) * 0.45
    return soft_clip(pan_stereo(sub * 0.92 + punch, 0.0) + shimmer, drive=1.9) * 0.72


def sfx_chair_creak(rng: np.random.Generator, dur: float = 0.62) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Stick-slip squeak impulses
    rate = 28.0 + 18.0 * np.sin(2.0 * math.pi * 3.5 * t)
    pulses = np.maximum(0.0, np.sin(2.0 * math.pi * np.cumsum(rate) / SR)) ** 6
    carrier = np.sin(2.0 * math.pi * (490.0 + 120.0 * np.sin(2.0 * math.pi * 5.0 * t)) * t)
    squeak = bandpass(pulses * carrier + rng.normal(0.0, 0.05, n) * pulses, 350, 1800, order=2)
    env = np.sin(math.pi * t / dur) ** 0.7
    return pan_stereo(squeak * env * 1.1, -0.2)


def sfx_teardrop_bloop(rng: np.random.Generator, dur: float = 0.22) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 420.0 + 820.0 * (1.0 - np.exp(-t * 16.0))
    sig = np.sin(2.0 * math.pi * np.cumsum(f) / SR)
    env = np.minimum(1.0, t / 0.006) * np.exp(-t * 15.0)
    return pan_stereo(sig * env * 0.45, float(rng.uniform(-0.45, 0.45)))


def sfx_switch_click(rng: np.random.Generator, dur: float = 0.14) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    c1 = rng.normal(0.0, 1.0, n) * np.exp(-t * 260.0)
    c2 = np.where(t >= 0.032, rng.normal(0.0, 1.0, n) * np.exp(-(t - 0.032) * 210.0) * 0.75, 0.0)
    click = bandpass(c1 + c2, 900, 5600, order=2)
    thump = np.sin(2.0 * math.pi * 240.0 * t) * np.exp(-t * 75.0) * 0.35
    return pan_stereo(soft_clip(click * 1.3 + thump, 1.8) * 0.62, 0.1)


def sfx_cash_snap(rng: np.random.Generator, dur: float = 0.32) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Crisp banknote whip snap
    snap_env = np.minimum(1.0, t / 0.004) * np.exp(-t * 38.0)
    paper = bandpass(rng.normal(0.0, 1.0, n), 1800, 8200, order=2) * snap_env * 0.85
    # Subtle tiny register ding accent
    ding = (
        np.sin(2.0 * math.pi * 1760.0 * t) * 0.22
        + np.sin(2.0 * math.pi * 2637.0 * t) * 0.14
    ) * np.exp(-t * 14.0) * np.where(t >= 0.035, 1.0, 0.0)
    return pan_stereo(soft_clip(paper + ding, 1.4) * 0.56, 0.12)


def sfx_sad_horn(rng: np.random.Generator, dur: float = 1.05) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Classic goofy mournful dual-tone car horn sagging downward
    sag = 1.0 - 0.11 * np.clip((t - 0.12) / dur, 0.0, 1.0)
    f1, f2 = 311.13 * sag, 392.00 * sag
    horn = (
        0.52 * np.sin(2.0 * math.pi * np.cumsum(f1) / SR)
        + 0.32 * np.sin(4.0 * math.pi * np.cumsum(f1) / SR)
        + 0.44 * np.sin(2.0 * math.pi * np.cumsum(f2) / SR)
        + 0.22 * np.sin(4.0 * math.pi * np.cumsum(f2) / SR)
    )
    horn = bandpass(horn, 280, 1750, order=2)
    env = np.minimum(1.0, t / 0.03) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.22))
    return pan_stereo(soft_clip(horn * env, 1.5) * 0.45, 0.0)


def sfx_sparkle(rng: np.random.Generator, dur: float = 0.72) -> np.ndarray:
    out = np.zeros((int(SR * dur), 2))
    notes = [1046.5, 1318.5, 1568.0, 2093.0, 2637.0]
    for i, f in enumerate(notes):
        t0 = i * 0.055
        ln = int(0.35 * SR)
        tt = np.arange(ln) / SR
        ping = (np.sin(2.0 * math.pi * f * tt) + 0.35 * np.sin(4.0 * math.pi * f * tt)) * np.exp(-tt * 11.0)
        mix_at(out, pan_stereo(ping * 0.20, -0.5 + 0.25 * i), t0)
    return out


def sfx_microwave_ding(rng: np.random.Generator, dur: float = 0.75) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    sig = (
        np.sin(2.0 * math.pi * 2120.0 * t) * 0.55
        + np.sin(2.0 * math.pi * 4240.0 * t) * 0.18
    ) * np.exp(-t * 5.2) * np.minimum(1.0, t / 0.002)
    return pan_stereo(sig * 0.38, 0.18)


def sfx_gas_hiss(rng: np.random.Generator, dur: float = 0.85) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.minimum(1.0, t / 0.08) * np.exp(-np.maximum(0.0, t - 0.15) * 2.6)
    hiss = highpass(rng.normal(0.0, 1.0, (n, 2)), 2600, order=2) * env[:, None]
    return hiss * 0.24


def sfx_record_scratch(rng: np.random.Generator, dur: float = 0.42) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Sharp vinyl pitch dive
    f = 1350.0 * np.exp(-t * 8.5) + 45.0
    src = (
        np.sin(2.0 * math.pi * np.cumsum(f) / SR) * 0.5
        + np.sign(np.sin(2.0 * math.pi * np.cumsum(f * 0.5) / SR)) * 0.22
        + rng.normal(0.0, 0.25, n)
    )
    sig = bandpass(src, 380, 4200, order=2) * np.exp(-t * 3.8)
    return pan_stereo(soft_clip(sig, 2.0) * 0.55, 0.0)


def sfx_laser_beam(rng: np.random.Generator, dur: float = 0.9) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    f = 1480.0 - 920.0 * (t / dur) + 95.0 * np.sin(2.0 * math.pi * 28.0 * t)
    beam = np.sin(2.0 * math.pi * np.cumsum(np.maximum(90.0, f)) / SR)
    shimmer = bandpass(rng.normal(0.0, 1.0, n), 1600, 6200, order=2) * 0.22
    env = np.minimum(1.0, t / 0.04) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.14))
    return pan_stereo(soft_clip((beam * 0.55 + shimmer) * env, 1.6) * 0.40, 0.0)


def sfx_cat_meow(rng: np.random.Generator, dur: float = 0.48) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    u = t / dur
    f = 340.0 + 170.0 * np.sin(math.pi * u) - 90.0 * u
    raw = np.sin(2.0 * math.pi * np.cumsum(f) / SR) + 0.45 * np.sin(4.0 * math.pi * np.cumsum(f) / SR)
    meow = bandpass(raw, 550, 2100, order=2)
    env = np.sin(math.pi * u) ** 0.8
    return pan_stereo(meow * env * 0.48, -0.15)


def sfx_cricket_chirp(rng: np.random.Generator, dur: float = 1.05) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    pulse = np.maximum(0.0, np.sin(2.0 * math.pi * 24.0 * t)) ** 4
    gate = ((t > 0.05) & (t < 0.34)) | ((t > 0.48) & (t < 0.77))
    sig = np.sin(2.0 * math.pi * 4120.0 * t) * pulse * gate.astype(np.float64)
    return pan_stereo(sig * 0.24, 0.35)


def sfx_mug_slurp(rng: np.random.Generator, dur: float = 0.52) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    u = t / dur
    noise = bandpass(rng.normal(0.0, 1.0, n), 700, 3200, order=2)
    wob = np.sin(2.0 * math.pi * np.cumsum(380.0 + 920.0 * (u ** 1.4) + 140.0 * np.sin(2.0 * math.pi * 26.0 * t)) / SR)
    env = np.sin(math.pi * u) ** 0.7
    return pan_stereo(soft_clip((noise * 0.55 + wob * 0.45) * env, 1.5) * 0.44, -0.1)


def sfx_tick_tock(rng: np.random.Generator, dur: float = 1.1) -> np.ndarray:
    out = np.zeros((int(SR * dur), 2))
    for i, t0 in enumerate((0.0, 0.28, 0.56, 0.84)):
        ln = int(0.055 * SR)
        tt = np.arange(ln) / SR
        f = 1380.0 if i % 2 == 0 else 1020.0
        click = (np.sin(2.0 * math.pi * f * tt) + 0.3 * rng.normal(0.0, 1.0, ln)) * np.exp(-tt * 90.0)
        mix_at(out, pan_stereo(click * 0.40, -0.25 if i % 2 == 0 else 0.25), t0)
    return out


def sfx_door_jingle(rng: np.random.Generator, dur: float = 0.78) -> np.ndarray:
    out = np.zeros((int(SR * dur), 2))
    for i, f in enumerate((880.0, 1174.7, 1396.9)):
        ln = int(0.45 * SR)
        tt = np.arange(ln) / SR
        bell = (np.sin(2.0 * math.pi * f * tt) + 0.28 * np.sin(4.0 * math.pi * f * tt)) * np.exp(-tt * 6.5)
        mix_at(out, pan_stereo(bell * 0.26, -0.2 + 0.2 * i), i * 0.085)
    return out


def sfx_wood_clunk(rng: np.random.Generator, dur: float = 0.52) -> np.ndarray:
    out = np.zeros((int(SR * dur), 2))
    for i, t0 in enumerate((0.0, 0.16, 0.31)):
        ln = int(0.11 * SR)
        tt = np.arange(ln) / SR
        f = 185.0 + i * 28.0
        knock = (np.sin(2.0 * math.pi * f * tt) + 0.35 * np.sin(2.0 * math.pi * f * 2.1 * tt)) * np.exp(-tt * 38.0)
        mix_at(out, pan_stereo(knock * 0.52, -0.1 + 0.1 * i), t0)
    return out


def sfx_van_engine(rng: np.random.Generator, dur: float = 1.15) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    u = t / dur
    f = 62.0 + 96.0 * (u ** 0.7) - 38.0 * np.maximum(0.0, u - 0.65)
    phase = 2.0 * math.pi * np.cumsum(f) / SR
    eng = (np.sin(phase) + 0.55 * np.sin(2.0 * phase) + 0.28 * np.sign(np.sin(phase))) * 0.5
    rumble = lowpass(eng + rng.normal(0.0, 0.22, n), 580, order=2)
    env = np.sin(math.pi * u) ** 0.6
    pan_curve = np.linspace(-0.8, 0.65, n)
    mono = soft_clip(rumble * env, 1.8) * 0.55
    return np.stack([mono * np.cos((pan_curve + 1.0) * math.pi * 0.25), mono * np.sin((pan_curve + 1.0) * math.pi * 0.25)], axis=1)


def sfx_double_horn(rng: np.random.Generator, dur: float = 0.55) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    gate = ((t >= 0.0) & (t < 0.16)) | ((t >= 0.24) & (t < 0.44))
    h = (
        0.52 * np.sin(2.0 * math.pi * 415.3 * t)
        + 0.30 * np.sin(2.0 * math.pi * 830.6 * t)
        + 0.46 * np.sin(2.0 * math.pi * 523.25 * t)
        + 0.22 * np.sin(2.0 * math.pi * 1046.5 * t)
    )
    h = bandpass(h, 350, 1900, order=2) * gate.astype(np.float64)
    return pan_stereo(soft_clip(h, 1.45) * 0.44, -0.15)


def sfx_keyboard_clack(rng: np.random.Generator, dur: float = 1.25) -> np.ndarray:
    out = np.zeros((int(SR * dur), 2))
    t0 = 0.02
    while t0 < dur - 0.06:
        ln = int(0.032 * SR)
        tt = np.arange(ln) / SR
        click = bandpass(rng.normal(0.0, 1.0, ln), 1400, 6200, order=2) * np.exp(-tt * 190.0)
        th = np.sin(2.0 * math.pi * rng.uniform(220, 340) * tt) * np.exp(-tt * 120.0) * 0.32
        mix_at(out, pan_stereo((click + th) * 0.45, rng.uniform(-0.35, 0.35)), t0)
        t0 += float(rng.uniform(0.055, 0.115))
    return out


def sfx_slide_whistle_down(rng: np.random.Generator, dur: float = 0.92) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    u = t / dur
    f = 1620.0 * (0.19 ** u)
    sig = np.sin(2.0 * math.pi * np.cumsum(f) / SR)
    breath = bandpass(rng.normal(0.0, 1.0, n), 600, 3500, order=2) * 0.07
    env = np.minimum(1.0, t / 0.02) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.08))
    return pan_stereo((sig * 0.85 + breath) * env * 0.38, 0.0)


def sfx_mothership_hum(rng: np.random.Generator, dur: float = 1.65) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n) / SR
    lfo = 12.0 * np.sin(2.0 * math.pi * 22.0 * t)
    sub = np.sin(2.0 * math.pi * np.cumsum(68.0 + lfo * 0.15) / SR) * 0.55
    buzz = np.sin(2.0 * math.pi * np.cumsum(272.0 + lfo) / SR) * 0.30 + np.sin(2.0 * math.pi * 408.0 * t) * 0.18
    env = np.minimum(1.0, t / 0.28) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.32))
    return pan_stereo(soft_clip((sub + buzz) * env, 1.45) * 0.54, 0.0)


def sfx_teardrop_trio(rng: np.random.Generator, dur: float = 0.72) -> np.ndarray:
    out = np.zeros((int(SR * dur), 2))
    for i, t0 in enumerate((0.0, 0.17, 0.35)):
        mix_at(out, sfx_teardrop_bloop(rng, 0.22), t0, gain=0.92 - i * 0.1)
    return out


def sfx_braces_snap_ding(rng: np.random.Generator, dur: float = 0.85) -> np.ndarray:
    out = np.zeros((int(SR * dur), 2))
    mix_at(out, sfx_switch_click(rng, 0.14), 0.0, gain=0.95)
    mix_at(out, sfx_sparkle(rng, 0.72), 0.08, gain=0.95)
    return out


def sfx_airlock_beep(rng: np.random.Generator, dur: float = 0.42) -> np.ndarray:
    out = np.zeros((int(SR * dur), 2))
    for i, (t0, f) in enumerate(((0.0, 1244.5), (0.14, 1661.2))):
        ln = int(0.11 * SR)
        tt = np.arange(ln) / SR
        tone = np.sin(2.0 * math.pi * f * tt) * np.minimum(1.0, tt / 0.005) * np.exp(-tt * 14.0)
        mix_at(out, pan_stereo(tone * 0.34, 0.15 if i else -0.15), t0)
    return out


SFX_RULES: list[tuple[str, Any]] = [
    (r"record_scratch|scratch|vinyl", sfx_record_scratch),
    (r"sad_car_horn|sad_horn|trombone|fail", sfx_sad_horn),
    (r"comic_horn|double_horn|horn_double|beep_beep", sfx_double_horn),
    (r"braces_snap|metal_braces", sfx_braces_snap_ding),
    (r"teardrop.*trio|bloop_trio", sfx_teardrop_trio),
    (r"airlock_beep|sci_fi.*beep", sfx_airlock_beep),
    (r"mothership|brush_hum", sfx_mothership_hum),
    (r"slide_whistle|whistle_down", sfx_slide_whistle_down),
    (r"keyboard|clack", sfx_keyboard_clack),
    (r"van_engine|engine_roar", sfx_van_engine),
    (r"switch|click|toggle|flip|button", sfx_switch_click),
    (r"wood_ladder|ladder_clunk|clunk", sfx_wood_clunk),
    (r"door_bell|jingle", sfx_door_jingle),
    (r"tick_tock|bomb_tick", sfx_tick_tock),
    (r"mug_slurp|slurp", sfx_mug_slurp),
    (r"cricket|awkward", sfx_cricket_chirp),
    (r"polish|drill|buzz|dentist_tool|whirr", sfx_dental_polisher),
    (r"screech|tire|brake|skid|van_stop", sfx_tire_screech),
    (r"cheer|crowd|applause|wild", sfx_crowd_cheer),
    (r"wind|fall|rush|air", sfx_wind_rush),
    (r"boing|bounce|mattress|thud|land|bonk|heavy_thud", sfx_boing_thud),
    (r"scifi|bass_boom|boom|vine_boom|impact|reveal|drop|gasp_boom", sfx_scifi_boom),
    (r"creak|chair|spin|swivel|throne", sfx_chair_creak),
    (r"tear|bloop|cry|bubble|pop|sob", sfx_teardrop_bloop),
    (r"cash|bill|money|snap|480|pay|cha_ching", sfx_cash_snap),
    (r"sparkle|gleam|bling|veneer|shine|teeth|laser_sparkle|meta_ding", sfx_sparkle),
    (r"microwave|ding|beep|timer|bell", sfx_microwave_ding),
    (r"gas|hiss|nitrous|laughing|visor_lift", sfx_gas_hiss),
    (r"laser|beam|whiten|zap|hover", sfx_laser_beam),
    (r"cat|meow|lasagna|pigeon|coo|flap", sfx_cat_meow),
    (r"whoosh|whip|zoom|swipe|swoosh|snap_back|rocket_bristle", sfx_whoosh),
]


def resolve_sfx_fn(name: str):
    key = name.lower().strip().replace(" ", "_").replace("-", "_")
    for pattern, fn in SFX_RULES:
        if re.search(pattern, key):
            return fn
    return sfx_whoosh


# ---------------------------------------------------------------------------
# Storyboard parsing & timeline helpers
# ---------------------------------------------------------------------------

def default_storyboard_shots(duration: float = DEFAULT_DURATION) -> list[dict[str, Any]]:
    return [
        {"id": "S01", "startSec": 0.0, "endSec": 12.0, "musicState": "house_groove",
         "sfxCues": [{"t": 0.4, "type": "gas_hiss"}, {"t": 3.2, "type": "dental_polisher"}, {"t": 8.0, "type": "whoosh"}]},
        {"id": "S05", "startSec": 12.0, "endSec": 32.0, "musicState": "house_build",
         "sfxCues": [{"t": 2.8, "type": "microwave_ding"}, {"t": 5.2, "type": "cat_meow"}, {"t": 11.4, "type": "tire_screech"}, {"t": 15.0, "type": "crowd_cheer"}]},
        {"id": "S11", "startSec": 32.0, "endSec": 47.0, "musicState": "house_groove",
         "sfxCues": [{"t": 0.6, "type": "wind_rush"}, {"t": 4.2, "type": "whoosh"}, {"t": 10.6, "type": "boing_thud"}, {"t": 12.2, "type": "dental_polisher"}]},
        {"id": "S16", "startSec": 47.0, "endSec": 53.0, "musicState": "eclipse_tension",
         "sfxCues": [{"t": 0.2, "type": "scifi_boom"}, {"t": 2.0, "type": "laser_beam"}, {"t": 4.4, "type": "sparkle"}]},
        {"id": "S18", "startSec": 53.0, "endSec": 66.5, "musicState": "space_lair_synth",
         "sfxCues": [{"t": 1.0, "type": "chair_creak"}, {"t": 4.8, "type": "teardrop_bloop"}, {"t": 5.1, "type": "teardrop_bloop"}, {"t": 8.9, "type": "switch_click"}, {"t": 9.8, "type": "sparkle"}]},
        {"id": "S21", "startSec": 66.5, "endSec": 69.0, "musicState": "record_scratch_stop",
         "sfxCues": [{"t": 0.0, "type": "record_scratch"}, {"t": 0.8, "type": "whoosh"}]},
        {"id": "S22", "startSec": 69.0, "endSec": duration, "musicState": "sad_outro",
         "sfxCues": [{"t": 0.9, "type": "cash_snap"}, {"t": 3.0, "type": "teardrop_bloop"}, {"t": 4.1, "type": "sad_horn"}]},
    ]


def load_storyboard_segments(storyboard_path: pathlib.Path | None, duration_override: float | None):
    if storyboard_path and storyboard_path.exists():
        data = json.loads(storyboard_path.read_text(encoding="utf-8"))
        fps = float(data.get("fps", 24.0))
        raw_shots = data.get("shots", [])
        duration = float(duration_override or data.get("duration") or DEFAULT_DURATION)
        segments: list[dict[str, Any]] = []
        cursor = 0.0
        for sh in raw_shots:
            if "startFrame" in sh and "endFrame" in sh:
                s0 = float(sh["startFrame"]) / fps
                s1 = float(sh["endFrame"]) / fps
            elif "startSec" in sh and "endSec" in sh:
                s0 = float(sh["startSec"])
                s1 = float(sh["endSec"])
            else:
                dur = float(sh.get("durationSec", 3.4))
                s0, s1 = cursor, cursor + dur
            cursor = s1
            segments.append({
                "id": sh.get("id", f"S{len(segments)+1:02d}"),
                "startSec": s0,
                "endSec": s1,
                "musicState": str(sh.get("musicState", "house_groove")).lower().strip(),
                "sfxCues": sh.get("sfxCues", []) or [],
            })
        if segments:
            duration = float(duration_override or max(duration, segments[-1]["endSec"]))
            return segments, duration, True
    duration = float(duration_override or DEFAULT_DURATION)
    return default_storyboard_shots(duration), duration, False


def music_state_at(segments: list[dict[str, Any]], t_sec: float) -> tuple[str, float, float]:
    """Returns (musicState, seg_start, seg_end) at timestamp t_sec."""
    for seg in segments:
        if seg["startSec"] <= t_sec < seg["endSec"]:
            return seg["musicState"], seg["startSec"], seg["endSec"]
    if segments:
        last = segments[-1]
        return last["musicState"], last["startSec"], last["endSec"]
    return "house_groove", 0.0, DEFAULT_DURATION


# ---------------------------------------------------------------------------
# Music Composer (122 BPM 90s House/Funk + Dynamic States)
# ---------------------------------------------------------------------------

# Classic soulful D minor 9 -> G13 -> Bbmaj9 -> A7#9 progression
CHORD_PROG = [
    {"bass_root": 38, "bass_alt": 45, "bass_hi": 50, "rhodes": [57, 60, 64, 65, 69]},  # Dm9
    {"bass_root": 43, "bass_alt": 50, "bass_hi": 55, "rhodes": [57, 59, 62, 65, 69]},  # G9/G13
    {"bass_root": 46, "bass_alt": 50, "bass_hi": 53, "rhodes": [57, 60, 62, 65, 69]},  # Bbmaj9
    {"bass_root": 45, "bass_alt": 52, "bass_hi": 55, "rhodes": [55, 60, 64, 67, 69]},  # A7sus/Am9 turnaround
]

# Syncopated 16th-note house stab triggers (step index, length in 16ths)
STAB_PATTERNS = [
    [(0, 2.6), (3, 1.8), (6, 2.2), (10, 1.9), (14, 1.8)],
    [(0, 2.4), (3, 1.6), (7, 2.5), (10, 2.0), (13, 1.6)],
]

# Groovy syncopated bassline: (step, note_key, dur_16ths, bright)
BASS_PATTERN = [
    (0, "bass_root", 2.1, 1.05),
    (3, "bass_root", 1.2, 0.85),
    (6, "bass_alt", 1.6, 1.15),
    (8, "bass_root", 1.8, 1.00),
    (11, "bass_hi", 1.2, 1.25),
    (14, "bass_alt", 1.4, 0.95),
]

SCIFI_ARP_NOTES = [50, 57, 62, 65, 69, 74, 69, 65]  # D minor sparkly arpeggio


def _step_time(bar_start: float, step16: int) -> float:
    swing = SWING_RATIO * SIXTEENTH_SEC if (step16 % 2 == 1) else 0.0
    return bar_start + step16 * SIXTEENTH_SEC + swing


def compose_music(segments: list[dict[str, Any]], duration: float, seed: int = 2026) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n_total = int(math.ceil(duration * SR))
    house_bus = np.zeros((n_total, 2), dtype=np.float64)
    scifi_bus = np.zeros((n_total, 2), dtype=np.float64)
    eclipse_bus = np.zeros((n_total, 2), dtype=np.float64)
    outro_bus = np.zeros((n_total, 2), dtype=np.float64)

    n_bars = int(math.ceil(duration / BAR_SEC)) + 1

    # Render bar-by-bar using the active musicState
    for bar in range(n_bars):
        bar_t = bar * BAR_SEC
        if bar_t >= duration:
            break
        chord = CHORD_PROG[bar % len(CHORD_PROG)]
        state, _, _ = music_state_at(segments, bar_t + BEAT_SEC * 0.5)

        if state in ("house_groove", "house_build"):
            build = state == "house_build"
            kick = synth_house_kick(rng, punch=1.08 if build else 1.0)
            clap = synth_house_clap(rng, bright=1.15 if build else 1.0)
            open_hat = synth_hat(rng, open_hat=True, pan=0.26)
            closed_hat = synth_hat(rng, open_hat=False, pan=-0.18)

            for beat in range(4):
                bt = bar_t + beat * BEAT_SEC
                s_beat, _, _ = music_state_at(segments, bt)
                if s_beat not in ("house_groove", "house_build"):
                    continue
                mix_at(house_bus, kick, bt, gain=0.92 if build else 0.85)
                if beat in (1, 3):
                    mix_at(house_bus, clap, bt, gain=0.88 if build else 0.78)
                # Classic crisp off-beat open hat on the "&"
                mix_at(house_bus, open_hat, _step_time(bar_t, beat * 4 + 2), gain=0.95 if build else 0.85)
                # Ghost closed hats
                mix_at(house_bus, closed_hat, _step_time(bar_t, beat * 4 + 3), gain=0.55)
                if build:
                    mix_at(house_bus, closed_hat, _step_time(bar_t, beat * 4 + 1), gain=0.45)

            if build:
                for step in range(16):
                    st = _step_time(bar_t, step)
                    s_st, _, _ = music_state_at(segments, st)
                    if s_st in ("house_groove", "house_build"):
                        accent = 1.0 if step % 4 == 2 else (0.72 if step % 2 == 0 else 0.45)
                        mix_at(house_bus, synth_shaker(rng, accent=accent, pan=-0.28 + 0.08 * (step % 2)), st)

            # Funky syncopated bassline
            for step, key, dur16, br in BASS_PATTERN:
                st = _step_time(bar_t, step)
                s_st, _, _ = music_state_at(segments, st)
                if s_st not in ("house_groove", "house_build"):
                    continue
                note = chord[key]
                bass = synth_house_bass(note, dur16 * SIXTEENTH_SEC, bright=br * (1.18 if build else 1.0))
                mix_at(house_bus, bass, st, gain=0.92 if build else 0.84)

            # Bright 90s Rhodes / M1 organ stabs
            stab_pat = STAB_PATTERNS[bar % len(STAB_PATTERNS)]
            for step, dur16 in stab_pat:
                st = _step_time(bar_t, step)
                s_st, _, _ = music_state_at(segments, st)
                if s_st not in ("house_groove", "house_build"):
                    continue
                stab = synth_rhodes_stab(
                    chord["rhodes"],
                    dur16 * SIXTEENTH_SEC * 1.15,
                    brightness=1.18 if build else 1.0,
                    soft=False,
                )
                mix_at(house_bus, stab, st, gain=0.86 if build else 0.78)
                if build and step in (0, 6):
                    hi_voicing = [n + 12 for n in chord["rhodes"][1:4]]
                    mix_at(house_bus, synth_rhodes_stab(hi_voicing, dur16 * SIXTEENTH_SEC, brightness=1.25), st, gain=0.32)

        elif state == "eclipse_tension":
            # Ominous low drone + muted heartbeat kick + dark pulse
            pad_notes = [38, 45, 51, 57] if bar % 2 == 0 else [36, 43, 49, 55]
            mix_at(eclipse_bus, synth_scifi_pad(pad_notes, BAR_SEC * 1.05), bar_t, gain=0.82)
            m_kick = synth_house_kick(rng, punch=0.78, muted=True)
            for beat in (0, 2):
                mix_at(eclipse_bus, m_kick, bar_t + beat * BEAT_SEC, gain=0.78)
                mix_at(eclipse_bus, m_kick, bar_t + (beat + 0.5) * BEAT_SEC, gain=0.38)
            for step in range(0, 16, 4):
                mix_at(eclipse_bus, synth_scifi_arp(50 + (step % 3) * 1, 0.22, pan=-0.35 + 0.7 * (step % 2)), _step_time(bar_t, step), gain=0.45)

        elif state == "space_lair_synth":
            # Dramatic sci-fi minor synth pad + pulsing 8th-note sub-bass + sparkly arpeggio
            scifi_chords = [
                [38, 50, 53, 57, 62],  # Dm
                [34, 46, 50, 53, 58],  # Bb
                [33, 45, 49, 52, 57],  # A7 dramatic
                [38, 50, 53, 56, 61],  # Dm/maj7 tension
            ]
            mix_at(scifi_bus, synth_scifi_pad(scifi_chords[bar % len(scifi_chords)], BAR_SEC * 1.08), bar_t, gain=0.95)
            sub_root = scifi_chords[bar % len(scifi_chords)][0]
            for eighth in range(8):
                et = bar_t + eighth * (BEAT_SEC * 0.5)
                mix_at(scifi_bus, synth_house_bass(sub_root, BEAT_SEC * 0.42, bright=0.75), et, gain=0.62 if eighth % 2 == 0 else 0.42)
            for s_idx in range(8):
                at = bar_t + s_idx * (BEAT_SEC * 0.5)
                note = SCIFI_ARP_NOTES[(bar * 2 + s_idx) % len(SCIFI_ARP_NOTES)]
                pan = math.sin(s_idx * 0.9) * 0.65
                mix_at(scifi_bus, synth_scifi_arp(note, 0.34, pan=pan), at, gain=0.78)
            # Subtle deep space kick pulse on 1 and 3
            mk = synth_house_kick(rng, punch=0.72, muted=True)
            mix_at(scifi_bus, mk, bar_t, gain=0.68)
            mix_at(scifi_bus, mk, bar_t + 2 * BEAT_SEC, gain=0.58)

        elif state == "sad_outro":
            # Mellow wistful Rhodes chord progression + soft rain/city tail
            outro_chords = [
                [50, 53, 57, 60, 64],  # Dm9
                [46, 53, 57, 62],      # Bbmaj7
                [45, 52, 55, 60],      # Am7
                [50, 57, 60, 64],      # Dm9 resolve
            ]
            mix_at(outro_bus, synth_rhodes_stab(outro_chords[bar % len(outro_chords)], BAR_SEC * 1.15, brightness=0.58, soft=True), bar_t, gain=0.92)

    # Apply subtle house groove delay/reverb shimmer
    house_bus = add_stereo_delay_reverb(house_bus, wet_gain=0.18)
    scifi_bus = add_stereo_delay_reverb(scifi_bus, wet_gain=0.34)
    outro_bus = add_stereo_delay_reverb(outro_bus, wet_gain=0.38)

    # Eclipse dark sweeping low-pass filter on eclipse_bus
    eclipse_bus = lowpass(eclipse_bus, 920.0, order=3)

    # Apply rain/city ambient bed inside sad_outro spans
    for seg in segments:
        if seg["musicState"] == "sad_outro":
            seg_dur = max(0.5, seg["endSec"] - seg["startSec"])
            mix_at(outro_bus, synth_rain_city_tail(rng, seg_dur), seg["startSec"], gain=1.0)

    # Build smooth per-state envelope masks so transitions crossfade cleanly
    # and `record_scratch_stop` delivers a sharp comedic stop!
    t_axis = np.arange(n_total) / SR
    mask_house = np.zeros(n_total)
    mask_eclipse = np.zeros(n_total)
    mask_scifi = np.zeros(n_total)
    mask_outro = np.zeros(n_total)

    for seg in segments:
        i0 = max(0, int(seg["startSec"] * SR))
        i1 = min(n_total, int(seg["endSec"] * SR))
        if i1 <= i0:
            continue
        st = seg["musicState"]
        if st in ("house_groove", "house_build"):
            mask_house[i0:i1] = 1.0
        elif st == "eclipse_tension":
            mask_eclipse[i0:i1] = 1.0
        elif st == "space_lair_synth":
            mask_scifi[i0:i1] = 1.0
        elif st == "sad_outro":
            mask_outro[i0:i1] = 1.0
        elif st == "record_scratch_stop":
            # Crisp 0.25s vinyl drop cut into silence for the punchline!
            pass

    def smooth_mask(m: np.ndarray, fade_ms: float = 55.0) -> np.ndarray:
        k = max(8, int(fade_ms * 0.001 * SR))
        kernel = np.hanning(k * 2)
        kernel /= np.sum(kernel)
        return np.convolve(m, kernel, mode="same")

    mask_house = smooth_mask(mask_house, 40.0)
    mask_eclipse = smooth_mask(mask_eclipse, 90.0)
    mask_scifi = smooth_mask(mask_scifi, 90.0)
    mask_outro = smooth_mask(mask_outro, 120.0)

    mix = (
        house_bus * mask_house[:, None]
        + eclipse_bus * mask_eclipse[:, None]
        + scifi_bus * mask_scifi[:, None]
        + outro_bus * mask_outro[:, None]
    )

    # Hard comedic silence dip inside record_scratch_stop (leaving tiny 0.08s stop edge)
    for seg in segments:
        if seg["musicState"] == "record_scratch_stop":
            i0 = max(0, int((seg["startSec"] + 0.08) * SR))
            i1 = min(n_total, int(seg["endSec"] * SR))
            if i1 > i0:
                fade_n = min(int(0.05 * SR), i1 - i0)
                mix[i0 : i0 + fade_n] *= np.linspace(1.0, 0.0, fade_n)[:, None]
                mix[i0 + fade_n : i1] = 0.0

    # Gentle intro/outro fade & sub cleanup
    mix = highpass(mix, 28.0, order=2)
    intro_n = min(int(0.08 * SR), n_total)
    outro_n = min(int(1.2 * SR), n_total)
    mix[:intro_n] *= np.linspace(0.0, 1.0, intro_n)[:, None]
    mix[-outro_n:] *= np.linspace(1.0, 0.0, outro_n)[:, None]

    # Glue saturation
    mix = soft_clip(mix, drive=1.22)
    return mix


# ---------------------------------------------------------------------------
# SFX Timeline Renderer
# ---------------------------------------------------------------------------

def _parse_cue(cue: Any, seg_start: float, seg_dur: float) -> tuple[float, str, float]:
    """Parse flexible sfxCues entry into (abs_time_sec, cue_name, gain)."""
    if isinstance(cue, str):
        return seg_start + 0.15, cue, 1.0
    if isinstance(cue, dict):
        name = str(
            cue.get("type")
            or cue.get("name")
            or cue.get("sfx")
            or cue.get("cue")
            or cue.get("sound")
            or cue.get("id")
            or "whoosh"
        )
        raw_t = cue.get("t")
        if raw_t is None:
            raw_t = cue.get("time", cue.get("offsetSec", cue.get("timestamp", cue.get("at", 0.0))))
        t_val = float(raw_t or 0.0)
        gain = float(cue.get("gain", cue.get("volume", cue.get("vol", 1.0))))
        # Auto-detect whether cue timestamp is relative to shot start or already absolute
        if cue.get("absolute") or (t_val > seg_dur + 0.25 and t_val >= seg_start - 0.1):
            abs_t = t_val
        else:
            abs_t = seg_start + max(0.0, t_val)
        return abs_t, name, gain
    return seg_start, "whoosh", 0.8


def compose_sfx(segments: list[dict[str, Any]], duration: float, seed: int = 777) -> tuple[np.ndarray, int]:
    rng = np.random.default_rng(seed)
    n_total = int(math.ceil(duration * SR))
    sfx_bus = np.zeros((n_total, 2), dtype=np.float64)
    placed = 0

    for seg in segments:
        seg_start = seg["startSec"]
        seg_dur = max(0.1, seg["endSec"] - seg_start)
        for cue in seg.get("sfxCues", []):
            abs_t, name, gain = _parse_cue(cue, seg_start, seg_dur)
            if abs_t < 0 or abs_t >= duration:
                continue
            fn = resolve_sfx_fn(name)
            clip = fn(rng)
            mix_at(sfx_bus, clip, abs_t, gain=gain)
            placed += 1

    sfx_bus = soft_clip(sfx_bus, drive=1.28)
    return sfx_bus, placed


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(description="Synthesize music.wav and sfx.wav for geeked-dentist.")
    parser.add_argument("--storyboard", type=pathlib.Path, default=DEFAULT_STORYBOARD,
                        help="Path to episodes/geeked-dentist/direction/storyboard.json")
    parser.add_argument("--out-dir", type=pathlib.Path, default=DEFAULT_OUT_DIR,
                        help="Output directory for music.wav and sfx.wav")
    parser.add_argument("--duration", type=float, default=None,
                        help="Override output duration in seconds (default: storyboard duration or 75.0)")
    args = parser.parse_args()

    segments, duration, from_file = load_storyboard_segments(args.storyboard, args.duration)
    src_label = str(args.storyboard) if from_file else "built-in default timeline (storyboard not found)"
    print(f"[audio] Loaded {len(segments)} segments ({duration:.2f}s) from {src_label}")

    music = compose_music(segments, duration)
    music_path = args.out_dir / "music.wav"
    m_stats = write_wav_16(music_path, music, target_peak_db=-3.0)
    print(f"[audio] Wrote {music_path} | {m_stats['duration']:.2f}s | peak {m_stats['peak_db']:.1f} dB | rms {m_stats['rms_db']:.1f} dB")

    sfx, cue_count = compose_sfx(segments, duration)
    sfx_path = args.out_dir / "sfx.wav"
    s_stats = write_wav_16(sfx_path, sfx, target_peak_db=-1.5)
    print(f"[audio] Wrote {sfx_path} | {s_stats['duration']:.2f}s | {cue_count} cues | peak {s_stats['peak_db']:.1f} dB | rms {s_stats['rms_db']:.1f} dB")


if __name__ == "__main__":
    main()
