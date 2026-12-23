#!/usr/bin/env python3
"""
Universal Data-Driven Documentary Soundtrack, Procedural SFX & Stereo Vocal Reaction Mixer
for The Cape Files / southpark-3d-diorama.

Replaces writing 350-line per-chapter Python audio scripts with a ~45-line declarative JSON cue spec!
Zero copyrighted audio; 100% deterministic DSP synthesis + panned Gemini TTS character reactions.

Usage:
  python3 scripts/compose_soundtrack.py --spec episodes/<slug>/direction/chNN_audio.json \
                                        --out-dir episodes/<slug>/assets/audio
"""
import argparse
import json
import pathlib
import sys
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100

# Named cinematic mood chords & cutoffs so chapter specs stay short and readable
MOOD_PRESETS = {
    "exile_lonely":      {"freqs": [82.41, 123.47, 164.81, 246.94], "amp": 0.13, "cutoff": 1450},
    "himalayan_mystery": {"freqs": [98.00, 146.83, 196.00, 293.66], "amp": 0.14, "cutoff": 1480},
    "mystic_mastery":    {"freqs": [110.00, 164.81, 220.00, 277.18], "amp": 0.15, "cutoff": 1480},
    "forge_tension":     {"freqs": [73.42, 110.00, 174.61, 220.00], "amp": 0.15, "cutoff": 1420},
    "urgent_warning":    {"freqs": [77.78, 116.54, 155.56, 233.08], "amp": 0.16, "cutoff": 1360},
    "white_hot_shock":   {"freqs": [65.41, 98.00, 155.56, 207.65],  "amp": 0.18, "cutoff": 1040},
    "mythic_doom":       {"freqs": [65.41, 98.00, 146.83, 220.00],  "amp": 0.19, "cutoff": 1040},
    "grave_solemn":      {"freqs": [73.42, 110.00, 174.61, 220.00], "amp": 0.14, "cutoff": 1280},
    "deadpan_comedy":    {"freqs": [130.81, 196.00, 246.94, 293.66], "amp": 0.10, "cutoff": 1520},
    "sneaky_tiptoe":     {"freqs": [98.00, 146.83, 174.61, 261.63], "amp": 0.12, "cutoff": 1480},
    "royal_march":       {"freqs": [73.42, 110.00, 155.56, 220.00], "amp": 0.17, "cutoff": 1420},
    "coronation_triumph": {"freqs": [87.31, 130.81, 196.00, 261.63], "amp": 0.18, "cutoff": 1520},
    "warm_village":      {"freqs": [130.81, 196.00, 261.63, 329.63], "amp": 0.14, "cutoff": 1520},
    "obedience_decree":  {"freqs": [98.00, 146.83, 196.00, 261.63], "amp": 0.14, "cutoff": 1380},
    "festival_lute":     {"freqs": [130.81, 196.00, 246.94, 329.63], "amp": 0.15, "cutoff": 1560},
    "factory_clockwork": {"freqs": [82.41, 123.47, 196.00, 246.94], "amp": 0.15, "cutoff": 1460},
    "decoy_cheeky":      {"freqs": [110.00, 164.81, 220.00, 293.66], "amp": 0.12, "cutoff": 1500},
    "brooding_throne":   {"freqs": [73.42, 110.00, 174.61, 220.00], "amp": 0.14, "cutoff": 1360},
    "cliffhanger_swell": {"freqs": [65.41, 98.00, 155.56, 233.08],  "amp": 0.19, "cutoff": 1040},
    "cosmic_wonder":     {"freqs": [65.41, 130.81, 196.00, 246.94], "amp": 0.15, "cutoff": 1520},
    "campus_bustle":     {"freqs": [146.83, 220.00, 293.66, 369.99], "amp": 0.12, "cutoff": 1560},
    "lab_tension":       {"freqs": [87.31, 130.81, 185.00, 261.63], "amp": 0.15, "cutoff": 1240},
    "tragic_strings":    {"freqs": [73.42, 110.00, 130.81, 174.61], "amp": 0.15, "cutoff": 1120},
}

