#!/usr/bin/env python3
"""Build `episodes/thanos-yart-test/direction/bob_shots.json` (39 shots @ 24 fps)
DYNAMICALLY locked 1:1 to `assets/audio/thanos_yart_rvc_story_timeline.json` & `manifest/narration.json`!

Upgraded with `fb_ref.mp4`-inspired cinema & comedy choreography:
  - Dynamic 3-keyframe punchy crash-zooms (0.22-0.30s fast ease-out snap -> gentle settle)
  - Steep overhead tabletop macro sweeps on S03, S09, S10
  - Continuous organic handheld micro-breathing float (matched 1:1 in Bob & JS)
  - Elastic `backOut` squash-and-stretch rebounds, South Park hop-walks, and active listener reactions
  - Preserves every Neon Loop 3 9.35/10 framing & safe-zone win (zero clipped props or caption collisions!)
"""
from __future__ import annotations

import json
import pathlib

EP = pathlib.Path(__file__).resolve().parent.parent
SB_PATH = EP / "direction" / "storyboard.json"
TL_PATH = EP / "assets" / "audio" / "thanos_yart_rvc_story_timeline.json"
NARR_PATH = EP / "manifest" / "narration.json"
OUT_PATH = EP / "direction" / "bob_shots.json"
FPS = 24


def F(sec: float) -> int:
    return int(round(sec * FPS))


def word_start(words: list[dict], lid: str, needle: str, fallback: float) -> float:
    nl = needle.lower()
    for w in words:
        if w.get("line_id") == lid and nl in w.get("word", "").lower():
            return float(w["start"])
    return fallback


def word_end(words: list[dict], lid: str, needle: str, fallback: float) -> float:
    nl = needle.lower()
    for w in words:
        if w.get("line_id") == lid and nl in w.get("word", "").lower():
            return float(w["end"])
    return fallback


def compute_shot_boundaries(tl: dict, words: list[dict]) -> list[tuple[str, float, float]]:
    """Compute exact silence/clause-aligned (shot_id, start_s, end_s) for all 39 shots."""
    L = {ln["id"]: ln for ln in tl["lines"]}
    ls = lambda lid: float(L[lid]["start"])
    le = lambda lid: float(L[lid]["end"])
    lm = lambda lid, frac: ls(lid) + float(L[lid]["duration"]) * frac
    tot = float(tl["total_duration"])

    # Clean clause split timestamps locked directly to spoken words!
    cuts = [
        ("S01", 0.0,                                      ls("L02")),
        ("S02", ls("L02"),                                word_start(words, "L02", "had", lm("L02", 0.44))),
        ("S03", word_start(words, "L02", "had", lm("L02", 0.44)), ls("L03")),
        ("S04", ls("L03"),                                word_start(words, "L03", "thanos", lm("L03", 0.48))),
        ("S05", word_start(words, "L03", "thanos", lm("L03", 0.48)), ls("L04")),
        ("S06", ls("L04"),                                ls("L05")),
        ("S07", ls("L05"),                                ls("L06")),
        ("S08", ls("L06"),                                word_start(words, "L06", "why", lm("L06", 0.34))),
        ("S09", word_start(words, "L06", "why", lm("L06", 0.34)), word_start(words, "L06", "instead", lm("L06", 0.68))),
        ("S10", word_start(words, "L06", "instead", lm("L06", 0.68)), ls("L07")),
        ("S11", ls("L07"),                                word_start(words, "L07", "i've", lm("L07", 0.48))),
        ("S12", word_start(words, "L07", "i've", lm("L07", 0.48)), ls("L08")),
        ("S13", ls("L08"),                                ls("L09")),
        ("S14", ls("L09"),                                word_start(words, "L09", "at", lm("L09", 0.50))),
        ("S15", word_start(words, "L09", "at", lm("L09", 0.50)), ls("L10")),
        ("S16", ls("L10"),                                word_start(words, "L10", "unfortunately", lm("L10", 0.55)) - 0.18),
        ("S17", word_start(words, "L10", "unfortunately", lm("L10", 0.55)) - 0.18, ls("L11")),
        ("S18", ls("L11"),                                word_start(words, "L11", "hand", lm("L11", 0.45))),
        ("S19", word_start(words, "L11", "hand", lm("L11", 0.45)), ls("L12")),
        ("S20", ls("L12"),                                ls("L13") - 0.18),
        ("S21", ls("L13") - 0.18,                         ls("L14")),
        ("S22", ls("L14"),                                word_start(words, "L14", "replaced", lm("L14", 0.48)) - 0.12),
        ("S23", word_start(words, "L14", "replaced", lm("L14", 0.48)) - 0.12, word_start(words, "L14", "and", lm("L14", 0.74)) - 0.10),
        ("S24", word_start(words, "L14", "and", lm("L14", 0.74)) - 0.10, ls("L15") - 0.12),
        ("S25", ls("L15") - 0.12,                         word_start(words, "L15", "pretty", lm("L15", 0.52)) - 0.10),
        ("S26", word_start(words, "L15", "pretty", lm("L15", 0.52)) - 0.10, ls("L16")),
        ("S27", ls("L16"),                                ls("L17")),
        ("S28", ls("L17"),                                ls("L18")),
        ("S29", ls("L18"),                                word_start(words, "L18", "thanos", lm("L18", 0.62)) - 0.10),
        ("S30", word_start(words, "L18", "thanos", lm("L18", 0.62)) - 0.10, ls("L19")),
        ("S31", ls("L19"),                                ls("L20")),
        ("S32", ls("L20"),                                word_start(words, "L20", "i'm", lm("L20", 0.42))),
        ("S33", word_start(words, "L20", "i'm", lm("L20", 0.42)), word_start(words, "L20", "thing", lm("L20", 0.80))),
        ("S34", word_start(words, "L20", "thing", lm("L20", 0.80)), ls("L21")),
        ("S35", ls("L21"),                                word_start(words, "L21", "double", lm("L21", 0.44))),
        ("S36", word_start(words, "L21", "double", lm("L21", 0.44)), ls("L22")),
        ("S37", ls("L22"),                                ls("L23")),
        ("S38", ls("L23"),                                ls("L24")),
        ("S39", ls("L24"),                                tot),
    ]
    return cuts


