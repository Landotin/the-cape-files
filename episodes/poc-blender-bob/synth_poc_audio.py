"""Synthesize crisp Chronos-style diegetic foley + Starship bridge room tone for the 5-second POC (120f @ 24fps).
Timeline (exact frame sync):
  - 0.00-5.00s: subtle -35 dBFS Imperial Star Destroyer bridge low hum
  - 1.12s (F27): tactile metallic click + grab brush as hand locks onto Bob Yart
  - 1.75-2.45s (F42-F59): crisp yart intake crackle + gentle air draw
  - 2.62-3.35s (F63-F80): airy exhale whoosh + subtle deep red-eye bass drop at 2.68s (F64)
  - 4.08s (F98): heavy mechanical button clunk as giant RED INTERCOM button depresses
  - 4.12-4.95s (F99-F119): iconic pulsing bridge alarm klaxon (2 pulses!)
"""
from __future__ import annotations

import math
import pathlib
import random
import struct
import wave

SR = 48000
DUR = 5.0
N = int(SR * DUR)
OUT = pathlib.Path(__file__).resolve().parent / "out" / "poc_foley.wav"
OUT.parent.mkdir(parents=True, exist_ok=True)


def clamp(v: float) -> float:
    return max(-0.98, min(0.98, v))


def main():
    rng = random.Random(7)
    buf = [0.0] * N

    # 1. Continuous subtle Starship bridge low room-tone hum (-33 dBFS)
    for i in range(N):
        t = i / SR
        hum = (
            0.018 * math.sin(2 * math.pi * 58.0 * t)
            + 0.010 * math.sin(2 * math.pi * 116.0 * t + 0.4)
            + 0.004 * (rng.random() * 2 - 1)
        )
        buf[i] += hum

    def add_noise_burst(t0: float, dur: float, amp: float, lp_alpha: float = 0.15, hp: bool = False):
        i0 = max(0, int(t0 * SR))
        i1 = min(N, int((t0 + dur) * SR))
        lp = 0.0
        prev = 0.0
        for i in range(i0, i1):
            u = (i - i0) / max(1, i1 - i0)
            env = math.sin(math.pi * u) ** 0.7
            w = rng.random() * 2 - 1
            lp = lp + lp_alpha * (w - lp)
            sig = (lp - prev) if hp else lp
            prev = lp
            buf[i] += sig * env * amp

    def add_tone_sweep(t0: float, dur: float, f0: float, f1: float, amp: float, decay: float = 3.0):
        i0 = max(0, int(t0 * SR))
        i1 = min(N, int((t0 + dur) * SR))
        ph = 0.0
        for i in range(i0, i1):
            u = (i - i0) / max(1, i1 - i0)
            f = f0 + (f1 - f0) * u
            ph += 2 * math.pi * f / SR
            env = math.exp(-decay * u) * min(1.0, u * 25.0)
            buf[i] += math.sin(ph) * env * amp

    # 2. F27 (1.12s): Crisp metallic pick-up click on console tray
    add_tone_sweep(1.10, 0.08, 1200, 340, 0.24, decay=9.0)
    add_noise_burst(1.10, 0.06, 0.18, lp_alpha=0.35, hp=True)

    # 3. F42-F59 (1.75-2.45s): Yart inhale air draw + subtle crackle
    add_noise_burst(1.75, 0.72, 0.22, lp_alpha=0.22, hp=True)
    for ct in [1.85, 1.97, 2.08, 2.21, 2.33]:
        add_noise_burst(ct, 0.018, 0.25, lp_alpha=0.6, hp=True)

    # 4. F63 (2.62s): Exhale cloud whoosh + red-eye sub-boom drop!
    add_noise_burst(2.60, 0.85, 0.34, lp_alpha=0.09, hp=False)
    add_tone_sweep(2.66, 0.55, 105.0, 36.0, 0.42, decay=4.5)

    # 5. F98 (4.06s): Heavy tactile mechanical RED BUTTON clunk!
    add_tone_sweep(4.05, 0.14, 240.0, 58.0, 0.55, decay=11.0)
    add_tone_sweep(4.05, 0.05, 1850.0, 620.0, 0.26, decay=14.0)
    add_noise_burst(4.05, 0.07, 0.35, lp_alpha=0.4)

    # 6. F99-F119 (4.12s & 4.58s): Twin pulsing Starship bridge alarm klaxon!
    for at in [4.14, 4.58]:
        i0 = int(at * SR)
        i1 = min(N, int((at + 0.34) * SR))
        for i in range(i0, i1):
            u = (i - i0) / max(1, i1 - i0)
            env = math.sin(math.pi * u) ** 0.45
            f = 460.0 + 180.0 * math.sin(math.pi * u)
            t = (i - i0) / SR
            # Subtle brassy saw-ish alarm harmonic
            s = (math.sin(2 * math.pi * f * t) + 0.35 * math.sin(4 * math.pi * f * t) + 0.18 * math.sin(6 * math.pi * f * t))
            buf[i] += s * env * 0.20

    with wave.open(str(OUT), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        raw = b"".join(struct.pack("<h", int(clamp(v) * 32767)) for v in buf)
        wf.writeframes(raw)
    print(f"WROTE_FOLEY: {OUT} ({DUR:.2f}s)")


if __name__ == "__main__":
    main()
