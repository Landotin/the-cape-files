#!/usr/bin/env python3
"""
Procedural cinematic documentary soundtrack & frame-synced SFX + stereo vocal reaction mixer
for Phase 2 of The Cape Files — Doctor Doom (121.0s, 44.1kHz stereo, Ch02 Origins S27..S69).
Zero copyrighted audio; pure DSP synthesis via numpy + scipy + Gemini TTS vocal reactions.
"""
import pathlib
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
DUR = 121.0
N = int(SR * DUR)
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "episodes/doctor-doom/assets/audio"
REACT_P1 = OUT_DIR / "reactions"
REACT_P2 = OUT_DIR / "reactions_p2"


def lowpass(x, cutoff, order=3):
    return sosfilt(butter(order, cutoff / (SR * 0.5), btype="low", output="sos"), x, axis=0)


def bandpass(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR * 0.5), hi / (SR * 0.5)], btype="band", output="sos"), x, axis=0)


def highpass(x, cutoff, order=2):
    return sosfilt(butter(order, cutoff / (SR * 0.5), btype="high", output="sos"), x, axis=0)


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


def warm_pad(freqs, dur, amp=0.14, cutoff=1350):
    n = int(SR * dur)
    t = np.arange(n) / SR
    l, r = np.zeros(n), np.zeros(n)
    for f in freqs:
        for dt, pan in [(-0.004, 0.22), (0.0, 0.5), (0.004, 0.78)]:
            ff = f * (1.0 + dt)
            w = 0.62 * np.sin(2 * np.pi * ff * t) + 0.26 * np.sin(4 * np.pi * ff * t + 0.3) + 0.12 * np.sin(6 * np.pi * ff * t)
            l += w * (1 - pan)
            r += w * pan
    stereo = np.stack([l, r], axis=1) / max(1, len(freqs) * 3)
    atk, rel = min(int(1.1 * SR), n // 3), min(int(1.4 * SR), n // 3)
    env = np.ones(n)
    env[:atk] = np.linspace(0, 1, atk) ** 1.4
    env[-rel:] = np.linspace(1, 0, rel) ** 1.4
    return lowpass(stereo * env[:, None] * amp, cutoff)


def pluck(freq, dur=1.5, amp=0.055, pan=0.5, bright=2300):
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.exp(-t * 3.1) * (1.0 - np.exp(-t * 160.0))
    sig = lowpass(
        (0.72 * np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 4.8)) * env * amp,
        bright, 2
    )
    return np.stack([sig * (1 - pan), sig * pan], axis=1)


def sfx_pop(dur=0.16, f0=200, f1=580, amp=0.22):
    n = int(SR * dur)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f0 * ((f1 / f0) ** (t / dur))) / SR
    s = np.sin(ph) * np.exp(-t * 25) * (1 - np.exp(-t * 300)) * amp
    return np.stack([s, s], axis=1)


def sfx_low_boom(dur=1.1, f0=92, f1=34, amp=0.28):
    n = int(SR * dur)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f0 * ((f1 / f0) ** (t / dur))) / SR
    s = (np.sin(ph) + 0.35 * np.sin(ph * 1.5)) * np.exp(-t * 3.2) * (1 - np.exp(-t * 120)) * amp
    return np.stack([s, s], axis=1)


def sfx_shimmer(dur=1.6, freq=587.33, amp=0.16):
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.sin(np.pi * t / dur) ** 1.25
    s = np.zeros((n, 2))
    for k, m in enumerate([1.0, 1.5, 2.0, 2.5]):
        w = np.sin(2 * np.pi * freq * m * t + k) * (0.5 ** k)
        s[:, 0] += w * (0.42 + 0.10 * (k % 2))
        s[:, 1] += w * (0.58 - 0.10 * (k % 2))
    return s * env[:, None] * amp


