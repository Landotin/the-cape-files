#!/usr/bin/env python3
"""
Procedural cinematic documentary soundtrack & frame-synced SFX synthesizer
for Phase 1 of The Cape Files — Doctor Doom (64.0s, 44.1kHz stereo).
Zero copyrighted audio, zero AI audio downloads; pure DSP synthesis via numpy + scipy.
"""
import pathlib
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
DUR = 64.0
N = int(SR * DUR)
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "episodes/doctor-doom/assets/audio"
OUT_DIR.mkdir(parents=True, exist_ok=True)


def lowpass(x, cutoff, order=3):
    sos = butter(order, cutoff / (SR * 0.5), btype="low", output="sos")
    return sosfilt(sos, x, axis=0)


def bandpass(x, lo, hi, order=3):
    sos = butter(order, [lo / (SR * 0.5), hi / (SR * 0.5)], btype="band", output="sos")
    return sosfilt(sos, x, axis=0)


def highpass(x, cutoff, order=2):
    sos = butter(order, cutoff / (SR * 0.5), btype="high", output="sos")
    return sosfilt(sos, x, axis=0)


def add_reverb(stereo, decay=0.45):
    """Lightweight multi-tap Schroeder-style stereo room reverb."""
    out = stereo.copy()
    taps_l = [(int(0.037 * SR), 0.34), (int(0.071 * SR), 0.24), (int(0.119 * SR), 0.16), (int(0.183 * SR), 0.10)]
    taps_r = [(int(0.043 * SR), 0.34), (int(0.083 * SR), 0.24), (int(0.131 * SR), 0.16), (int(0.197 * SR), 0.10)]
    wet = np.zeros_like(stereo)
    for d, g in taps_l:
        wet[d:, 0] += stereo[:-d, 0] * g * decay
        wet[d:, 1] += stereo[:-d, 0] * g * decay * 0.35
    for d, g in taps_r:
        wet[d:, 1] += stereo[:-d, 1] * g * decay
        wet[d:, 0] += stereo[:-d, 1] * g * decay * 0.35
    wet = lowpass(wet, 3200, order=2)
    return out + wet


