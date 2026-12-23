#!/usr/bin/env python3
"""
Procedural cinematic documentary soundtrack & frame-synced SFX + stereo vocal reaction mixer
for Phase 4 of The Cape Files — Doctor Doom (159.0s, 44.1kHz stereo, Ch04 Tibet & King S118..S159).
Zero copyrighted audio; pure DSP synthesis + bespoke Phase 4 multi-voice Gemini TTS reactions.
"""
import pathlib
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
DUR = 159.0
N = int(SR * DUR)
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "episodes/doctor-doom/assets/audio"
REACT_P1 = OUT_DIR / "reactions"
REACT_P2 = OUT_DIR / "reactions_p2"
REACT_P3 = OUT_DIR / "reactions_p3"
REACT_P4 = OUT_DIR / "reactions_p4"


def lowpass(x, cutoff, order=3):
    return sosfilt(butter(order, cutoff / (SR * 0.5), btype="low", output="sos"), x, axis=0)


def bandpass(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo / (SR * 0.5), hi / (SR * 0.5)], btype="band", output="sos"), x, axis=0)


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
    atk, rel = min(int(0.85 * SR), n // 3), min(int(1.0 * SR), n // 3)
    env = np.ones(n)
    env[:atk] = np.linspace(0, 1, atk) ** 1.4
    env[-rel:] = np.linspace(1, 0, rel) ** 1.4
    return lowpass(stereo * env[:, None] * amp, cutoff)


def pluck(freq, dur=1.35, amp=0.055, pan=0.5, bright=2300):
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.exp(-t * 3.1) * (1.0 - np.exp(-t * 160.0))
    sig = lowpass(
        (0.72 * np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(4 * np.pi * freq * t) * np.exp(-t * 4.8)) * env * amp,
        bright, 2
    )
    return np.stack([sig * (1 - pan), sig * pan], axis=1)


def sfx_snow_wind(dur=5.0, amp=0.15, seed=81):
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


def sfx_gong_chime(dur=3.8, freq=146.83, amp=0.22):
    n = int(SR * dur)
    t = np.arange(n) / SR
    sig = (
        0.55 * np.sin(2 * np.pi * freq * t) * np.exp(-t * 0.95)
        + 0.30 * np.sin(2 * np.pi * freq * 2.02 * t) * np.exp(-t * 1.4)
        + 0.16 * np.sin(2 * np.pi * freq * 3.48 * t) * np.exp(-t * 2.2)
    ) * (1 - np.exp(-t * 140)) * amp
    return np.stack([sig * 0.88, sig * 0.92], axis=1)


def sfx_anvil_hammer(amp=0.28, pitch=980.0):
    n = int(SR * 1.1)
    t = np.arange(n) / SR
    clang = (
        0.52 * np.sin(2 * np.pi * pitch * t) * np.exp(-t * 4.5)
        + 0.35 * np.sin(2 * np.pi * pitch * 1.73 * t) * np.exp(-t * 7.2)
        + 0.22 * np.sin(2 * np.pi * pitch * 2.86 * t) * np.exp(-t * 11.0)
        + 0.30 * np.sin(2 * np.pi * 165 * t) * np.exp(-t * 26.0)
    ) * (1 - np.exp(-t * 600)) * amp
    return np.stack([clang * 0.84, clang * 0.94], axis=1)


def sfx_metal_sear_sizzle(dur=2.4, amp=0.34, seed=82):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    ph = 2 * np.pi * np.cumsum(135 * np.exp(-t * 2.4) + 34) / SR
    punch = np.sin(ph) * np.exp(-t * 2.2) * (1 - np.exp(-t * 320))
    steam = bandpass(rng.standard_normal((n, 2)), 1800, 6200) * (np.exp(-t * 1.35) * (1 - np.exp(-t * 40)))[:, None]
    low = np.stack([punch, punch], axis=1) * 0.72
    return (low + steam * 0.85) * amp


def sfx_low_boom(dur=1.4, f0=86, f1=30, amp=0.32):
    n = int(SR * dur)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR
    sig = np.sin(ph) * np.exp(-t * 2.4) * (1 - np.exp(-t * 200)) * amp
    return np.stack([sig, sig], axis=1)


def sfx_magic_blast(dur=1.4, amp=0.30, seed=83):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    sw = np.sin(2 * np.pi * np.cumsum(np.linspace(220, 740, n)) / SR) * np.exp(-t * 3.1) * 0.65
    sparkle = bandpass(rng.standard_normal((n, 2)), 1400, 5200) * np.exp(-t * 2.8)[:, None] * 0.55
    return (np.stack([sw, sw], axis=1) + sparkle) * amp


def sfx_pop(dur=0.16, f0=210, f1=640, amp=0.23):
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = np.linspace(f0, f1, n)
    sig = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.sin(np.pi * t / dur) ** 1.2 * amp
    return np.stack([sig, sig], axis=1)


def sfx_crowd_bells_festive(dur=4.5, amp=0.18):
    n = int(SR * dur)
    out = np.zeros((n, 2))
    freqs = [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 880.0, 1046.5]
    for i, f in enumerate(freqs):
        t0 = i * 0.52
        mix_at(out, pluck(f, 1.1, amp * 0.55, pan=0.25 + (i % 4) * 0.16, bright=3400), t0)
    return out


def sfx_servo_factory(dur=4.2, amp=0.16, seed=84):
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


def sfx_electric_zap(dur=0.95, amp=0.28, seed=85):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    buzz = bandpass(rng.standard_normal((n, 2)), 1200, 5600) * (np.exp(-t * 3.8) * (0.4 + 0.6 * (np.sin(2 * np.pi * 18 * t) > 0)))[:, None]
    chirp = np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t * 6) + 120) / SR) * np.exp(-t * 5.0) * 0.45
    return (buzz + np.stack([chirp, chirp], axis=1)) * amp