def build_shots() -> list[dict]:
    sb = json.loads(SB_PATH.read_text(encoding="utf-8"))
    by_id = {s["id"]: s for s in sb["shots"]}
    tl = json.loads(TL_PATH.read_text(encoding="utf-8"))
    words = json.loads(NARR_PATH.read_text(encoding="utf-8"))["words"]
    L = {ln["id"]: ln for ln in tl["lines"]}
    total_frames = int(round(float(tl["total_duration"]) * FPS))

    bounds = compute_shot_boundaries(tl, words)
    # Pre-compute durations per shot so every keyframe scales seamlessly to exact shot length!
    dur_map = {}
    start_map = {}
    cur_f = 0
    frame_ranges = {}
    for idx, (sid, st, en) in enumerate(bounds):
        ef = total_frames if idx == len(bounds) - 1 else F(en)
        if ef <= cur_f + 6:
            ef = min(total_frames, cur_f + 12)
        frame_ranges[sid] = (cur_f, ef)
        start_map[sid] = cur_f / FPS
        dur_map[sid] = (ef - cur_f) / FPS
        cur_f = ef

    D = lambda sid: round(dur_map[sid], 4)
    # Exact local snap moment inside S34 (right at L20.end!)
    s34_snap_t = round(max(0.25, float(L["L20"]["end"]) - start_map["S34"]), 3)
    s01_rip_t = round(max(0.95, float(L["L01"]["end"]) - start_map["S01"]), 3)

    specs = [
        # --- COLD OPEN (S01-S05) ---
        {
            "id": "S01", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.025,
            # Punchy fb_ref crash-zoom right onto red-eye snap!
            "camKeys": [
                [0.0, [0.0, -4.35, 1.54], [0.0, 0.25, 1.48], 42.5],
                [s01_rip_t - 0.05, [0.0, -4.18, 1.54], [0.0, 0.25, 1.49], 41.5],
                [min(D("S01"), s01_rip_t + 0.22), [0.0, -3.78, 1.57], [0.0, 0.25, 1.52], 38.5, "out"],
                [D("S01"), [0.0, -3.72, 1.57], [0.0, 0.25, 1.52], 38.0],
            ],
            "shakes": [{"at": s01_rip_t, "dur": 0.28, "amp": 0.075}],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_cold_open_rip",
                "posKeys": [[0.0, [0.14, 0.25, -0.04]], [0.22, [0.14, 0.25, 0.0], "backOut"], [s01_rip_t, [0.14, 0.25, 0.0]], [s01_rip_t + 0.14, [0.14, 0.25, 0.06], "backOut"], [D("S01"), [0.14, 0.25, 0.0]]],
                "scaleKeys": [[0.0, [0.94, 1.07]], [0.22, [1.0, 1.0], "backOut"], [s01_rip_t, [1.0, 1.0]], [s01_rip_t + 0.10, [1.10, 0.90], "out"], [s01_rip_t + 0.28, [0.97, 1.04], "backOut"], [D("S01"), [1.0, 1.0]]],
                "cueKeys": [[0.0, "sober_eyes no_smoke"], [s01_rip_t, "smoke_center_right"]],
                "bobAmp": 0.015,
            }],
            "vfx": [{"type": "smoke_burst", "at": s01_rip_t, "dur": max(0.55, D("S01") - s01_rip_t), "pos": [-0.18, 0.05, 1.44]}],
            "overlays": [{"type": "callout", "text": "thanos", "actor": "thanos_chill", "at": 0.30, "placement": "upper_left"}],
        },
        {
            "id": "S02", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.022,
            "setOpts": {"showTable": True, "holoMode": "idle", "tableY": -0.85},
            "fgOcclusion": True,
            # Fast snap reveal pullback into lazy wide throne slouch
            "camKeys": [
                [0.0, [0.0, -4.55, 2.12], [0.0, 1.80, 1.56], 44.0],
                [0.35, [0.0, -5.05, 2.16], [0.0, 1.80, 1.54], 46.0, "out"],
                [D("S02"), [0.0, -5.38, 2.20], [0.0, 1.80, 1.52], 47.0],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_throne_slouch",
                "posKeys": [[0.0, [0.0, 1.85, 0.38]], [D("S02"), [0.10, 1.85, 0.35]]],
                "rotKeys": [[0.0, 2.0], [0.40, 13.0, "backOut"], [D("S02"), 15.0]],
                "scaleKeys": [[0.0, [1.06, 0.94]], [0.35, [1.0, 1.0], "backOut"]],
                "swayDeg": 2.4,
            }],
        },
        {
            "id": "S03", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.024,
            "setOpts": {"showTable": True, "holoMode": "scale_to_burger", "tableY": -0.95},
            "fgOcclusion": True,
            # fb_ref tabletop macro swoop -> crash zoom onto 2X BURGER!
            "camKeys": [
                [0.0, [0.46, -4.15, 2.08], [0.0, -0.58, 1.24], 44.0],
                [D("S03") * 0.45, [0.24, -3.90, 1.92], [0.0, -0.60, 1.23], 42.0],
                [D("S03") * 0.60, [0.10, -3.60, 1.78], [0.0, -0.62, 1.22], 39.5, "out"],
                [D("S03"), [0.04, -3.55, 1.76], [0.0, -0.62, 1.22], 39.0],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_swat_holo",
                "posKeys": [[0.0, [-0.46, 0.35, 0.0]], [D("S03") * 0.48, [-0.28, 0.30, 0.04], "backOut"], [D("S03"), [-0.38, 0.35, 0.0]]],
                "scale": 0.90,
                "scaleKeys": [[0.0, [1.0, 1.0]], [D("S03") * 0.48, [1.07, 0.93], "out"], [D("S03") * 0.62, [1.0, 1.0], "backOut"]],
                "bobAmp": 0.015,
            }],
            "vfx": [{"type": "holo_badge", "at": D("S03") * 0.46, "dur": D("S03") * 0.54, "label": "2X BURGER!", "color": "#FFE066", "screenPos": [0.64, 0.22]}],
        },
        {
            "id": "S04", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.020,
            "camKeys": [
                [0.0, [-0.42, -4.10, 1.28], [0.0, 0.35, 1.44], 42.0],
                [D("S04") * 0.40, [-0.22, -3.72, 1.35], [0.0, 0.35, 1.47], 40.0, "out"],
                [D("S04"), [-0.10, -3.52, 1.38], [0.0, 0.35, 1.48], 38.8],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_thinker",
                "posKeys": [[0.0, [0.0, 0.35, 0.0]], [D("S04"), [0.0, 0.35, 0.02]]],
                "rotKeys": [[0.0, -4.0], [D("S04") * 0.5, 3.0, "backOut"], [D("S04"), 2.0]],
                "bobAmp": 0.012,
            }],
        },
        {
            "id": "S05", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.024,
            # Sudden epiphany crash-zoom right when the lightbulb pops!
            "camKeys": [
                [0.0, [0.0, -3.70, 1.56], [0.0, 0.25, 1.50], 39.5],
                [D("S05") * 0.55, [0.0, -3.52, 1.57], [0.0, 0.25, 1.52], 38.0],
                [D("S05") * 0.72, [0.0, -3.12, 1.58], [0.0, 0.25, 1.54], 34.8, "out"],
                [D("S05"), [0.0, -3.08, 1.58], [0.0, 0.25, 1.54], 34.5],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_epiphany",
                "posKeys": [[0.0, [0.0, 0.25, 0.0]], [D("S05") * 0.56, [0.0, 0.25, 0.0]], [D("S05") * 0.68, [0.0, 0.25, 0.10], "backOut"], [D("S05"), [0.0, 0.25, 0.02]]],
                "scaleKeys": [[0.0, [1.0, 1.0]], [D("S05") * 0.56, [1.08, 0.90], "in"], [D("S05") * 0.68, [0.94, 1.09], "backOut"], [D("S05"), [1.0, 1.0]]],
            }],
            "vfx": [{"type": "lightbulb_pop", "at": D("S05") * 0.56, "dur": D("S05") * 0.44, "pos": [0.46, 0.20, 2.15]}],
        },

        # --- SCENE 1: SANCTUARY II (S06-S15) ---
        {
            "id": "S06", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.022,
            "camKeys": [
                [0.0, [-0.60, -3.72, 1.56], [0.22, 0.80, 1.46], 42.5],
                [0.40, [-0.42, -3.45, 1.58], [0.24, 0.80, 1.48], 40.5, "out"],
                [D("S06"), [-0.34, -3.35, 1.58], [0.24, 0.80, 1.48], 40.0],
            ],
            "actors": [
                {
                    "id": "thanos_back", "beatKey": "ots_listen", "view": "back",
                    "posKeys": [[0.0, [-0.62, -1.25, -0.10]], [D("S06"), [-0.58, -1.25, -0.08]]],
                    "scale": 1.05, "cueKeys": [[0.0, "back_smoke"]], "noShadow": True,
                },
                {
                    # Maw hops-to-attention cleanly like fb_ref!
                    "id": "ebony_maw", "beatKey": "maw_snap_alert",
                    "posKeys": [[0.0, [0.62, 0.85, 0.0]], [0.55, [0.34, 0.85, 0.0], "backOut"], [D("S06"), [0.34, 0.85, 0.0]]],
                    "scaleKeys": [[0.0, [0.95, 1.06]], [0.55, [1.08, 0.92], "out"], [0.75, [1.0, 1.0], "backOut"]],
                    "hopAmp": 0.07, "hopFreq": 5.0, "hopTilt": 6.0, "hopStart": 0.0, "hopEnd": 0.55,
                },
            ],
        },
        {
            "id": "S07", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.022,
            "camKeys": [
                [0.0, [-0.88, -3.80, 1.42], [0.05, 0.30, 1.32], 41.5],
                [0.32, [-0.78, -3.48, 1.44], [0.05, 0.30, 1.34], 39.2, "out"],
                [D("S07"), [-0.74, -3.40, 1.44], [0.05, 0.30, 1.34], 38.8],
            ],
            "actors": [{
                "id": "ebony_maw", "beatKey": "maw_formal_bow",
                "posKeys": [[0.0, [0.0, 0.30, 0.0]], [D("S07"), [0.0, 0.30, 0.0]]],
                "rotKeys": [[0.0, 9.0], [D("S07") * 0.45, -2.0, "backOut"], [D("S07"), 0.0]],
                "scaleKeys": [[0.0, [1.08, 0.92]], [0.30, [1.0, 1.0], "backOut"]],
                "bobAmp": 0.012,
            }],
            "overlays": [{"type": "callout", "text": "ebony maw", "actor": "ebony_maw", "at": 0.08, "placement": "upper_right"}],
        },
        {
            "id": "S08", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.024,
            "camKeys": [
                [0.0, [0.22, -4.45, 1.38], [0.02, 0.25, 1.46], 44.5],
                [0.45, [0.10, -4.08, 1.41], [0.02, 0.25, 1.49], 42.0, "out"],
                [D("S08"), [0.04, -3.92, 1.42], [0.02, 0.25, 1.50], 41.0],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_show_gauntlet",
                "posKeys": [[0.0, [-0.14, 0.25, -0.04]], [0.28, [-0.14, 0.25, 0.0], "backOut"], [D("S08"), [-0.14, 0.25, 0.02]]],
                "scaleKeys": [[0.0, [0.95, 1.06]], [0.28, [1.0, 1.0], "backOut"]],
                "cueKeys": [[0.0, "snap_big"]],
                "bobAmp": 0.015,
            }],
        },
        {
            "id": "S09", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.022,
            "setOpts": {"showTable": True, "holoMode": "planets_wipe", "tableY": -0.95},
            # fb_ref steep sweeping orbit over crumbling holo planets!
            "camKeys": [
                [0.0, [-0.42, -3.55, 2.02], [0.0, -0.95, 1.08], 41.5],
                [D("S09") * 0.50, [0.0, -3.35, 1.88], [0.0, -0.95, 1.07], 40.0],
                [D("S09"), [0.38, -3.22, 1.78], [0.0, -0.95, 1.06], 38.8],
            ],
            "actors": [],
            "vfx": [
                {"type": "holo_badge", "at": 0.35, "dur": max(0.5, D("S09") - 0.35), "label": "50% GONE?!", "color": "#FF4E62", "bad": True, "screenPos": [0.50, 0.22]},
                {"type": "holo_red_x", "at": 0.55, "dur": max(0.5, D("S09") - 0.55), "pos": [0.0, -0.95, 1.12]},
            ],
        },
        {
            "id": "S10", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.024,
            "setOpts": {"showTable": True, "holoMode": "food_multiply", "tableY": -0.95, "foodScale": 1.0, "foodZOffset": 0.16},
            # fb_ref tabletop crash-swoop onto glowing 3D burger pyramid!
            "camKeys": [
                [0.0, [0.38, -3.72, 1.98], [0.0, -0.95, 1.18], 42.0],
                [D("S10") * 0.45, [0.06, -3.30, 1.78], [0.0, -0.95, 1.18], 38.8, "out"],
                [D("S10"), [-0.14, -3.18, 1.72], [0.0, -0.95, 1.18], 37.8],
            ],
            "actors": [],
            "vfx": [{"type": "holo_badge", "at": 0.32, "dur": max(0.5, D("S10") - 0.32), "label": "2X FOOD!", "color": "#52FF94", "good": True, "screenPos": [0.50, 0.22]}],
        },
        {
            "id": "S11", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.020,
            "camKeys": [
                [0.0, [-0.74, -3.40, 1.40], [0.04, 0.25, 1.32], 37.5],
                [0.45, [-0.68, -3.08, 1.38], [0.04, 0.25, 1.30], 34.8, "out"],
                [D("S11"), [-0.64, -2.96, 1.38], [0.04, 0.25, 1.30], 34.0],
            ],
            "actors": [{
                "id": "ebony_maw", "beatKey": "maw_heavy_sigh",
                "posKeys": [[0.0, [0.0, 0.25, 0.04]], [0.55, [0.0, 0.25, -0.05], "out"], [D("S11"), [0.0, 0.25, -0.06]]],
                "scaleKeys": [[0.0, [1.0, 1.0]], [0.55, [1.06, 0.93], "out"], [D("S11"), [1.03, 0.96]]],
                "rotKeys": [[0.0, 0.0], [0.60, -5.0, "out"], [D("S11"), -2.5]],
                "bobAmp": 0.010,
            }],
        },
        {
            "id": "S12", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.024,
            "setOpts": {"showTable": True, "holoMode": "food_multiply", "tableY": -1.55, "foodScale": 0.54, "foodZOffset": -0.06},
            "fgOcclusion": True,
            "camKeys": [
                [0.0, [0.0, -5.12, 1.62], [0.0, 0.20, 1.44], 46.0],
                [D("S12") * 0.52, [0.0, -5.22, 1.64], [0.0, 0.20, 1.43], 46.8],
                [D("S12") * 0.72, [0.0, -5.48, 1.66], [0.0, 0.20, 1.42], 48.0, "out"],
                [D("S12"), [0.0, -5.50, 1.66], [0.0, 0.20, 1.42], 48.0],
            ],
            "actors": [
                {
                    # Active listener shock recoil hop right on "ten years"!
                    "id": "thanos_chill", "beatKey": "thanos_betrayed_freeze",
                    "posKeys": [[0.0, [-0.54, 0.20, 0.0]], [D("S12") * 0.52, [-0.54, 0.20, 0.0]], [D("S12") * 0.64, [-0.62, 0.20, 0.12], "backOut"], [D("S12"), [-0.58, 0.20, 0.0]]],
                    "scale": 0.88,
                    "scaleKeys": [[0.0, [1.0, 1.0]], [D("S12") * 0.52, [1.0, 1.0]], [D("S12") * 0.64, [0.92, 1.12], "backOut"], [D("S12"), [1.0, 1.0]]],
                    "rotKeys": [[0.0, 0.0], [D("S12") * 0.52, 0.0], [D("S12") * 0.66, -7.0, "backOut"], [D("S12"), -4.0]],
                    "cueKeys": [[0.0, "smoke_center_right"]],
                },
                {
                    "id": "ebony_maw", "beatKey": "maw_ten_years",
                    "posKeys": [[0.0, [0.66, 0.35, 0.0]], [D("S12") * 0.45, [0.60, 0.35, 0.03], "backOut"], [D("S12"), [0.66, 0.35, 0.0]]],
                    "scale": 0.94, "bobAmp": 0.016,
                },
            ],
        },
        {
            "id": "S13", "set": "sanctuary_ii_bridge", "lighting": "bridge_rage_amber", "handheld": 0.034,
            # Aggressive low-angle crash-zoom rush + impact shake on furious rage!
            "camKeys": [
                [0.0, [0.0, -3.88, 1.42], [0.0, 0.25, 1.50], 42.0],
                [0.24, [0.0, -3.32, 1.52], [0.0, 0.25, 1.56], 37.5, "out"],
                [D("S13"), [0.0, -3.26, 1.54], [0.0, 0.25, 1.56], 37.0],
            ],
            "shakes": [{"at": 0.04, "dur": 0.58, "amp": 0.16}],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_rage_shout",
                "posKeys": [[0.0, [0.0, 0.28, 0.0]], [0.16, [0.0, 0.08, 0.10], "backOut"], [D("S13"), [0.0, 0.14, 0.02]]],
                "scaleKeys": [[0.0, [1.0, 1.0]], [0.14, [1.14, 0.88], "out"], [0.32, [0.95, 1.08], "backOut"], [D("S13"), [1.02, 1.02]]],
                "rotKeys": [[0.0, 0.0], [0.18, -5.5, "backOut"], [0.65, 4.0], [D("S13"), 2.0]],
            }],
        },
        {
            "id": "S14", "set": "titan_ruins", "lighting": "titan_moon_flashback", "handheld": 0.026,
            "setOpts": {"moonDrop": True, "showBoulder": False},
            "fgOcclusion": True,
            "camKeys": [
                [0.0, [0.0, -3.85, 1.38], [0.0, 0.25, 1.06], 41.0],
                [0.64, [0.0, -3.80, 1.36], [0.0, 0.25, 1.04], 40.5],
                [0.85, [0.0, -4.18, 1.34], [0.0, 0.25, 1.00], 43.2, "out"],
                [D("S14"), [0.0, -4.22, 1.34], [0.0, 0.25, 1.00], 43.5],
            ],
            "shakes": [{"at": 0.68, "dur": 0.45, "amp": 0.20}],
            "actors": [{
                "id": "chitauri_minion", "beatKey": "minion_moon_splat",
                "posKeys": [[0.0, [-0.12, 0.35, 0.0]], [0.35, [0.08, 0.35, 0.0], "backOut"], [0.64, [0.08, 0.35, 0.0]], [0.74, [0.48, 0.35, 0.0], "out"], [D("S14"), [0.48, 0.35, 0.0]]],
                "scaleKeys": [[0.0, [1.18, 1.18]], [0.64, [1.18, 1.18]], [0.74, [1.42, 0.34], "backOut"], [D("S14"), [1.38, 0.36]]],
                "rotKeys": [[0.0, 0.0], [0.64, 0.0], [0.74, 24.0, "backOut"], [D("S14"), 24.0]],
                "hopAmp": 0.06, "hopFreq": 5.2, "hopTilt": 6.0, "hopStart": 0.0, "hopEnd": 0.35,
            }],
        },
        {
            "id": "S15", "set": "sanctuary_ii_bridge", "lighting": "bridge_haze_purple", "handheld": 0.016,
            "camKeys": [
                [0.0, [-0.68, -3.22, 1.42], [0.04, 0.25, 1.34], 35.5],
                [D("S15") * 0.45, [-0.64, -2.96, 1.42], [0.04, 0.25, 1.34], 33.4, "out"],
                [D("S15"), [-0.62, -2.90, 1.42], [0.04, 0.25, 1.34], 33.0],
            ],
            "actors": [{
                "id": "ebony_maw", "beatKey": "maw_deadpan_blink",
                "posKeys": [[0.0, [0.0, 0.25, 0.0]], [D("S15"), [0.0, 0.25, 0.0]]],
                "bobAmp": 0.008,
            }],
        },

        # --- SCENE 2: TITAN THERAPY (S16-S28) ---
        {
            "id": "S16", "set": "titan_ruins", "lighting": "titan_twilight", "handheld": 0.026,
            "setOpts": {"showBoulder": False},
            "camKeys": [
                [0.0, [-0.40, -4.72, 1.22], [0.0, 0.30, 1.16], 44.5],
                [0.35, [-0.14, -4.28, 1.32], [0.0, 0.30, 1.19], 42.0, "out"],
                [D("S16"), [0.0, -4.08, 1.36], [0.0, 0.30, 1.20], 40.8],
            ],
            "shakes": [{"at": 0.22, "dur": 0.32, "amp": 0.14}],
            "actors": [{
                "id": "tony_stark", "beatKey": "tony_hero_landing",
                "posKeys": [[0.0, [0.10, 0.35, 1.65]], [0.22, [0.02, 0.35, 0.0], "in"], [0.40, [0.02, 0.35, 0.06], "backOut"], [D("S16"), [0.02, 0.35, 0.0]]],
                "scaleKeys": [[0.0, [0.92, 1.12]], [0.22, [1.22, 0.78], "out"], [0.44, [0.95, 1.07], "backOut"], [0.62, [1.0, 1.0]]],
                "cueKeys": [[0.0, "repulsors_on"]],
                "bobAmp": 0.015,
            }],
        },
        {
            "id": "S17", "set": "titan_ruins", "lighting": "titan_confession_warm", "handheld": 0.020,
            "setOpts": {"showBoulder": True},
            "camKeys": [
                [0.0, [-0.28, -4.52, 2.30], [0.10, 0.45, 1.16], 43.5],
                [0.45, [-0.08, -4.02, 2.08], [0.10, 0.45, 1.18], 40.0, "out"],
                [D("S17"), [0.02, -3.82, 2.00], [0.10, 0.45, 1.18], 39.0],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_existential_slump",
                "posKeys": [[0.0, [0.14, 0.42, -0.14]], [D("S17"), [0.14, 0.42, -0.16]]],
                "rotKeys": [[0.0, -4.0], [D("S17") * 0.5, -9.5, "out"], [D("S17"), -8.0]],
                "swayDeg": 1.6,
            }],
        },
        {
            "id": "S18", "set": "titan_ruins", "lighting": "titan_twilight", "handheld": 0.025,
            "setOpts": {"showBoulder": False},
            "camKeys": [
                [0.0, [0.12, -4.22, 1.22], [0.0, 0.25, 1.32], 43.5],
                [0.32, [0.02, -3.76, 1.27], [0.0, 0.25, 1.34], 40.0, "out"],
                [D("S18"), [0.0, -3.64, 1.28], [0.0, 0.25, 1.34], 39.0],
            ],
            "actors": [{
                "id": "tony_stark", "beatKey": "tony_grimace_aim",
                "posKeys": [[0.0, [-0.24, 0.25, 0.0]], [0.28, [-0.16, 0.25, 0.0], "backOut"], [D("S18"), [-0.16, 0.25, 0.02]]],
                "scaleKeys": [[0.0, [1.08, 0.92]], [0.28, [1.0, 1.0], "backOut"]],
                "cueKeys": [[0.0, "repulsors_on"]],
                "bobAmp": 0.014,
            }],
            "overlays": [{"type": "callout", "text": "iron man", "actor": "tony_stark", "at": 0.10, "placement": "upper_left"}],
        },
        {
            "id": "S19", "set": "titan_ruins", "lighting": "titan_twilight", "handheld": 0.022,
            "setOpts": {"showBoulder": True},
            "camKeys": [
                [0.0, [-0.55, -3.72, 1.50], [0.22, 0.65, 1.28], 42.0],
                [D("S19"), [-0.36, -3.42, 1.52], [0.24, 0.65, 1.30], 40.0],
            ],
            "actors": [
                {
                    "id": "tony_back", "beatKey": "ots_listen", "view": "back",
                    "posKeys": [[0.0, [-0.76, -1.25, -0.08]], [0.35, [-0.70, -1.25, -0.05], "backOut"], [D("S19"), [-0.74, -1.25, -0.06]]],
                    "scale": 1.04, "noShadow": True,
                },
                {
                    "id": "thanos_chill", "beatKey": "thanos_existential_slump",
                    "posKeys": [[0.0, [0.38, 0.55, -0.10]], [D("S19"), [0.38, 0.55, -0.12]]],
                    "scale": 0.94, "rotKeys": [[0.0, -6.0], [D("S19"), -2.5]],
                },
            ],
        },
        {
            "id": "S20", "set": "titan_ruins", "lighting": "titan_confession_warm", "handheld": 0.020,
            "setOpts": {"showBoulder": True},
            "camKeys": [
                [0.0, [0.0, -4.02, 1.54], [0.0, 0.25, 1.48], 41.5],
                [D("S20") * 0.50, [0.0, -3.86, 1.55], [0.0, 0.25, 1.49], 40.2],
                [D("S20") * 0.72, [0.0, -3.68, 1.56], [0.0, 0.25, 1.50], 39.0, "out"],
                [D("S20"), [0.0, -3.66, 1.56], [0.0, 0.25, 1.50], 38.8],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_bad_dad_ask",
                "posKeys": [[0.0, [0.0, 0.25, 0.0]], [D("S20"), [0.0, 0.25, 0.02]]],
                "rotKeys": [[0.0, -2.5], [D("S20") * 0.55, 2.0, "backOut"], [D("S20"), 2.0]],
                "bobAmp": 0.012,
            }],
            "vfx": [{"type": "smoke_burst", "at": D("S20") * 0.25, "dur": 1.15, "pos": [-0.18, 0.10, 1.35]}],
        },
        {
            "id": "S21", "set": "titan_ruins", "lighting": "titan_twilight", "handheld": 0.024,
            "setOpts": {"showBoulder": False},
            # Classic fb_ref comedic crash-zoom on "Whaaat?!"
            "camKeys": [
                [0.0, [0.0, -3.48, 1.32], [0.0, 0.25, 1.26], 37.5],
                [0.24, [0.0, -2.92, 1.32], [0.0, 0.25, 1.26], 32.2, "out"],
                [D("S21"), [0.0, -2.86, 1.32], [0.0, 0.25, 1.26], 31.8],
            ],
            "actors": [{
                "id": "tony_stark", "beatKey": "tony_what_stunned",
                "posKeys": [[0.0, [-0.06, 0.25, 0.0]], [0.22, [-0.06, 0.25, 0.06], "backOut"], [D("S21"), [-0.06, 0.25, -0.02]]],
                "scaleKeys": [[0.0, [1.0, 1.0]], [0.18, [0.92, 1.10], "backOut"], [0.42, [1.0, 1.0]]],
                "cueKeys": [[0.0, "repulsors_on"], [0.22, ""]],
            }],
        },
        # 3-Shot Bad-Dad Flashback Triptych (S22-S24)
        {
            "id": "S22", "set": "sanctuary_training_pit", "lighting": "pit_sparks", "handheld": 0.028,
            "camKeys": [
                [0.0, [0.0, -4.70, 1.62], [0.0, 0.40, 1.48], 44.5],
                [D("S22") * 0.45, [0.0, -4.22, 1.64], [0.0, 0.40, 1.50], 41.2, "out"],
                [D("S22"), [0.0, -4.18, 1.64], [0.0, 0.40, 1.50], 41.0],
            ],
            "shakes": [{"at": D("S22") * 0.44, "dur": 0.30, "amp": 0.11}],
            "actors": [
                {
                    "id": "thanos_chill", "beatKey": "thanos_pit_coach",
                    "posKeys": [[0.0, [0.0, 3.25, 2.38]], [D("S22"), [0.0, 3.25, 2.38]]],
                    "scale": 0.85, "cueKeys": [[0.0, "sober_eyes hold_clipboard no_gauntlet"]], "noShadow": True,
                },
                {
                    "id": "gamora", "beatKey": "gamora_clash",
                    "posKeys": [[0.0, [-0.78, 0.25, 0.0]], [D("S22") * 0.44, [-0.52, 0.25, 0.18], "backOut"], [D("S22"), [-0.66, 0.25, 0.0]]],
                    "scaleKeys": [[0.0, [1.0, 1.0]], [D("S22") * 0.44, [1.10, 0.90], "out"], [D("S22") * 0.62, [1.0, 1.0], "backOut"]],
                    "rotKeys": [[0.0, 4.0], [D("S22") * 0.44, 12.0, "backOut"], [D("S22"), 2.0]],
                    "cueKeys": [[0.0, "blade"]],
                    "hopAmp": 0.06, "hopFreq": 4.8, "hopTilt": 5.0, "hopStart": 0.0, "hopEnd": D("S22") * 0.40,
                },
                {
                    "id": "nebula", "beatKey": "nebula_clash",
                    "posKeys": [[0.0, [0.78, 0.25, 0.0]], [D("S22") * 0.44, [0.52, 0.25, 0.16], "backOut"], [D("S22"), [0.66, 0.25, 0.0]]],
                    "scaleKeys": [[0.0, [1.0, 1.0]], [D("S22") * 0.44, [1.10, 0.90], "out"], [D("S22") * 0.62, [1.0, 1.0], "backOut"]],
                    "rotKeys": [[0.0, -4.0], [D("S22") * 0.44, -12.0, "backOut"], [D("S22"), -2.0]],
                    "cueKeys": [[0.0, "blade_left"]],
                    "hopAmp": 0.06, "hopFreq": 4.8, "hopTilt": -5.0, "hopStart": 0.0, "hopEnd": D("S22") * 0.40,
                },
            ],
            "vfx": [{"type": "clash_sparks", "at": D("S22") * 0.42, "dur": 0.65, "pos": [0.0, 0.20, 0.96]}],
        },
        {
            "id": "S23", "set": "sanctuary_training_pit", "lighting": "pit_surgery_cold", "handheld": 0.024,
            "camKeys": [
                [0.0, [0.0, -3.58, 1.44], [0.05, 0.25, 1.32], 39.2],
                [D("S23") * 0.45, [0.0, -3.12, 1.46], [0.08, 0.25, 1.34], 35.5, "out"],
                [D("S23"), [0.0, -3.04, 1.46], [0.08, 0.25, 1.34], 35.0],
            ],
            "shakes": [{"at": D("S23") * 0.45, "dur": 0.25, "amp": 0.09}],
            "actors": [{
                "id": "nebula", "beatKey": "nebula_metal_mad",
                "posKeys": [[0.0, [-0.14, 0.25, 0.0]], [D("S23") * 0.45, [-0.22, 0.25, 0.03], "backOut"], [D("S23"), [-0.14, 0.25, 0.0]]],
                "scaleKeys": [[0.0, [1.0, 1.0]], [D("S23") * 0.45, [1.08, 0.92], "out"], [D("S23") * 0.65, [1.0, 1.0], "backOut"]],
                "rotKeys": [[0.0, 0.0], [D("S23") * 0.45, -7.0, "backOut"], [D("S23"), -2.0]],
            }],
        },
        {
            "id": "S24", "set": "vormir_cliff", "lighting": "vormir_eclipse", "handheld": 0.024,
            "camKeys": [
                [0.0, [0.12, -4.45, 2.25], [0.0, 0.30, 1.25], 44.0],
                [D("S24"), [0.18, -4.85, 1.85], [0.10, 0.30, 0.85], 46.0],
            ],
            "actors": [
                {
                    "id": "thanos_chill", "beatKey": "thanos_vormir_yeet",
                    "posKeys": [[0.0, [-0.54, 0.30, 0.02]], [D("S24"), [-0.54, 0.30, 0.02]]],
                    "scale": 0.94, "cueKeys": [[0.0, "sober_eyes no_yart single_tear"]],
                },
                {
                    "id": "gamora", "beatKey": "gamora_cliff_fall",
                    "posKeys": [[0.0, [0.16, 0.35, 0.72]], [D("S24") * 0.45, [0.34, 0.45, 0.08]], [D("S24"), [0.46, 0.55, -1.15]]],
                    "rotKeys": [[0.0, 10.0], [D("S24") * 0.50, 115.0], [D("S24"), 235.0]],
                    "noShadow": True,
                },
            ],
        },
        {
            "id": "S25", "set": "titan_ruins", "lighting": "titan_twilight", "handheld": 0.022,
            "setOpts": {"showBoulder": False},
            "camKeys": [
                [0.0, [-0.18, -3.55, 1.46], [0.0, 0.25, 1.40], 38.5],
                [0.36, [0.04, -3.26, 1.48], [0.0, 0.25, 1.42], 36.4, "out"],
                [D("S25"), [0.14, -3.18, 1.48], [0.0, 0.25, 1.42], 36.0],
            ],
            "actors": [{
                "id": "tony_stark", "beatKey": "tony_chuckle_verdict",
                "posKeys": [[0.0, [0.0, 0.25, 0.0]], [0.30, [-0.04, 0.25, 0.05], "backOut"], [D("S25"), [0.0, 0.25, 0.0]]],
                "scaleKeys": [[0.0, [1.0, 1.0]], [0.24, [1.07, 0.93], "out"], [0.45, [1.0, 1.0], "backOut"]],
                "rotKeys": [[0.0, -3.5], [D("S25") * 0.45, 4.5, "backOut"], [D("S25"), 1.0]],
                "bobAmp": 0.018,
            }],
        },
        {
            "id": "S26", "set": "titan_ruins", "lighting": "titan_twilight", "handheld": 0.022,
            "setOpts": {"showBoulder": False},
            "camKeys": [
                [0.0, [-0.52, -3.52, 1.52], [0.22, 0.65, 1.44], 40.0],
                [0.40, [-0.38, -3.22, 1.54], [0.24, 0.65, 1.46], 37.5, "out"],
                [D("S26"), [-0.34, -3.14, 1.54], [0.24, 0.65, 1.46], 37.0],
            ],
            "actors": [
                {
                    # Thanos slumps deeper as Tony delivers the verdict!
                    "id": "thanos_back", "beatKey": "ots_listen", "view": "back",
                    "posKeys": [[0.0, [-0.62, -1.25, -0.12]], [D("S26") * 0.65, [-0.60, -1.25, -0.22], "out"], [D("S26"), [-0.60, -1.25, -0.22]]],
                    "scale": 1.04, "noShadow": True,
                },
                {
                    "id": "tony_stark", "beatKey": "tony_open_and_shut",
                    "posKeys": [[0.0, [0.34, 0.65, 0.0]], [D("S26"), [0.34, 0.65, 0.0]]],
                    "bobAmp": 0.015,
                },
            ],
        },
        {
            "id": "S27", "set": "titan_ruins", "lighting": "titan_confession_warm", "handheld": 0.020,
            "setOpts": {"showBoulder": True},
            "camKeys": [
                [0.0, [0.0, -3.22, 1.54], [0.0, 0.25, 1.48], 36.0],
                [0.45, [0.0, -3.48, 1.52], [0.0, 0.25, 1.46], 38.4, "out"],
                [D("S27"), [0.0, -3.56, 1.52], [0.0, 0.25, 1.46], 39.0],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_therapist_groan",
                "posKeys": [[0.0, [0.0, 0.25, 0.0]], [D("S27") * 0.45, [0.0, 0.25, -0.08], "out"], [D("S27"), [0.0, 0.25, -0.09]]],
                "scaleKeys": [[0.0, [1.0, 1.0]], [D("S27") * 0.45, [1.06, 0.94], "out"], [D("S27"), [1.04, 0.96]]],
                "rotKeys": [[0.0, 0.0], [D("S27") * 0.45, -6.0, "out"], [D("S27"), -4.5]],
            }],
        },
        {
            "id": "S28", "set": "titan_ruins", "lighting": "titan_twilight", "handheld": 0.022,
            "setOpts": {"showBoulder": True},
            "camKeys": [
                [0.0, [0.0, -4.98, 1.56], [0.0, 0.20, 1.44], 46.2],
                [0.45, [0.0, -4.60, 1.56], [0.0, 0.20, 1.46], 43.6, "out"],
                [D("S28"), [0.0, -4.50, 1.56], [0.0, 0.20, 1.46], 43.0],
            ],
            "actors": [
                {
                    "id": "thanos_chill", "beatKey": "thanos_coping_puff",
                    "posKeys": [[0.0, [-0.46, 0.35, 0.02]], [D("S28"), [-0.46, 0.35, 0.0]]],
                    "scale": 0.90, "cueKeys": [[0.0, "smoke_center_right"]],
                },
                {
                    "id": "tony_stark", "beatKey": "tony_lawyer_timemachine",
                    "posKeys": [[0.0, [0.56, 0.15, 0.0]], [0.40, [0.48, 0.15, 0.0], "backOut"], [D("S28"), [0.48, 0.15, 0.0]]],
                    "hopAmp": 0.05, "hopFreq": 4.5, "hopTilt": -5.0, "hopStart": 0.0, "hopEnd": 0.40,
                    "bobAmp": 0.012,
                },
            ],
            "vfx": [{"type": "smoke_burst", "at": D("S28") * 0.45, "dur": 1.15, "pos": [-0.52, 0.25, 1.46]}],
        },

        # --- SCENE 3: WAKANDA CLIMAX (S29-S39) ---
        {
            "id": "S29", "set": "wakanda_snap_clearing", "lighting": "wakanda_storm_tension", "handheld": 0.025,
            "camKeys": [
                [0.0, [0.0, -4.72, 1.24], [0.0, 0.30, 1.46], 44.5],
                [0.50, [0.0, -4.32, 1.50], [0.0, 0.30, 1.52], 42.6, "out"],
                [D("S29"), [0.0, -4.14, 1.58], [0.0, 0.30, 1.54], 42.0],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_six_stones_surge",
                "posKeys": [[0.0, [-0.06, 0.30, 0.0]], [D("S29"), [-0.06, 0.30, 0.04]]],
                "scaleKeys": [[0.0, [1.05, 0.95]], [0.35, [1.0, 1.0], "backOut"]],
                "cueKeys": [[0.0, "snap_big"]],
                "bobAmp": 0.016,
            }],
            "vfx": [{"type": "stone_surge", "at": 0.15, "dur": max(0.5, D("S29") - 0.15), "pos": [0.42, 0.20, 1.08]}],
        },
        {
            "id": "S30", "set": "wakanda_snap_clearing", "lighting": "wakanda_storm_tension", "handheld": 0.026,
            "camKeys": [
                [0.0, [0.12, -3.58, 1.40], [0.14, 0.25, 1.34], 38.2],
                [0.35, [0.16, -3.20, 1.39], [0.18, 0.25, 1.33], 35.6, "out"],
                [D("S30"), [0.18, -3.10, 1.38], [0.20, 0.25, 1.32], 35.0],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_raise_snap",
                "posKeys": [[0.0, [-0.12, 0.25, 0.0]], [D("S30"), [-0.12, 0.25, 0.04]]],
                "cueKeys": [[0.0, "snap_big no_yart"]],
            }],
            "vfx": [{"type": "stone_surge", "at": 0.0, "dur": D("S30"), "pos": [0.38, 0.20, 1.06]}],
        },
        {
            "id": "S31", "set": "wakanda_snap_clearing", "lighting": "wakanda_storm_tension", "handheld": 0.032,
            # Epic Thor thunder crash-zoom!
            "camKeys": [
                [0.0, [0.0, -4.40, 1.24], [0.0, 0.25, 1.44], 44.5],
                [0.42, [0.0, -3.72, 1.36], [0.0, 0.25, 1.47], 39.2, "out"],
                [D("S31"), [0.0, -3.52, 1.40], [0.0, 0.25, 1.48], 38.0],
            ],
            "shakes": [{"at": 0.28, "dur": 0.58, "amp": 0.18}],
            "actors": [{
                "id": "thor", "beatKey": "thor_lightning_entrance",
                "posKeys": [[0.0, [0.0, 0.25, 2.40]], [0.28, [0.0, 0.25, 0.0], "in"], [0.48, [0.0, 0.25, 0.10], "backOut"], [D("S31"), [0.0, 0.25, 0.0]]],
                "scaleKeys": [[0.0, [0.90, 1.15]], [0.28, [1.24, 0.76], "out"], [0.50, [0.94, 1.08], "backOut"], [0.72, [1.0, 1.0]]],
                "cueKeys": [[0.0, "lightning_eyes stormbreaker_vertical"]],
            }],
            "vfx": [{"type": "lightning_strike", "at": 0.04, "dur": 0.65, "pos": [0.0, 0.25, 1.50]}],
            "overlays": [{"type": "callout", "text": "thor", "actor": "thor", "at": 0.40, "placement": "upper_right"}],
        },
        {
            "id": "S32", "set": "wakanda_snap_clearing", "lighting": "wakanda_storm_tension", "handheld": 0.022,
            "camKeys": [
                [0.0, [-0.54, -3.68, 1.56], [0.16, 0.65, 1.50], 42.2],
                [D("S32"), [-0.34, -3.38, 1.58], [0.18, 0.65, 1.52], 40.0],
            ],
            "actors": [
                {
                    "id": "thor_back", "beatKey": "ots_listen", "view": "back",
                    "posKeys": [[0.0, [-0.68, -1.25, -0.06]], [D("S32"), [-0.66, -1.25, -0.06]]],
                    "scale": 1.04, "noShadow": True,
                },
                {
                    "id": "thanos_chill", "beatKey": "thanos_bro_relax",
                    "posKeys": [[0.0, [0.20, 0.60, 0.0]], [D("S32"), [0.20, 0.60, 0.02]]],
                    "scale": 0.94, "cueKeys": [[0.0, "smoke_center_right"]],
                },
            ],
            "vfx": [{"type": "smoke_burst", "at": D("S32") * 0.28, "dur": 0.68, "pos": [0.16, 0.50, 1.38]}],
        },
        {
            "id": "S33", "set": "wakanda_snap_clearing", "lighting": "wakanda_storm_tension", "handheld": 0.024,
            "camKeys": [
                [0.0, [0.10, -3.68, 1.52], [0.12, 0.25, 1.48], 39.2],
                [0.32, [0.13, -3.34, 1.52], [0.14, 0.25, 1.48], 36.4, "out"],
                [D("S33"), [0.14, -3.26, 1.52], [0.14, 0.25, 1.48], 36.0],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_chill_grin_snap",
                "posKeys": [[0.0, [-0.08, 0.25, 0.0]], [D("S33"), [-0.08, 0.25, 0.02]]],
                "cueKeys": [[0.0, "snap_big"]],
            }],
        },
        {
            "id": "S34", "set": "wakanda_snap_clearing", "lighting": "snap_whiteout_flash", "handheld": 0.026,
            # Dramatic snap lock-in right at L20.end -> 1.65s DEAD SILENCE golden fallout!
            "camKeys": [
                [0.0, [0.12, -3.55, 1.40], [0.14, 0.25, 1.34], 38.2],
                [s34_snap_t, [0.18, -3.02, 1.38], [0.20, 0.25, 1.32], 34.8, "out"],
                [D("S34"), [0.16, -3.30, 1.40], [0.18, 0.25, 1.34], 36.2],
            ],
            "shakes": [{"at": s34_snap_t, "dur": 0.36, "amp": 0.18}],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_do_snap",
                "posKeys": [[0.0, [-0.12, 0.25, 0.0]], [D("S34"), [-0.12, 0.25, 0.0]]],
                "scaleKeys": [[0.0, [1.0, 1.0]], [s34_snap_t, [1.08, 0.92], "out"], [min(D("S34"), s34_snap_t + 0.25), [1.0, 1.0], "backOut"]],
                "cueKeys": [[0.0, "snap_big no_yart"]],
            }],
            "vfx": [{"type": "snap_whiteout", "at": s34_snap_t, "dur": max(1.2, D("S34") - s34_snap_t), "pos": [0.38, 0.20, 1.08]}],
        },
        {
            "id": "S35", "set": "wakanda_snap_clearing", "lighting": "wakanda_garlic_feast", "handheld": 0.022,
            # Fast gasp push-in as Thor's thunder-eyes snap off!
            "camKeys": [
                [0.0, [0.0, -3.32, 1.38], [0.0, 0.25, 1.34], 36.5],
                [0.32, [0.0, -2.92, 1.38], [0.0, 0.25, 1.34], 32.6, "out"],
                [D("S35"), [0.0, -2.84, 1.38], [0.0, 0.25, 1.34], 32.0],
            ],
            "actors": [{
                "id": "thor", "beatKey": "thor_gasp_awe",
                "posKeys": [[0.0, [0.0, 0.25, 0.0]], [0.24, [0.0, 0.25, 0.07], "backOut"], [D("S35"), [0.0, 0.25, 0.02]]],
                "scaleKeys": [[0.0, [1.0, 1.0]], [0.22, [0.93, 1.09], "backOut"], [0.46, [1.0, 1.0]]],
                "cueKeys": [[0.0, "lightning_eyes stormbreaker_vertical"], [0.22, "stormbreaker_vertical"]],
            }],
        },
        {
            "id": "S36", "set": "wakanda_snap_clearing", "lighting": "wakanda_garlic_feast", "handheld": 0.024,
            "setOpts": {"showFeast": True, "popFeast": True, "feastY": -2.20, "feastZ": 0.476, "feastScale": 0.50},
            "fgOcclusion": True,
            # Joyful snap pullback as the 3D feast mound pops up!
            "camKeys": [
                [0.0, [0.0, -4.98, 1.56], [0.0, 0.20, 1.46], 44.5],
                [0.38, [0.0, -5.38, 1.56], [0.0, 0.20, 1.46], 47.4, "out"],
                [D("S36"), [0.0, -5.50, 1.56], [0.0, 0.20, 1.46], 48.0],
            ],
            "actors": [
                {
                    "id": "thor", "beatKey": "thor_feast_joy",
                    "posKeys": [[0.0, [-0.52, 0.35, 0.0]], [0.28, [-0.52, 0.35, 0.14], "backOut"], [0.58, [-0.52, 0.35, 0.0]], [D("S36"), [-0.52, 0.35, 0.0]]],
                    "scale": 0.94,
                    "scaleKeys": [[0.0, [1.10, 0.90]], [0.28, [0.94, 1.08], "backOut"], [0.58, [1.0, 1.0]]],
                    "cueKeys": [[0.0, "stormbreaker_vertical"]],
                },
                {
                    "id": "thanos_chill", "beatKey": "thanos_feast_proud",
                    "posKeys": [[0.0, [0.42, 0.25, 0.0]], [D("S36"), [0.42, 0.25, 0.0]]],
                    "scale": 0.90, "cueKeys": [[0.0, "smoke_center_right"]],
                    "hopAmp": 0.05, "hopFreq": 3.6, "hopTilt": 4.0, "hopStart": 0.15, "hopEnd": 0.85,
                },
            ],
        },
        {
            "id": "S37", "set": "wakanda_snap_clearing", "lighting": "wakanda_garlic_feast", "handheld": 0.022,
            "setOpts": {"showFeast": False},
            "fgOcclusion": False,
            "camKeys": [
                [0.0, [0.06, -4.40, 1.54], [0.08, 0.25, 1.48], 42.5],
                [D("S37") * 0.45, [0.16, -4.02, 1.54], [0.18, 0.25, 1.48], 39.6, "out"],
                [D("S37"), [0.18, -3.94, 1.54], [0.20, 0.25, 1.48], 39.0],
            ],
            "actors": [{
                "id": "thanos_chill", "beatKey": "thanos_extra_garlic",
                "posKeys": [[0.0, [-0.18, 0.25, 0.0]], [D("S37") * 0.38, [-0.18, 0.25, 0.08], "backOut"], [D("S37"), [-0.18, 0.25, 0.04]]],
                "scaleKeys": [[0.0, [1.0, 1.0]], [D("S37") * 0.35, [1.08, 0.92], "out"], [D("S37") * 0.50, [0.96, 1.06], "backOut"], [D("S37"), [1.0, 1.0]]],
                "cueKeys": [[0.0, "hold_garlic no_yart"]],
                "bobAmp": 0.014,
            }],
            "vfx": [{"type": "heavenly_rays", "at": D("S37") * 0.22, "dur": D("S37") * 0.78, "pos": [0.34, 0.25, 1.20]}],
        },
        {
            "id": "S38", "set": "wakanda_snap_clearing", "lighting": "wakanda_garlic_feast", "handheld": 0.018,
            "setOpts": {"showLog": True, "showFeast": True, "feastY": -2.25, "feastZ": 0.44, "feastScale": 0.48},
            "fgOcclusion": True,
            "camKeys": [
                [0.0, [0.0, -4.75, 1.52], [0.0, 0.35, 1.44], 44.0],
                [D("S38"), [0.0, -5.25, 1.72], [0.0, 0.35, 1.52], 46.0],
            ],
            "actors": [
                {
                    "id": "thanos_chill", "beatKey": "thanos_shawarma_chill",
                    "posKeys": [[0.0, [-0.46, 0.35, 0.18]], [D("S38"), [-0.46, 0.35, 0.18]]],
                    "scale": 0.92, "cueKeys": [[0.0, "hold_shawarma no_gauntlet"]], "bobAmp": 0.018,
                },
                {
                    "id": "thor", "beatKey": "thor_shawarma_chill",
                    "posKeys": [[0.0, [0.54, 0.40, 0.20]], [D("S38"), [0.54, 0.40, 0.20]]],
                    "scale": 0.96, "cueKeys": [[0.0, "hold_shawarma garlic_beard"]], "bobAmp": 0.018,
                },
            ],
        },
        {
            "id": "S39", "set": "wakanda_snap_clearing", "lighting": "wakanda_garlic_feast", "handheld": 0.022,
            # Cheeky final button zoom on "Hoooonestly? Faaair enough." with raised shawarma toast!
            "camKeys": [
                [0.0, [-0.08, -3.78, 1.38], [-0.08, 0.25, 1.34], 40.2],
                [D("S39") * 0.45, [-0.10, -3.48, 1.38], [-0.10, 0.25, 1.34], 37.4, "out"],
                [D("S39"), [-0.10, -3.42, 1.38], [-0.10, 0.25, 1.34], 37.0],
            ],
            "actors": [{
                "id": "thor", "beatKey": "thor_fair_enough",
                "posKeys": [[0.0, [0.0, 0.25, 0.0]], [D("S39") * 0.45, [0.0, 0.25, 0.06], "backOut"], [D("S39"), [0.0, 0.25, 0.02]]],
                "scaleKeys": [[0.0, [1.0, 1.0]], [D("S39") * 0.42, [1.07, 0.93], "out"], [D("S39") * 0.62, [0.97, 1.05], "backOut"], [D("S39"), [1.0, 1.0]]],
                "cueKeys": [[0.0, "hold_shawarma garlic_beard"]],
            }],
        },
    ]

    shots_out = []
    for sp in specs:
        sid = sp["id"]
        sf, ef = frame_ranges[sid]
        sb_shot = by_id[sid]
        sp["startFrame"] = sf
        sp["endFrame"] = ef
        sp["duration"] = round((ef - sf) / FPS, 4)
        sp["clause"] = sb_shot["clause"]
        sp["line_ref"] = sb_shot.get("line_ref", "")
        sp.setdefault("fgOcclusion", False)
        sp.setdefault("setOpts", {})
        sp.setdefault("shakes", [])
        sp.setdefault("vfx", [])
        sp.setdefault("overlays", [])
        sp.setdefault("shutter", 0.22)
        sp.setdefault("handheld", 0.022)
        shots_out.append(sp)

    assert shots_out[-1]["endFrame"] == total_frames, f"Expected {total_frames}, got {shots_out[-1]['endFrame']}"
    return shots_out


def main() -> None:
    shots = build_shots()
    total_frames = shots[-1]["endFrame"]
    fg_count = sum(1 for s in shots if s.get("fgOcclusion"))
    out = {
        "episode": "thanos-yart-test",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalFrames": total_frames,
        "durationSec": round(total_frames / FPS, 4),
        "shots": shots,
    }
    OUT_PATH.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"Wrote {OUT_PATH}: {len(shots)} shots ({fg_count} FG occlusion passes), {total_frames} frames ({total_frames/FPS:.2f}s)")


if __name__ == "__main__":
    main()