def warm_pad_chord(freqs, dur_sec, amp=0.14):
    """Detuned warm string/cello ensemble pad."""
    n = int(SR * dur_sec)
    t = np.arange(n) / SR
    l = np.zeros(n)
    r = np.zeros(n)
    detunes = [-0.004, -0.0015, 0.0, 0.0018, 0.0042]
    pans = [0.22, 0.38, 0.5, 0.62, 0.78]
    for f in freqs:
        for dt, pan in zip(detunes, pans):
            ff = f * (1.0 + dt)
            # Soft bowed string waveform (fundamental + 2nd + 3rd harmonic)
            w = (
                0.62 * np.sin(2 * np.pi * ff * t)
                + 0.26 * np.sin(2 * np.pi * 2 * ff * t + 0.3)
                + 0.12 * np.sin(2 * np.pi * 3 * ff * t + 1.1)
            )
            l += w * (1.0 - pan)
            r += w * pan
    l /= max(1, len(freqs) * len(detunes))
    r /= max(1, len(freqs) * len(detunes))
    stereo = np.stack([l, r], axis=1)
    # Slow breathing envelope
    atk = min(int(1.2 * SR), n // 3)
    rel = min(int(1.6 * SR), n // 3)
    env = np.ones(n)
    env[:atk] = np.linspace(0, 1, atk) ** 1.4
    env[-rel:] = np.linspace(1, 0, rel) ** 1.4
    stereo *= env[:, None] * amp
    return lowpass(stereo, 1350, order=3)


def plucked_note(freq, dur_sec=1.6, amp=0.11, pan=0.5, bright=2400):
    """Expressive harp / nylon / dulcimer-like documentary pluck."""
    n = int(SR * dur_sec)
    t = np.arange(n) / SR
    env = np.exp(-t * 3.1) * (1.0 - np.exp(-t * 160.0))
    sig = (
        0.72 * np.sin(2 * np.pi * freq * t)
        + 0.22 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t * 4.8)
        + 0.09 * np.sin(2 * np.pi * 3 * freq * t) * np.exp(-t * 7.5)
    ) * env * amp
    sig = lowpass(sig, bright, order=2)
    return np.stack([sig * (1.0 - pan), sig * pan], axis=1)


def mix_at(buf, clip, t_sec):
    i0 = int(t_sec * SR)
    if i0 >= len(buf) or i0 + len(clip) <= 0:
        return
    c0 = max(0, -i0)
    b0 = max(0, i0)
    length = min(len(buf) - b0, len(clip) - c0)
    buf[b0 : b0 + length] += clip[c0 : c0 + length]


def compose_music():
    buf = np.zeros((N, 2), dtype=np.float64)

    # Part A (0s - 40.5s): Mythic God-Emperor D-minor ambient documentary bed
    # Note frequencies: D2=73.42, A2=110, Bb2=116.54, C3=130.81, D3=146.83, E3=164.81, F3=174.61, G3=196, A3=220, Bb3=233.08, C4=261.63, D4=293.66, E4=329.63, F4=349.23, A4=440
    chords_a = [
        (0.0, 7.6, [73.42, 146.83, 220.0, 293.66]),        # Dm5 open mythic
        (7.2, 6.2, [116.54, 174.61, 233.08, 293.66]),      # Bbmaj7
        (13.0, 6.8, [98.0, 146.83, 196.0, 293.66]),        # Gm add9
        (19.4, 5.8, [110.0, 164.81, 220.0, 329.63]),       # A5 suspense
        (24.8, 6.2, [73.42, 146.83, 174.61, 220.0]),       # Dm
        (30.4, 5.4, [116.54, 174.61, 220.0, 293.66]),      # Bbmaj7 poignant (scars)
        (35.2, 5.8, [110.0, 146.83, 220.0, 261.63]),       # Am/D resolve into flashback
    ]
    for ts, dur, freqs in chords_a:
        mix_at(buf, warm_pad_chord(freqs, dur, amp=0.145), ts)

    # Subtle rhythmic pulsing harp/piano motif in Part A (gentle documentary momentum)
    arp_notes_a = [293.66, 440.0, 349.23, 329.63, 293.66, 220.0, 261.63, 349.23]
    for step in range(int(40.0 / 0.625)):
        t_note = 0.25 + step * 0.625
        f = arp_notes_a[step % len(arp_notes_a)]
        pan = 0.35 + 0.30 * ((step % 4) / 3.0)
        amp = 0.055 if step % 2 == 0 else 0.038
        mix_at(buf, plucked_note(f, 1.5, amp=amp, pan=pan, bright=2100), t_note)

    # Part B (40.5s - 64.0s): Latveria Origins — poignant Eastern European harmonic minor
    chords_b = [
        (40.2, 8.8, [73.42, 146.83, 174.61, 220.0]),       # Dm winter camp
        (48.6, 5.8, [98.0, 146.83, 196.0, 233.08]),        # Gm castles / tent
        (54.0, 5.4, [110.0, 174.61, 220.0, 277.18]),       # A7b9 (Eastern European minor)
        (58.8, 5.4, [73.42, 146.83, 220.0, 261.63]),       # Dm -> Baron tension
    ]
    for ts, dur, freqs in chords_b:
        mix_at(buf, warm_pad_chord(freqs, dur, amp=0.135), ts)

    # Folk dulcimer/balalaika-like gentle melody in Part B (D harmonic minor: D, E, F, G, A, Bb, C#)
    melody_b = [
        (41.0, 293.66), (41.9, 349.23), (42.8, 440.0), (43.7, 466.16),
        (44.8, 440.0),  (45.7, 349.23), (46.6, 329.63), (47.5, 293.66),
        (49.2, 392.0),  (50.1, 466.16), (51.0, 440.0),  (51.9, 349.23),
        (53.0, 329.63), (54.2, 277.18), (55.1, 329.63), (56.0, 440.0),
        (57.2, 349.23), (58.1, 329.63), (59.2, 293.66), (60.4, 220.0),
        (61.5, 277.18), (62.6, 293.66),
    ]
    for i, (tn, fn) in enumerate(melody_b):
        mix_at(buf, plucked_note(fn, 1.9, amp=0.068, pan=0.42 if i % 2 == 0 else 0.58, bright=2600), tn)

    buf = add_reverb(buf, decay=0.55)
    # Soft fade-in and fade-out
    fade_in = int(0.8 * SR)
    fade_out = int(1.4 * SR)
    buf[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
    buf[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None]

    # Normalize gently to ~-24 dBFS RMS so it sits cleanly under Charon narration without fighting
    rms = np.sqrt(np.mean(buf ** 2)) + 1e-9
    target_rms = 10 ** (-23.5 / 20.0)
    buf = np.clip(buf * (target_rms / rms), -0.85, 0.85)
    return buf


def sfx_pop(dur=0.14, f0=220, f1=620, amp=0.28):
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = f0 * ((f1 / f0) ** (t / dur))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 28.0) * (1.0 - np.exp(-t * 320.0))
    s = np.sin(phase) * env * amp
    return np.stack([s, s], axis=1)


def sfx_whoosh(dur=0.45, lo=220, hi=1400, amp=0.16, seed=1):
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    t = np.arange(n) / SR
    noise = rng.standard_normal((n, 2))
    env = np.sin(np.pi * t / dur) ** 1.6
    filt = bandpass(noise, lo, hi, order=2)
    return filt * env[:, None] * amp


def sfx_low_boom(dur=1.1, f0=95, f1=38, amp=0.24):
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = f0 * ((f1 / f0) ** (t / dur))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 3.8) * (1.0 - np.exp(-t * 140.0))
    s = np.sin(phase) * env * amp
    return np.stack([s, s], axis=1)