def sfx_paper_snap(dur=0.24, amp=0.22, seed=86):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    crisp = bandpass(rng.standard_normal((n, 2)), 1100, 4800) * np.exp(-t * 22.0)[:, None]
    return crisp * amp


def load_reaction(path, gain=0.30, pan=0.5, pitch_drop=False, echo=False):
    sr, data = wavfile.read(str(path))
    sig = data.astype(np.float64) / 32768.0
    if sig.ndim > 1:
        sig = sig.mean(axis=1)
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


def compose_music():
    buf = np.zeros((N, 2), dtype=np.float64)

    # Movement 1 (0s - 31.8s): Lonely Exile -> Himalayan Snows -> Tibetan Temple Mystery
    chords_1 = [
        (0.0, 10.6, [82.41, 123.47, 164.81, 246.94], 0.13),     # S118-S121 Em wandering & blizzard collapse
        (10.6, 12.0, [98.0, 146.83, 196.0, 293.66], 0.14),     # S122-S124 Gsus2 mystic monastery courtyard
        (22.5, 9.3, [110.0, 164.81, 220.0, 277.18], 0.15),     # S125-S126 mastery & "calling him Master"
    ]
    # Movement 2 (31.8s - 60.0s): Command & Blazing Forge Tension -> White-Hot Scar Sear
    chords_2 = [
        (31.7, 11.6, [73.42, 110.0, 174.61, 220.0], 0.15),     # S127-S129 Dm anvil forging drive
        (43.2, 7.5, [77.78, 116.54, 155.56, 233.08], 0.16),    # S130-S131 urgent warning ("wait to cool")
        (50.5, 9.5, [65.41, 98.0, 155.56, 207.65], 0.18),      # S132-S133 white-hot mask sear shock!
    ]
    # Movement 3 (60.0s - 86.8s): Doctor Doom Rebirth -> Comic Surname / Never A Doctor Beat (deadpan drop at 75.3-81.9s)
    chords_3 = [
        (59.9, 12.6, [65.41, 98.0, 146.83, 220.0], 0.19),      # S134-S136 Doctor Doom grand mythic brass
        (72.3, 3.1, [73.42, 110.0, 174.61, 220.0], 0.14),      # S137 Werner grave surname realization
        (75.3, 6.6, [130.81, 196.0, 246.94, 293.66], 0.10),    # S138 light comedic Dean joke (drops out before S139!)
        (83.2, 3.6, [98.0, 146.83, 174.61, 261.63], 0.12),     # S139 sneaky tiptoe return
    ]
    # Movement 4 (86.8s - 122.3s): Return Home -> Overthrow Baron -> Glorious Doomstadt & Doomsday!
    chords_4 = [
        (86.7, 11.0, [73.42, 110.0, 155.56, 220.0], 0.17),     # S140-S142 castle march & blasting tyrants
        (97.6, 5.7, [87.31, 130.81, 196.0, 261.63], 0.18),     # S143-S144 coronation triumph!
        (103.2, 6.0, [130.81, 196.0, 261.63, 329.63], 0.14),   # S145-S146 warm bread & peaceful sunlit streets
        (109.1, 4.5, [98.0, 146.83, 196.0, 261.63], 0.14),     # S147 obedience decree
        (113.5, 8.8, [130.81, 196.0, 246.94, 329.63], 0.15),   # S148-S149 upbeat Doomstadt & Doomsday festival!
    ]
    # Movement 5 (122.3s - 159.0s): Doombot Army -> Decoy Defeats -> Contemplative Silence -> America News Cliffhanger
    chords_5 = [
        (122.2, 14.0, [82.41, 123.47, 196.0, 246.94], 0.15),   # S150-S153 factory clockwork Doombot groove
        (136.1, 11.7, [110.0, 164.81, 220.0, 293.66], 0.12),   # S154-S156 cheeky deadpan decoy gag
        (147.8, 7.8, [73.42, 110.0, 174.61, 220.0], 0.14),     # S157-S158 brooding solitary throne ("enough")
        (155.6, 3.4, [65.41, 98.0, 155.56, 233.08], 0.19),     # S159 dramatic America news cliffhanger swell!
    ]
    for grp in (chords_1, chords_2, chords_3, chords_4, chords_5):
        for ts, dur, freqs, amp in grp:
            cut = 1040 if (50.0 <= ts <= 72.0 or ts >= 155.0) else 1480
            mix_at(buf, warm_pad(freqs, dur, amp, cutoff=cut), ts)

    arp_sections = [
        (11.0, 31.5, 0.55, [293.66, 329.63, 440.0, 587.33], 0.048),   # Pentatonic Tibetan chime pulse
        (32.0, 50.2, 0.36, [220.0, 261.63, 293.66, 349.23], 0.052),   # Forge rhythm ticks
        (87.0, 97.4, 0.34, [220.0, 261.63, 329.63, 440.0], 0.054),    # Latverian march ostinato
        (113.8, 122.0, 0.38, [329.63, 392.0, 523.25, 659.25], 0.050), # Festive Doomstadt lute
        (122.5, 136.0, 0.32, [246.94, 293.66, 369.99, 493.88], 0.054),# Crisp robotic Doombot clockwork
    ]
    for st, en, step, notes, amp in arp_sections:
        t_cur = st
        idx = 0
        while t_cur < en:
            mix_at(buf, pluck(notes[idx % len(notes)], 1.25, amp, 0.36 if idx % 2 == 0 else 0.64), t_cur)
            t_cur += step
            idx += 1

    buf = add_reverb(buf, 0.52)
    fi, fo = int(0.5 * SR), int(1.0 * SR)
    buf[:fi] *= np.linspace(0, 1, fi)[:, None]
    buf[-fo:] *= np.linspace(1, 0, fo)[:, None]
    rms = np.sqrt(np.mean(buf ** 2)) + 1e-9
    buf = np.clip(buf * ((10 ** (-23.5 / 20.0)) / rms), -0.85, 0.85)
    wavfile.write(str(OUT_DIR / "music_p4.wav"), SR, (buf * 32767).astype(np.int16))
    print(f"Wrote {OUT_DIR / 'music_p4.wav'} ({DUR:.1f}s)")