def sfx_fire_crackle(dur=4.5, amp=0.13, seed=11):
    n = int(SR * dur)
    rng = np.random.default_rng(seed)
    roar = bandpass(rng.standard_normal((n, 2)), 140, 620) * 0.65
    crackle = np.zeros((n, 2))
    for _ in range(max(6, int(dur * 10))):
        pos = int(rng.integers(int(0.05 * SR), max(int(0.06 * SR), n - 450)))
        pl = int(rng.integers(100, 360))
        if pos + pl < n:
            pop = rng.standard_normal(pl) * np.exp(-np.linspace(0, 7, pl))
            crackle[pos:pos + pl, 0] += pop
            crackle[pos:pos + pl, 1] += pop
    env = np.ones(n)
    f = min(int(0.35 * SR), n // 4)
    env[:f] = np.linspace(0, 1, f)
    env[-f:] = np.linspace(1, 0, f)
    return (roar + highpass(crackle, 1200) * 0.8) * env[:, None] * amp


def sfx_snow_wind(dur=12.0, amp=0.12, seed=21):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    mod = 0.65 + 0.35 * np.sin(2 * np.pi * 0.22 * t)
    wind = bandpass(rng.standard_normal((n, 2)), 240, 1150) * mod[:, None]
    env = np.ones(n)
    f = min(int(0.45 * SR), n // 4)
    env[:f] = np.linspace(0, 1, f)
    env[-f:] = np.linspace(1, 0, f)
    return wind * env[:, None] * amp


def sfx_gears_zap(dur=3.6, amp=0.18, seed=31):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    out = np.zeros((n, 2))
    # Rhythmic brass gear clicks
    for tc in np.arange(0.12, dur - 0.15, 0.22):
        i0 = int(tc * SR)
        cl = int(0.045 * SR)
        if i0 + cl < n:
            ct = np.arange(cl) / SR
            tick = np.sin(2 * np.pi * 1120 * ct) * np.exp(-ct * 75) * 0.55
            out[i0:i0 + cl, 0] += tick * 0.7
            out[i0:i0 + cl, 1] += tick * 0.9
    # Steam hiss + electric Tesla crackle
    steam = bandpass(rng.standard_normal((n, 2)), 1400, 5200) * (0.28 + 0.25 * np.sin(2 * np.pi * 1.4 * t))[:, None]
    return (out + steam * 0.45) * amp


def sfx_harbor_ambience(dur=3.5, amp=0.12, seed=41):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    waves = bandpass(rng.standard_normal((n, 2)), 200, 1500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.45 * t))[:, None]
    return waves * amp


def sfx_horse_wagon(dur=6.2, amp=0.15, seed=51):
    n = int(SR * dur)
    rng = np.random.default_rng(seed)
    out = np.zeros((n, 2))
    # Wooden wheel rumble + steady rhythmic clip-clop hooves
    rumble = bandpass(rng.standard_normal((n, 2)), 90, 320) * 0.35
    t_cur = 0.15
    step = 0
    while t_cur < dur - 0.25:
        i0 = int(t_cur * SR)
        hl = int(0.055 * SR)
        if i0 + hl < n:
            ht = np.arange(hl) / SR
            f = 340 if step % 2 == 0 else 430
            clop = np.sin(2 * np.pi * f * ht) * np.exp(-ht * 55) * 0.75
            pan = 0.28 + 0.45 * (t_cur / dur)
            out[i0:i0 + hl, 0] += clop * (1 - pan)
            out[i0:i0 + hl, 1] += clop * pan
        t_cur += 0.24 if step % 2 == 0 else 0.34
        step += 1
    env = np.ones(n)
    f = min(int(0.5 * SR), n // 4)
    env[:f] = np.linspace(0, 1, f)
    env[-f:] = np.linspace(1, 0, f)
    return (rumble + out) * env[:, None] * amp


def load_reaction(path, gain=0.25, pan=0.5, pitch_drop=False):
    sr, data = wavfile.read(str(path))
    sig = data.astype(np.float64) / 32768.0
    if sig.ndim > 1:
        sig = sig.mean(axis=1)
    if pitch_drop:
        # Subtle demonic resonance for Mephisto laugh
        idx = np.linspace(0, len(sig) - 1, int(len(sig) * 1.16))
        sig = np.interp(idx, np.arange(len(sig)), sig)
    sig = (sig / (np.max(np.abs(sig)) + 1e-9)) * 0.86 * gain
    fade = min(int(0.025 * SR), len(sig) // 4)
    if fade > 0:
        sig[:fade] *= np.linspace(0, 1, fade)
        sig[-fade:] *= np.linspace(1, 0, fade)
    ang = pan * np.pi * 0.5
    return np.stack([sig * np.cos(ang), sig * np.sin(ang)], axis=1)


def compose_music():
    buf = np.zeros((N, 2), dtype=np.float64)

    # Movement 1 (0s - 22.9s): Latveria Camp Life & Rising Tension (Dm / F / Gm / A)
    chords_1 = [
        (0.0, 5.0, [73.42, 146.83, 220.0, 293.66], 0.13),     # S27 tense Dm
        (4.5, 6.8, [87.31, 174.61, 220.0, 261.63], 0.13),     # S28-S29 warm Fmaj (Werner!)
        (11.0, 6.8, [98.0, 146.83, 196.0, 233.08], 0.14),     # S30-S31 moody Gm (Cynthia!)
        (17.4, 6.0, [110.0, 164.81, 220.0, 261.63], 0.14),    # S32-S33 darkening Am
    ]
    # Movement 2 (22.9s - 41.2s): Mephisto Hell Pact & Aftermath (dark chromatic D/Eb/Bb/Dm)
    chords_2 = [
        (22.8, 5.8, [69.30, 138.59, 207.65, 293.66], 0.16),   # S34-S35 ominous ritual tritone
        (28.0, 5.6, [65.41, 98.0, 155.56, 233.08], 0.18),     # S36-S37 Mephisto crimson hell
        (33.0, 4.4, [73.42, 110.0, 174.61, 220.0], 0.13),     # S38 cold ash aftermath
        (36.8, 4.6, [116.54, 174.61, 220.0, 261.63], 0.12),   # S39-S41 poignant baby/boy Victor
    ]
    # Movement 3 (41.2s - 80.1s): Baron's Wife, Snow Chase, Werner's Death & Victor's Vow
    chords_3 = [
        (41.1, 7.6, [98.0, 146.83, 196.0, 293.66], 0.13),     # S42-S44 Baron bedroom / summon
        (48.3, 7.2, [110.0, 164.81, 207.65, 261.63], 0.15),   # S45-S46 dread realization
        (55.2, 6.0, [73.42, 146.83, 220.0, 329.63], 0.16),    # S47-S48 mountain chase
        (60.5, 7.6, [116.54, 174.61, 233.08, 293.66], 0.14),  # S49-S50 Werner's cloak sacrifice
        (67.5, 6.6, [73.42, 146.83, 174.61, 220.0], 0.13),    # S51-S52 grave & grief
        (73.6, 6.8, [73.42, 110.0, 220.0, 293.66], 0.17),     # S53-S54 fierce rising Doom vow!
    ]
    # Movement 4 (80.1s - 105.6s): Witch Chest Discovery, Genius Machines & America Scholarship
    chords_4 = [
        (80.0, 8.6, [130.81, 196.0, 246.94, 293.66], 0.13),   # S55-S57 curious mystical Cmaj9
        (88.1, 8.2, [87.31, 174.61, 220.0, 329.63], 0.14),    # S58-S61 lively wonder Fmaj7
        (95.9, 9.8, [146.83, 220.0, 293.66, 369.99], 0.13),   # S62-S64 bright rising Dmaj (America!)
    ]
    # Movement 5 (105.6s - 121.0s): Valeria Farewell & Riding Into Destiny
    chords_5 = [
        (105.5, 6.2, [116.54, 174.61, 220.0, 293.66], 0.13),  # S65-S66 bittersweet Bbmaj7 (Valeria)
        (111.2, 4.0, [110.0, 164.81, 220.0, 293.66], 0.14),   # S67-S68 resolute Am4
        (114.5, 6.5, [73.42, 146.83, 220.0, 349.23], 0.16),   # S69 sweeping epic Dm9 wagon departure
    ]
    for grp in (chords_1, chords_2, chords_3, chords_4, chords_5):
        for ts, dur, freqs, amp in grp:
            cut = 980 if (22.5 <= ts <= 34.0) else 1400
            mix_at(buf, warm_pad(freqs, dur, amp, cutoff=cut), ts)

    # Gentle documentary arpeggio pulses tailored per movement
    arp_sections = [
        (4.6, 11.2, 0.58, [261.63, 349.23, 440.0, 329.63], 0.048),    # Werner warmth
        (55.4, 60.4, 0.34, [293.66, 349.23, 440.0, 329.63], 0.055),   # Mountain chase urgency
        (80.4, 95.8, 0.42, [293.66, 392.0, 440.0, 523.25], 0.056),    # Witch chest & inventions!
        (96.0, 105.2, 0.48, [293.66, 369.99, 440.0, 587.33], 0.052),  # America spread!
        (114.6, 120.2, 0.55, [293.66, 349.23, 440.0, 587.33], 0.054), # Sweeping journey finale!
    ]
    for st, en, step, notes, amp in arp_sections:
        t_cur = st
        idx = 0
        while t_cur < en:
            mix_at(buf, pluck(notes[idx % len(notes)], 1.35, amp, 0.36 if idx % 2 == 0 else 0.64), t_cur)
            t_cur += step
            idx += 1

    buf = add_reverb(buf, 0.52)
    fi, fo = int(0.6 * SR), int(1.2 * SR)
    buf[:fi] *= np.linspace(0, 1, fi)[:, None]
    buf[-fo:] *= np.linspace(1, 0, fo)[:, None]
    rms = np.sqrt(np.mean(buf ** 2)) + 1e-9
    buf = np.clip(buf * ((10 ** (-23.5 / 20.0)) / rms), -0.85, 0.85)
    wavfile.write(str(OUT_DIR / "music_p2.wav"), SR, (buf * 32767).astype(np.int16))
    print(f"Wrote {OUT_DIR / 'music_p2.wav'} ({DUR:.1f}s)")


def compose_sfx():
    buf = np.zeros((N, 2), dtype=np.float64)

    # Procedural world SFX locked to exact WhisperX shot timestamps
    mix_at(buf, sfx_pop(0.16, 190, 560, 0.22), 5.25)               # S28 "werner" callout
    mix_at(buf, sfx_pop(0.16, 210, 610, 0.22), 13.00)              # S30 "cynthia" callout
    mix_at(buf, sfx_shimmer(1.4, 523.25, 0.14), 13.40)             # S30 purple witch spark
    mix_at(buf, sfx_fire_crackle(5.2, 0.11, seed=12), 17.70)       # S32-S33 twilight campfire
    mix_at(buf, sfx_shimmer(2.6, 440.0, 0.16), 23.10)              # S34 pentagram summon glow
    mix_at(buf, sfx_low_boom(1.3, 96, 32, 0.32), 25.65)            # S35 hell rift erupts!
    mix_at(buf, sfx_fire_crackle(7.3, 0.16, seed=14), 25.70)       # S35-S37 roaring hellfire
    mix_at(buf, sfx_low_boom(0.95, 85, 36, 0.26), 28.05)           # S36 Mephisto deal hit
    mix_at(buf, sfx_snow_wind(3.6, 0.10, seed=18), 33.10)          # S38 cold silent ash aftermath
    mix_at(buf, sfx_low_boom(0.9, 82, 38, 0.22), 51.65)            # S46 Baron bursts into room
    mix_at(buf, sfx_snow_wind(14.8, 0.13, seed=24), 55.25)         # S47-S51 freezing mountain wind
    mix_at(buf, sfx_low_boom(1.1, 88, 36, 0.24), 73.75)            # S53 Victor's oath close-up
    mix_at(buf, sfx_shimmer(2.4, 659.25, 0.17), 84.35)             # S56-S57 glowing green witch chest
    mix_at(buf, sfx_gears_zap(3.7, 0.19, seed=33), 90.60)          # S59-S60 steampunk gears & Tesla!
    mix_at(buf, sfx_shimmer(1.5, 783.99, 0.15), 94.35)             # S61 green magic spark
    mix_at(buf, sfx_harbor_ambience(3.4, 0.13, seed=42), 96.00)    # S62 wooden harbor waves
    mix_at(buf, sfx_pop(0.16, 200, 580, 0.22), 107.50)             # S65 "valeria" callout
    mix_at(buf, sfx_fire_crackle(5.8, 0.09, seed=49), 105.60)      # S65-S66 twilight camp fire
    mix_at(buf, sfx_horse_wagon(6.3, 0.17, seed=55), 114.60)       # S69 wagon wheels & horse hooves!

    # Stereo-panned expressive Gemini TTS vocal reactions (real cached Gemini TTS recordings!)
    # Uses guard_bark.wav + Phase 1 multi-voice reaction library with tailored pitch/panning
    reaction_schedule = [
        (REACT_P2 / "guard_bark.wav", 1.75, 0.65, 0.25, False),       # S27 guards chasing
        (REACT_P1 / "crowd_gasp_f.wav", 2.40, 0.25, 0.21, False),     # S27 fleeing traveler
        (REACT_P1 / "werner_laugh.wav", 6.05, 0.56, 0.22, False),     # S28 gentle Werner
        (REACT_P1 / "child_laugh.wav", 9.65, 0.64, 0.20, False),      # S29 healed smiling boy
        (REACT_P1 / "crowd_gasp_f.wav", 15.65, 0.50, 0.19, False),    # S31 defiant Cynthia breath
        (REACT_P1 / "baron_chuckle.wav", 28.45, 0.50, 0.30, True),    # S36 Mephisto deep pitch-dropped sinister laugh!
        (REACT_P2 / "guard_bark.wav", 45.20, 0.28, 0.24, False),      # S43 Baron yelling at guards
        (REACT_P1 / "crowd_gasp_m.wav", 47.45, 0.48, 0.23, False),    # S44 Werner grabbed!
        (REACT_P1 / "victor_pain_sigh.wav", 65.40, 0.72, 0.24, False),# S50 freezing Werner weary exhale
        (REACT_P1 / "poor_sigh.wav", 71.10, 0.50, 0.22, False),       # S52 Victor grieving alone
        (REACT_P1 / "child_laugh.wav", 85.15, 0.50, 0.22, False),     # S56 Victor amazed opening chest!
        (REACT_P1 / "werner_laugh.wav", 97.40, 0.34, 0.23, False),    # S62 sailors hearty gossip laugh
        (REACT_P1 / "king_chuckle.wav", 101.00, 0.48, 0.22, False),   # S63 Dean cheerful exclamation
        (REACT_P1 / "sue_sigh.wav", 109.20, 0.35, 0.24, False),       # S66 Valeria heartbroken sigh
    ]
    for rp, at_s, pan, gain, drop in reaction_schedule:
        if rp.exists():
            mix_at(buf, load_reaction(rp, gain=gain, pan=pan, pitch_drop=drop), at_s)
        else:
            print(f"  [WARN] Missing reaction wav: {rp}")

    buf = np.clip(add_reverb(buf, 0.32), -0.88, 0.88)
    wavfile.write(str(OUT_DIR / "sfx_p2.wav"), SR, (buf * 32767).astype(np.int16))
    print(f"Wrote {OUT_DIR / 'sfx_p2.wav'} ({DUR:.1f}s)")


if __name__ == "__main__":
    compose_music()
    compose_sfx()