def sfx_shimmer(dur=1.4, base_freq=587.33, amp=0.08, seed=2):
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.sin(np.pi * t / dur) ** 1.3
    s = np.zeros((n, 2))
    for k, mult in enumerate([1.0, 1.5, 2.0, 2.5, 3.0]):
        w = np.sin(2 * np.pi * base_freq * mult * t + k * 0.9) * (0.5 ** k)
        s[:, 0] += w * (0.4 + 0.12 * (k % 2))
        s[:, 1] += w * (0.6 - 0.12 * (k % 2))
    return s * env[:, None] * amp


def sfx_campfire_wind(dur=8.5, amp=0.09, seed=11):
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    t = np.arange(n) / SR
    # Soft wintry breeze
    wind_raw = rng.standard_normal((n, 2))
    wind = bandpass(wind_raw, 180, 680, order=2) * (0.65 + 0.35 * np.sin(2 * np.pi * 0.18 * t))[:, None] * amp * 0.75
    # Gentle fire crackles (sparse micro-pops)
    crackle = np.zeros((n, 2))
    for _ in range(int(dur * 9)):
        pos = int(rng.integers(int(0.1 * SR), n - int(0.05 * SR)))
        plen = int(rng.integers(120, 420))
        pop = rng.standard_normal(plen) * np.exp(-np.linspace(0, 7, plen))
        pan = rng.uniform(0.3, 0.7)
        crackle[pos : pos + plen, 0] += pop * (1 - pan) * amp * 1.4
        crackle[pos : pos + plen, 1] += pop * pan * amp * 1.4
    crackle = highpass(crackle, 1100, order=2)
    out = wind + crackle
    fade = int(0.5 * SR)
    out[:fade] *= np.linspace(0, 1, fade)[:, None]
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return out