def compose_sfx():
    buf = np.zeros((N, 2), dtype=np.float64)

    # Procedural SFX timed cleanly to WhisperX clauses in narration_p4.json (159.0s)
    mix_at(buf, sfx_snow_wind(5.4, 0.16, seed=81), 5.00)            # S120-S121 howling Himalayan peaks wind
    mix_at(buf, sfx_low_boom(0.65, 92, 34, 0.24), 8.65)             # S121 snow collapse soft thud
    mix_at(buf, sfx_gong_chime(3.6, 146.83, 0.22), 10.90)           # S122 temple monastery discovery gong!
    mix_at(buf, sfx_gong_chime(2.8, 196.0, 0.16), 24.10)            # S125 surpassing masters mystic resonance
    mix_at(buf, sfx_anvil_hammer(0.28, 1046.5), 34.70)              # S128 forge hammer strike 1
    mix_at(buf, sfx_anvil_hammer(0.26, 980.0), 36.10)               # S128 forge hammer strike 2
    mix_at(buf, sfx_anvil_hammer(0.30, 1120.0), 39.20)              # S129 forging iron mask strike 3
    mix_at(buf, sfx_anvil_hammer(0.26, 1020.0), 40.65)              # S129 forging iron mask strike 4
    mix_at(buf, sfx_metal_sear_sizzle(2.6, 0.36, seed=82), 51.85)   # S132 pressing white-hot steel onto face!
    mix_at(buf, sfx_low_boom(1.4, 84, 30, 0.32), 60.20)             # S134 "Victor von Doom died" deep toll
    mix_at(buf, sfx_pop(0.18, 200, 620, 0.24), 69.05)               # S136 "Doctor Doom" callout pop!
    mix_at(buf, sfx_snow_wind(2.8, 0.12, seed=83), 72.40)           # S137 graveyard snow breeze
    mix_at(buf, sfx_magic_blast(1.3, 0.30, seed=84), 96.05)         # S142 emerald throne takeover blast!
    mix_at(buf, sfx_pop(0.20, 320, 880, 0.22), 98.90)               # S143 golden crown snaps onto hood!
    mix_at(buf, sfx_pop(0.18, 220, 660, 0.22), 114.65)              # S148 banner switches Hassenstadt -> Doomstadt!
    mix_at(buf, sfx_crowd_bells_festive(4.8, 0.20), 117.00)         # S149 cheerful Doomsday plaza chimes!
    mix_at(buf, sfx_servo_factory(6.8, 0.16, seed=85), 122.40)      # S150-S151 Doombot factory clockwork + servos
    mix_at(buf, sfx_electric_zap(1.1, 0.28, seed=86), 136.45)       # S154 damaged Doombot short-circuit zap!
    mix_at(buf, sfx_electric_zap(0.85, 0.20, seed=87), 144.20)      # S156 wrecked robot heap sparking
    mix_at(buf, sfx_paper_snap(0.28, 0.24, seed=88), 155.35)        # S159 angry USA newspaper snap!
    mix_at(buf, sfx_low_boom(1.3, 82, 28, 0.32), 156.45)            # S159 final cliffhanger sting

    # 22 expressive stereo-panned character vocal reactions synced to 159.0s timeline!
    reaction_schedule = [
        (REACT_P1 / "poor_sigh.wav", 3.10, 0.28, 0.24, False, False),             # S119 helpless town villager sigh
        (REACT_P4 / "victor_snow_gasp.wav", 8.40, 0.50, 0.34, False, False),      # S121 freezing collapse gasp in snow!
        (REACT_P4 / "monk_discovery_ooh.wav", 11.40, 0.30, 0.30, False, False),   # S122 astonished monk spotting Victor
        (REACT_P4 / "monk_chant_hum.wav", 15.20, 0.36, 0.26, False, True),        # S123 warm meditative chant in temple study
        (REACT_P4 / "monk_discovery_ooh.wav", 24.40, 0.72, 0.30, False, False),   # S125 monks shocked by emerald magic!
        (REACT_P4 / "monk_bow_master.wav", 28.90, 0.40, 0.32, False, False),      # S126 bowing calling him "Master..."
        (REACT_P4 / "monk_wait_warning.wav", 45.80, 0.32, 0.34, False, False),    # S130 urgent warning ("wait to cool")!
        (REACT_P3 / "victor_scoff.wav", 48.90, 0.68, 0.32, False, False),         # S131 defiant Victor refusing to wait
        (REACT_P4 / "victor_mask_sear_scream.wav", 52.00, 0.50, 0.36, False, False), # S132 searing iron mask pain roar!
        (REACT_P1 / "crowd_gasp_m.wav", 56.10, 0.72, 0.28, False, False),         # S133 horrified monks gasping
        (REACT_P3 / "dean_angry_bark.wav", 78.60, 0.40, 0.32, False, False),      # S138 furious university dean cutscene!
        (REACT_P4 / "monk_awkward_cough.wav", 82.80, 0.26, 0.30, False, False),   # S139 nervous monk whisper hush!
        (REACT_P1 / "crowd_gasp_f.wav", 91.20, 0.28, 0.28, False, False),         # S141 frightened town villagers
        (REACT_P2 / "guard_bark.wav", 92.90, 0.68, 0.28, False, False),           # S141 tyrannical guard bark
        (REACT_P4 / "baron_ousted_yell.wav", 96.25, 0.64, 0.34, False, False),    # S142 terrified Baron blasted off throne!
        (REACT_P4 / "crowd_cheer_doom.wav", 104.20, 0.42, 0.32, False, False),    # S145 warm bakery feast cheers!
        (REACT_P1 / "child_laugh.wav", 118.40, 0.26, 0.28, False, False),         # S149 joyful Doomsday holiday laughter
        (REACT_P4 / "crowd_cheer_doom.wav", 120.20, 0.70, 0.30, False, False),    # S149 plaza celebration hurrah!
        (REACT_P4 / "doombot_wave_hello.wav", 130.60, 0.50, 0.30, False, False),  # S152 cheerful Doombot greeting sailors
        (REACT_P1 / "crowd_gasp_m.wav", 132.40, 0.74, 0.26, False, False),        # S152 baffled harbor sailor gasp
        (REACT_P4 / "doombot_zap_oof.wav", 136.90, 0.46, 0.32, False, False),     # S154 short-circuited damaged Doombot!
        (REACT_P3 / "victor_scoff.wav", 156.20, 0.50, 0.32, False, False),        # S159 angry Doom scoffing at USA news!
    ]
    for rp, at_s, pan, gain, drop, echo in reaction_schedule:
        if rp.exists():
            mix_at(buf, load_reaction(rp, gain=gain, pan=pan, pitch_drop=drop, echo=echo), at_s)
        else:
            print(f"  [WARN] Missing reaction wav: {rp}")

    buf = np.clip(add_reverb(buf, 0.32), -0.88, 0.88)
    wavfile.write(str(OUT_DIR / "sfx_p4.wav"), SR, (buf * 32767).astype(np.int16))
    print(f"Wrote {OUT_DIR / 'sfx_p4.wav'} ({DUR:.1f}s) with {len(reaction_schedule)} vocal reactions")


if __name__ == "__main__":
    compose_music()
    compose_sfx()
