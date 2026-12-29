"""Build the single source-of-truth kinetic shot manifest:
`episodes/doom-becomes-iron-man/direction/bob_shots.json`.

All coordinates are strictly **Bob Z-up** (X right, Y forward/into screen, Z up;
camera sits at -Y looking toward +Y) so Bob v1.3.1 path tracing and the 2.5D
CutoutCharacter compositor share exact mathematical projection with zero drift.
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[3]
EP = ROOT / "episodes" / "doom-becomes-iron-man"
OUT = EP / "direction" / "bob_shots.json"
FPS = 24
TOTAL_FRAMES = 1510


def actor(
    aid: str,
    pos_keys: list,
    beat_key: str,
    *,
    scale: float = 1.0,
    scale_keys: list | None = None,
    rot_keys: list | None = None,
    alpha_keys: list | None = None,
    cue: str | None = None,
    cue_at: float | None = None,
    view: str = "front",
    blink: float | None = None,
    no_shadow: bool = False,
    over_fg: bool = False,
    flip_x: bool = False,
    bob_amp: float = 0.032,
    bob_freq: float = 3.2,
    sway_deg: float = 2.4,
) -> dict:
    d: dict = {
        "id": aid,
        "posKeys": pos_keys,
        "beatKey": beat_key,
        "scale": scale,
        "view": view,
        "flipX": flip_x,
        "bobAmp": bob_amp,
        "bobFreq": bob_freq,
        "swayDeg": sway_deg,
    }
    if scale_keys:
        d["scaleKeys"] = scale_keys
    if rot_keys:
        d["rotKeys"] = rot_keys
    if alpha_keys:
        d["alphaKeys"] = alpha_keys
    if cue:
        d["cue"] = cue
    if cue_at is not None:
        d["cueAt"] = cue_at
    if blink is not None:
        d["blink"] = blink
    if no_shadow:
        d["noShadow"] = True
    if over_fg:
        d["overFg"] = True
    return d


SHOTS = [
    # S01: 0..54f (2.250s) — Cold Open: Sleeping Tony in glass coma pod + Doom sizing up job
    {
        "id": "S01",
        "startFrame": 0,
        "endFrame": 54,
        "set": "stark_lab",
        "lighting": "stark_lab_coma",
        "fgOcclusion": True,
        "shutter": 0.24,
        "camKeys": [
            [0.0, [0.06, -5.65, 1.56], [0.02, 0.24, 1.12], 52.0],
            [1.15, [0.04, -5.18, 1.50], [0.02, 0.24, 1.10], 49.5, "smooth"],
            [2.25, [0.02, -4.72, 1.44], [0.02, 0.24, 1.08], 47.0, "out"],
        ],
        "shakes": [{"at": 0.35, "dur": 0.16, "amp": 0.04}],
        "setOpts": {"showMedPod": True, "showArmorBay": True, "showConsole": False, "showSwivelChair": False},
        "vfx": [
            {"type": "ekg_panel", "at": 0.0, "dur": 2.25, "screenPos": [0.27, 0.13], "wFrac": 0.42, "hFrac": 0.14},
        ],
        "actors": [
            actor(
                "tony_ai",
                [[0.0, [-0.56, 0.28, 0.34]], [1.12, [-0.56, 0.28, 0.35]], [2.25, [-0.56, 0.28, 0.34]]],
                "tony_sleep",
                scale=0.70,
                scale_keys=[[0.0, [1.0, 1.0]], [1.12, [1.02, 1.01]], [2.25, [1.0, 1.0]]],
                rot_keys=[[0.0, -14], [1.12, -12], [2.25, -14]],
                cue="coma_gown",
                blink=0,
                no_shadow=True,
                bob_amp=0.012,
                bob_freq=1.6,
                sway_deg=0.8,
            ),
            actor(
                "infamous_doom",
                [[0.0, [0.76, 0.08, 0.0]], [1.1, [0.64, 0.04, 0.0]], [2.25, [0.58, 0.02, 0.0]]],
                "doom_size_up",
                scale=0.90,
                scale_keys=[[0.0, [0.96, 1.04]], [0.45, [1.04, 0.96]], [1.0, [1.0, 1.0]], [2.25, [1.02, 0.99]]],
                rot_keys=[[0.0, 5], [1.1, -6], [2.25, -4]],
                bob_amp=0.028,
                bob_freq=3.0,
                sway_deg=1.8,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "tony stark", "targetActor": "tony_ai", "appearAt": 0.78, "side": "right", "placement": "upper_right"},
        ],
    },
    # S02: 54..146f (3.833s) — Hero low-angle suit-up & levitation
    {
        "id": "S02",
        "startFrame": 54,
        "endFrame": 146,
        "set": "stark_lab",
        "lighting": "stark_lab_blue",
        "shutter": 0.30,
        "camKeys": [
            [0.0, [0.0, -4.95, 0.76], [0.0, 0.14, 1.18], 52.0],
            [1.65, [-0.08, -4.55, 1.12], [0.0, 0.12, 1.38], 49.0, "out"],
            [3.833, [0.10, -4.18, 1.48], [0.0, 0.10, 1.56], 46.0, "smooth"],
        ],
        "shakes": [{"at": 0.58, "dur": 0.24, "amp": 0.10}, {"at": 2.02, "dur": 0.26, "amp": 0.12}],
        "setOpts": {"showMedPod": False, "showArmorBay": True, "gantryActive": True, "showConsole": False},
        "vfx": [
            {"type": "flash", "at": 0.58, "dur": 0.12, "color": "#a5f3fc"},
            {"type": "impact_ring", "at": 2.00, "dur": 0.65, "pos": [0.0, 0.06, 1.48], "color": "#47e6ff", "radius": 1.8},
            {"type": "badge_flip", "at": 1.55, "dur": 2.20, "screenPos": [0.50, 0.15], "wFrac": 0.48, "hFrac": 0.15},
        ],
        "actors": [
            actor(
                "infamous_doom",
                [
                    [0.0, [0.0, 0.14, 0.0]],
                    [0.58, [0.0, 0.14, -0.04], "in"],
                    [1.25, [0.0, 0.10, 0.18], "out"],
                    [2.10, [0.0, 0.06, 0.56], "out"],
                    [3.833, [0.0, 0.06, 0.64], "smooth"],
                ],
                "doom_suit_hero",
                scale=0.94,
                scale_keys=[[0.0, [1.08, 0.92]], [0.58, [1.14, 0.88]], [1.15, [0.92, 1.10]], [2.15, [1.04, 0.98]], [3.833, [1.0, 1.0]]],
                rot_keys=[[0.0, -3], [0.58, 0], [1.6, 4], [2.8, -3], [3.833, 2]],
                cue="repulsor_glow",
                bob_amp=0.055,
                bob_freq=2.6,
                sway_deg=2.2,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "doctor doom", "targetActor": "infamous_doom", "appearAt": 0.0, "disappearAt": 1.48, "side": "left", "placement": "upper_left"},
        ],
    },
    # S03: 146..205f (2.458s) — Warehouse rescue: Doom blasts Diablo saving Maria Hill
    {
        "id": "S03",
        "startFrame": 146,
        "endFrame": 205,
        "set": "warehouse_alley",
        "lighting": "alley_amber_night",
        "shutter": 0.34,
        "camKeys": [
            [0.0, [0.05, -5.85, 1.48], [0.0, 0.22, 1.14], 55.0],
            [0.45, [0.16, -5.45, 1.42], [0.08, 0.22, 1.12], 53.5, "in"],
            [2.458, [-0.10, -5.05, 1.38], [0.02, 0.20, 1.10], 51.0, "out"],
        ],
        "shakes": [{"at": 0.42, "dur": 0.36, "amp": 0.17}],
        "setOpts": {"showCrates": True, "showVials": True, "diabloBlast": True},
        "vfx": [
            {"type": "flash", "at": 0.40, "dur": 0.12, "color": "#cffafe"},
            {"type": "repulsor_beam", "at": 0.34, "dur": 0.52, "from": [-0.04, -0.14, 1.06], "to": [0.84, 0.18, 1.06]},
            {"type": "green_vial_burst", "at": 0.42, "dur": 1.25, "pos": [0.92, 0.24, 1.06], "scale": 1.35},
            {"type": "impact_ring", "at": 0.42, "dur": 0.55, "pos": [0.86, 0.18, 1.04], "color": "#4ade80", "radius": 1.7},
        ],
        "actors": [
            actor(
                "infamous_doom",
                [[0.0, [-0.18, -0.16, 0.34]], [0.40, [-0.10, -0.16, 0.0], "out"], [0.68, [-0.10, -0.16, 0.04], "out"], [0.92, [-0.08, -0.16, 0.0], "bounce"], [2.458, [-0.08, -0.14, 0.0]]],
                "doom_blast_diablo",
                scale=0.90,
                scale_keys=[[0.0, [0.96, 1.04]], [0.45, [1.04, 0.96]], [0.80, [1.0, 1.0]], [2.458, [1.0, 1.0]]],
                rot_keys=[[0.0, -10], [0.36, 8], [0.75, -4], [2.458, 2]],
                cue="repulsor_glow",
                bob_amp=0.032,
                bob_freq=4.0,
            ),
            actor(
                "diablo",
                [
                    [0.0, [0.72, 0.16, 0.0]],
                    [0.40, [0.74, 0.16, 0.0], "hold"],
                    [0.85, [0.88, 0.34, 0.34], "out"],
                    [1.35, [0.98, 0.48, 0.12], "in"],
                    [1.62, [1.01, 0.50, 0.16], "out"],
                    [1.80, [1.02, 0.52, 0.04], "bounce"],
                    [2.458, [1.02, 0.52, 0.04]],
                ],
                "diablo_blasted",
                scale=0.88,
                scale_keys=[[0.0, [1.0, 1.0]], [0.42, [0.80, 1.22]], [0.85, [1.16, 0.86]], [1.35, [1.20, 0.80]], [2.458, [1.0, 1.0]]],
                rot_keys=[[0.0, 0], [0.42, 24], [0.92, 62], [1.45, 84], [1.80, 88], [2.458, 88]],
                cue="green_vial",
                bob_amp=0.025,
                bob_freq=5.0,
                sway_deg=2.0,
            ),
            actor(
                "maria_hill",
                [[0.0, [-0.76, -0.04, 0.0]], [0.48, [-0.76, -0.04, 0.06], "out"], [0.82, [-0.76, -0.04, 0.0], "bounce"], [2.458, [-0.76, -0.04, 0.0]]],
                "maria_rescued",
                scale=0.92,
                scale_keys=[[0.0, [1.0, 1.0]], [0.48, [0.92, 1.08]], [0.82, [1.06, 0.94]], [2.458, [1.0, 1.0]]],
                rot_keys=[[0.0, -6], [0.45, -14], [1.05, 5], [2.458, 2]],
                bob_amp=0.030,
                bob_freq=3.8,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "maria hill", "targetActor": "maria_hill", "appearAt": 0.72, "side": "left"},
        ],
    },
    # S04: 205..295f (3.750s) — OTS reverse: Doom declares "I'm Iron Man now" to Tony A.I.
    {
        "id": "S04",
        "startFrame": 205,
        "endFrame": 295,
        "set": "stark_lab",
        "lighting": "stark_lab_blue",
        "shutter": 0.24,
        "camKeys": [
            [0.0, [-0.92, -4.35, 1.48], [0.18, 0.42, 1.42], 48.0],
            [1.90, [-0.74, -3.95, 1.44], [0.22, 0.46, 1.46], 46.0, "smooth"],
            [3.750, [-0.56, -3.62, 1.42], [0.26, 0.48, 1.48], 44.0, "out"],
        ],
        "shakes": [{"at": 1.68, "dur": 0.20, "amp": 0.06}],
        "setOpts": {"showMedPod": False, "showArmorBay": True, "showConsole": True},
        "vfx": [
            {"type": "console_override", "at": 0.35, "dur": 3.4, "screenPos": [0.66, 0.56], "wFrac": 0.44, "hFrac": 0.14},
            {"type": "flash", "at": 1.68, "dur": 0.10, "color": "#bae6fd"},
        ],
        "actors": [
            actor(
                "infamous_doom",
                [[0.0, [-0.66, -0.92, 0.0]], [1.5, [-0.60, -0.88, 0.0], "out"], [3.750, [-0.56, -0.84, 0.0]]],
                "doom_ots_point",
                view="back",
                scale=0.98,
                rot_keys=[[0.0, -3], [1.4, 5], [2.8, -2], [3.750, 2]],
                bob_amp=0.025,
                bob_freq=2.8,
                sway_deg=1.6,
            ),
            actor(
                "tony_ai",
                [[0.0, [0.42, 0.56, 0.62]], [1.65, [0.42, 0.52, 0.72], "out"], [2.05, [0.38, 0.46, 0.90], "out"], [2.65, [0.42, 0.50, 0.76], "bounce"], [3.750, [0.40, 0.50, 0.80]]],
                "tony_ai_shock",
                scale=0.84,
                scale_keys=[[0.0, [1.0, 1.0]], [1.75, [0.88, 1.16]], [2.15, [1.14, 0.88]], [2.8, [1.0, 1.0]], [3.750, [1.02, 0.98]]],
                rot_keys=[[0.0, 0], [1.7, -10], [2.15, 11], [2.75, -8], [3.750, 5]],
                cue="hologram",
                bob_amp=0.055,
                bob_freq=5.2,
                sway_deg=3.0,
            ),
        ],
    },
    # S05: 295..335f (1.667s) — Deadpan close-up: tosses holographic resume away
    {
        "id": "S05",
        "startFrame": 295,
        "endFrame": 335,
        "set": "stark_lab",
        "lighting": "stark_lab_blue",
        "shutter": 0.20,
        "camKeys": [
            [0.0, [0.12, -3.02, 1.44], [0.0, 0.0, 1.32], 42.0],
            [1.667, [0.0, -2.44, 1.38], [0.0, 0.0, 1.30], 39.0, "out"],
        ],
        "setOpts": {"showMedPod": False, "showArmorBay": True, "showConsole": False},
        "vfx": [
            {"type": "resume_toss", "at": 0.0, "dur": 1.66, "pos": [0.10, -0.14, 1.24], "scale": 1.05},
        ],
        "actors": [
            actor(
                "infamous_doom",
                [[0.0, [0.0, 0.0, 0.0]], [0.65, [-0.04, 0.0, 0.0]], [1.667, [0.02, 0.0, 0.0]]],
                "doom_deadpan_swipe",
                scale=0.98,
                scale_keys=[[0.0, [1.0, 1.0]], [0.55, [1.04, 0.97]], [1.0, [0.99, 1.01]], [1.667, [1.0, 1.0]]],
                rot_keys=[[0.0, 2], [0.58, -7], [1.05, 4], [1.667, -1]],
                bob_amp=0.018,
                bob_freq=2.6,
                sway_deg=1.5,
            ),
        ],
    },
    # S06: 335..397f (2.583s) — Thing bursts in charging Doom; Doom sparks teleport
    {
        "id": "S06",
        "startFrame": 335,
        "endFrame": 397,
        "set": "warehouse_alley",
        "lighting": "alley_amber_night",
        "shutter": 0.34,
        "camKeys": [
            [0.0, [-0.14, -5.35, 1.38], [0.04, 0.12, 1.12], 53.0],
            [1.10, [0.0, -4.85, 1.34], [0.10, 0.10, 1.10], 51.0, "smooth"],
            [2.583, [0.12, -4.45, 1.30], [0.14, 0.08, 1.08], 49.0, "in"],
        ],
        "shakes": [{"at": 0.52, "dur": 0.24, "amp": 0.11}, {"at": 1.78, "dur": 0.24, "amp": 0.12}],
        "setOpts": {"showCrates": True, "showVials": True, "teleportGlow": True},
        "vfx": [
            {"type": "impact_ring", "at": 0.52, "dur": 0.55, "pos": [-0.66, 0.08, 0.08], "color": "#d6c5a3", "radius": 1.35, "layer": "back"},
            {"type": "speedlines", "at": 0.85, "dur": 1.70, "color": "rgba(71,230,255,0.36)"},
            {"type": "teleport_ring", "at": 1.62, "dur": 0.95, "pos": [0.66, 0.06, 1.04], "scale": 1.25},
        ],
        "actors": [
            actor(
                "the_thing",
                [
                    [0.0, [-0.82, 0.12, 0.0]],
                    [0.52, [-0.66, 0.08, 0.16], "out"],
                    [0.82, [-0.60, 0.06, 0.0], "in"],
                    [1.55, [-0.44, 0.02, 0.10], "out"],
                    [2.583, [-0.34, -0.02, 0.0], "in"],
                ],
                "thing_charge_punch",
                scale=1.14,
                scale_keys=[[0.0, [0.94, 1.06]], [0.82, [1.14, 0.88]], [1.55, [0.94, 1.08]], [2.2, [1.10, 0.92]], [2.583, [1.14, 0.88]]],
                rot_keys=[[0.0, -8], [1.1, -13], [1.85, 10], [2.583, 13]],
                blink=0,
                bob_amp=0.048,
                bob_freq=5.2,
                sway_deg=2.6,
            ),
            actor(
                "infamous_doom",
                [[0.0, [0.66, 0.08, 0.0]], [1.75, [0.66, 0.06, 0.0]], [2.42, [0.66, 0.06, 0.08]], [2.583, [0.66, 0.06, 0.18]]],
                "doom_calm_teleport",
                scale=0.90,
                scale_keys=[[0.0, [1.0, 1.0]], [2.25, [1.0, 1.0]], [2.583, [0.22, 1.38]]],
                rot_keys=[[0.0, 0], [1.65, -4], [2.583, 6]],
                cue="teleport_spark",
                bob_amp=0.022,
                bob_freq=2.6,
                sway_deg=1.4,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "the thing", "targetActor": "the_thing", "appearAt": 0.50, "side": "left"},
        ],
    },
    # S07: 397..456f (2.458s) — Thing whiffs punch through empty glowing teleport ring
    {
        "id": "S07",
        "startFrame": 397,
        "endFrame": 456,
        "set": "warehouse_alley",
        "lighting": "alley_amber_night",
        "shutter": 0.30,
        "camKeys": [
            [0.0, [0.16, -3.85, 1.34], [0.06, 0.04, 1.18], 48.0],
            [0.95, [0.06, -4.05, 1.36], [0.04, 0.04, 1.16], 49.0, "out"],
            [2.458, [0.0, -4.35, 1.38], [0.02, 0.02, 1.14], 50.0, "smooth"],
        ],
        "shakes": [{"at": 0.18, "dur": 0.28, "amp": 0.13}],
        "setOpts": {"showCrates": True, "showVials": True, "teleportGlow": True},
        "vfx": [
            {"type": "flash", "at": 0.02, "dur": 0.12, "color": "#6ee7b7"},
            {"type": "teleport_ring", "at": 0.0, "dur": 1.35, "pos": [0.44, 0.06, 1.02], "scale": 1.35, "hollow": True, "layer": "back"},
            {"type": "impact_ring", "at": 0.16, "dur": 0.55, "pos": [0.44, 0.06, 1.02], "color": "#34d399", "radius": 1.60},
        ],
        "actors": [
            actor(
                "the_thing",
                [
                    [0.0, [-0.42, -0.02, 0.0]],
                    [0.28, [-0.24, -0.06, 0.04], "in"],
                    [0.65, [-0.22, -0.06, 0.0], "out"],
                    [1.35, [-0.28, -0.06, 0.0], "smooth"],
                    [2.458, [-0.30, -0.06, 0.0]],
                ],
                "thing_whiff_confused",
                scale=0.90,
                scale_keys=[[0.0, [0.92, 1.08]], [0.28, [1.14, 0.88]], [0.75, [0.96, 1.04]], [1.35, [1.0, 1.0]], [2.458, [1.0, 1.0]]],
                rot_keys=[[0.0, 8], [0.28, 12], [0.78, -6], [1.45, 4], [2.458, -2]],
                blink=0,
                bob_amp=0.028,
                bob_freq=4.0,
            ),
        ],
    },
    # S08: 456..542f (3.583s) — Herbie's pub villain meeting (FG barstool occlusion pass!)
    {
        "id": "S08",
        "startFrame": 456,
        "endFrame": 542,
        "set": "herbies_pub",
        "lighting": "pub_warm_dim",
        "fgOcclusion": True,
        "shutter": 0.24,
        "camKeys": [
            [0.0, [-0.30, -5.58, 1.56], [0.0, 0.45, 1.24], 54.0],
            [1.80, [0.0, -5.32, 1.52], [0.02, 0.46, 1.24], 52.5, "smooth"],
            [3.583, [0.26, -5.06, 1.48], [0.04, 0.48, 1.22], 51.0, "out"],
        ],
        "setOpts": {"showChalkboard": True, "showBarstoolsFg": True, "ceilingCrack": False, "roofBreach": False},
        "actors": [
            actor(
                "the_hood",
                [[0.0, [-0.62, 0.34, 0.0]], [0.9, [-0.48, 0.32, 0.05]], [1.85, [-0.64, 0.30, 0.0]], [2.75, [-0.52, 0.32, 0.04]], [3.583, [-0.58, 0.32, 0.0]]],
                "hood_brief_panic",
                scale=0.88,
                scale_keys=[[0.0, [1.0, 1.0]], [0.9, [0.94, 1.06]], [1.85, [1.06, 0.94]], [3.583, [1.0, 1.0]]],
                rot_keys=[[0.0, -5], [0.9, 8], [1.85, -7], [2.75, 6], [3.583, -3]],
                blink=0,
                bob_amp=0.042,
                bob_freq=5.2,
                sway_deg=3.0,
            ),
            actor(
                "wrecker",
                [[0.0, [0.64, 0.28, 0.0]], [1.2, [0.68, 0.28, 0.0]], [2.4, [0.60, 0.28, 0.0]], [3.583, [0.64, 0.28, 0.0]]],
                "wrecker_shiver_bar",
                scale=0.90,
                rot_keys=[[0.0, -3], [0.6, 3], [1.2, -4], [1.8, 4], [2.4, -3], [3.0, 3], [3.583, -2]],
                cue="crowbar",
                bob_amp=0.030,
                bob_freq=12.0,
                sway_deg=2.8,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "supervillains", "targetActor": "wrecker", "appearAt": 0.65, "side": "left", "placement": "upper_left", "offsetX": 24, "offsetY": 152},
        ],
    },
    # S09: 542..606f (2.667s) — Hood total panic meltdown close-up
    {
        "id": "S09",
        "startFrame": 542,
        "endFrame": 606,
        "set": "herbies_pub",
        "lighting": "pub_warm_dim",
        "shutter": 0.28,
        "camKeys": [
            [0.0, [0.14, -3.80, 1.46], [0.0, 0.20, 1.52], 48.0],
            [1.35, [0.0, -3.52, 1.46], [0.0, 0.20, 1.52], 47.0, "in"],
            [2.667, [-0.05, -3.30, 1.46], [0.0, 0.20, 1.52], 46.0, "out"],
        ],
        "shakes": [{"at": 1.22, "dur": 0.42, "amp": 0.15}],
        "setOpts": {"showChalkboard": True, "showBarstoolsFg": False},
        "vfx": [
            {"type": "speedlines", "at": 1.15, "dur": 1.50, "color": "rgba(248,113,113,0.42)"},
        ],
        "actors": [
            actor(
                "the_hood",
                [[0.0, [0.0, 0.12, 0.0]], [0.75, [-0.06, 0.12, 0.03], "out"], [1.22, [0.0, 0.10, 0.06], "out"], [1.62, [0.04, 0.10, 0.0], "bounce"], [2.667, [0.0, 0.10, 0.0]]],
                "hood_meltdown",
                scale=0.92,
                scale_keys=[[0.0, [1.0, 1.0]], [1.22, [0.92, 1.10]], [1.62, [1.10, 0.92]], [2.1, [0.98, 1.02]], [2.667, [1.0, 1.0]]],
                rot_keys=[[0.0, -6], [0.65, 8], [1.22, -10], [1.75, 9], [2.25, -6], [2.667, 3]],
                cue="no_gun",
                bob_amp=0.022,
                bob_freq=8.8,
                sway_deg=3.6,
            ),
        ],
    },
    # S10: 606..657f (2.125s) — Unanimous vote right before rafters crack & dust rains
    {
        "id": "S10",
        "startFrame": 606,
        "endFrame": 657,
        "set": "herbies_pub",
        "lighting": "pub_warm_dim",
        "shutter": 0.26,
        "camKeys": [
            [0.0, [0.0, -5.05, 1.42], [0.0, 0.22, 1.52], 54.0],
            [1.35, [0.0, -4.76, 1.46], [0.0, 0.22, 1.58], 53.0, "smooth"],
            [2.125, [0.0, -4.50, 1.50], [0.0, 0.22, 1.62], 52.0, "out"],
        ],
        "shakes": [{"at": 1.38, "dur": 0.26, "amp": 0.10}],
        "setOpts": {"showChalkboard": True, "ceilingCrack": True, "pubCracks": True, "roofBreach": False},
        "actors": [
            actor(
                "the_hood",
                [[0.0, [-0.56, 0.14, 0.0]], [0.55, [-0.56, 0.14, 0.18], "out"], [0.98, [-0.56, 0.14, 0.14], "out"], [1.32, [-0.58, 0.16, 0.0], "bounce"], [2.125, [-0.58, 0.16, 0.0]]],
                "hood_vote_look_up",
                scale=0.90,
                scale_keys=[[0.0, [1.0, 1.0]], [0.55, [0.90, 1.14]], [0.98, [0.95, 1.08]], [1.35, [1.08, 0.92]], [2.125, [1.0, 1.0]]],
                rot_keys=[[0.0, -6], [0.58, 10], [1.02, 12], [1.42, 0], [2.125, 0]],
                bob_amp=0.032,
                bob_freq=5.2,
            ),
            actor(
                "wrecker",
                [[0.0, [0.58, 0.14, 0.0]], [0.62, [0.58, 0.14, 0.20], "out"], [1.02, [0.58, 0.14, 0.14], "out"], [1.36, [0.60, 0.16, 0.0], "bounce"], [2.125, [0.60, 0.16, 0.0]]],
                "wrecker_vote_look_up",
                scale=0.90,
                scale_keys=[[0.0, [1.0, 1.0]], [0.62, [0.90, 1.14]], [1.02, [0.95, 1.08]], [1.38, [1.08, 0.92]], [2.125, [1.0, 1.0]]],
                rot_keys=[[0.0, 6], [0.62, -10], [1.04, -12], [1.45, 0], [2.125, 0]],
                cue="crowbar",
                bob_amp=0.030,
                bob_freq=5.0,
            ),
        ],
    },
    # S11: 657..746f (3.708s) — Doom crashes through roof; exploding rafters & shockwave
    {
        "id": "S11",
        "startFrame": 657,
        "endFrame": 746,
        "set": "herbies_pub",
        "lighting": "pub_breach_flash",
        "shutter": 0.38,
        "camKeys": [
            [0.0, [0.04, -6.80, 1.10], [0.02, 0.22, 1.28], 60.0],
            [0.32, [0.02, -6.50, 1.16], [0.02, 0.22, 1.22], 59.0, "in"],
            [3.708, [-0.04, -6.25, 1.26], [0.02, 0.20, 1.18], 58.0, "out"],
        ],
        "shakes": [{"at": 0.28, "dur": 0.46, "amp": 0.22}, {"at": 1.62, "dur": 0.30, "amp": 0.14}],
        "setOpts": {"showChalkboard": True, "roofBreach": True},
        "vfx": [
            {"type": "flash", "at": 0.26, "dur": 0.14, "color": "#a5f3fc"},
            {"type": "impact_ring", "at": 0.28, "dur": 0.65, "pos": [0.0, 0.08, 0.22], "color": "#47e6ff", "radius": 2.3},
            {"type": "speedlines", "at": 0.24, "dur": 2.00, "color": "rgba(71,230,255,0.40)"},
            {"type": "repulsor_beam", "at": 0.95, "dur": 1.25, "from": [0.16, 0.06, 0.72], "to": [0.70, 0.10, 0.56]},
        ],
        "actors": [
            actor(
                "infamous_doom",
                [
                    [0.0, [0.0, 0.08, 3.10]],
                    [0.28, [0.0, 0.08, -0.05], "in"],
                    [0.52, [0.0, 0.08, 0.10], "out"],
                    [0.85, [0.0, 0.08, 0.0], "bounce"],
                    [3.708, [0.0, 0.08, 0.0]],
                ],
                "doom_roof_smash",
                scale=0.94,
                scale_keys=[[0.0, [0.76, 1.32]], [0.28, [1.34, 0.70]], [0.58, [0.90, 1.12]], [0.92, [1.0, 1.0]], [3.708, [1.0, 1.0]]],
                rot_keys=[[0.0, -6], [0.30, 8], [0.75, -4], [1.65, 5], [3.708, 0]],
                cue="repulsor_glow",
                bob_amp=0.030,
                bob_freq=3.8,
            ),
            actor(
                "wrecker",
                [
                    [0.0, [-0.62, 0.06, 0.14]],
                    [1.3, [-0.76, 0.10, 0.52], "out"],
                    [2.4, [-0.74, 0.14, 0.08], "in"],
                    [3.708, [-0.74, 0.16, 0.06]],
                ],
                "wrecker_vote_look_up",
                scale=0.80,
                scale_keys=[[0.0, [1.0, 1.0]], [0.34, [0.84, 1.18]], [1.15, [1.12, 0.88]], [2.05, [1.20, 0.80]], [3.708, [1.0, 1.0]]],
                rot_keys=[[0, -15], [1.3, -82], [2.4, -92], [3.708, -94]],
                cue="crowbar",
                bob_amp=0.020,
                bob_freq=4.5,
            ),
            actor(
                "the_hood",
                [
                    [0.0, [0.58, 0.06, 0.12]],
                    [1.3, [0.74, 0.10, 0.48], "out"],
                    [2.4, [0.72, 0.14, 0.06], "in"],
                    [3.708, [0.72, 0.16, 0.06]],
                ],
                "hood_blasted",
                scale=0.80,
                scale_keys=[[0.0, [1.0, 1.0]], [0.34, [0.84, 1.18]], [1.15, [1.14, 0.88]], [1.98, [1.20, 0.80]], [3.708, [1.0, 1.0]]],
                rot_keys=[[0, 15], [1.3, 80], [2.4, 90], [3.708, 92]],
                bob_amp=0.020,
                bob_freq=4.5,
            ),
        ],
    },
    # S12: 746..826f (3.333s) — Wrecker voluntarily surrenders at S.H.I.E.L.D. intake desk
    {
        "id": "S12",
        "startFrame": 746,
        "endFrame": 826,
        "set": "shield_facility",
        "lighting": "shield_cold_steel",
        "fgOcclusion": True,
        "shutter": 0.22,
        "camKeys": [
            [0.0, [-0.08, -5.02, 1.48], [0.0, 0.24, 1.16], 52.0],
            [1.65, [-0.02, -4.60, 1.44], [0.0, 0.24, 1.14], 50.0, "smooth"],
            [3.333, [0.02, -4.26, 1.40], [0.0, 0.24, 1.12], 48.0, "out"],
        ],
        "shakes": [{"at": 0.56, "dur": 0.22, "amp": 0.10}],
        "setOpts": {"showIntakeDesk": True, "deskInFg": True, "showCell": False, "redAlert": False},
        "actors": [
            actor(
                "wrecker",
                [[0.0, [-0.56, 0.04, 0.0]], [0.56, [-0.52, 0.02, 0.08], "out"], [0.82, [-0.51, 0.02, 0.0], "bounce"], [3.333, [-0.46, 0.02, 0.0]]],
                "wrecker_surrender",
                scale=0.90,
                scale_keys=[[0.0, [1.0, 1.0]], [0.56, [1.10, 0.90]], [0.95, [0.96, 1.04]], [3.333, [1.0, 1.0]]],
                rot_keys=[[0.0, -3], [1.4, 5], [3.333, 6]],
                cue="surrender_wrists",
                blink=0,
                bob_amp=0.036,
                bob_freq=9.5,
                sway_deg=2.6,
            ),
            actor(
                "maria_hill",
                [[0.0, [0.58, 0.36, 0.14]], [1.8, [0.58, 0.36, 0.14]], [3.333, [0.58, 0.36, 0.14]]],
                "maria_deadpan_desk",
                scale=0.92,
                rot_keys=[[0.0, 2], [1.5, -3], [2.6, 2], [3.333, -1]],
                bob_amp=0.018,
                bob_freq=2.2,
                sway_deg=1.2,
            ),
        ],
        "overlays": [
            {"type": "voluntary_jail_card", "screenPos": [0.50, 0.56], "wFrac": 0.38, "hFrac": 0.16, "appearAt": 0.50},
            {"type": "callout", "text": "the wrecker", "targetActor": "wrecker", "appearAt": 0.15, "side": "left", "placement": "upper_left", "offsetX": -40, "offsetY": 28},
        ],
    },
    # S13: 826..883f (2.375s) — Ben opens Brooklyn door (FG jamb occlusion pass) to Doom dining
    {
        "id": "S13",
        "startFrame": 826,
        "endFrame": 883,
        "set": "ben_apartment",
        "lighting": "apartment_warm_lamp",
        "fgOcclusion": True,
        "shutter": 0.24,
        "camKeys": [
            [0.0, [-0.26, -5.30, 1.50], [0.0, 0.28, 1.18], 53.0],
            [1.20, [-0.02, -5.05, 1.46], [0.02, 0.28, 1.16], 51.5, "smooth"],
            [2.375, [0.18, -4.82, 1.44], [0.04, 0.28, 1.15], 50.0, "out"],
        ],
        "shakes": [{"at": 0.45, "dur": 0.14, "amp": 0.05}],
        "setOpts": {"showDinnerTable": True, "tableInFg": True, "liftCloche": False, "showDoorJambFg": True},
        "actors": [
            actor(
                "the_thing",
                [[0.0, [-0.98, -0.06, 0.0]], [0.55, [-0.64, 0.04, 0.0], "out"], [1.0, [-0.64, 0.04, 0.04], "bounce"], [2.375, [-0.64, 0.04, 0.0]]],
                "thing_door_freeze",
                scale=0.94,
                scale_keys=[[0.0, [0.96, 1.04]], [0.55, [1.10, 0.90]], [0.95, [0.98, 1.02]], [2.375, [1.0, 1.0]]],
                rot_keys=[[0.0, -8], [0.60, 6], [1.2, -3], [2.375, 0]],
                bob_amp=0.024,
                bob_freq=3.0,
            ),
            actor(
                "infamous_doom",
                [[0.0, [0.58, 0.42, 0.0]], [1.25, [0.58, 0.42, 0.02]], [2.375, [0.58, 0.42, 0.0]]],
                "doom_polite_eat",
                scale=0.88,
                rot_keys=[[0.0, -2], [1.15, 4], [2.375, -2]],
                cue="fork_hand",
                bob_amp=0.022,
                bob_freq=2.6,
            ),
        ],
    },
    # S14: 883..962f (3.292s) — OTS past Ben as Doom lifts silver cloche and bows politely
    {
        "id": "S14",
        "startFrame": 883,
        "endFrame": 962,
        "set": "ben_apartment",
        "lighting": "apartment_warm_lamp",
        "fgOcclusion": True,
        "shutter": 0.20,
        "camKeys": [
            [0.0, [-0.66, -4.30, 1.46], [0.20, 0.38, 1.22], 48.0],
            [1.65, [-0.64, -3.98, 1.44], [0.22, 0.38, 1.21], 46.5, "smooth"],
            [3.292, [-0.62, -3.68, 1.42], [0.24, 0.38, 1.20], 45.0, "out"],
        ],
        "setOpts": {"showDinnerTable": True, "tableInFg": True, "liftCloche": True, "showDoorJambFg": False},
        "vfx": [
            {"type": "teleport_ring", "at": 0.35, "dur": 2.94, "pos": [0.28, 0.12, 1.08], "scale": 0.56, "hollow": True},
        ],
        "actors": [
            actor(
                "the_thing",
                [[0.0, [-0.94, -0.88, 0.0]], [1.65, [-0.94, -0.88, 0.0]], [3.292, [-0.94, -0.88, 0.0]]],
                "thing_ots_disbelief",
                view="back",
                over_fg=True,
                scale=0.94,
                rot_keys=[[0.0, -1], [1.65, 1], [3.292, 0]],
                bob_amp=0.015,
                bob_freq=2.0,
                sway_deg=0.8,
            ),
            actor(
                "infamous_doom",
                [[0.0, [0.46, 0.42, 0.0]], [1.55, [0.46, 0.40, 0.0]], [2.25, [0.46, 0.36, -0.03], "out"], [3.292, [0.46, 0.36, -0.03], "smooth"]],
                "doom_cloche_bow",
                scale=0.90,
                cue="teleport_spark",
                scale_keys=[[0.0, [1.0, 1.0]], [2.25, [1.03, 0.97]], [3.292, [1.03, 0.97]]],
                rot_keys=[[0.0, 0], [1.2, -2], [2.2, 5], [3.291, 6]],
                bob_amp=0.020,
                bob_freq=2.4,
            ),
        ],
    },
    # S15: 962..1002f (1.667s) — Maria Hill & Ben glare deadpan as DENIED stamp slams
    {
        "id": "S15",
        "startFrame": 962,
        "endFrame": 1002,
        "set": "shield_facility",
        "lighting": "shield_cold_steel",
        "shutter": 0.22,
        "camKeys": [
            [0.0, [0.0, -3.95, 1.42], [0.0, 0.10, 1.28], 48.0],
            [1.667, [0.0, -3.45, 1.38], [0.0, 0.10, 1.26], 45.0, "out"],
        ],
        "shakes": [{"at": 0.54, "dur": 0.20, "amp": 0.10}],
        "setOpts": {"showIntakeDesk": False, "showCell": False, "redAlert": False},
        "vfx": [
            {"type": "denied_stamp", "at": 0.50, "dur": 1.15, "screenPos": [0.50, 0.21], "wFrac": 0.58, "hFrac": 0.18},
        ],
        "actors": [
            actor(
                "maria_hill",
                [[0.0, [-0.42, 0.08, 0.0]], [0.85, [-0.44, 0.06, 0.0]], [1.667, [-0.42, 0.08, 0.0]]],
                "maria_deny",
                scale=0.88,
                rot_keys=[[0.0, 0], [0.55, -6], [1.05, 5], [1.667, -3]],
                blink=0,
                bob_amp=0.018,
                bob_freq=2.4,
            ),
            actor(
                "the_thing",
                [[0.0, [0.44, 0.12, 0.0]], [0.85, [0.46, 0.10, 0.0]], [1.667, [0.44, 0.12, 0.0]]],
                "thing_deny",
                scale=0.88,
                rot_keys=[[0.0, 0], [0.55, 6], [1.05, -5], [1.667, 2]],
                blink=0,
                bob_amp=0.020,
                bob_freq=2.2,
            ),
        ],
    },
    # S16: 1002..1045f (1.792s) — Red alert containment cell (FG cyan laser bars pass!)
    {
        "id": "S16",
        "startFrame": 1002,
        "endFrame": 1045,
        "set": "shield_facility",
        "lighting": "shield_red_alert",
        "fgOcclusion": True,
        "shutter": 0.24,
        "camKeys": [
            [0.0, [0.24, -4.45, 2.72], [0.0, 0.30, 1.06], 50.0],
            [1.792, [0.0, -3.72, 1.88], [0.0, 0.30, 1.02], 47.0, "out"],
        ],
        "shakes": [{"at": 0.85, "dur": 0.20, "amp": 0.05}],
        "setOpts": {"showCell": True, "showCellLasersFg": True, "redAlert": True},
        "vfx": [
            {"type": "cell_lasers", "at": 0.0, "dur": 1.792, "pos": [0.0, 0.18, 0.70], "targetPos": [0.0, 0.18, 0.70], "scale": 1.0, "securityHud": True},
        ],
        "actors": [
            actor(
                "infamous_doom",
                [[0.0, [0.0, 0.30, -0.04]], [0.95, [0.0, 0.30, -0.02]], [1.792, [0.0, 0.30, -0.04]]],
                "doom_cell_chill",
                scale=0.92,
                rot_keys=[[0.0, -3], [0.9, 2], [1.792, 5]],
                bob_amp=0.014,
                bob_freq=2.0,
                sway_deg=1.0,
            ),
        ],
    },
    # S17: 1045..1082f (1.542s) — Ghostly Cynthia von Doom steps out of emerald mist
    {
        "id": "S17",
        "startFrame": 1045,
        "endFrame": 1082,
        "set": "shield_facility",
        "lighting": "shield_cold_steel",
        "shutter": 0.24,
        "camKeys": [
            [0.0, [0.0, -4.82, 1.48], [0.04, 0.18, 1.24], 50.0],
            [1.542, [0.06, -4.08, 1.42], [0.04, 0.18, 1.22], 46.0, "out"],
        ],
        "setOpts": {"showCell": False, "spectralGlow": True, "redAlert": False},
        "vfx": [
            {"type": "spectral_mist", "at": 0.0, "dur": 1.542, "pos": [-0.52, 0.22, 0.35], "scale": 1.35},
        ],
        "actors": [
            actor(
                "cynthia_doom",
                [[0.0, [-0.72, 0.24, 0.06]], [0.85, [-0.52, 0.18, 0.10], "out"], [1.542, [-0.48, 0.16, 0.06], "smooth"]],
                "cynthia_appear",
                scale=0.86,
                rot_keys=[[0.0, -6], [0.9, 4], [1.542, -2]],
                cue="spectral_glow",
                bob_amp=0.044,
                bob_freq=2.4,
                sway_deg=2.4,
            ),
            actor(
                "infamous_doom",
                [[0.0, [0.42, 0.14, 0.0]], [0.65, [0.44, 0.14, 0.0]], [1.10, [0.68, 0.22, 0.04], "out"], [1.542, [0.66, 0.22, 0.0], "bounce"]],
                "doom_shocked_mom",
                scale=0.90,
                scale_keys=[[0.0, [1.0, 1.0]], [0.95, [0.93, 1.08]], [1.35, [1.06, 0.94]], [1.542, [1.0, 1.0]]],
                rot_keys=[[0.0, 0], [0.85, 11], [1.542, 6]],
                bob_amp=0.028,
                bob_freq=4.0,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "cynthia doom", "targetActor": "cynthia_doom", "appearAt": 0.22, "side": "left"},
        ],
    },
    # S18: 1082..1138f (2.333s) — Fake Reed manipulates Ben Grimm in apartment
    {
        "id": "S18",
        "startFrame": 1082,
        "endFrame": 1138,
        "set": "ben_apartment",
        "lighting": "apartment_warm_lamp",
        "shutter": 0.22,
        "camKeys": [
            [0.0, [-0.08, -4.58, 1.48], [0.04, 0.08, 1.24], 50.0],
            [2.333, [0.04, -3.94, 1.44], [0.04, 0.08, 1.22], 46.0, "out"],
        ],
        "setOpts": {"showDinnerTable": False, "showDoorJambFg": False},
        "actors": [
            actor(
                "fake_reed",
                [[0.0, [-0.56, 0.04, 0.0]], [1.15, [-0.48, 0.02, 0.0], "out"], [2.333, [-0.46, 0.0, 0.0]]],
                "reed_whisper_smirk",
                scale=0.90,
                rot_keys=[[0.0, 3], [1.1, 7], [1.85, -3], [2.333, -4]],
                bob_amp=0.024,
                bob_freq=2.8,
            ),
            actor(
                "the_thing",
                [[0.0, [0.56, 0.10, 0.0]], [1.3, [0.54, 0.08, 0.0]], [1.75, [0.54, 0.06, 0.05], "out"], [2.333, [0.54, 0.06, 0.0], "bounce"]],
                "thing_convinced_rage",
                scale=0.90,
                scale_keys=[[0.0, [1.0, 1.0]], [1.75, [0.95, 1.06]], [2.1, [1.06, 0.94]], [2.333, [1.0, 1.0]]],
                rot_keys=[[0.0, -4], [1.25, -6], [1.85, 6], [2.333, 4]],
                blink=0,
                bob_amp=0.028,
                bob_freq=3.8,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "reed richards", "targetActor": "fake_reed", "appearAt": 0.0, "side": "right", "placement": "upper_right", "offsetX": -55, "offsetY": 20},
        ],
    },
    # S19: 1138..1191f (2.208s) — Fake Reed glitches hellfire red before dissolving
    {
        "id": "S19",
        "startFrame": 1138,
        "endFrame": 1191,
        "set": "pegasus_courtyard",
        "lighting": "hellfire_clash_night",
        "shutter": 0.26,
        "camKeys": [
            [0.0, [0.0, -4.12, 1.38], [0.0, 0.04, 1.32], 49.0],
            [2.208, [0.0, -3.55, 1.34], [0.0, 0.02, 1.36], 46.0, "in"],
        ],
        "shakes": [{"at": 1.55, "dur": 0.55, "amp": 0.08}],
        "setOpts": {"showRift": True, "showEmbers": True, "riftScale": 0.72},
        "vfx": [
            {"type": "hellfire_embers", "at": 0.0, "dur": 2.208, "pos": [0.0, 0.10, 0.80], "scale": 1.15},
            {"type": "red_ash_dissolve", "at": 0.25, "dur": 1.05, "pos": [-0.54, 0.24, 0.78], "scale": 1.5},
            {"type": "reed_to_mephisto_dissolve", "at": 2.16, "dur": 0.048, "pos": [0.0, 0.0, 1.16], "scale": 1.2},
        ],
        "actors": [
            actor(
                "cynthia_doom",
                [[0.0, [-0.54, 0.26, 0.06]], [1.10, [-0.56, 0.28, 0.14]]],
                "cynthia_appear",
                scale=0.82,
                alpha_keys=[[0.0, 0.88], [0.55, 0.62], [1.10, 0.0]],
                cue="spectral_glow",
                bob_amp=0.032,
                bob_freq=2.2,
                sway_deg=2.0,
            ),
            actor(
                "fake_reed",
                [[0.0, [0.0, 0.0, 0.0]], [1.4, [0.0, 0.0, 0.02]], [2.208, [0.0, 0.0, 0.02]]],
                "reed_glitch_evil",
                scale=1.02,
                scale_keys=[[0.0, [1.0, 1.0]], [1.55, [0.98, 1.04]], [2.208, [1.02, 1.0]]],
                rot_keys=[[0.0, 0], [0.9, -4], [1.65, 5], [2.208, -2]],
                cue="mephisto_eyes",
                cue_at=0.55,
                bob_amp=0.024,
                bob_freq=5.8,
            ),
        ],
    },
    # S20: 1191..1227f (1.500s) — Aligned dissolve: MEPHISTO erupts out of hellfire rift!
    {
        "id": "S20",
        "startFrame": 1191,
        "endFrame": 1227,
        "set": "pegasus_courtyard",
        "lighting": "hellfire_clash_night",
        "shutter": 0.34,
        "camKeys": [
            [0.0, [0.0, -4.45, 1.08], [0.0, 0.0, 1.40], 48.0],
            [0.65, [0.0, -4.22, 1.12], [0.0, 0.0, 1.46], 44.0, "out"],
            [1.500, [0.0, -3.85, 1.18], [0.0, 0.0, 1.54], 39.0, "in"],
        ],
        "shakes": [{"at": 0.06, "dur": 0.42, "amp": 0.19}],
        "setOpts": {"showRift": True, "showEmbers": True, "riftScale": 1.15},
        "vfx": [
            {"type": "flash", "at": 0.0, "dur": 0.18, "color": "#fca5a5"},
            {"type": "hellfire_embers", "at": 0.0, "dur": 1.500, "pos": [0.0, 0.12, 1.02], "scale": 1.5},
            {"type": "impact_ring", "at": 0.06, "dur": 0.58, "pos": [0.0, 0.0, 1.24], "color": "#ef4444", "radius": 2.2, "layer": "back"},
        ],
        "actors": [
            actor(
                "mephisto",
                [[0.0, [0.0, 0.0, -0.08]], [0.35, [0.0, 0.0, 0.18], "out"], [0.95, [0.0, 0.0, 0.24], "smooth"], [1.500, [0.0, 0.0, 0.34], "out"]],
                "mephisto_reveal",
                scale=1.02,
                scale_keys=[[0.0, [0.84, 1.24]], [0.32, [1.18, 0.88]], [0.85, [0.98, 1.06]], [1.500, [1.08, 1.06]]],
                rot_keys=[[0.0, -6], [0.35, 8], [0.95, -5], [1.500, 3]],
                cue="hellfire_hands",
                bob_amp=0.052,
                bob_freq=4.4,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "mephisto", "targetActor": "mephisto", "appearAt": 0.22, "side": "right"},
        ],
    },
    # S21: 1227..1311f (3.500s) — OTS past Doom as towering Mephisto dangles Reed mask
    {
        "id": "S21",
        "startFrame": 1227,
        "endFrame": 1311,
        "set": "pegasus_courtyard",
        "lighting": "hellfire_clash_night",
        "shutter": 0.26,
        "camKeys": [
            [0.0, [-0.96, -3.65, 1.22], [0.22, 0.44, 1.46], 48.0],
            [1.75, [-0.80, -3.86, 1.19], [0.22, 0.45, 1.47], 48.5, "smooth"],
            [3.500, [-0.68, -4.05, 1.16], [0.22, 0.46, 1.48], 49.0, "out"],
        ],
        "setOpts": {"showRift": True, "showEmbers": True, "riftScale": 1.08},
        "vfx": [
            {"type": "hellfire_embers", "at": 0.0, "dur": 3.500, "pos": [0.20, 0.35, 1.12], "scale": 1.35},
        ],
        "actors": [
            actor(
                "infamous_doom",
                [[0.0, [-0.62, -0.92, 0.0]], [1.8, [-0.60, -0.90, 0.0]], [3.500, [-0.58, -0.88, 0.0]]],
                "doom_ots_defiant",
                view="back",
                scale=1.14,
                rot_keys=[[0.0, -2], [1.6, 3], [3.500, -1]],
                cue="repulsor_glow",
                bob_amp=0.012,
                bob_freq=2.8,
            ),
            actor(
                "mephisto",
                [[0.0, [0.42, 0.52, 0.16]], [1.6, [0.38, 0.48, 0.30]], [3.500, [0.40, 0.50, 0.22]]],
                "mephisto_dangle_mask",
                scale=1.04,
                rot_keys=[[0.0, -5], [1.5, 6], [2.7, -4], [3.500, 3]],
                cue="reed_mask_prop",
                bob_amp=0.056,
                bob_freq=2.8,
                sway_deg=2.8,
            ),
        ],
    },
    # S22: 1311..1352f (1.708s) — Heroic Doom + Doctor Strange team-up (FG barricade pass!)
    {
        "id": "S22",
        "startFrame": 1311,
        "endFrame": 1352,
        "set": "pegasus_courtyard",
        "lighting": "hellfire_clash_night",
        "fgOcclusion": True,
        "shutter": 0.30,
        "camKeys": [
            [0.0, [0.0, -5.36, 1.08], [0.0, 0.14, 1.32], 53.0],
            [1.708, [0.06, -4.64, 1.54], [0.0, 0.14, 1.38], 49.0, "out"],
        ],
        "shakes": [{"at": 0.85, "dur": 0.20, "amp": 0.06}],
        "setOpts": {"showRift": True, "showEmbers": True, "showBarricadeFg": True, "riftScale": 1.12},
        "vfx": [
            {"type": "hellfire_embers", "at": 0.0, "dur": 1.708, "pos": [0.0, 0.25, 1.02], "scale": 1.35},
        ],
        "actors": [
            actor(
                "infamous_doom",
                [[0.0, [-0.58, 0.12, 0.0]], [0.95, [-0.54, 0.08, 0.04]], [1.708, [-0.54, 0.08, 0.0]]],
                "doom_teamup_charge",
                scale=0.92,
                scale_keys=[[0.0, [1.0, 1.0]], [0.85, [0.95, 1.06]], [1.708, [1.04, 0.98]]],
                rot_keys=[[0.0, -6], [0.85, 5], [1.708, -2]],
                cue="repulsor_glow",
                bob_amp=0.036,
                bob_freq=4.0,
            ),
            actor(
                "doctor_strange",
                [[0.0, [0.62, 0.18, 0.54]], [0.95, [0.56, 0.14, 0.26], "out"], [1.708, [0.54, 0.12, 0.22], "smooth"]],
                "strange_eldritch",
                scale=0.90,
                scale_keys=[[0.0, [0.90, 1.12]], [0.95, [1.06, 0.95]], [1.708, [1.0, 1.0]]],
                rot_keys=[[0.0, 10], [0.95, -5], [1.708, 2]],
                cue="eldritch_shields",
                bob_amp=0.048,
                bob_freq=3.0,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "doctor strange", "targetActor": "doctor_strange", "appearAt": 0.25, "side": "right"},
        ],
    },
    # S23: 1352..1417f (2.708s) — Climactic tri-beam + eldritch blast vaporizes Mephisto!
    {
        "id": "S23",
        "startFrame": 1352,
        "endFrame": 1417,
        "set": "pegasus_courtyard",
        "lighting": "tribeam_white_flash",
        "shutter": 0.40,
        "camKeys": [
            [0.0, [0.0, -5.85, 1.40], [0.0, 0.35, 1.18], 55.0],
            [0.32, [0.04, -5.58, 1.43], [0.0, 0.35, 1.20], 53.0, "in"],
            [2.708, [0.08, -5.32, 1.46], [0.0, 0.35, 1.22], 51.0, "out"],
        ],
        "shakes": [{"at": 0.20, "dur": 0.62, "amp": 0.23}, {"at": 1.92, "dur": 0.30, "amp": 0.14}],
        "setOpts": {"showRift": True, "showEmbers": True, "tribeamFlash": True, "riftClosing": True, "riftScale": 1.25},
        "vfx": [
            {"type": "flash", "at": 0.18, "dur": 0.24, "color": "#e0f2fe"},
            {"type": "speedlines", "at": 0.16, "dur": 1.90, "color": "rgba(186,230,253,0.48)"},
            {"type": "tri_beam", "at": 0.05, "dur": 1.90, "from": [-0.20, -0.30, 0.72], "to": [0.66, 0.28, 1.20]},
            {"type": "eldritch_beam", "at": 0.08, "dur": 1.85, "from": [-0.66, 0.16, 1.74], "to": [0.66, 0.28, 1.24]},
            {"type": "impact_ring", "at": 0.12, "dur": 1.05, "pos": [0.66, 0.28, 1.20], "color": "#67e8f9", "radius": 2.4},
        ],
        "actors": [
            actor(
                "doctor_strange",
                [[0.0, [-0.94, 0.16, 1.08]], [1.35, [-0.90, 0.14, 1.18]], [2.708, [-0.88, 0.14, 1.22]]],
                "strange_eldritch",
                scale=0.76,
                rot_keys=[[0.0, -4], [0.30, 8], [1.6, 3], [2.708, -2]],
                cue="eldritch_shields",
                bob_amp=0.036,
                bob_freq=3.2,
            ),
            actor(
                "infamous_doom",
                [[0.0, [-0.38, -0.36, 0.0]], [1.35, [-0.34, -0.36, 0.0]], [2.708, [-0.32, -0.36, 0.0]]],
                "doom_tribeam_fire",
                scale=0.88,
                scale_keys=[[0.0, [0.97, 1.03]], [0.24, [1.08, 0.93]], [1.85, [1.02, 0.98]], [2.708, [1.0, 1.0]]],
                rot_keys=[[0.0, 3], [0.26, -8], [1.4, -4], [2.708, 0]],
                cue="tri_beam",
                bob_amp=0.025,
                bob_freq=8.5,
            ),
            actor(
                "mephisto",
                [
                    [0.0, [0.64, 0.24, 0.36]],
                    [1.10, [0.74, 0.48, 0.86], "out"],
                    [1.95, [0.58, 1.15, 1.52], "in"],
                    [2.708, [0.52, 1.35, 1.65]],
                ],
                "mephisto_vaporized",
                scale=0.84,
                rot_keys=[[0, 8], [1.1, 32], [2.0, 58], [2.708, 70]],
                alpha_keys=[[0.0, 1.0], [1.55, 1.0], [2.05, 0.0], [2.708, 0.0]],
                bob_amp=0.042,
                bob_freq=10.0,
            ),
        ],
    },
    # S24: 1417..1510f (3.875s) — Seamless loop callback to S01: Tony sleeps, Doom kicks back
    {
        "id": "S24",
        "startFrame": 1417,
        "endFrame": 1510,
        "set": "stark_lab",
        "lighting": "stark_lab_coma",
        "fgOcclusion": True,
        "shutter": 0.20,
        "camKeys": [
            [0.0, [0.02, -4.72, 1.44], [0.02, 0.24, 1.08], 47.0],
            [1.95, [0.04, -5.20, 1.50], [0.02, 0.24, 1.10], 49.5, "smooth"],
            [3.875, [0.06, -5.65, 1.56], [0.02, 0.24, 1.12], 52.0, "out"],
        ],
        "setOpts": {"showMedPod": True, "showArmorBay": True, "showSwivelChair": True, "showConsole": False},
        "vfx": [
            {"type": "ekg_panel", "at": 0.0, "dur": 3.875, "screenPos": [0.27, 0.13], "wFrac": 0.42, "hFrac": 0.14},
            {"type": "employee_plaque", "at": 0.30, "dur": 3.575, "screenPos": [0.71, 0.14], "wFrac": 0.49, "hFrac": 0.16},
        ],
        "actors": [
            actor(
                "tony_ai",
                [[0.0, [-0.56, 0.28, 0.34]], [1.94, [-0.56, 0.28, 0.35]], [3.875, [-0.56, 0.28, 0.34]]],
                "tony_sleep",
                scale=0.70,
                scale_keys=[[0.0, [1.0, 1.0]], [1.94, [1.02, 1.01]], [3.875, [1.0, 1.0]]],
                rot_keys=[[0.0, -14], [1.94, -12], [3.875, -14]],
                cue="coma_gown",
                blink=0,
                no_shadow=True,
                bob_amp=0.012,
                bob_freq=1.6,
                sway_deg=0.8,
            ),
            actor(
                "infamous_doom",
                [[0.0, [0.70, 0.06, -0.02]], [1.8, [0.70, 0.08, -0.05]], [3.875, [0.70, 0.08, -0.05]]],
                "doom_kicker_chair",
                scale=0.86,
                rot_keys=[[0.0, 0], [1.8, -2], [3.875, -2]],
                cue="seated_chill",
                no_shadow=True,
                bob_amp=0.020,
                bob_freq=2.0,
                sway_deg=1.4,
            ),
        ],
    },
]

# Strict frame continuity and contract validation
assert len(SHOTS) == 24, f"Expected 24 shots, got {len(SHOTS)}"
assert SHOTS[0]["startFrame"] == 0, "S01 must start at frame 0"
assert SHOTS[-1]["endFrame"] == TOTAL_FRAMES, f"Expected endFrame={TOTAL_FRAMES}, got {SHOTS[-1]['endFrame']}"
for i in range(1, len(SHOTS)):
    assert SHOTS[i]["startFrame"] == SHOTS[i - 1]["endFrame"], f"Gap before {SHOTS[i]['id']}"

ALLOWED_ACTORS = {
    "infamous_doom", "tony_ai", "maria_hill", "diablo", "the_thing", "the_hood",
    "wrecker", "cynthia_doom", "fake_reed", "mephisto", "doctor_strange",
}
ALLOWED_CUES = {
    "repulsor_glow", "tri_beam", "teleport_spark", "fork_hand",
    "coma_gown", "hologram", "green_vial", "crowbar", "no_gun",
    "spectral_glow", "reed_mask_prop", "hellfire_hands", "eldritch_shields",
    "mephisto_eyes", "surrender_wrists", "seated_chill",
}
ALLOWED_BEATS = {
    "tony_sleep", "tony_ai_shock", "doom_size_up", "doom_suit_hero", "doom_blast_diablo",
    "doom_ots_point", "doom_deadpan_swipe", "doom_calm_teleport", "doom_roof_smash",
    "doom_polite_eat", "doom_cloche_bow", "doom_cell_chill", "doom_shocked_mom",
    "doom_ots_defiant", "doom_teamup_charge", "doom_tribeam_fire", "doom_kicker_chair",
    "maria_rescued", "maria_deadpan_desk", "maria_deny", "diablo_blasted",
    "thing_charge_punch", "thing_whiff_confused", "thing_door_freeze", "thing_ots_disbelief",
    "thing_deny", "thing_convinced_rage", "hood_brief_panic", "hood_meltdown",
    "hood_vote_look_up", "hood_blasted", "wrecker_shiver_bar", "wrecker_vote_look_up",
    "wrecker_surrender", "cynthia_appear", "reed_whisper_smirk", "reed_glitch_evil",
    "mephisto_reveal", "mephisto_dangle_mask", "mephisto_vaporized", "strange_eldritch",
}
ALLOWED_VFX = {
    "flash", "speedlines", "impact_ring", "repulsor_beam", "tri_beam", "teleport_ring",
    "green_vial_burst", "ekg_panel", "badge_flip", "resume_toss", "console_override",
    "denied_stamp", "cell_lasers", "spectral_mist", "hellfire_embers", "eldritch_beam",
    "employee_plaque", "reed_to_mephisto_dissolve", "red_ash_dissolve",
}
ALLOWED_OVERLAYS = {"callout", "voluntary_jail_card"}

seen_beats = set()
seen_cues = set()
seen_vfx = set()
for s in SHOTS:
    assert s["camKeys"], f"{s['id']} missing camKeys"
    for a in s["actors"]:
        assert a["id"] in ALLOWED_ACTORS, f"Unknown actor {a['id']}"
        assert a["beatKey"] in ALLOWED_BEATS, f"Unknown beatKey {a['beatKey']}"
        seen_beats.add(a["beatKey"])
        if "cue" in a:
            assert a["cue"] in ALLOWED_CUES, f"Unknown cue {a['cue']}"
            seen_cues.add(a["cue"])
    for v in s.get("vfx", []):
        assert v["type"] in ALLOWED_VFX, f"Unknown vfx {v['type']}"
        seen_vfx.add(v["type"])
    for o in s.get("overlays", []):
        assert o["type"] in ALLOWED_OVERLAYS, f"Unknown overlay {o['type']}"

assert seen_beats == ALLOWED_BEATS, f"Missing beats: {ALLOWED_BEATS - seen_beats}"
assert seen_cues == ALLOWED_CUES, f"Missing cues: {ALLOWED_CUES - seen_cues}"
assert seen_vfx == ALLOWED_VFX, f"Missing vfx: {ALLOWED_VFX - seen_vfx}"

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(
    json.dumps(
        {"fps": FPS, "totalFrames": TOTAL_FRAMES, "width": 1080, "height": 1920, "shots": SHOTS},
        indent=2,
    )
    + "\n"
)
print(f"Wrote {OUT} ({len(SHOTS)} shots, {TOTAL_FRAMES} frames = {TOTAL_FRAMES / FPS:.3f}s)")
print(f"Verified coverage: {len(seen_beats)}/{len(ALLOWED_BEATS)} beats, {len(seen_cues)}/{len(ALLOWED_CUES)} cues, {len(seen_vfx)}/{len(ALLOWED_VFX)} vfx")