ARP_PRESETS = {
    "tibetan_pentatonic": {"step": 0.55, "notes": [293.66, 329.63, 440.00, 587.33], "amp": 0.048},
    "forge_pulse":        {"step": 0.36, "notes": [220.00, 261.63, 293.66, 349.23], "amp": 0.052},
    "latverian_march":    {"step": 0.34, "notes": [220.00, 261.63, 329.63, 440.00], "amp": 0.054},
    "festive_lute":       {"step": 0.38, "notes": [329.63, 392.00, 523.25, 659.25], "amp": 0.050},
    "clockwork_robot":    {"step": 0.32, "notes": [246.94, 293.66, 369.99, 493.88], "amp": 0.054},
    "mystic_harp":        {"step": 0.46, "notes": [261.63, 329.63, 392.00, 523.25], "amp": 0.046},
    "suspense_tick":      {"step": 0.28, "notes": [196.00, 233.08, 293.66, 349.23], "amp": 0.045},
}


def lowpass(x, cutoff, order=3):
    return sosfilt(butter(order, min(cutoff, SR * 0.45) / (SR * 0.5), btype="low", output="sos"), x, axis=0)


def bandpass(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR * 0.5), min(hi, SR * 0.45) / (SR * 0.5)], btype="band", output="sos"), x, axis=0)


def add_reverb(stereo, decay=0.45):
    wet = np.zeros_like(stereo)
    for d, g in [(int(0.037 * SR), 0.34), (int(0.071 * SR), 0.24), (int(0.119 * SR), 0.16)]:
        if d < len(stereo):
            wet[d:, 0] += stereo[:-d, 0] * g * decay
            wet[d:, 1] += stereo[:-d, 0] * g * decay * 0.35
    for d, g in [(int(0.043 * SR), 0.34), (int(0.083 * SR), 0.24), (int(0.131 * SR), 0.16)]:
        if d < len(stereo):
            wet[d:, 1] += stereo[:-d, 1] * g * decay
            wet[d:, 0] += stereo[:-d, 1] * g * decay * 0.35
    return stereo + lowpass(wet, 3200, order=2)


def mix_at(buf, clip, t_sec):
    i0 = int(t_sec * SR)
    if i0 >= len(buf) or i0 + len(clip) <= 0:
        return
    c0, b0 = max(0, -i0), max(0, i0)
    length = min(len(buf) - b0, len(clip) - c0)
    buf[b0:b0 + length] += clip[c0:c0 + length]


def warm_pad(freqs, dur, amp=0.14, cutoff=1350):
    n = max(16, int(SR * dur))
    t = np.arange(n) / SR
    l, r = np.zeros(n), np.zeros(n)
    for f in freqs:
        for dt, pan in [(-0.004, 0.22), (0.0, 0.5), (0.004, 0.78)]:
            ff = f * (1.0 + dt)
            w = 0.62 * np.sin(2 * np.pi * ff * t) + 0.26 * np.sin(4 * np.pi * ff * t + 0.3) + 0.12 * np.sin(6 * np.pi * ff * t)
            l += w * (1 - pan)
            r += w * pan
    stereo = np.stack([l, r], axis=1) / max(1, len(freqs) * 3)
    atk, rel = min(int(0.85 * SR), n // 3), min(int(1.0 * SR), n // 3)
    env = np.ones(n)
    if atk > 0:
        env[:atk] = np.linspace(0, 1, atk) ** 1.4
    if rel > 0:
        env[-rel:] = np.linspace(1, 0, rel) ** 1.4
    return lowpass(stereo * env[:, None] * amp, cutoff)


def pluck(freq, dur=1.35, amp=0.055, pan=0.5, bright=2300):
    n = max(16, int(SR * dur))
    t = np.arange(n) / SR
    env = np.exp(-t * 3.1) * (1.0 - np.exp(-t * 160.0))
    sig = lowpass(
        (0.72 * np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 4.8)) * env * amp,
        bright, 2
    )
    return np.stack([sig * (1 - pan), sig * pan], axis=1)


