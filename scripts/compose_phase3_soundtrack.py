#!/usr/bin/env python3
"""
Procedural cinematic documentary soundtrack & frame-synced SFX + stereo vocal reaction mixer
for Phase 3 of The Cape Files — Doctor Doom (115.0s, 44.1kHz stereo, Ch03 University S70..S117).
Zero copyrighted audio; pure DSP synthesis + bespoke Phase 3 multi-voice Gemini TTS reactions.
"""
import pathlib
import numpy as np
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
DUR = 139.0
N = int(SR * DUR)
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "episodes/doctor-doom/assets/audio"
REACT_P1 = OUT_DIR / "reactions"
REACT_P2 = OUT_DIR / "reactions_p2"
REACT_P3 = OUT_DIR / "reactions_p3"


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


def sfx_pop(dur=0.16, f0=210, f1=620, amp=0.22):
    n = int(SR * dur)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f0 * ((f1 / f0) ** (t / dur))) / SR
    s = np.sin(ph) * np.exp(-t * 25) * (1 - np.exp(-t * 300)) * amp
    return np.stack([s, s], axis=1)


def sfx_low_boom(dur=1.2, f0=92, f1=34, amp=0.28):
    n = int(SR * dur)
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f0 * ((f1 / f0) ** (t / dur))) / SR
    s = (np.sin(ph) + 0.35 * np.sin(ph * 1.5)) * np.exp(-t * 3.1) * (1 - np.exp(-t * 120)) * amp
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


def sfx_campus_bell(dur=2.2, amp=0.15):
    n = int(SR * dur)
    t = np.arange(n) / SR
    s = np.zeros((n, 2))
    for i, bf in enumerate([587.33, 493.88, 440.0]):
        i0 = int(i * 0.46 * SR)
        if i0 >= n:
            break
        lt = t[:n - i0]
        tone = (np.sin(2 * np.pi * bf * lt) + 0.35 * np.sin(4 * np.pi * bf * lt)) * np.exp(-lt * 2.8) * (1 - np.exp(-lt * 240))
        s[i0:, 0] += tone * 0.85 * amp
        s[i0:, 1] += tone * 0.72 * amp
    return s


def sfx_scribble(dur=0.45, amp=0.18, seed=71):
    n = int(SR * dur)
    rng = np.random.default_rng(seed)
    t = np.arange(n) / SR
    scratch = bandpass(rng.standard_normal((n, 2)), 1600, 4400)
    mod = 0.55 + 0.45 * np.sin(2 * np.pi * 16 * t)
    env = np.sin(np.pi * t / dur)
    return scratch * mod[:, None] * env[:, None] * amp


def sfx_checkmark_ding(freq=783.99, dur=0.35, pan=0.5, amp=0.17):
    n = int(SR * dur)
    t = np.arange(n) / SR
    env = np.exp(-t * 9.5) * (1 - np.exp(-t * 320))
    sig = (0.75 * np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t)) * env * amp
    return np.stack([sig * (1 - pan), sig * pan], axis=1)


def sfx_door_slam(dur=0.65, amp=0.30, seed=72):
    n = int(SR * dur)
    rng = np.random.default_rng(seed)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * 110 * np.exp(-t * 6) * t) * np.exp(-t * 14)
    crack = lowpass(rng.standard_normal(n), 820) * np.exp(-t * 18) * 0.7
    sig = (thud + crack) * amp
    return np.stack([sig * 0.92, sig * 0.72], axis=1)


def sfx_lever_clunk(dur=0.8, amp=0.28):
    n = int(SR * dur)
    t = np.arange(n) / SR
    clank = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 22) + 0.45 * np.sin(2 * np.pi * 620 * t) * np.exp(-t * 38)
    hum_ph = 2 * np.pi * np.cumsum(90 + 220 * (t / dur)) / SR
    hum = np.sin(hum_ph) * (t / dur) ** 1.4 * 0.42
    sig = (clank + hum) * amp
    return np.stack([sig * 0.85, sig * 0.90], axis=1)


