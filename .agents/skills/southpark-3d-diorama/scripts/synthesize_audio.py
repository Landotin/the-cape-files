#!/usr/bin/env python3
"""
Reusable procedural documentary score + stereo-panned vocal reactions + ambient SFX synthesizer
for South Park 3D Diorama episodes. Driven declaratively by an `audio_cues.json` file.
"""
import argparse, json, pathlib
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100


def lowpass(x, c, order=3):
    return sosfilt(butter(order, c / (SR * 0.5), btype="low", output="sos"), x, axis=0)


def bandpass(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR * 0.5), hi / (SR * 0.5)], btype="band", output="sos"), x, axis=0)


def highpass(x, c, order=2):
    return sosfilt(butter(order, c / (SR * 0.5), btype="high", output="sos"), x, axis=0)


def add_reverb(stereo, decay=0.45):
    wet = np.zeros_like(stereo)
    for d, g in [(int(0.037 * SR), 0.34), (int(0.071 * SR), 0.24), (int(0.119 * SR), 0.16)]:
        wet[d:, 0] += stereo[:-d, 0] * g * decay
        wet[d:, 1] += stereo[:-d, 0] * g * decay * 0.35
    for d, g in [(int(0.043 * SR), 0.34), (int(0.083 * SR), 0.24), (int(0.131 * SR), 0.16)]:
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


def warm_pad(freqs, dur, amp=0.14):
    n = int(SR * dur)
    t = np.arange(n) / SR
    l, r = np.zeros(n), np.zeros(n)
    for f in freqs:
        for dt, pan in [(-0.004, 0.22), (0.0, 0.5), (0.004, 0.78)]:
            ff = f * (1.0 + dt)
            w = 0.65 * np.sin(2 * np.pi * ff * t) + 0.25 * np.sin(4 * np.pi * ff * t + 0.3) + 0.10 * np.sin(6 * np.pi * ff * t)
            l += w * (1 - pan)
            r += w * pan
    stereo = np.stack([l, r], axis=1) / max(1, len(freqs) * 3)
    atk, rel = min(int(1.0 * SR), n // 3), min(int(1.4 * SR), n // 3)
    env = np.ones(n)
    env[:atk] = np.linspace(0, 1, atk) ** 1.4
    env[-rel:] = np.linspace(1, 0, rel) ** 1.4
    return lowpass(stereo * env[:, None] * amp, 1350)


def pluck(freq, dur=1.5, amp=0.055, pan=0.5):
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.exp(-t * 3.1) * (1.0 - np.exp(-t * 160.0))
    sig = lowpass((0.74 * np.sin(2 * np.pi * freq * t) + 0.26 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 5)) * env * amp, 2300, 2)
    return np.stack([sig * (1 - pan), sig * pan], axis=1)


def sfx_event(kind, params):
    dur = float(params.get("dur", 0.3))
    amp = float(params.get("amp", 0.2))
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(int(params.get("seed", 7)))
    if kind == "pop":
        f0, f1 = float(params.get("f0", 220)), float(params.get("f1", 620))
        ph = 2 * np.pi * np.cumsum(f0 * ((f1 / f0) ** (t / dur))) / SR
        s = np.sin(ph) * np.exp(-t * 26) * (1 - np.exp(-t * 300)) * amp
        return np.stack([s, s], axis=1)
    if kind == "low_boom":
        f0, f1 = float(params.get("f0", 95)), float(params.get("f1", 38))
        ph = 2 * np.pi * np.cumsum(f0 * ((f1 / f0) ** (t / dur))) / SR
        s = np.sin(ph) * np.exp(-t * 3.8) * (1 - np.exp(-t * 140)) * amp
        return np.stack([s, s], axis=1)
    if kind == "shimmer":
        bf = float(params.get("freq", 587.33))
        env = np.sin(np.pi * t / dur) ** 1.3
        s = np.zeros((n, 2))
        for k, m in enumerate([1.0, 1.5, 2.0, 2.5]):
            w = np.sin(2 * np.pi * bf * m * t + k) * (0.5 ** k)
            s[:, 0] += w * (0.4 + 0.12 * (k % 2))
            s[:, 1] += w * (0.6 - 0.12 * (k % 2))
        return s * env[:, None] * amp
    if kind == "ocean_splash":
        surf = bandpass(rng.standard_normal((n, 2)), 260, 2200) * (np.sin(np.pi * t / dur) ** 0.8)[:, None] * 0.5
        sp_n = min(n, int(0.45 * SR))
        sp_t = np.arange(sp_n) / SR
        surf[:sp_n] += bandpass(rng.standard_normal((sp_n, 2)), 850, 4800) * np.exp(-sp_t * 7.5)[:, None] * 0.75
        return surf * amp
    if kind == "campfire_wind":
        wind = bandpass(rng.standard_normal((n, 2)), 180, 680) * 0.65
        crackle = np.zeros((n, 2))
        for _ in range(max(4, int(dur * 8))):
            pos = int(rng.integers(int(0.05 * SR), max(int(0.06 * SR), n - 450)))
            pl = int(rng.integers(120, 380))
            if pos + pl < n:
                pop = rng.standard_normal(pl) * np.exp(-np.linspace(0, 7, pl))
                crackle[pos:pos + pl, 0] += pop
                crackle[pos:pos + pl, 1] += pop
        return (wind + highpass(crackle, 1100)) * amp
    # default whoosh
    return bandpass(rng.standard_normal((n, 2)), 260, 1600) * (np.sin(np.pi * t / dur) ** 1.6)[:, None] * amp