# -------------------- PROCEDURAL SFX LIBRARY --------------------
def sfx_snow_wind(dur=5.0, amp=0.15, seed=81, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    mod = 0.58 + 0.42 * np.sin(2 * np.pi * 0.38 * t)
    wind = bandpass(rng.standard_normal((n, 2)), 220, 1300) * mod[:, None]
    env = np.ones(n)
    f = min(int(0.45 * SR), n // 4)
    env[:f] = np.linspace(0, 1, f)
    env[-f:] = np.linspace(1, 0, f)
    return wind * env[:, None] * amp


def sfx_gong_chime(dur=3.8, freq=146.83, amp=0.22, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    sig = (
        0.55 * np.sin(2 * np.pi * freq * t) * np.exp(-t * 0.95)
        + 0.30 * np.sin(2 * np.pi * freq * 2.02 * t) * np.exp(-t * 1.4)
        + 0.16 * np.sin(2 * np.pi * freq * 3.48 * t) * np.exp(-t * 2.2)
    ) * (1 - np.exp(-t * 140)) * amp
    return np.stack([sig * 0.88, sig * 0.92], axis=1)


def sfx_anvil_hammer(dur=1.1, amp=0.28, pitch=980.0, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    clang = (
        0.52 * np.sin(2 * np.pi * pitch * t) * np.exp(-t * 4.5)
        + 0.35 * np.sin(2 * np.pi * pitch * 1.73 * t) * np.exp(-t * 7.2)
        + 0.22 * np.sin(2 * np.pi * pitch * 2.86 * t) * np.exp(-t * 11.0)
        + 0.30 * np.sin(2 * np.pi * 165 * t) * np.exp(-t * 26.0)
    ) * (1 - np.exp(-t * 600)) * amp
    return np.stack([clang * 0.84, clang * 0.94], axis=1)


def sfx_metal_sear(dur=2.4, amp=0.34, seed=82, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    ph = 2 * np.pi * np.cumsum(135 * np.exp(-t * 2.4) + 34) / SR
    punch = np.sin(ph) * np.exp(-t * 2.2) * (1 - np.exp(-t * 320))
    steam = bandpass(rng.standard_normal((n, 2)), 1800, 6200) * (np.exp(-t * 1.35) * (1 - np.exp(-t * 40)))[:, None]
    low = np.stack([punch, punch], axis=1) * 0.72
    return (low + steam * 0.85) * amp


def sfx_low_boom(dur=1.4, f0=86, f1=30, amp=0.32, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR
    sig = np.sin(ph) * np.exp(-t * 2.4) * (1 - np.exp(-t * 200)) * amp
    return np.stack([sig, sig], axis=1)


def sfx_magic_blast(dur=1.4, amp=0.30, seed=83, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    sw = np.sin(2 * np.pi * np.cumsum(np.linspace(220, 740, n)) / SR) * np.exp(-t * 3.1) * 0.65
    sparkle = bandpass(rng.standard_normal((n, 2)), 1400, 5200) * np.exp(-t * 2.8)[:, None] * 0.55
    return (np.stack([sw, sw], axis=1) + sparkle) * amp


def sfx_pop(dur=0.16, f0=210, f1=640, amp=0.23, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = np.linspace(f0, f1, n)
    sig = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.sin(np.pi * t / dur) ** 1.2 * amp
    return np.stack([sig, sig], axis=1)


def sfx_crowd_bells(dur=4.5, amp=0.18, **_):
    n = int(SR * dur)
    out = np.zeros((n, 2))
    freqs = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 880.0, 1046.5]
    for i, f in enumerate(freqs):
        mix_at(out, pluck(f, 1.1, amp * 0.55, pan=0.25 + (i % 4) * 0.16, bright=3400), i * 0.52)
    return out


def sfx_servo_factory(dur=4.2, amp=0.16, seed=84, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    drone = 0.5 * np.sin(2 * np.pi * 68 * t) + 0.25 * np.sin(2 * np.pi * 136 * t)
    ticks = np.zeros(n)
    for k in range(int(dur / 0.35)):
        idx = int((k * 0.35 + 0.1) * SR)
        ln = int(0.06 * SR)
        if idx + ln < n:
            tt = np.arange(ln) / SR
            ticks[idx:idx + ln] += np.sin(2 * np.pi * (420 + (k % 3) * 140) * tt) * np.exp(-tt * 38) * 0.6
    hiss = bandpass(rng.standard_normal((n, 2)), 1100, 3200) * 0.22
    env = np.ones(n)
    f = min(int(0.35 * SR), n // 4)
    env[:f] = np.linspace(0, 1, f)
    env[-f:] = np.linspace(1, 0, f)
    mono = (drone * 0.35 + ticks) * env
    return (np.stack([mono, mono], axis=1) + hiss * env[:, None]) * amp


def sfx_electric_zap(dur=0.95, amp=0.28, seed=85, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    buzz = bandpass(rng.standard_normal((n, 2)), 1200, 5600) * (np.exp(-t * 3.8) * (0.4 + 0.6 * (np.sin(2 * np.pi * 18 * t) > 0)))[:, None]
    chirp = np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t * 6) + 120) / SR) * np.exp(-t * 5.0) * 0.45
    return (buzz + np.stack([chirp, chirp], axis=1)) * amp


def sfx_paper_snap(dur=0.24, amp=0.22, seed=86, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    return bandpass(rng.standard_normal((n, 2)), 1100, 4800) * np.exp(-t * 22.0)[:, None] * amp


def sfx_whoosh(dur=0.55, amp=0.24, seed=87, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    env = np.sin(np.pi * t / dur) ** 1.4
    return bandpass(rng.standard_normal((n, 2)), 280, 2200) * env[:, None] * amp


def sfx_thunder_crack(dur=2.4, amp=0.34, seed=88, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    crack = bandpass(rng.standard_normal((n, 2)), 400, 4200) * np.exp(-t * 9.0)[:, None] * 0.65
    rumble = lowpass(rng.standard_normal((n, 2)), 180, order=2) * np.exp(-t * 1.4)[:, None] * 1.4
    return (crack + rumble) * amp


def sfx_door_slam(dur=0.45, amp=0.30, seed=89, **_):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    thud = np.sin(2 * np.pi * np.cumsum(np.linspace(110, 38, n)) / SR) * np.exp(-t * 12)
    rattle = bandpass(rng.standard_normal((n, 2)), 300, 1800) * np.exp(-t * 14)[:, None] * 0.4
    return (np.stack([thud, thud], axis=1) + rattle) * amp


def sfx_chime_sparkle(dur=1.4, amp=0.20, **_):
    n = int(SR * dur)
    out = np.zeros((n, 2))
    for i, f in enumerate([880.0, 1174.66, 1318.51, 1760.0]):
        mix_at(out, pluck(f, 0.9, amp * 0.55, pan=0.3 + i * 0.14, bright=4400), i * 0.11)
    return out


SFX_REGISTRY = {
    "snow_wind": sfx_snow_wind,
    "gong_chime": sfx_gong_chime,
    "anvil_hammer": sfx_anvil_hammer,
    "metal_sear": sfx_metal_sear,
    "low_boom": sfx_low_boom,
    "magic_blast": sfx_magic_blast,
    "pop": sfx_pop,
    "crowd_bells": sfx_crowd_bells,
    "servo_factory": sfx_servo_factory,
    "electric_zap": sfx_electric_zap,
    "paper_snap": sfx_paper_snap,
    "whoosh": sfx_whoosh,
    "thunder_crack": sfx_thunder_crack,
    "door_slam": sfx_door_slam,
    "chime_sparkle": sfx_chime_sparkle,
}


def load_reaction(path, gain=0.30, pan=0.5, pitch_drop=False, echo=False):
    sr, data = wavfile.read(str(path))
    sig = data.astype(np.float64) / 32768.0
    if sig.ndim > 1:
        sig = sig.mean(axis=1)
    if sr != SR:
        idx = np.linspace(0, len(sig) - 1, int(len(sig) * (SR / sr)))
        sig = np.interp(idx, np.arange(len(sig)), sig)
    if pitch_drop:
        idx = np.linspace(0, len(sig) - 1, int(len(sig) * 1.15))
        sig = np.interp(idx, np.arange(len(sig)), sig)
    if echo:
        pad = np.zeros(len(sig) + int(0.35 * SR))
        pad[:len(sig)] = sig
        pad[int(0.16 * SR):int(0.16 * SR) + len(sig)] += sig * 0.45
        pad[int(0.32 * SR):int(0.32 * SR) + len(sig)] += sig * 0.22
        sig = pad
    sig = (sig / (np.max(np.abs(sig)) + 1e-9)) * 0.88 * gain
    fade = min(int(0.025 * SR), len(sig) // 4)
    if fade > 0:
        sig[:fade] *= np.linspace(0, 1, fade)
        sig[-fade:] *= np.linspace(1, 0, fade)
    ang = pan * np.pi * 0.5
    return np.stack([sig * np.cos(ang), sig * np.sin(ang)], axis=1)


def build_from_spec(spec_path: pathlib.Path, out_dir: pathlib.Path):
    spec = json.loads(spec_path.read_text(encoding="utf8"))
    dur = float(spec["duration"])
    n_samples = int(SR * dur)
    music_name = spec.get("musicOut", "music.wav")
    sfx_name = spec.get("sfxOut", "sfx.wav")
    target_db = float(spec.get("musicTargetDb", -23.5))
    out_dir.mkdir(parents=True, exist_ok=True)

    # 1. Compose Music Bed from declarative mood & arpeggio sections
    m_buf = np.zeros((n_samples, 2), dtype=np.float64)
    for idx, sec in enumerate(spec.get("movements", [])):
        preset = MOOD_PRESETS.get(sec.get("mood", ""), {})
        freqs = sec.get("freqs") or preset.get("freqs")
        if not freqs:
            raise ValueError(f"Movement #{idx} missing valid mood preset or freqs: {sec}")
        amp = float(sec.get("amp", preset.get("amp", 0.14)))
        cutoff = float(sec.get("cutoff", preset.get("cutoff", 1420)))
        mix_at(m_buf, warm_pad(freqs, float(sec["dur"]), amp, cutoff=cutoff), float(sec["at"]))

    for idx, arp in enumerate(spec.get("arps", [])):
        preset = ARP_PRESETS.get(arp.get("preset", ""), {})
        notes = arp.get("notes") or preset.get("notes")
        step = float(arp.get("step", preset.get("step", 0.40)))
        amp = float(arp.get("amp", preset.get("amp", 0.05)))
        t_cur = float(arp["start"])
        t_end = float(arp["end"])
        k = 0
        while t_cur < t_end:
            mix_at(m_buf, pluck(notes[k % len(notes)], 1.25, amp, 0.36 if k % 2 == 0 else 0.64), t_cur)
            t_cur += step
            k += 1

    m_buf = add_reverb(m_buf, float(spec.get("musicReverb", 0.52)))
    fi, fo = min(int(0.5 * SR), n_samples // 4), min(int(1.0 * SR), n_samples // 4)
    m_buf[:fi] *= np.linspace(0, 1, fi)[:, None]
    m_buf[-fo:] *= np.linspace(1, 0, fo)[:, None]
    rms = np.sqrt(np.mean(m_buf ** 2)) + 1e-9
    m_buf = np.clip(m_buf * ((10 ** (target_db / 20.0)) / rms), -0.85, 0.85)
    music_path = out_dir / music_name
    wavfile.write(str(music_path), SR, (m_buf * 32767).astype(np.int16))
    print(f"Wrote {music_path} ({dur:.1f}s)")

    # 2. Compose Procedural SFX + Stereo Vocal Reactions
    s_buf = np.zeros((n_samples, 2), dtype=np.float64)
    for i, cue in enumerate(spec.get("sfx", [])):
        kind = cue["type"]
        fn = SFX_REGISTRY.get(kind)
        if not fn:
            raise ValueError(f"Unknown SFX type '{kind}' at cue #{i}. Valid: {sorted(SFX_REGISTRY)}")
        params = {k: v for k, v in cue.items() if k not in ("type", "at")}
        params.setdefault("seed", 80 + i)
        mix_at(s_buf, fn(**params), float(cue["at"]))

    missing = 0
    reactions = spec.get("reactions", [])
    for rc in reactions:
        rp = pathlib.Path(rc["file"])
        if not rp.is_absolute():
            rp = out_dir / rp
        if not rp.exists():
            print(f"  [WARN] Missing reaction wav: {rp}", file=sys.stderr)
            missing += 1
            continue
        clip = load_reaction(
            rp,
            gain=float(rc.get("gain", 0.30)),
            pan=float(rc.get("pan", 0.50)),
            pitch_drop=bool(rc.get("pitch_drop", False)),
            echo=bool(rc.get("echo", False)),
        )
        mix_at(s_buf, clip, float(rc["at"]))

    s_buf = np.clip(add_reverb(s_buf, float(spec.get("sfxReverb", 0.32))), -0.88, 0.88)
    sfx_path = out_dir / sfx_name
    wavfile.write(str(sfx_path), SR, (s_buf * 32767).astype(np.int16))
    print(f"Wrote {sfx_path} ({dur:.1f}s, {len(spec.get('sfx', []))} SFX cues, {len(reactions) - missing}/{len(reactions)} vocal reactions)")


def main():
    p = argparse.ArgumentParser(description="Universal data-driven documentary soundtrack & SFX mixer")
    p.add_argument("--spec", required=True, help="Path to chapter JSON audio cue spec")
    p.add_argument("--out-dir", required=True, help="Directory to write music & sfx WAVs (and resolve relative reaction paths)")
    args = p.parse_args()
    build_from_spec(pathlib.Path(args.spec), pathlib.Path(args.out_dir))


if __name__ == "__main__":
    main()