def load_reaction(name, gain=0.22, pan=0.5):
    p = OUT_DIR / "reactions" / f"{name}.wav"
    if not p.exists():
        print(f"  [WARN] missing reaction {p.name}")
        return np.zeros((10, 2))
    sr, data = wavfile.read(str(p))
    sig = data.astype(np.float64) / 32768.0
    if sig.ndim > 1:
        sig = sig.mean(axis=1)
    # Normalize peak to 0.85 before applying role gain so every reaction is consistent
    pk = np.max(np.abs(sig)) + 1e-9
    sig = (sig / pk) * 0.85 * gain
    # Gentle short edge fades
    fade = min(int(0.025 * SR), len(sig) // 4)
    if fade > 0:
        sig[:fade] *= np.linspace(0, 1, fade)
        sig[-fade:] *= np.linspace(1, 0, fade)
    # Pan left/right smoothly using equal-power law
    ang = pan * np.pi * 0.5
    return np.stack([sig * np.cos(ang), sig * np.sin(ang)], axis=1)


def sfx_savanna_ambience(dur=1.25, amp=0.14, seed=41):
    """Warm breeze + bright savanna bird chirp + distant soft elephant trumpet."""
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    t = np.arange(n) / SR
    breeze = bandpass(rng.standard_normal((n, 2)), 250, 900, order=2) * 0.25
    # Bird chirps
    chirp = np.zeros(n)
    for ts in [0.15, 0.34, 0.72]:
        i0 = int(ts * SR)
        cl = int(0.11 * SR)
        if i0 + cl < n:
            ct = np.arange(cl) / SR
            cf = 2400 + 1100 * np.sin(np.pi * ct / 0.11)
            chirp[i0:i0+cl] += np.sin(2 * np.pi * np.cumsum(cf) / SR) * np.sin(np.pi * ct / 0.11) * 0.45
    # Subtle distant brassy elephant call (saw-filtered pitch glide 380->620->320 Hz)
    et_len = int(0.65 * SR)
    et = np.arange(et_len) / SR
    ef = 360 + 260 * np.sin(np.pi * (et / 0.65) ** 0.75)
    ep = 2 * np.pi * np.cumsum(ef) / SR
    trump = (0.6 * np.sin(ep) + 0.3 * np.sin(2 * ep) + 0.18 * np.sin(3 * ep)) * np.sin(np.pi * et / 0.65) ** 1.4
    trump = bandpass(trump, 350, 1600, order=2) * 0.48
    out = breeze.copy()
    out[:, 0] += chirp * 0.65
    out[:, 1] += chirp * 0.35
    st = int(0.22 * SR)
    out[st:st+et_len, 0] += trump * 0.7
    out[st:st+et_len, 1] += trump * 0.45
    env = np.sin(np.pi * t / dur) ** 0.5
    return out * env[:, None] * amp


def sfx_ocean_splash(dur=1.05, amp=0.18, seed=52):
    """Crisp ocean surf swell + energetic dolphin water splash burst."""
    rng = np.random.default_rng(seed)
    n = int(SR * dur)
    t = np.arange(n) / SR
    surf = bandpass(rng.standard_normal((n, 2)), 260, 2200, order=2) * (np.sin(np.pi * t / dur) ** 0.8)[:, None] * 0.48
    # Sharp splash transient at 0.25s
    sp_n = int(0.45 * SR)
    sp_t = np.arange(sp_n) / SR
    splash = bandpass(rng.standard_normal((sp_n, 2)), 850, 4800, order=2) * np.exp(-sp_t * 7.5)[:, None] * 0.78
    i0 = int(0.20 * SR)
    surf[i0:i0+sp_n] += splash
    return surf * amp


def compose_sfx():
    buf = np.zeros((N, 2), dtype=np.float64)
    # S01: Earth pops in (0.15s) & Throne pops atop Earth with dust poof (0.68s)
    mix_at(buf, sfx_pop(0.16, 180, 520, amp=0.22), 0.15)
    mix_at(buf, sfx_pop(0.18, 140, 440, amp=0.20), 0.68)
    mix_at(buf, sfx_whoosh(0.34, 300, 1500, amp=0.12, seed=3), 0.72)

    # S03: Vitrine reveal subtle glass shimmer
    mix_at(buf, sfx_shimmer(1.1, 659.25, amp=0.055), 4.92)

    # S05: "Doctor Doom" callout low boom + crisp subtle tick
    mix_at(buf, sfx_low_boom(1.0, 88, 36, amp=0.20), 8.42)
    mix_at(buf, sfx_pop(0.10, 320, 740, amp=0.14), 8.46)

    # S06: King's smug royal chuckle while stroking beard!
    mix_at(buf, load_reaction("king_chuckle", gain=0.24, pan=0.50), 11.10)

    # S07: Terrified Latverian townspeople gasping in stereo (left woman + right/left men!)
    mix_at(buf, load_reaction("crowd_gasp_f", gain=0.24, pan=0.25), 13.15)
    mix_at(buf, load_reaction("crowd_gasp_m", gain=0.26, pan=0.72), 13.65)

    # S08/S09/S10: Rich savanna wildlife -> ocean surf & splash -> solar bass swell
    mix_at(buf, sfx_savanna_ambience(1.22, amp=0.22), 16.15)
    mix_at(buf, sfx_ocean_splash(1.02, amp=0.24), 17.32)
    mix_at(buf, sfx_low_boom(1.4, 110, 42, amp=0.22), 18.25)

    # S11: Green magic energy glow
    mix_at(buf, sfx_shimmer(1.6, 523.25, amp=0.075), 19.95)

    # S12: Queen Sue's soft fearful uneasy sigh (panned right where Sue sits!)
    mix_at(buf, load_reaction("sue_sigh", gain=0.22, pan=0.72), 22.75)

    # S13: Holographic Earth hum
    mix_at(buf, sfx_shimmer(2.2, 440.0, amp=0.055), 24.55)

    # S14: Scarred Victor's quiet pained sigh
    mix_at(buf, load_reaction("victor_pain_sigh", gain=0.22, pan=0.50), 30.85)

    # S15: Mask fades back over scarred face (soft metallic resonance)
    mix_at(buf, sfx_low_boom(0.85, 130, 52, amp=0.15), 33.42)

    # S18-S19: Snowy mountain camp campfire + winter breeze (40.5s - 49.0s)
    mix_at(buf, sfx_campfire_wind(8.5, amp=0.095, seed=19), 40.50)
    mix_at(buf, sfx_pop(0.11, 340, 780, amp=0.13), 47.65)

    # S20: Shooting star twinkle over moonlit castle
    mix_at(buf, sfx_shimmer(1.3, 880.0, amp=0.065), 49.55)

    # S21: Tent Interior — Werner's warm proud father laugh (left) + Cynthia's tender giggle (right)!
    mix_at(buf, load_reaction("werner_laugh", gain=0.26, pan=0.28), 52.05)
    mix_at(buf, load_reaction("cynthia_giggle", gain=0.24, pan=0.72), 52.85)

    # S22: Happy traveler child waving & giggling!
    mix_at(buf, load_reaction("child_laugh", gain=0.26, pan=0.48), 54.42)

    # S24: "Latveria" label elastic pop on spinning globe
    mix_at(buf, sfx_pop(0.15, 240, 660, amp=0.20), 58.28)

    # S25: Poor travelers' soft weary disappointed sigh
    mix_at(buf, load_reaction("poor_sigh", gain=0.22, pan=0.38), 59.55)

    # S26: Baron's sly villainous chuckle + "the baron" callout pop & low boom
    mix_at(buf, load_reaction("baron_chuckle", gain=0.26, pan=0.58), 61.80)
    mix_at(buf, sfx_pop(0.11, 280, 640, amp=0.14), 62.78)
    mix_at(buf, sfx_low_boom(1.0, 82, 36, amp=0.17), 62.80)

    buf = add_reverb(buf, decay=0.32)
    return np.clip(buf, -0.88, 0.88)


def write_wav(path, stereo):
    pcm = (np.clip(stereo, -1.0, 1.0) * 32767.0).astype(np.int16)
    wavfile.write(str(path), SR, pcm)
    rms_db = 20 * np.log10(np.sqrt(np.mean(stereo ** 2)) + 1e-9)
    print(f"Wrote {path.name}: {len(stereo)/SR:.2f}s, RMS={rms_db:.1f} dBFS")


if __name__ == "__main__":
    write_wav(OUT_DIR / "music_p1.wav", compose_music())
    write_wav(OUT_DIR / "sfx_p1.wav", compose_sfx())