def load_reaction_wav(path, gain=0.24, pan=0.5):
    sr, data = wavfile.read(str(path))
    sig = data.astype(np.float64) / 32768.0
    if sig.ndim > 1:
        sig = sig.mean(axis=1)
    sig = (sig / (np.max(np.abs(sig)) + 1e-9)) * 0.85 * gain
    fade = min(int(0.025 * SR), len(sig) // 4)
    if fade > 0:
        sig[:fade] *= np.linspace(0, 1, fade)
        sig[-fade:] *= np.linspace(1, 0, fade)
    ang = pan * np.pi * 0.5
    return np.stack([sig * np.cos(ang), sig * np.sin(ang)], axis=1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cues", required=True)
    ap.add_argument("--out-dir", required=True)
    args = ap.parse_args()

    cues = json.loads(pathlib.Path(args.cues).read_text())
    dur = float(cues.get("duration", 12.0))
    n = int(SR * dur)
    out_dir = pathlib.Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    # 1. Music bed
    music = np.zeros((n, 2), dtype=np.float64)
    for ch in cues.get("chords", []):
        mix_at(music, warm_pad(ch["freqs"], ch["dur"], ch.get("amp", 0.14)), ch["at"])
    arp = cues.get("arpeggio")
    if arp:
        notes = arp["notes"]
        step_s = float(arp.get("step", 0.625))
        t_cur = float(arp.get("start", 0.25))
        t_end = float(arp.get("end", dur - 0.5))
        idx = 0
        while t_cur < t_end:
            mix_at(music, pluck(notes[idx % len(notes)], 1.4, arp.get("amp", 0.05), 0.38 if idx % 2 == 0 else 0.62), t_cur)
            t_cur += step_s
            idx += 1
    music = add_reverb(music, 0.52)
    f_in, f_out = min(int(0.6 * SR), n // 4), min(int(1.0 * SR), n // 4)
    music[:f_in] *= np.linspace(0, 1, f_in)[:, None]
    music[-f_out:] *= np.linspace(1, 0, f_out)[:, None]
    rms = np.sqrt(np.mean(music ** 2)) + 1e-9
    music = np.clip(music * ((10 ** (-23.5 / 20.0)) / rms), -0.85, 0.85)
    wavfile.write(str(out_dir / "music.wav"), SR, (music * 32767).astype(np.int16))

    # 2. SFX + stereo-panned vocal reactions
    sfx = np.zeros((n, 2), dtype=np.float64)
    for ev in cues.get("sfx", []):
        mix_at(sfx, sfx_event(ev["type"], ev), ev["at"])
    react_dir = out_dir / "reactions"
    for vr in cues.get("vocalReactions", []):
        rp = react_dir / f"{vr['id']}.wav"
        if rp.exists():
            mix_at(sfx, load_reaction_wav(rp, vr.get("gain", 0.24), vr.get("pan", 0.5)), vr["at"])
    sfx = np.clip(add_reverb(sfx, 0.30), -0.88, 0.88)
    wavfile.write(str(out_dir / "sfx.wav"), SR, (sfx * 32767).astype(np.int16))
    print(f"Synthesized music.wav & sfx.wav ({dur:.2f}s) in {out_dir}")


if __name__ == "__main__":
    main()
