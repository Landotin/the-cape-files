"""Build the single source-of-truth kinetic shot manifest:
`episodes/nightcrawler-plothole/direction/bob_shots.json`.

All coordinates are strictly **Bob Z-up** (X right, Y forward/into screen, Z up;
camera sits at -Y looking toward +Y) so Bob v1.3.1 path tracing and the 2.5D
CutoutCharacter compositor share exact mathematical projection with zero drift.
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "episodes" / "nightcrawler-plothole" / "direction" / "bob_shots.json"

# Helper: keep actor specs super readable & full of physical squash/stretch + motion!
def actor(
    aid: str,
    pos_keys: list,
    beat_key: str,
    *,
    scale: float = 1.0,
    scale_keys: list | None = None,
    rot_keys: list | None = None,
    cue: str | None = None,
    view: str = "front",
    blink: float | None = None,
    flip_x: bool = False,
    bob_amp: float = 0.035,
    bob_freq: float = 3.2,
    sway_deg: float = 2.8,
) -> dict:
    d = {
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
    if cue:
        d["cue"] = cue
    if blink is not None:
        d["blink"] = blink
    return d


SHOTS = [
    # S01: 0..95f (3.96s) "Why the fuck didn't they send Nightcrawler instead of Wade and Logan?"
    {
        "id": "S01",
        "startFrame": 0,
        "endFrame": 95,
        "set": "war_room",
        "shutter": 0.28,
        "camKeys": [
            [0.0, [-0.15, -6.15, 1.62], [0.0, 0.35, 1.25], 50.0],
            [1.6, [0.10, -5.55, 1.50], [0.08, 0.35, 1.22], 49.0, "out"],
            [3.96, [0.22, -4.95, 1.44], [0.24, 0.25, 1.18], 47.0, "smooth"],
        ],
        "shakes": [{"at": 1.32, "dur": 0.22, "amp": 0.07}],
        "setOpts": {"showBomb": True, "bombPos": [0.0, 1.85, 0.84], "bombScale": 0.78},
        "vfx": [{"type": "bamf_burst", "at": 1.22, "dur": 0.75, "pos": [0.80, 0.16, 1.05], "scale": 1.9}],
        "actors": [
            actor(
                "deadpool",
                [[0.0, [-0.95, 0.15, 0.0]], [0.6, [-0.76, 0.10, 0.16], "out"], [0.85, [-0.74, 0.10, 0.0], "bounce"], [2.2, [-0.82, 0.02, 0.0]], [3.96, [-0.74, 0.05, 0.0]]],
                "wade_pickme",
                scale=0.90,
                scale_keys=[[0.0, [1.0, 1.0]], [0.6, [0.92, 1.10]], [0.85, [1.10, 0.90]], [1.15, [1.0, 1.0]], [3.96, [1.0, 1.0]]],
                rot_keys=[[0.0, -4], [0.7, 6], [1.9, -5], [3.96, 4]],
                bob_amp=0.05,
                bob_freq=4.5,
            ),
            actor(
                "wolverine",
                [[0.0, [-0.04, -0.25, 0.0]], [1.1, [-0.04, -0.06, 0.0], "out"], [2.4, [-0.10, -0.22, 0.0]], [3.96, [-0.04, -0.14, 0.0]]],
                "logan_grump",
                scale=0.92,
                cue="claws",
                rot_keys=[[0.0, 0], [1.1, -5], [2.4, 4], [3.96, -2]],
                bob_amp=0.035,
                bob_freq=3.8,
            ),
            actor(
                "nightcrawler",
                [[0.0, [0.82, 0.16, 2.65]], [1.18, [0.82, 0.16, 2.65], "hold"], [1.34, [0.80, 0.14, -0.05], "in"], [1.50, [0.76, 0.12, 0.12], "out"], [1.72, [0.76, 0.12, 0.0], "bounce"], [3.96, [0.74, 0.10, 0.0]]],
                "kurt_pop",
                scale=0.90,
                cue="bamf",
                scale_keys=[[0.0, [0.05, 0.05]], [1.18, [0.05, 0.05]], [1.26, [0.76, 1.32]], [1.38, [1.22, 0.78]], [1.62, [0.95, 1.06]], [1.85, [1.0, 1.0]], [3.96, [1.0, 1.0]]],
                rot_keys=[[1.22, 16], [1.45, -8], [1.8, 3], [3.96, -3]],
                bob_amp=0.045,
                bob_freq=4.2,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "nightcrawler", "targetActor": "nightcrawler", "color": "#F6F5F0", "halo": True, "fontSize": 56, "appearAt": 1.48},
        ],
    },
    # S02: 95..148f (2.21s) "Like, he literally teleports!" — triple zig-zag BAMF dash!
    {
        "id": "S02",
        "startFrame": 95,
        "endFrame": 148,
        "set": "incursion_orbit",
        "shutter": 0.35,
        "camKeys": [
            [0.0, [-0.35, -4.95, 1.25], [0.0, 0.6, 1.65], 50.0],
            [1.1, [0.28, -4.15, 1.48], [0.10, 0.6, 1.62], 47.0, "out"],
            [2.21, [0.0, -3.55, 1.38], [0.0, 0.5, 1.55], 45.0, "smooth"],
        ],
        "shakes": [{"at": 0.14, "dur": 0.24, "amp": 0.10}, {"at": 0.90, "dur": 0.22, "amp": 0.08}],
        "setOpts": {"showBamf": True, "showBomb": True, "bombPos": [0.34, -0.22, 1.32], "bombScale": 0.64, "planetsScale": 0.92, "planetsY": 2.35, "planetsZ": 3.8},
        "vfx": [
            {"type": "flash", "at": 0.0, "dur": 0.12, "color": "#c4b5fd"},
            {"type": "speedlines", "at": 0.0, "dur": 2.21, "color": "rgba(196,181,253,0.45)"},
            {"type": "bamf_burst", "at": 0.02, "dur": 0.55, "pos": [-0.85, 0.0, 1.55], "scale": 1.8},
            {"type": "bamf_burst", "at": 0.80, "dur": 0.55, "pos": [0.85, 0.0, 1.95], "scale": 1.9},
            {"type": "bamf_burst", "at": 1.35, "dur": 0.70, "pos": [-0.14, 0.0, 1.25], "scale": 2.1},
        ],
        "actors": [
            actor(
                "nightcrawler",
                [
                    [0.0, [-0.85, 0.0, 0.72]],
                    [0.72, [-0.55, -0.1, 0.92], "out"],
                    [0.78, [0.82, 0.1, 1.15], "hold"],
                    [1.28, [0.58, -0.05, 1.05], "out"],
                    [1.34, [-0.14, 0.0, 0.55], "hold"],
                    [2.21, [-0.08, -0.12, 0.78], "smooth"],
                ],
                "kurt_bamf_hero",
                scale=0.98,
                cue="bamf",
                blink=0,
                scale_keys=[[0.0, [0.65, 1.30]], [0.18, [1.14, 0.88]], [0.35, [1.0, 1.0]], [0.76, [0.2, 1.4]], [0.88, [1.18, 0.84]], [1.05, [1.0, 1.0]], [1.32, [0.2, 1.4]], [1.46, [1.18, 0.84]], [1.7, [1.0, 1.0]], [2.21, [1.02, 0.98]]],
                rot_keys=[[0.0, -18], [0.5, -10], [0.82, 18], [1.25, 10], [1.38, -12], [2.21, 5]],
                bob_amp=0.06,
                bob_freq=6.0,
            ),
        ],
    },
    # S03: 148..210f (2.58s) "Before you call Cyclops a complete dumbass,"
    {
        "id": "S03",
        "startFrame": 148,
        "endFrame": 210,
        "set": "war_room",
        "shutter": 0.22,
        "camKeys": [
            [0.0, [0.28, -3.75, 1.42], [0.0, 0.0, 1.24], 45.0],
            [1.1, [-0.10, -3.15, 1.38], [0.0, 0.0, 1.26], 42.0, "out"],
            [2.58, [0.0, -2.92, 1.36], [0.0, 0.0, 1.26], 41.0, "smooth"],
        ],
        "setOpts": {"showBomb": True, "bombPos": [0.0, 1.85, 0.84], "bombScale": 0.78},
        "actors": [
            actor(
                "cyclops",
                [[0.0, [0.18, 0.0, 0.0]], [0.65, [0.0, -0.14, 0.0], "out"], [1.4, [-0.08, -0.10, 0.0]], [2.58, [0.0, -0.16, 0.0]]],
                "scott_sigh",
                scale=0.98,
                blink=0,
                rot_keys=[[0.0, 5], [0.55, -6], [1.1, 5], [1.65, -4], [2.58, 0]],
                scale_keys=[[0.0, [1.0, 1.0]], [0.65, [1.06, 0.94]], [1.0, [0.98, 1.03]], [2.58, [1.0, 1.0]]],
                bob_amp=0.03,
                bob_freq=3.5,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "cyclops", "targetActor": "cyclops", "color": "#F6F5F0", "halo": True, "fontSize": 58, "appearAt": 0.55},
        ],
    },
    # S04: 210..248f (1.58s) "just hear me out."
    {
        "id": "S04",
        "startFrame": 210,
        "endFrame": 248,
        "set": "war_room",
        "shutter": 0.25,
        "camKeys": [
            [0.0, [-1.05, -4.35, 1.50], [0.35, 0.45, 1.20], 48.0],
            [1.58, [-0.52, -3.55, 1.44], [0.35, 0.45, 1.20], 45.0, "out"],
        ],
        "setOpts": {"showBomb": True, "bombPos": [0.22, 1.85, 0.84], "bombScale": 0.78},
        "actors": [
            actor(
                "cyclops",
                [[0.0, [-0.82, -0.82, 0.0]], [0.7, [-0.68, -0.78, 0.0], "out"], [1.58, [-0.72, -0.82, 0.0]]],
                "scott_back",
                view="back",
                scale=1.04,
                rot_keys=[[0.0, -3], [0.7, 5], [1.58, 2]],
                bob_amp=0.03,
            ),
            actor(
                "nightcrawler",
                [[0.0, [0.58, 0.22, 0.0]], [0.55, [0.82, 0.30, 0.14], "out"], [0.82, [0.88, 0.34, 0.0], "bounce"], [1.58, [0.96, 0.36, 0.0]]],
                "kurt_shrug_no",
                scale=0.92,
                rot_keys=[[0.0, 0], [0.55, 9], [1.0, -6], [1.58, 4]],
                bob_amp=0.04,
                bob_freq=4.5,
            ),
        ],
    },
    # S05: 248..328f (3.33s) "First of all, my goat Kurt can't even jump across universes."
    {
        "id": "S05",
        "startFrame": 248,
        "endFrame": 328,
        "set": "incursion_orbit",
        "shutter": 0.30,
        "camKeys": [
            [0.0, [0.0, -7.25, 1.75], [0.0, 1.5, 1.85], 54.0],
            [1.6, [0.32, -6.55, 1.65], [0.0, 1.5, 1.85], 52.0, "out"],
            [3.33, [-0.15, -5.85, 1.58], [0.0, 1.5, 1.80], 50.0, "smooth"],
        ],
        "shakes": [{"at": 1.48, "dur": 0.26, "amp": 0.11}],
        "setOpts": {"showBamf": False, "showBomb": False, "planetsScale": 0.80, "planetsY": 2.95, "planetsZ": 4.2},
        "vfx": [{"type": "impact_ring", "at": 1.46, "dur": 0.55, "pos": [0.72, 0.0, 1.32], "color": "#f59e0b", "radius": 1.4}],
        "actors": [
            actor(
                "nightcrawler",
                [
                    [0.0, [-0.95, -0.45, 0.18]],
                    [0.75, [-0.35, -0.50, 0.55], "out"],
                    [1.46, [0.58, -0.50, 0.42], "in"],
                    [1.70, [-0.28, -0.50, 0.08], "out"],
                    [2.10, [-0.12, -0.50, 0.22], "bounce"],
                    [3.33, [0.0, -0.50, 0.06], "smooth"],
                ],
                "kurt_shrug_no",
                scale=0.90,
                scale_keys=[[0.0, [0.95, 1.05]], [1.46, [0.68, 1.35]], [1.62, [1.26, 0.74]], [1.95, [0.96, 1.04]], [3.33, [1.0, 1.0]]],
                rot_keys=[[0.0, -14], [1.46, 22], [1.72, -26], [2.2, 8], [3.33, -4]],
                bob_amp=0.05,
                bob_freq=4.2,
            ),
        ],
    },
    # S06: 328..392f (2.67s) "X2 rules: line of sight and 2 miles max,"
    {
        "id": "S06",
        "startFrame": 328,
        "endFrame": 392,
        "set": "corkboard",
        "shutter": 0.0,
        "camKeys": [
            [0.0, [0.0, -7.45, 2.08], [0.0, 0.16, 2.04], 48.0],
            [2.67, [0.0, -6.55, 2.08], [0.0, 0.16, 2.04], 46.0, "out"],
        ],
        "shakes": [{"at": 1.65, "dur": 0.22, "amp": 0.06}],
        "setOpts": {"card": "x2"},
        "actors": [],
    },
    # S07: 392..464f (3.00s) "or he spawns straight inside a brick wall." (FG OCCLUSION!)
    {
        "id": "S07",
        "startFrame": 392,
        "endFrame": 464,
        "set": "brick_alley",
        "fgOcclusion": True,
        "shutter": 0.35,
        "camKeys": [
            [0.0, [0.42, -5.25, 1.56], [0.0, 1.15, 1.24], 50.0],
            [0.32, [0.10, -4.45, 1.40], [0.0, 1.18, 1.22], 47.0, "out"],
            [3.00, [-0.04, -3.95, 1.38], [0.0, 1.18, 1.22], 46.0, "smooth"],
        ],
        "shakes": [{"at": 0.22, "dur": 0.42, "amp": 0.18}],
        "setOpts": {"brickBurst": True},
        "vfx": [
            {"type": "flash", "at": 0.18, "dur": 0.10, "color": "#d8b4fe"},
            {"type": "bamf_burst", "at": 0.10, "dur": 1.15, "pos": [0.0, 1.32, 1.30], "scale": 2.4, "hollow": True},
            {"type": "impact_ring", "at": 0.20, "dur": 0.50, "pos": [0.0, 1.10, 1.30], "color": "#e9d5ff", "radius": 1.9},
        ],
        "actors": [
            actor(
                "nightcrawler",
                [
                    [0.0, [-1.45, 0.90, 0.95]],
                    [0.20, [0.0, 1.20, 0.18], "in"],
                    [0.36, [0.0, 1.18, -0.05], "bounce"],
                    [0.85, [0.0, 1.18, 0.0], "smooth"],
                    [3.00, [0.0, 1.18, 0.0]],
                ],
                "kurt_wall_hit",
                scale=0.98,
                cue="bamf",
                scale_keys=[[0.0, [0.55, 1.38]], [0.20, [1.32, 0.72]], [0.38, [0.88, 1.16]], [0.62, [1.06, 0.95]], [0.9, [1.0, 1.0]], [3.0, [1.0, 1.0]]],
                rot_keys=[[0.0, -36], [0.22, 16], [0.45, -12], [0.75, 6], [1.1, -3], [3.0, 0]],
                bob_amp=0.04,
                bob_freq=9.0,
            ),
        ],
    },
    # S08: 464..506f (1.75s) "Rough way to lose a teleporter." (FG OCCLUSION + falling bouncing brick!)
    {
        "id": "S08",
        "startFrame": 464,
        "endFrame": 506,
        "set": "brick_alley",
        "fgOcclusion": True,
        "shutter": 0.25,
        "camKeys": [
            [0.0, [0.0, -1.92, 1.32], [0.0, 1.18, 1.26], 42.0],
            [1.75, [0.05, -2.55, 1.30], [0.0, 1.18, 1.22], 44.0, "out"],
        ],
        "shakes": [{"at": 0.78, "dur": 0.16, "amp": 0.05}],
        "setOpts": {"fallingBrick": True},
        "actors": [
            actor(
                "nightcrawler",
                [[0.0, [0.0, 1.18, 0.0]], [0.78, [0.0, 1.18, -0.04]], [1.75, [0.0, 1.18, -0.06]]],
                "kurt_wall_deadpan",
                scale=0.98,
                rot_keys=[[0.0, 0], [0.78, -6], [1.1, 3], [1.75, -2]],
                bob_amp=0.015,
                bob_freq=2.0,
            ),
        ],
    },
    # S09: 506..596f (3.75s) "Okay, fine. Drop him off first, bamf the bomb in, and bamf right out."
    {
        "id": "S09",
        "startFrame": 506,
        "endFrame": 596,
        "set": "nyc_street",
        "shutter": 0.30,
        "camKeys": [
            [0.0, [-1.05, -5.25, 1.58], [0.0, 0.35, 1.15], 50.0],
            [1.9, [0.05, -4.65, 1.48], [0.08, 0.30, 1.15], 48.0, "smooth"],
            [3.75, [0.72, -4.25, 1.45], [0.10, 0.30, 1.12], 47.0, "out"],
        ],
        "shakes": [{"at": 1.38, "dur": 0.22, "amp": 0.08}],
        "setOpts": {"showBomb": True, "bombPos": [0.56, 0.32, 0.0], "bombScale": 0.92},
        "vfx": [
            {"type": "bamf_burst", "at": 0.15, "dur": 0.65, "pos": [-0.95, 0.05, 0.95], "scale": 1.7, "hollow": True},
            {"type": "bamf_burst", "at": 1.32, "dur": 0.65, "pos": [-0.10, 0.0, 1.05], "scale": 1.9, "hollow": True},
        ],
        "actors": [
            actor(
                "nightcrawler",
                [
                    [0.0, [-1.15, 0.08, 0.62]],
                    [0.45, [-0.65, 0.05, 0.0], "in"],
                    [0.72, [-0.38, 0.02, 0.42], "out"],
                    [1.15, [-0.08, 0.0, 0.92], "out"],
                    [1.42, [-0.14, 0.0, 0.0], "in"],
                    [1.68, [-0.14, 0.0, 0.14], "out"],
                    [1.95, [-0.14, 0.0, 0.0], "bounce"],
                    [3.75, [-0.18, -0.05, 0.0]],
                ],
                "kurt_plan",
                scale=0.96,
                cue="bamf",
                scale_keys=[[0.0, [0.78, 1.24]], [0.45, [1.22, 0.78]], [0.72, [0.86, 1.16]], [1.42, [1.26, 0.76]], [1.7, [0.95, 1.05]], [2.1, [1.0, 1.0]], [3.75, [1.0, 1.0]]],
                rot_keys=[[0.0, -14], [0.45, 8], [1.15, 12], [1.42, -10], [2.0, 4], [3.75, -3]],
                bob_amp=0.04,
                bob_freq=4.5,
            ),
        ],
    },
    # S10: 596..634f (1.58s) "One tiny problem." — crane swoop down as Kurt drops to pray!
    {
        "id": "S10",
        "startFrame": 596,
        "endFrame": 634,
        "set": "chapel",
        "shutter": 0.22,
        "camKeys": [
            [0.0, [0.0, -6.35, 3.35], [0.0, 1.2, 1.65], 54.0],
            [1.58, [0.0, -5.05, 1.72], [0.0, 0.5, 1.32], 49.0, "out"],
        ],
        "actors": [
            actor(
                "nightcrawler",
                [[0.0, [0.0, 0.35, 0.28]], [0.65, [0.0, 0.35, -0.08], "in"], [1.58, [0.0, 0.35, -0.10], "smooth"]],
                "kurt_pray",
                scale=0.95,
                cue="angel",
                scale_keys=[[0.0, [0.94, 1.08]], [0.65, [1.10, 0.88]], [1.05, [1.0, 0.96]], [1.58, [1.0, 0.96]]],
                bob_amp=0.02,
                bob_freq=2.2,
            ),
        ],
    },
    # S11: 634..694f (2.50s) "This sweet angel is a devout Catholic"
    {
        "id": "S11",
        "startFrame": 634,
        "endFrame": 694,
        "set": "chapel",
        "shutter": 0.20,
        "camKeys": [
            [0.0, [-0.55, -4.25, 1.28], [0.0, 0.35, 1.18], 46.0],
            [2.50, [0.42, -3.55, 1.48], [0.0, 0.35, 1.18], 44.0, "smooth"],
        ],
        "actors": [
            actor(
                "nightcrawler",
                [[0.0, [0.0, 0.35, -0.06]], [1.25, [0.0, 0.35, 0.04]], [2.50, [0.0, 0.35, -0.04]]],
                "kurt_pray",
                scale=0.97,
                cue="angel",
                rot_keys=[[0.0, -3], [1.25, 3], [2.50, -2]],
                bob_amp=0.028,
                bob_freq=2.8,
            ),
        ],
    },
    # S12: 694..786f (3.83s) "who literally tattoos his body every time he sins."
    {
        "id": "S12",
        "startFrame": 694,
        "endFrame": 786,
        "set": "chapel",
        "shutter": 0.22,
        "camKeys": [
            [0.0, [-0.35, -3.25, 1.38], [0.0, 0.35, 1.18], 43.0],
            [1.9, [0.22, -2.85, 1.32], [0.05, 0.35, 1.16], 41.0, "smooth"],
            [3.83, [-0.08, -2.62, 1.30], [0.0, 0.35, 1.15], 40.0, "out"],
        ],
        "actors": [
            actor(
                "nightcrawler",
                [[0.0, [0.0, 0.35, 0.0]], [1.0, [-0.12, 0.26, 0.0]], [2.2, [0.10, 0.24, 0.0]], [3.83, [0.0, 0.26, 0.0]]],
                "kurt_tats_check",
                scale=0.99,
                cue="sin_arm",
                blink=0,
                rot_keys=[[0.0, -6], [1.0, 7], [2.2, -8], [3.1, 6], [3.83, -2]],
                bob_amp=0.032,
                bob_freq=3.8,
            ),
        ],
    },
    # S13: 786..886f (4.17s) "Bro, one planet is a billion new tattoos. He'd run out of skin."
    {
        "id": "S13",
        "startFrame": 786,
        "endFrame": 886,
        "set": "chapel",
        "shutter": 0.28,
        "camKeys": [
            [0.0, [-0.18, -3.15, 1.44], [0.0, 0.35, 1.42], 46.0],
            [1.5, [0.12, -3.45, 1.52], [0.0, 0.35, 1.44], 47.0, "out"],
            [4.17, [0.0, -3.72, 1.54], [0.0, 0.35, 1.46], 48.0, "smooth"],
        ],
        "shakes": [{"at": 1.35, "dur": 0.35, "amp": 0.11}, {"at": 2.45, "dur": 0.30, "amp": 0.10}],
        "vfx": [{"type": "speedlines", "at": 1.30, "dur": 2.85, "color": "rgba(250,204,21,0.35)"}],
        "actors": [
            actor(
                "nightcrawler",
                [
                    [0.0, [0.0, 0.35, 0.0]],
                    [0.55, [-0.22, 0.32, 0.24], "out"],
                    [0.85, [-0.18, 0.32, 0.0], "bounce"],
                    [1.35, [0.22, 0.28, 0.36], "out"],
                    [1.68, [0.16, 0.28, 0.0], "bounce"],
                    [2.20, [-0.16, 0.30, 0.32], "out"],
                    [2.55, [0.0, 0.28, 0.0], "bounce"],
                    [3.20, [0.14, 0.28, 0.22], "out"],
                    [4.17, [0.0, 0.28, 0.0], "bounce"],
                ],
                "kurt_tats_panic",
                scale=0.96,
                cue="tattoos_max",
                blink=0,
                rot_keys=[[0.0, -5], [0.55, 12], [0.95, -14], [1.35, 16], [1.75, -12], [2.2, 14], [2.6, -10], [3.3, 9], [4.17, -4]],
                bob_amp=0.055,
                bob_freq=8.0,
            ),
        ],
        "overlays": [
            {"type": "skin_badge", "pos": [0.0, -0.35, 2.08], "appearAt": 0.0},
        ],
    },
    # S14: 886..946f (2.50s) "So X-Men HR runs a checklist."
    {
        "id": "S14",
        "startFrame": 886,
        "endFrame": 946,
        "set": "corkboard",
        "shutter": 0.0,
        "camKeys": [
            [0.0, [0.0, -7.45, 2.08], [0.0, 0.16, 2.04], 48.0],
            [2.50, [0.0, -6.65, 2.10], [0.0, 0.16, 2.04], 46.0, "out"],
        ],
        "setOpts": {"card": "hr"},
        "actors": [],
    },
    # S15: 946..1050f (4.33s) "Who survives a suicide bomb, and won't cry about wiping out a planet?"
    {
        "id": "S15",
        "startFrame": 946,
        "endFrame": 1050,
        "set": "corkboard",
        "shutter": 0.0,
        "camKeys": [
            [0.0, [-0.18, -6.85, 2.10], [0.0, 0.16, 2.02], 47.0],
            [4.33, [0.14, -6.42, 2.04], [0.0, 0.16, 2.02], 46.0, "smooth"],
        ],
        "shakes": [{"at": 2.08, "dur": 0.25, "amp": 0.08}],
        "setOpts": {"card": "hr_stamps"},
        "actors": [],
    },
    # S16: 1050..1128f (3.25s) "Green checkmarks go straight to Wolverine and Deadpool."
    {
        "id": "S16",
        "startFrame": 1050,
        "endFrame": 1128,
        "set": "war_room",
        "shutter": 0.28,
        "camKeys": [
            [0.0, [0.0, -5.25, 1.48], [0.0, 0.10, 1.25], 49.0],
            [1.6, [-0.18, -4.75, 1.42], [0.0, 0.10, 1.25], 47.0, "out"],
            [3.25, [0.08, -5.55, 1.46], [0.0, 0.10, 1.25], 49.0, "smooth"],
        ],
        "shakes": [{"at": 0.16, "dur": 0.20, "amp": 0.07}],
        "setOpts": {"showBomb": True, "bombPos": [0.0, 1.85, 0.84], "bombScale": 0.78},
        "actors": [
            actor(
                "wolverine",
                [[0.0, [-0.82, 0.08, 0.0]], [0.35, [-0.56, -0.05, 0.24], "out"], [0.62, [-0.56, -0.05, 0.0], "bounce"], [1.8, [-0.62, -0.10, 0.0]], [3.25, [-0.54, -0.06, 0.0]]],
                "logan_accept",
                scale=0.94,
                cue="claws",
                scale_keys=[[0.0, [0.88, 1.12]], [0.35, [0.90, 1.14]], [0.62, [1.14, 0.86]], [0.95, [1.0, 1.0]], [3.25, [1.0, 1.0]]],
                rot_keys=[[0.0, -8], [0.45, 7], [1.4, -4], [3.25, 3]],
                bob_amp=0.045,
                bob_freq=4.4,
            ),
            actor(
                "deadpool",
                [[0.0, [0.84, 0.10, 0.0]], [0.42, [0.56, 0.05, 0.34], "out"], [0.72, [0.56, 0.05, 0.0], "bounce"], [1.6, [0.64, -0.02, 0.22], "out"], [1.9, [0.58, -0.02, 0.0], "bounce"], [3.25, [0.56, 0.02, 0.0]]],
                "wade_hyped",
                scale=0.94,
                scale_keys=[[0.0, [0.9, 1.1]], [0.42, [0.88, 1.16]], [0.72, [1.16, 0.84]], [1.1, [1.0, 1.0]], [1.6, [0.92, 1.10]], [1.9, [1.10, 0.90]], [2.2, [1.0, 1.0]], [3.25, [1.0, 1.0]]],
                rot_keys=[[0.0, 10], [0.48, -10], [1.1, 8], [1.7, -9], [3.25, 4]],
                bob_amp=0.055,
                bob_freq=5.2,
            ),
        ],
        "overlays": [
            {"type": "check_marks", "pos": [0.0, -0.10, 2.26], "appearAt": 0.0},
            {"type": "callout", "text": "wolverine", "targetActor": "wolverine", "color": "#F6F5F0", "halo": True, "fontSize": 52, "appearAt": 1.35},
        ],
    },
    # S17: 1128..1220f (3.83s) "Five minutes later, Deadpool botches the landing and crashes them straight into the dirt."
    {
        "id": "S17",
        "startFrame": 1128,
        "endFrame": 1220,
        "set": "nyc_street",
        "shutter": 0.35,
        "camKeys": [
            [0.0, [0.35, -6.55, 1.85], [0.0, 1.2, 1.35], 54.0],
            [0.42, [0.0, -5.85, 1.55], [0.0, 1.0, 1.15], 53.0, "out"],
            [3.83, [-0.15, -5.15, 1.42], [0.0, 0.85, 1.10], 51.0, "smooth"],
        ],
        "shakes": [{"at": 0.36, "dur": 0.45, "amp": 0.20}, {"at": 1.15, "dur": 0.22, "amp": 0.08}],
        "setOpts": {"showShuttle": True, "shuttleCrash": True},
        "vfx": [
            {"type": "flash", "at": 0.36, "dur": 0.14, "color": "#fed7aa"},
            {"type": "shuttle_smoke", "at": 0.36, "dur": 3.5, "pos": [0.2, 2.8, 1.65]},
            {"type": "impact_ring", "at": 0.38, "dur": 0.60, "pos": [0.15, 2.35, 0.45], "color": "#fb923c", "radius": 2.8},
        ],
        "actors": [
            actor(
                "wolverine",
                [
                    [0.0, [-0.25, 1.2, 1.55]],
                    [0.42, [-0.72, -0.35, 0.95], "out"],
                    [0.82, [-0.76, -0.35, 0.0], "in"],
                    [1.04, [-0.74, -0.35, 0.30], "out"],
                    [1.30, [-0.72, -0.35, 0.0], "bounce"],
                    [3.83, [-0.68, -0.35, 0.0]],
                ],
                "logan_rage",
                scale=0.92,
                cue="claws",
                scale_keys=[[0.0, [0.5, 0.5]], [0.42, [0.92, 1.15]], [0.82, [1.24, 0.78]], [1.1, [0.95, 1.08]], [1.45, [1.0, 1.0]], [3.83, [1.0, 1.0]]],
                rot_keys=[[0.0, -45], [0.45, 25], [0.85, -14], [1.3, 6], [2.4, -5], [3.83, 4]],
                bob_amp=0.05,
                bob_freq=6.5,
            ),
            actor(
                "deadpool",
                [
                    [0.0, [0.30, 1.2, 1.65]],
                    [0.52, [0.76, -0.25, 1.15], "out"],
                    [0.95, [0.82, -0.25, 0.0], "in"],
                    [1.18, [0.78, -0.25, 0.38], "out"],
                    [1.48, [0.74, -0.25, 0.0], "bounce"],
                    [3.83, [0.72, -0.25, 0.0]],
                ],
                "wade_crash",
                scale=0.92,
                scale_keys=[[0.0, [0.5, 0.5]], [0.52, [0.90, 1.14]], [0.95, [1.28, 0.74]], [1.2, [0.94, 1.08]], [1.6, [1.0, 1.0]], [3.83, [1.0, 1.0]]],
                rot_keys=[[0.0, 50], [0.55, 195], [0.95, 360], [1.35, 348], [1.7, 360], [3.83, 356]],
                bob_amp=0.045,
                bob_freq=5.2,
            ),
        ],
    },
    # S18: 1220..1280f (2.50s) "Then Tobey's 50-year-old Spider-Man" — web swing in + 3-pt crouch!
    {
        "id": "S18",
        "startFrame": 1220,
        "endFrame": 1280,
        "set": "nyc_street",
        "shutter": 0.35,
        "camKeys": [
            [0.0, [0.25, -4.65, 0.85], [-0.1, 0.25, 1.25], 50.0],
            [0.75, [0.0, -4.15, 0.96], [-0.15, 0.30, 1.18], 48.0, "out"],
            [2.50, [-0.12, -3.72, 1.12], [-0.18, 0.32, 1.15], 46.0, "smooth"],
        ],
        "shakes": [{"at": 0.62, "dur": 0.24, "amp": 0.12}],
        "setOpts": {"showShuttle": True, "showBomb": True, "bombPos": [0.62, -0.08, 0.0], "bombScale": 0.74},
        "vfx": [
            {"type": "swing_web", "at": 0.0, "dur": 0.72, "anchor": [1.85, 0.4, 5.2], "targetActor": "spiderman_tobey"},
            {"type": "impact_ring", "at": 0.62, "dur": 0.45, "pos": [-0.22, 0.35, 0.12], "color": "#e5e7eb", "radius": 1.35},
        ],
        "actors": [
            actor(
                "spiderman_tobey",
                [
                    [0.0, [1.55, 0.35, 2.85]],
                    [0.42, [0.25, 0.35, 0.82], "in"],
                    [0.62, [-0.22, 0.35, -0.10], "in"],
                    [0.85, [-0.22, 0.35, -0.18], "smooth"],
                    [1.35, [-0.22, 0.35, 0.04], "out"],
                    [1.65, [-0.22, 0.35, 0.0], "bounce"],
                    [2.50, [-0.22, 0.35, 0.0]],
                ],
                "spidey_hero",
                scale=0.96,
                blink=0,
                scale_keys=[[0.0, [0.85, 1.18]], [0.62, [1.28, 0.70]], [0.95, [1.18, 0.78]], [1.35, [0.96, 1.05]], [1.75, [1.0, 1.0]], [2.50, [1.0, 1.0]]],
                rot_keys=[[0.0, 32], [0.42, 16], [0.62, -10], [1.05, 8], [1.45, -4], [2.50, 0]],
                bob_amp=0.03,
                bob_freq=3.6,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "tobey's spidey", "targetActor": "spiderman_tobey", "color": "#F6F5F0", "halo": True, "fontSize": 54, "appearAt": 0.72},
        ],
    },
    # S19: 1280..1324f (1.83s) "cooks both bums 2v1" — leaping Spidey yanks Logan & Wade mid-air!
    {
        "id": "S19",
        "startFrame": 1280,
        "endFrame": 1324,
        "set": "nyc_street",
        "shutter": 0.35,
        "camKeys": [
            [0.0, [0.0, -5.95, 1.48], [0.0, 0.10, 1.15], 53.0],
            [0.55, [0.0, -5.35, 1.32], [0.0, 0.10, 1.25], 51.0, "out"],
            [1.83, [0.0, -4.95, 1.38], [0.0, 0.10, 1.22], 50.0, "smooth"],
        ],
        "shakes": [{"at": 0.38, "dur": 0.32, "amp": 0.15}],
        "setOpts": {"showShuttle": True},
        "vfx": [
            {"type": "speedlines", "at": 0.15, "dur": 1.65, "color": "rgba(255,255,255,0.40)"},
            {"type": "pair_webs", "at": 0.18, "dur": 1.65, "from": "spiderman_tobey", "targets": ["wolverine", "deadpool"]},
        ],
        "actors": [
            actor(
                "wolverine",
                [[0.0, [-1.05, -0.10, 0.0]], [0.38, [-0.88, -0.10, 0.42], "out"], [0.95, [-0.62, -0.10, 0.65], "out"], [1.45, [-0.84, -0.10, 0.35], "smooth"], [1.83, [-0.78, -0.10, 0.48]]],
                "logan_webbed",
                scale=0.90,
                rot_keys=[[0.0, -6], [0.42, 22], [0.95, -18], [1.45, 16], [1.83, 12]],
                bob_amp=0.05,
                bob_freq=8.0,
            ),
            actor(
                "spiderman_tobey",
                [[0.0, [0.0, 0.15, 0.0]], [0.32, [0.0, 0.15, 0.68], "out"], [0.78, [0.0, 0.15, 0.22], "in"], [1.05, [0.0, 0.15, 0.0], "bounce"], [1.83, [0.0, 0.15, 0.08]]],
                "spidey_cook",
                scale=0.95,
                scale_keys=[[0.0, [1.14, 0.86]], [0.32, [0.86, 1.18]], [0.78, [0.92, 1.10]], [1.05, [1.22, 0.80]], [1.35, [1.0, 1.0]], [1.83, [1.0, 1.0]]],
                rot_keys=[[0.0, 0], [0.32, -8], [0.85, 6], [1.83, 0]],
                bob_amp=0.03,
                bob_freq=5.0,
            ),
            actor(
                "deadpool",
                [[0.0, [1.05, -0.12, 0.0]], [0.38, [0.86, -0.12, 0.48], "out"], [0.98, [0.60, -0.12, 0.72], "out"], [1.48, [0.86, -0.12, 0.38], "smooth"], [1.83, [0.78, -0.12, 0.52]]],
                "wade_cooked",
                scale=0.90,
                rot_keys=[[0.0, 6], [0.42, -24], [0.95, 22], [1.48, -18], [1.83, -14]],
                bob_amp=0.05,
                bob_freq=8.5,
            ),
        ],
    },
    # S20: 1324..1370f (1.92s) "and wrecks the bomb with a Goblin glider." — PURE BOB 3D GLIDER STRIKE!
    {
        "id": "S20",
        "startFrame": 1324,
        "endFrame": 1370,
        "set": "nyc_street",
        "shutter": 0.42,
        "camKeys": [
            [0.0, [0.85, -4.35, 1.18], [0.45, 0.35, 1.05], 48.0],
            [0.58, [0.0, -3.75, 1.08], [0.0, 0.35, 0.85], 46.0, "in"],
            [1.92, [-0.65, -3.35, 1.18], [-0.45, 0.40, 0.78], 46.0, "out"],
        ],
        "shakes": [{"at": 0.58, "dur": 0.40, "amp": 0.20}],
        "setOpts": {"showGlider": True, "showShuttle": False},
        "vfx": [
            {"type": "flash", "at": 0.58, "dur": 0.12, "color": "#86efac"},
            {"type": "impact_ring", "at": 0.58, "dur": 0.55, "pos": [0.0, 0.30, 0.65], "color": "#4ade80", "radius": 2.4},
            {"type": "speedlines", "at": 0.0, "dur": 0.90, "color": "rgba(134,239,172,0.45)"},
        ],
        "actors": [],
    },
    # S21: 1370..1436f (2.75s) "So a 90-year-old grandpa had to float in and"
    {
        "id": "S21",
        "startFrame": 1370,
        "endFrame": 1436,
        "set": "nyc_street",
        "shutter": 0.30,
        "camKeys": [
            [0.0, [-0.78, -4.75, 1.15], [0.18, 0.35, 1.85], 50.0],
            [2.75, [-0.38, -4.05, 1.48], [0.18, 0.35, 1.92], 48.0, "smooth"],
        ],
        "setOpts": {"showBomb": True, "bombPos": [0.18, 0.25, 1.25], "bombScale": 0.72, "bombLevitate": True, "showShuttle": True, "magShards": True},
        "actors": [
            actor(
                "wolverine",
                [[0.0, [-0.95, -1.25, -0.26]], [0.9, [-0.84, -1.32, -0.28], "out"], [2.75, [-0.90, -1.35, -0.28]]],
                "logan_watch_back",
                view="back",
                scale=0.94,
                rot_keys=[[0.0, -3], [1.2, 3], [2.75, -2]],
                bob_amp=0.025,
            ),
            actor(
                "magneto",
                [[0.0, [0.32, 0.35, 2.25]], [1.1, [0.18, 0.35, 1.05], "out"], [2.75, [0.12, 0.25, 0.88], "smooth"]],
                "mag_descend",
                scale=0.98,
                cue="mag_power",
                blink=0,
                rot_keys=[[0.0, -10], [1.2, 6], [2.75, -4]],
                bob_amp=0.075,
                bob_freq=2.6,
            ),
        ],
        "overlays": [
            {"type": "callout", "text": "magneto", "targetActor": "magneto", "color": "#F6F5F0", "halo": True, "fontSize": 56, "appearAt": 1.05},
        ],
    },
    # S22: 1436..1488f (2.17s) "FINISH THEIR FUCKING JOB!" — CLIMAX DETONATION!
    {
        "id": "S22",
        "startFrame": 1436,
        "endFrame": 1488,
        "set": "incursion_orbit",
        "shutter": 0.38,
        "camKeys": [
            [0.0, [0.0, -6.35, 1.32], [0.22, 1.5, 1.75], 54.0],
            [0.48, [0.0, -5.55, 1.52], [0.22, 1.5, 1.85], 52.0, "in"],
            [2.17, [0.15, -6.15, 1.62], [0.25, 1.5, 1.85], 55.0, "out"],
        ],
        "shakes": [{"at": 0.48, "dur": 0.65, "amp": 0.24}],
        "setOpts": {"showBlast": True, "planetsScale": 0.96, "planetsY": 2.0, "planetsZ": 3.8},
        "vfx": [
            {"type": "flash", "at": 0.48, "dur": 0.16, "color": "#ffedd5"},
            {"type": "blast_2d", "at": 0.45, "dur": 1.75, "pos": [0.75, 2.2, 2.1]},
            {"type": "speedlines", "at": 0.45, "dur": 1.4, "color": "rgba(255,220,140,0.45)"},
        ],
        "actors": [
            actor(
                "magneto",
                [[0.0, [-0.36, -0.25, 0.42]], [0.46, [-0.28, -0.45, 0.65], "in"], [0.68, [-0.52, -0.15, 0.46], "out"], [2.17, [-0.42, -0.25, 0.56], "smooth"]],
                "mag_detonate",
                scale=0.96,
                cue="mag_power",
                blink=0,
                scale_keys=[[0.0, [0.96, 1.05]], [0.48, [1.18, 0.86]], [0.75, [0.95, 1.08]], [2.17, [1.0, 1.0]]],
                rot_keys=[[0.0, -6], [0.48, 12], [0.85, -14], [2.17, -4]],
                bob_amp=0.06,
                bob_freq=4.5,
            ),
        ],
    },
    # S23: 1488..1570f (3.42s) "Meanwhile, my goat Nightcrawler still didn't make it out alive."
    {
        "id": "S23",
        "startFrame": 1488,
        "endFrame": 1570,
        "set": "xjet_cabin",
        "shutter": 0.30,
        "camKeys": [
            [0.0, [-0.25, -4.95, 1.62], [0.0, 0.8, 1.18], 52.0],
            [1.6, [0.18, -4.45, 1.48], [0.0, 0.8, 1.18], 50.0, "smooth"],
            [3.42, [-0.08, -3.95, 1.42], [0.0, 0.8, 1.16], 48.0, "out"],
        ],
        "shakes": [{"at": 0.45, "dur": 0.35, "amp": 0.08}, {"at": 1.85, "dur": 0.35, "amp": 0.09}],
        "setOpts": {"capMode": "off", "showPassengers": True},
        "vfx": [{"type": "bamf_burst", "at": 0.05, "dur": 0.90, "pos": [0.0, 0.45, 1.15], "scale": 1.8, "hollow": True}],
        "actors": [
            actor(
                "nightcrawler",
                [[0.0, [0.0, 0.45, 0.14]], [0.45, [-0.14, 0.28, -0.04], "in"], [1.4, [0.12, 0.22, 0.02]], [2.4, [-0.08, 0.20, -0.04]], [3.42, [0.0, 0.22, -0.02]]],
                "kurt_uber_tired",
                scale=0.96,
                cue="shrapnel",
                rot_keys=[[0.0, -10], [0.55, 8], [1.4, -7], [2.4, 9], [3.42, -5]],
                bob_amp=0.04,
                bob_freq=4.5,
            ),
        ],
    },
    # S24: 1570..1616f (1.92s) "They killed him running X-Jet Uber shifts" — VECTOR STARS!
    {
        "id": "S24",
        "startFrame": 1570,
        "endFrame": 1616,
        "set": "corkboard",
        "shutter": 0.0,
        "camKeys": [
            [0.0, [0.0, -7.35, 2.08], [0.0, 0.16, 2.04], 48.0],
            [1.92, [0.0, -6.52, 2.08], [0.0, 0.16, 2.04], 46.0, "out"],
        ],
        "setOpts": {"card": "uber"},
        "actors": [],
    },
    # S25: 1616..1676f (2.50s) "for Avengers he met 20 minutes ago."
    {
        "id": "S25",
        "startFrame": 1616,
        "endFrame": 1676,
        "set": "xjet_cabin",
        "shutter": 0.28,
        "camKeys": [
            [0.0, [-0.52, -4.55, 1.56], [0.0, 0.5, 1.18], 50.0],
            [1.3, [0.22, -4.32, 1.48], [0.0, 0.5, 1.18], 49.0, "smooth"],
            [2.50, [0.46, -4.20, 1.50], [0.0, 0.5, 1.18], 49.0, "out"],
        ],
        "shakes": [{"at": 0.90, "dur": 0.30, "amp": 0.07}],
        "setOpts": {"capMode": "head", "capPos": [0.0, 0.15, 1.55], "showPassengers": True},
        "actors": [
            actor(
                "nightcrawler",
                [[0.0, [-0.14, 0.15, 0.0]], [0.85, [0.14, 0.12, 0.02]], [1.75, [-0.10, 0.14, 0.0]], [2.50, [0.04, 0.14, 0.0]]],
                "kurt_uber_tired",
                scale=0.96,
                cue="shrapnel",
                rot_keys=[[0.0, -6], [0.85, 6], [1.75, -5], [2.50, 3]],
                bob_amp=0.042,
                bob_freq=4.2,
            ),
        ],
    },
    # S26: 1676..1748f (3.00s) "Survived a whole incursion just to die driving carpool"
    {
        "id": "S26",
        "startFrame": 1676,
        "endFrame": 1748,
        "set": "xjet_cabin",
        "shutter": 0.22,
        "camKeys": [
            [0.0, [0.0, -3.15, 1.42], [0.0, 0.20, 1.24], 42.0],
            [3.00, [0.0, -2.65, 1.30], [0.0, 0.20, 1.16], 40.0, "smooth"],
        ],
        "setOpts": {"capMode": "head", "capPos": [0.0, 0.20, 1.54], "showPassengers": True},
        "actors": [
            actor(
                "nightcrawler",
                [[0.0, [0.0, 0.20, 0.0]], [1.5, [0.0, 0.20, -0.05]], [3.00, [0.0, 0.20, -0.10]]],
                "kurt_martyr",
                scale=0.98,
                cue="shrapnel",
                blink=0,
                rot_keys=[[0.0, 0], [1.2, -4], [2.2, 4], [3.00, -5]],
                bob_amp=0.025,
                bob_freq=2.6,
            ),
        ],
    },
    # S27: 1748..1794f (1.92s) "with shrapnel in his chest." — Kurt COLLAPSES onto the floor as cap tumbles off!
    {
        "id": "S27",
        "startFrame": 1748,
        "endFrame": 1794,
        "set": "xjet_cabin",
        "shutter": 0.28,
        "camKeys": [
            [0.0, [0.0, -3.65, 2.15], [0.0, 0.25, 1.02], 50.0],
            [1.92, [0.0, -4.85, 3.15], [0.0, 0.25, 0.65], 50.0, "out"],
        ],
        "shakes": [{"at": 0.56, "dur": 0.24, "amp": 0.08}],
        "setOpts": {"capMode": "floor", "showPassengers": True},
        "vfx": [{"type": "bamf_burst", "at": 0.45, "dur": 1.45, "pos": [0.0, 0.35, 0.95], "scale": 1.9, "hollow": True}],
        "actors": [
            actor(
                "nightcrawler",
                [
                    [0.0, [0.0, 0.20, -0.08]],
                    [0.32, [-0.08, 0.18, -0.22], "in"],
                    [0.58, [-0.18, 0.16, -0.46], "in"],
                    [0.82, [-0.20, 0.16, -0.38], "out"],
                    [1.05, [-0.22, 0.16, -0.48], "bounce"],
                    [1.92, [-0.22, 0.16, -0.48]],
                ],
                "kurt_out",
                scale=0.96,
                cue="shrapnel",
                rot_keys=[[0.0, -6], [0.35, -38], [0.58, -78], [0.82, -70], [1.05, -82], [1.92, -82]],
                bob_amp=0.0,
                sway_deg=0.0,
            ),
        ],
    },
]

# Validate exact contiguous frame coverage 0..1794 @ 24fps!
assert SHOTS[0]["startFrame"] == 0
assert SHOTS[-1]["endFrame"] == 1794
for i in range(1, len(SHOTS)):
    assert SHOTS[i]["startFrame"] == SHOTS[i - 1]["endFrame"], f"Gap before {SHOTS[i]['id']}"

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps({"fps": 24, "totalFrames": 1794, "width": 1080, "height": 1920, "shots": SHOTS}, indent=2) + "\n")
print(f"Wrote {OUT} ({len(SHOTS)} shots, 1794 frames)")