def sfx_portal_electric(dur=6.6, amp=0.20, seed=73):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    drone = 0.55 * np.sin(2 * np.pi * 78 * t) + 0.30 * np.sin(2 * np.pi * 156 * t + 0.4 * np.sin(2 * np.pi * 3.5 * t))
    arcs = bandpass(rng.standard_normal((n, 2)), 1400, 4800) * (0.35 + 0.65 * (np.sin(2 * np.pi * 4.2 * t) > 0.25))[:, None]
    env = np.ones(n)
    f = min(int(0.4 * SR), n // 4)
    env[:f] = np.linspace(0, 1, f)
    env[-f:] = np.linspace(1, 0, f)
    out = np.stack([drone, drone], axis=1) * 0.4 + arcs * 0.6
    return out * env[:, None] * amp


def sfx_explosion(dur=3.0, amp=0.40, seed=74):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    ph = 2 * np.pi * np.cumsum(140 * np.exp(-t * 2.2) + 28) / SR
    sub = np.sin(ph) * np.exp(-t * 1.6) * (1 - np.exp(-t * 280))
    blast = lowpass(rng.standard_normal((n, 2)), 2600) * np.exp(-t * 2.4)[:, None]
    debris = bandpass(rng.standard_normal((n, 2)), 900, 3800) * np.exp(-t * 1.9)[:, None] * 0.45
    return (np.stack([sub, sub], axis=1) * 0.85 + blast * 0.75 + debris) * amp


def sfx_ekg_beeps(dur=4.2, amp=0.12):
    n = int(SR * dur)
    out = np.zeros((n, 2))
    t_cur = 0.25
    while t_cur < dur - 0.2:
        i0 = int(t_cur * SR)
        bl = int(0.11 * SR)
        if i0 + bl < n:
            bt = np.arange(bl) / SR
            beep = np.sin(2 * np.pi * 1046.5 * bt) * np.sin(np.pi * bt / 0.11) ** 1.3 * amp
            out[i0:i0 + bl, 0] += beep * 0.75
            out[i0:i0 + bl, 1] += beep * 0.88
        t_cur += 1.05
    return out


def sfx_snow_wind(dur=5.0, amp=0.14, seed=75):
    n = int(SR * dur)
    t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    mod = 0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * t)
    wind = bandpass(rng.standard_normal((n, 2)), 240, 1250) * mod[:, None]
    env = np.ones(n)
    f = min(int(0.45 * SR), n // 4)
    env[:f] = np.linspace(0, 1, f)
    env[-f:] = np.linspace(1, 0, f)
    return wind * env[:, None] * amp


def load_reaction(path, gain=0.30, pan=0.5, pitch_drop=False, echo=False):
    sr, data = wavfile.read(str(path))
    sig = data.astype(np.float64) / 32768.0
    if sig.ndim > 1:
        sig = sig.mean(axis=1)
    if pitch_drop:
        idx = np.linspace(0, len(sig) - 1, int(len(sig) * 1.16))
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

    # Movement 1 (0s - 21.2s): Empire State Campus Pride & Cheerful Reed
    chords_1 = [
        (0.0, 9.6, [87.31, 174.61, 220.0, 329.63], 0.13),      # S70-S73 Fmaj7 confident
        (9.5, 11.8, [130.81, 196.0, 246.94, 293.66], 0.14),    # S74-S77 bright Cmaj9 (Reed!)
    ]
    # Movement 2 (21.2s - 44.0s): Rejection & Secret Lab Obsession
    chords_2 = [
        (21.1, 12.6, [110.0, 164.81, 196.0, 261.63], 0.13),    # S78-S82 cooling Am7 rejection
        (33.5, 6.6, [73.42, 146.83, 174.61, 261.63], 0.15),    # S83-S84 secret portal Dm7
        (40.0, 2.5, [116.54, 174.61, 220.0, 349.23], 0.14),    # S85 spectral Cynthia mother clouds
        (42.3, 1.9, [73.42, 146.83, 207.65, 293.66], 0.15),    # S86 reverent green portal glow
    ]
    # Movement 3 (44.0s - 79.8s): Reed Finds The Error & Ultimatum (with deadpan beat-drop silence 74.8-77.4s!)
    chords_3 = [
        (44.0, 12.2, [98.0, 146.83, 196.0, 293.66], 0.13),     # S87-S90 investigative Gm
        (56.0, 9.2, [103.83, 155.56, 207.65, 293.66], 0.15),   # S91-S92 dissonant error warning
        (65.0, 9.8, [110.0, 164.81, 220.0, 277.18], 0.15),     # S93-S96 ultimatum tension (drops cleanly before 74.8!)
        (77.4, 2.5, [73.42, 110.0, 174.61, 220.0], 0.18),      # S98 lever pull dark swell!
    ]
    # Movement 4 (79.8s - 100.3s): Hell Gateway, Detonation & Hospital Gauze
    chords_4 = [
        (79.8, 8.8, [65.41, 98.0, 155.56, 233.08], 0.19),      # S99-S100 Mephisto hell rift!
        (88.5, 2.5, [61.74, 92.50, 138.59, 185.0], 0.16),      # S101 explosion blast echo
        (90.6, 9.8, [116.54, 174.61, 207.65, 261.63], 0.12),   # S102-S105 sterile hospital loneliness
    ]
    # Movement 5 (100.3s - 139.0s): Mirror Scar, Flawless Lie, Doom Throne & Departure
    chords_5 = [
        (100.3, 12.6, [69.30, 138.59, 207.65, 261.63], 0.14),  # S106-S109 mirror shock & vanity
        (112.9, 7.8, [73.42, 146.83, 220.0, 293.66], 0.14),    # S110 flawless delusion checkmarks
        (120.5, 10.2, [98.0, 146.83, 207.65, 293.66], 0.15),   # S111-S113 sabotage paranoia -> Reed!
        (130.5, 2.5, [65.41, 98.0, 146.83, 220.0], 0.19),      # S114 Doom emerald throne leitmotif!
        (132.5, 6.5, [73.42, 146.83, 196.0, 293.66], 0.15),    # S115-S117 abandoning America
    ]
    for grp in (chords_1, chords_2, chords_3, chords_4, chords_5):
        for ts, dur, freqs, amp in grp:
            cut = 1020 if (79.8 <= ts <= 91.0 or ts >= 130.0) else 1480
            mix_at(buf, warm_pad(freqs, dur, amp, cutoff=cut), ts)

    arp_sections = [
        (0.4, 21.0, 0.45, [261.63, 329.63, 392.0, 523.25], 0.048),    # Collegiate drive
        (44.2, 64.6, 0.38, [293.66, 349.23, 392.0, 440.0], 0.052),    # Math detection ticks
        (113.2, 128.5, 0.36, [293.66, 440.0, 349.23, 523.25], 0.056), # Paranoid certainty pulses
        (132.6, 138.2, 0.50, [293.66, 349.23, 440.0, 587.33], 0.054), # Lonely wandering motif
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
    wavfile.write(str(OUT_DIR / "music_p3.wav"), SR, (buf * 32767).astype(np.int16))
    print(f"Wrote {OUT_DIR / 'music_p3.wav'} ({DUR:.1f}s)")


def compose_sfx():
    buf = np.zeros((N, 2), dtype=np.float64)

    # Procedural SFX tightly synced to unhurried 139.0s flash-tts WhisperX word cues!
    mix_at(buf, sfx_campus_bell(2.2, 0.14), 0.25)                    # S70 campus bell chime
    mix_at(buf, sfx_pop(0.16, 210, 620, 0.24), 11.15)                # S74 "Reed Richards" callout
    mix_at(buf, sfx_door_slam(0.42, 0.20, seed=71), 27.60)           # S81 sharp brush-off sting ("shut that down cold")
    mix_at(buf, sfx_portal_electric(3.4, 0.14, seed=72), 36.40)      # S84 hidden dimensional rig hum
    mix_at(buf, sfx_shimmer(2.2, 587.33, 0.17), 40.15)               # S85 astral vision of Cynthia
    mix_at(buf, sfx_scribble(0.48, 0.17, seed=73), 56.40)            # S91 red error circle 1
    mix_at(buf, sfx_scribble(0.55, 0.19, seed=74), 60.35)            # S92 red error circle 2
    mix_at(buf, sfx_door_slam(0.65, 0.32, seed=75), 76.85)           # S97 kicks Reed out + slams door!
    mix_at(buf, sfx_lever_clunk(0.85, 0.30), 78.10)                  # S98 throws the heavy switch!
    mix_at(buf, sfx_portal_electric(8.2, 0.21, seed=76), 79.90)      # S99-S100 roaring hell portal
    mix_at(buf, sfx_low_boom(1.1, 88, 34, 0.30), 84.30)              # S100 horrors glimpse dread hit
    mix_at(buf, sfx_explosion(3.0, 0.42, seed=77), 88.52)            # S101 machine detonates in Victor's face!
    mix_at(buf, sfx_ekg_beeps(5.0, 0.12), 90.85)                     # S102-S103 hospital heart monitor
    mix_at(buf, sfx_scribble(0.35, 0.16, seed=78), 94.30)            # S103 expulsion letter rustle
    mix_at(buf, sfx_low_boom(1.0, 96, 36, 0.26), 101.55)             # S106 mirror ruined face shock!
    mix_at(buf, sfx_shimmer(1.2, 659.25, 0.15), 104.35)              # S107 hairline scratch contrast!
    # 6 green checkmarks ascending cascade across S110 ("His math had been flawless. His equations were never wrong.")
    for i, f in enumerate([523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]):
        mix_at(buf, sfx_checkmark_ding(f, 0.34, pan=0.35 + i * 0.06, amp=0.18), 114.07 + i * 0.95)
    mix_at(buf, sfx_pop(0.16, 180, 540, 0.22), 127.45)               # S112 "Reed Richards!" accusation
    mix_at(buf, sfx_low_boom(1.4, 82, 30, 0.32), 130.75)             # S114 green Doom throne boom!
    mix_at(buf, sfx_snow_wind(5.8, 0.15, seed=79), 133.00)           # S115-S117 harbor wind -> alpine snow!

    # 23 expressive stereo-panned character vocal reactions synced to 139.0s timeline!
    reaction_schedule = [
        (REACT_P3 / "campus_admire_ooh.wav", 1.85, 0.24, 0.28, False, False),   # S70 campus students impressed
        (REACT_P3 / "campus_admire_ooh.wav", 8.15, 0.74, 0.25, False, False),   # S73 classmates admiring Victor
        (REACT_P3 / "reed_hello_laugh.wav", 11.75, 0.45, 0.32, False, False),   # S74 cheerful Reed greeting!
        (REACT_P1 / "werner_laugh.wav", 14.70, 0.36, 0.26, False, False),       # S75 upbeat warm Reed chuckle
        (REACT_P3 / "victor_scoff.wav", 19.60, 0.30, 0.30, False, False),       # S77 jealous Victor scoff!
        (REACT_P3 / "reed_hello_laugh.wav", 24.85, 0.34, 0.24, False, False),   # S79 eager Reed suggesting dorm
        (REACT_P3 / "victor_scoff.wav", 27.65, 0.66, 0.34, False, False),       # S81 Victor shutting Reed down!
        (REACT_P1 / "poor_sigh.wav", 31.10, 0.28, 0.25, False, False),          # S82 hurt Reed sigh behind Victor
        (REACT_P3 / "reed_huh_spotted.wav", 54.65, 0.56, 0.32, False, False),   # S90 Reed spotting math flaw!
        (REACT_P3 / "reed_plead_wait.wav", 65.40, 0.30, 0.32, False, False),    # S93 Reed bursting in warning!
        (REACT_P3 / "reed_plead_wait.wav", 70.10, 0.32, 0.26, False, False),    # S95 Reed earnest plea
        (REACT_P2 / "guard_bark.wav", 73.15, 0.68, 0.30, False, False),         # S96 Victor snapping angrily
        (REACT_P1 / "crowd_gasp_m.wav", 75.55, 0.24, 0.28, False, False),       # S97 Reed shoved out doorway!
        (REACT_P1 / "baron_chuckle.wav", 83.60, 0.48, 0.34, True, False),       # S100 Mephisto deep demonic laugh!
        (REACT_P3 / "cynthia_help_echo.wav", 85.10, 0.64, 0.28, False, True),   # S100 Cynthia faint echoing cry in Hell!
        (REACT_P3 / "victor_blast_gasp.wav", 88.62, 0.45, 0.36, False, False),  # S101 Victor detonation recoil scream!
        (REACT_P1 / "victor_pain_sigh.wav", 91.55, 0.64, 0.30, False, False),   # S102 bandaged Victor waking groan
        (REACT_P3 / "dean_angry_bark.wav", 96.15, 0.40, 0.34, False, False),    # S104 furious Dean bark during 1.5s cutaway!
        (REACT_P3 / "nurse_worried_gasp.wav", 98.80, 0.72, 0.28, False, False), # S105 worried nurse gasp
        (REACT_P1 / "crowd_gasp_f.wav", 101.60, 0.30, 0.28, False, False),      # S106 horror at mangled face rumor
        (REACT_P3 / "victor_scoff.wav", 107.25, 0.42, 0.30, False, False),      # S108 Victor bitter vanity growl
        (REACT_P1 / "sue_sigh.wav", 129.45, 0.28, 0.24, False, False),          # S113 nurse weary exhale
        (REACT_P1 / "crowd_gasp_f.wav", 135.45, 0.72, 0.26, False, False),      # S116 startled townsfolk gasping!
    ]
    for rp, at_s, pan, gain, drop, echo in reaction_schedule:
        if rp.exists():
            mix_at(buf, load_reaction(rp, gain=gain, pan=pan, pitch_drop=drop, echo=echo), at_s)
        else:
            print(f"  [WARN] Missing reaction wav: {rp}")

    buf = np.clip(add_reverb(buf, 0.32), -0.88, 0.88)
    wavfile.write(str(OUT_DIR / "sfx_p3.wav"), SR, (buf * 32767).astype(np.int16))
    print(f"Wrote {OUT_DIR / 'sfx_p3.wav'} ({DUR:.1f}s) with {len(reaction_schedule)} vocal reactions")


if __name__ == "__main__":
    compose_music()
    compose_sfx()
