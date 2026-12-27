"""Shot composer for all 22 animated Bob v1.3.1 `.pipe` shots (`S01`..`S22`).

Reads timing & metadata from `episodes/geeked-dentist/direction/storyboard.json`
and builds expressive, path-traced 9:16 scenes with dynamic `keys(t, ...)`
cameras, caption-safe vertical framing (faces in upper-middle 20%-72%), and
smooth `t`-driven character/prop acting.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Callable, Sequence

from .characters import (
    emit_animator,
    emit_cat,
    emit_crowd_person,
    emit_dentist,
    emit_dog,
    emit_grandma,
    emit_hero,
    emit_pigeon,
    emit_villain,
)
from .props import (
    emit_bounce_truck,
    emit_cash_bill,
    emit_clean_switch,
    emit_cotton_rolls,
    emit_dental_chair,
    emit_dental_polisher,
    emit_gamer_chair,
    emit_gas_mask,
    emit_giant_toothbrush,
    emit_microwave,
    emit_mug,
    emit_no_refunds_mirror,
    emit_photo_frame,
    emit_red_convertible,
    emit_rgb_keyboard,
    emit_runaway_van,
)
from .sets import (
    UNIT_QUAD,
    emit_animator_studio,
    emit_city_street,
    emit_dentist_office,
    emit_park_gazebo,
    emit_skyscraper_fly,
    emit_space_flight,
    emit_space_lair,
    emit_villain_throne,
    tex,
)

REPO_ROOT = Path(__file__).resolve().parents[3]
STORYBOARD_PATH = REPO_ROOT / "episodes" / "geeked-dentist" / "direction" / "storyboard.json"

_VALID_EASES = {"smooth", "linear", "hold", "in", "out", "bounce", "spring"}


def _map_ease(ease: str | None) -> str:
    if not ease:
        return "smooth"
    e = ease.lower()
    if e == "snap":
        return "hold"
    return e if e in _VALID_EASES else "smooth"


def _fmt_num(v: float | int) -> str:
    if isinstance(v, int):
        return str(v)
    return f"{v:.4f}".rstrip("0").rstrip(".") or "0"


def _fmt_val(v: Any) -> str:
    if isinstance(v, (list, tuple)):
        return f"({', '.join(_fmt_num(x) for x in v)})"
    return _fmt_num(v)


def _keys_expr(keys: Sequence[tuple | list], default_ease: str = "smooth") -> str:
    """Format a Bob v1.3.1 `keys(t, [...])` expression from keyframe tuples."""
    if len(keys) == 1:
        return _fmt_val(keys[0][1])
    items = []
    for k in keys:
        kt, kv = k[0], k[1]
        if len(k) >= 3 and k[2]:
            ke = _map_ease(k[2])
            items.append(f'({_fmt_num(kt)}, {_fmt_val(kv)}, "{ke}")')
        else:
            items.append(f"({_fmt_num(kt)}, {_fmt_val(kv)})")
    return f'keys(t, [{", ".join(items)}], ease="{_map_ease(default_ease)}")'


def _emit_camera(
    at_keys: Sequence[tuple | list],
    look_keys: Sequence[tuple | list],
    fov_keys: Sequence[tuple | list],
    *,
    aperture: float = 0.0,
) -> str:
    at_e = _keys_expr(at_keys)
    look_e = _keys_expr(look_keys)
    fov_e = _keys_expr(fov_keys)
    if aperture and aperture > 0:
        return f"camera({at_e}, {look_e}, fov={fov_e}, aperture={_fmt_num(aperture)})"
    return f"camera({at_e}, {look_e}, fov={fov_e})"


def _emit_sparkle_burst(prefix: str, pos: tuple[float, float, float], scale: float = 0.14, phase: float = 0.0) -> str:
    """Emit a crisp glowing comic 4-point star glint that pulses with `t`."""
    px, py, pz = pos
    s_expr = f"{_fmt_num(scale)}*(0.72+0.38*abs(sin(t*7+{_fmt_num(phase)})))"
    return (
        f"# --- Sparkle Burst ({prefix}) ---\n"
        f"{prefix}_s1 = box(0.18,0.06,1.0) | scale({s_expr}) | rot(0,0,0) | move({_fmt_num(px)},{_fmt_num(py)},{_fmt_num(pz)}) "
        f'| mat("neon", color="#ffffff", emissive="#fff8d6", emission=10.5, wear=0)\n'
        f"{prefix}_s2 = box(1.0,0.06,0.18) | scale({s_expr}) | rot(0,0,0) | move({_fmt_num(px)},{_fmt_num(py)},{_fmt_num(pz)}) "
        f'| mat("neon", color="#e6fbff", emissive="#ffffff", emission=10.5, wear=0)\n'
    )


def _emit_teardrops(prefix: str, origin: tuple[float, float, float], count: int = 4, speed: float = 0.35, radius: float = 0.36) -> str:
    """Emit glossy cartoon blue floating teardrops bobbing around `origin`."""
    ox, oy, oz = origin
    parts = []
    for i in range(count):
        ang = i * (360.0 / count)
        import math
        dx = radius * math.cos(math.radians(ang))
        dy = -0.18 + 0.12 * math.sin(math.radians(ang))
        parts.append(
            f"sphere(0.036, segs=10, rings=8) | scale(0.85,0.85,1.45) "
            f"| move({_fmt_num(ox+dx)},{_fmt_num(oy+dy)},{_fmt_num(oz)}+0.22*sin(t*2.8+{_fmt_num(i*1.7)})+{_fmt_num(speed)}*(t%1.8))"
        )
    return (
        f"# --- Teardrops ({prefix}) ---\n"
        f"{prefix}_drops = join({', '.join(parts)}) "
        f'| mat("glass", color="#56c8ff", emissive="#3bb8ff", emission=1.6, roughness=0.06, wear=0)\n'
    )


def _emit_header(shot_meta: dict[str, Any], *, size: tuple[int, int], spp: int, bounces: int, frames: int, fps: int, bloom: float = 0.24) -> str:
    w, h = size
    return (
        f"# geeked-dentist {shot_meta['id']} (Act {shot_meta['act']}, set={shot_meta['set']}, mood={shot_meta['lightingMood']})\n"
        f"# Spoken: {shot_meta['spokenText']}\n"
        f"render(size=({w},{h}), spp={spp}, bounces={bounces}, frames={frames}, fps={fps}, "
        f'denoise=true, tonemap="agx", bloom={_fmt_num(bloom)}, ground=false)\n'
    )


# ---------------------------------------------------------------------------
# ACT 1: Dentist Office (S01 - S04)
# ---------------------------------------------------------------------------
def _build_s01(meta: dict[str, Any]) -> str:
    """S01: Blasted on laughing gas in red dentist chair — whip zoom in."""
    parts = [
        emit_dentist_office("office"),
        emit_dental_chair("chair", pos=(0.0, 0.15, 0.0), yaw=0, recline=14, with_lamp=False),
        emit_hero(
            "hero",
            pos=(0.0, 0.06, 0.22),
            yaw=-4,
            expr="geeked",
            seated=True,
            bloodshot_eyes=True,
            dental_guard=True,
            head_rot=("4*sin(t*1.9)", "3*cos(t*1.5)", "-4+2.5*sin(t*1.3)"),
            eye_look=("0.01*sin(t*1.7)", "0.008"),
            arm_l=-22,
            arm_r=-20,
        ),
        emit_dentist(
            "dentist",
            pos=(-0.74, 0.38, 0.0),
            yaw=26,
            expr="happy",
            head_rot=("2*sin(t*2.1)", 0, 0),
            arm_l=-12,
            arm_r="-54+8*sin(t*2.4)",
            hold_tool=True,
        ),
        _emit_camera(
            [(0.0, (0.04, -3.55, 1.38)), (0.65, (-0.12, -2.85, 1.26), "out"), (4.0, (-0.14, -2.55, 1.22), "smooth")],
            [(0.0, (-0.14, 0.25, 1.12)), (0.65, (-0.18, 0.14, 1.10), "out"), (4.0, (-0.16, 0.10, 1.08), "smooth")],
            [(0.0, 52.0), (0.65, 47.0, "out"), (4.0, 45.0, "smooth")],
            aperture=0.022,
        ),
    ]
    return "\n".join(parts)


def _build_s02(meta: dict[str, Any]) -> str:
    """S02: Dr. Rinse straps heavy lead apron + dark shades on Hero — slow push ECU."""
    parts = [
        emit_dentist_office("office"),
        emit_dental_chair("chair", pos=(0.0, 0.15, 0.0), yaw=0, recline=14, with_lamp=False),
        emit_hero(
            "hero",
            pos=(0.0, 0.06, 0.22),
            yaw=0,
            expr="geeked",
            seated=True,
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="4+3*sin(t*2.4)",
            head_rot=("4+2*sin(t*1.8)", 0, "4*sin(t*1.2)"),
            arm_l=-24,
            arm_r=-24,
        ),
        emit_dentist(
            "dentist",
            pos=(-0.72, 0.34, 0.0),
            yaw=30,
            expr="happy",
            head_rot=("2*sin(t*2.0)", 0, 0),
            arm_r="-58+12*sin(t*2.2)",
            arm_l=-16,
            hold_tool=False,
        ),
        _emit_camera(
            [(0.0, (0.04, -2.55, 1.20)), (3.5, (-0.06, -2.02, 1.18), "smooth")],
            [(0.0, (-0.18, 0.14, 1.04)), (3.5, (-0.10, 0.10, 1.04), "smooth")],
            [(0.0, 44.0), (3.5, 40.0, "smooth")],
            aperture=0.025,
        ),
    ]
    return "\n".join(parts)


def _build_s03(meta: dict[str, Any]) -> str:
    """S03: Shot-reverse punch: 'So how's the flossing?' / 'SAVING LIVES!' / 'Okay, rinse.'"""
    parts = [
        emit_dentist_office("office"),
        emit_dental_chair("chair", pos=(0.14, 0.15, 0.0), yaw=-8, recline=12, with_lamp=False),
        emit_dentist(
            "dentist",
            pos=(-0.66, 0.24, 0.0),
            yaw=26,
            expr="happy",
            head_rot=("keys(t,[(0,4),(1.3,0,\"hold\"),(2.55,6,\"hold\"),(3.5,0)])", 0, 0),
            arm_r="-42+6*sin(t*5)",
            arm_l=-16,
            hold_tool=True,
        ),
        emit_hero(
            "hero",
            pos=(0.14, 0.06, 0.22),
            yaw=-14,
            expr="shocked",
            seated=True,
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="8+6*sin(t*5.5)",
            # Tilt head slightly forward (+6) so ceiling area light never glares white across lenses!
            head_rot=("keys(t,[(0,6),(1.32,4,\"hold\"),(2.5,6,\"hold\")])", 0, 0),
            arm_r="keys(t,[(0,-20),(1.35,-138,\"bounce\"),(2.45,-128,\"smooth\"),(2.6,-25,\"hold\")])",
            arm_r_out="keys(t,[(0,10),(1.35,24,\"out\"),(2.6,10,\"hold\")])",
            arm_l="keys(t,[(0,-20),(1.35,-45,\"out\"),(2.6,-20,\"hold\")])",
        ),
        _emit_camera(
            [
                (0.0, (-0.52, -2.45, 1.16)),
                (1.28, (-0.48, -2.35, 1.16), "smooth"),
                (1.36, (0.28, -2.52, 1.18), "hold"),
                (2.48, (0.22, -2.36, 1.18), "smooth"),
                (2.56, (-0.52, -2.45, 1.16), "hold"),
                (3.5, (-0.46, -2.36, 1.16), "smooth"),
            ],
            [
                (0.0, (-0.58, 0.24, 0.98)),
                (1.28, (-0.58, 0.24, 0.98), "smooth"),
                (1.36, (0.14, 0.12, 1.04), "hold"),
                (2.48, (0.14, 0.12, 1.04), "smooth"),
                (2.56, (-0.58, 0.24, 0.98), "hold"),
                (3.5, (-0.56, 0.24, 0.98), "smooth"),
            ],
            [
                (0.0, 44.0),
                (1.36, 43.0, "hold"),
                (2.56, 44.0, "hold"),
                (3.5, 42.0, "smooth"),
            ],
            aperture=0.025,
        ),
    ]
    return "\n".join(parts)


def _build_s04(meta: dict[str, Any]) -> str:
    """S04: Low-angle strut toward camera — lead bib-cape billowing, Dr. Rinse trailing."""
    parts = [
        emit_dentist_office("office"),
        emit_dental_chair("chair", pos=(-1.25, 0.85, 0.0), yaw=-28, recline=18, with_lamp=False),
        emit_hero(
            "hero",
            pos=("0.10+0.12*t", "-0.10-0.24*t", 0.0),
            yaw=-18,
            expr="happy",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="16+10*sin(t*7.5)",
            leg_l="26*sin(t*6.4)",
            leg_r="-26*sin(t*6.4)",
            arm_l="-22*sin(t*6.4)",
            arm_r="22*sin(t*6.4)",
        ),
        emit_dentist(
            "dentist",
            pos=("-0.75+0.14*t", "0.72-0.20*t", 0.0),
            yaw=-14,
            expr="wide",
            leg_l="-28*sin(t*7.5)",
            leg_r="28*sin(t*7.5)",
            arm_r=-52,
            arm_l="20*sin(t*7.5)",
            hold_tool=True,
        ),
        _emit_camera(
            [(0.0, (0.58, -3.05, 0.78)), (3.0, (0.82, -2.75, 0.86), "smooth")],
            [(0.0, (-0.12, 0.15, 0.82)), (3.0, (0.14, -0.35, 0.84), "smooth")],
            [(0.0, 52.0), (3.0, 50.0, "smooth")],
            aperture=0.02,
        ),
    ]
    return "\n".join(parts)


# ---------------------------------------------------------------------------
# ACT 2: City Street + Park Gazebo (S05 - S10)
# ---------------------------------------------------------------------------
def _build_s05(meta: dict[str, Any]) -> str:
    """S05: Hero low-angle pointing up at the park treehouse ('ticking bomb')."""
    parts = [
        emit_city_street("street", mood="sunny_pastel_street", show_treehouse=True),
        emit_hero(
            "hero",
            pos=(-0.38, -0.35, 0.0),
            yaw=148,
            expr="happy",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="12+6*sin(t*4.5)",
            arm_r=-138,
            arm_l=-15,
            head_rot=(-22, 0, 0),
        ),
        emit_dentist(
            "dentist",
            pos=(0.48, -0.18, 0.0),
            yaw=162,
            expr="wide",
            arm_r=-54,
            hold_tool=True,
            head_rot=(-18, 0, 0),
        ),
        _emit_camera(
            [(0.0, (-0.55, -5.15, 1.28)), (3.0, (-0.35, -4.65, 1.38), "smooth")],
            [(0.0, (0.15, 3.80, 2.25)), (3.0, (0.20, 4.20, 2.55), "smooth")],
            [(0.0, 55.0), (3.0, 53.0, "smooth")],
            aperture=0.012,
        ),
    ]
    return "\n".join(parts)


def _build_s06(meta: dict[str, Any]) -> str:
    """S06: Cozy wood-paneled gazebo kitchen — grumpy cat & microwave lasagna."""
    parts = [
        emit_park_gazebo("gazebo"),
        emit_microwave("micro", pos=(0.30, 1.18, 0.88), yaw=-18, scale=1.0),
        emit_cat(
            "cat",
            pos=(-0.38, 0.42, 0.0),
            yaw=8,
            expr="sleepy",
            hold_mug=True,
            arm_r="-38+14*sin(t*2.0)",
            arm_l=-10,
            head_rot=("3*sin(t*1.6)", 0, 0),
        ),
        emit_hero(
            "hero",
            pos=(0.86, -0.45, 0.0),
            yaw=-48,
            expr="wide",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="4+2*sin(t*2.2)",
            arm_l=-18,
            arm_r=-18,
        ),
        emit_dentist(
            "dentist",
            pos=(1.22, 0.22, 0.0),
            yaw=-58,
            expr="happy",
            arm_r=-44,
            hold_tool=True,
        ),
        _emit_camera(
            [(0.0, (0.42, -2.95, 1.10)), (1.1, (0.18, -2.52, 1.04), "smooth"), (3.5, (0.02, -2.35, 1.02), "smooth")],
            [(0.0, (0.18, 0.58, 0.92)), (3.5, (-0.04, 0.62, 0.90), "smooth")],
            [(0.0, 50.0), (3.5, 46.0, "smooth")],
            aperture=0.022,
        ),
    ]
    return "\n".join(parts)


def _build_s07(meta: dict[str, Any]) -> str:
    """S07: Deadpan stare — grumpy cat in PJs staring dead inside his own kitchen."""
    parts = [
        emit_park_gazebo("gazebo"),
        emit_microwave("micro", pos=(0.68, 1.18, 0.88), yaw=-12, scale=1.0),
        emit_cat(
            "cat",
            pos=(-0.34, 0.42, 0.0),
            yaw=4,
            expr="angry",
            hold_mug=True,
            arm_r="-40+6*sin(t*1.4)",
            arm_l=-8,
            head_rot=("2*sin(t*1.2)", 0, 0),
        ),
        emit_hero(
            "hero",
            pos=(0.62, -0.35, 0.0),
            yaw=-58,
            expr="shocked",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="3",
            arm_l=-32,
            arm_r=-28,
        ),
        _emit_camera(
            [(0.0, (-0.16, -2.02, 0.98)), (3.0, (-0.24, -1.74, 0.96), "smooth")],
            [(0.0, (-0.22, 0.42, 0.84)), (3.0, (-0.28, 0.42, 0.86), "smooth")],
            [(0.0, 40.0), (3.0, 36.0, "smooth")],
            aperture=0.035,
        ),
    ]
    return "\n".join(parts)


def _build_s08(meta: dict[str, Any]) -> str:
    """S08: Runaway yellow van '9 NOWHERE' racing down the sunny street hill."""
    parts = [
        emit_city_street("street", mood="sunny_pastel_street"),
        emit_runaway_van(
            "van",
            pos=(0.0, "keys(t,[(0,17.5),(3.5,3.2,\"in\")])", "0.04*abs(sin(t*14))"),
            yaw=0,
            wheel_spin="380*t",
            marquee_texture=tex("sign_bus_9nowhere.png"),
            unit_quad_obj=UNIT_QUAD,
        ),
        emit_hero(
            "hero",
            pos=(-1.35, -1.05, 0.0),
            yaw=135,
            expr="shocked",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="14+8*sin(t*7)",
            arm_r=-35,
        ),
        _emit_camera(
            [(0.0, (0.48, -4.35, 1.02)), (3.5, (0.28, -3.15, 0.92), "smooth")],
            [(0.0, (0.0, 8.5, 1.45)), (3.5, (0.0, 2.5, 1.20), "smooth")],
            [(0.0, 48.0), (3.5, 44.0, "smooth")],
            aperture=0.015,
        ),
    ]
    return "\n".join(parts)


def _build_s09(meta: dict[str, Any]) -> str:
    """S09: Hero stops runaway van with one palm out — right on the crosswalk."""
    parts = [
        emit_city_street("street", mood="sunny_pastel_street"),
        emit_runaway_van(
            "van",
            pos=(0.0, "keys(t,[(0,4.6),(0.55,2.85,\"out\"),(3.0,2.85,\"hold\")])", 0.0),
            yaw=0,
            wheel_spin="keys(t,[(0,240),(0.55,0,\"out\"),(3.0,0)])",
            marquee_texture=tex("sign_bus_9nowhere.png"),
            unit_quad_obj=UNIT_QUAD,
        ),
        emit_hero(
            "hero",
            pos=(-0.35, -0.35, 0.0),
            yaw=148,
            expr="happy",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="keys(t,[(0,28),(0.6,12,\"out\"),(3.0,6,\"smooth\")])",
            arm_r=-96,
            arm_r_out=18,
            arm_l=-16,
            leg_l=-16,
            leg_r=14,
        ),
        _emit_camera(
            [(0.0, (2.85, -3.65, 1.18)), (0.55, (2.65, -3.35, 1.14), "out"), (3.0, (2.95, -3.65, 1.28), "smooth")],
            [(0.0, (0.0, 0.65, 1.05)), (3.0, (0.0, 0.45, 0.88), "smooth")],
            [(0.0, 54.0), (3.0, 52.0, "smooth")],
            aperture=0.015,
        ),
    ]
    return "\n".join(parts)


def _build_s10(meta: dict[str, Any]) -> str:
    """S10: Golden sunset crowd cheers while Dr. Rinse leans in: 'Open wide for me.'"""
    parts = [
        emit_city_street("street", mood="sunset_crowd"),
        emit_hero(
            "hero",
            pos=(-0.18, -0.05, 0.0),
            yaw=-8,
            expr="happy",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="12+6*sin(t*4)",
            arm_l=-142,
            arm_r=-142,
            head_rot=(0, 0, "keys(t,[(0,0),(1.8,0),(2.8,-22,\"smooth\")])"),
        ),
        emit_dentist(
            "dentist",
            pos=(0.68, 0.02, 0.0),
            yaw=-38,
            expr="happy",
            arm_r="-54+10*sin(t*6)",
            hold_tool=True,
        ),
        emit_crowd_person("c1", pos=(-1.20, 1.25, 0.0), yaw=20, skin_color="#c68b59", shirt_color="#e05a47", hair_style="short", cheer_amp=0.14, phase=0.0),
        emit_crowd_person("c2", pos=(-0.52, 1.65, 0.0), yaw=10, skin_color="#f0c8a0", shirt_color="#5c8ae6", hair_style="bun", cheer_amp=0.14, phase=1.4),
        emit_crowd_person("c3", pos=(0.55, 1.68, 0.0), yaw=-14, skin_color="#8a5a3a", shirt_color="#f2b830", hair_style="afro", cheer_amp=0.14, phase=2.6),
        emit_crowd_person("c4", pos=(1.28, 1.32, 0.0), yaw=-24, skin_color="#d9a882", shirt_color="#9a64d9", hair_style="short", cheer_amp=0.14, phase=0.8),
        emit_dog("dog", pos=(-0.92, 0.35, 0.0), yaw=22, expr="happy", wag="28*sin(t*10)"),
        _emit_camera(
            [(0.0, (-1.15, -4.55, 1.18)), (1.7, (0.18, -4.05, 1.14), "smooth"), (3.0, (0.38, -2.85, 1.14), "smooth")],
            [(0.0, (0.05, 0.45, 0.95)), (3.0, (0.22, 0.10, 0.96), "smooth")],
            [(0.0, 54.0), (3.0, 44.0, "smooth")],
            aperture=0.022,
        ),
    ]
    return "\n".join(parts)


# ---------------------------------------------------------------------------
# ACT 3: Skyscraper + Meta Studio + Bounce Truck (S11 - S15)
# ---------------------------------------------------------------------------
def _build_s11(meta: dict[str, Any]) -> str:
    """S11: Vault off VERY TALL BUILDING rooftop edge into the sky."""
    parts = [
        emit_skyscraper_fly("sky", rooftop=True),
        emit_hero(
            "hero",
            pos=(0.05, "keys(t,[(0,0.45),(1.4,-0.35,\"out\"),(3.0,-0.45)])", "keys(t,[(0,1.68),(1.5,0.90,\"in\"),(3.0,-0.75,\"in\")])"),
            yaw=-24,
            pitch=48,
            expr="happy",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            arm_l=-142,
            arm_r=-142,
            cape_billow="28+14*sin(t*11)",
        ),
        emit_dentist(
            "dentist",
            pos=(-0.78, 0.15, "keys(t,[(0,1.82),(1.7,1.15,\"in\"),(3.0,-0.50,\"in\")])"),
            yaw=-14,
            pitch=42,
            expr="happy",
            arm_r=-135,
            hold_tool=True,
        ),
        _emit_camera(
            [(0.0, (0.55, -5.25, 2.35)), (1.6, (0.35, -4.65, 1.55), "in"), (3.0, (0.25, -4.15, -0.15), "smooth")],
            [(0.0, (0.12, 1.95, 2.55)), (1.6, (0.0, 1.15, 1.65), "in"), (3.0, (-0.10, 0.15, 0.0), "smooth")],
            [(0.0, 52.0), (3.0, 56.0, "smooth")],
            aperture=0.012,
        ),
    ]
    return "\n".join(parts)


def _build_s12(meta: dict[str, Any]) -> str:
    """S12: Flying past floor 40 of rushing skyscraper grid + startled pigeon!"""
    parts = [
        emit_skyscraper_fly("sky", scroll_expr="-6.5*t", rooftop=False),
        emit_hero(
            "hero",
            pos=(-0.18, 0.0, "0.22+0.12*sin(t*3.6)"),
            yaw=-48,
            pitch=52,
            expr="happy",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            arm_l=-148,
            arm_r=-148,
            cape_billow="26+12*sin(t*13)",
        ),
        emit_dentist(
            "dentist",
            pos=(0.72, -0.12, "0.48+0.10*cos(t*3.4)"),
            yaw=-42,
            pitch=48,
            expr="happy",
            arm_r=-118,
            hold_tool=True,
        ),
        emit_pigeon(
            "pigeon",
            pos=(-0.86, -0.42, "0.60+0.16*sin(t*5.5)"),
            yaw=38,
            scale=1.18,
            variant="blue_gray",
            wing_flap="32*sin(t*18)",
        ),
        _emit_camera(
            [(0.0, (-1.85, -3.55, -0.12)), (3.5, (-1.25, -3.25, -0.05), "smooth")],
            [(0.0, (0.05, 0.25, 0.35)), (3.5, (0.12, 0.25, 0.32), "smooth")],
            [(0.0, 54.0), (3.5, 50.0, "smooth")],
            aperture=0.015,
        ),
    ]
    return "\n".join(parts)


def _build_s13(meta: dict[str, Any]) -> str:
    """S13: Meta 20th-floor studio animating THIS exact Bob video!"""
    parts = [
        emit_animator_studio("studio"),
        emit_gamer_chair("gchair", pos=(0.50, -0.18, 0.0), yaw=-132),
        emit_rgb_keyboard("kbd", pos=(-0.22, 0.24, 0.77), yaw=-14),
        emit_mug("mug", pos=(0.30, 0.30, 0.77), yaw=-20, decal_texture=tex("mug_no1_dad.png"), unit_quad_obj=UNIT_QUAD),
        emit_animator(
            "animator",
            pos=(0.48, -0.18, 0.14),
            yaw=-132,
            expr="wide",
            seated=True,
            head_rot=("4*sin(t*3.2)", 0, "6*sin(t*1.8)"),
            arm_l="-56+8*sin(t*14)",
            arm_r="-56+8*cos(t*14)",
        ),
        _emit_camera(
            [(0.0, (0.58, -3.38, 1.50)), (3.5, (0.15, -2.85, 1.42), "smooth")],
            [(0.0, (-0.12, 0.50, 1.32)), (3.5, (-0.16, 0.56, 1.34), "smooth")],
            [(0.0, 50.0), (3.5, 46.0, "smooth")],
            aperture=0.024,
        ),
    ]
    return "\n".join(parts)


def _build_s14(meta: dict[str, Any]) -> str:
    """S14: Dutch-angle panic: 'Wait— that's not flying. That's FALLING.' (shades blow off!)."""
    loose_shades = (
        "# --- Loose Flying Shades Continuity Prop (S14) ---\n"
        "s14_shades_frame = join("
        "torus(0.088, 0.013, segs=18, rings=8) | rot(90,0,0) | move(0.095,0,0), "
        "torus(0.088, 0.013, segs=18, rings=8) | rot(90,0,0) | move(-0.095,0,0), "
        "box(0.036,0.018,0.018, at=(0,0,0)), "
        "box(0.014,0.16,0.016, at=(0.18,0.08,0)), "
        "box(0.014,0.16,0.016, at=(-0.18,0.08,0))"
        ") | rot(22,-18,15) | move(0.08,-0.22,1.35+0.25*t) "
        '| mat("plastic", color="#181d26", roughness=0.35, wear=0)\n'
        "s14_shades_lens = join("
        "cyl(0.082, 0.010, axis=y, at=(0.095,0,0), segs=16), "
        "cyl(0.082, 0.010, axis=y, at=(-0.095,0,0), segs=16)"
        ") | rot(22,-18,15) | move(0.08,-0.22,1.35+0.25*t) "
        '| mat("plastic", color="#0b0f18", roughness=0.12, clearcoat=0.75, wear=0)'
    )
    parts = [
        emit_skyscraper_fly("sky", scroll_expr="11.5*t", rooftop=False, dutch_roll=16),
        emit_hero(
            "hero",
            pos=(0.0, 0.0, "0.18+0.12*sin(t*9)"),
            yaw="12*sin(t*6)",
            pitch="22+12*sin(t*5)",
            roll="-18+10*cos(t*4)",
            expr="shocked",
            has_apron=True,
            has_cape=True,
            has_shades=False,
            cape_billow="36+16*sin(t*18)",
            arm_l="-145+35*sin(t*16)",
            arm_r="-145-35*sin(t*16)",
            leg_l="35*sin(t*15)",
            leg_r="-35*sin(t*15)",
        ),
        loose_shades,
        _emit_camera(
            [(0.0, (0.38, -2.55, 0.98)), (2.5, (-0.48, -2.95, 0.62), "in")],
            [(0.0, (0.0, 0.05, 0.80)), (2.5, (0.0, 0.0, 0.66), "in")],
            [(0.0, 50.0), (2.5, 62.0, "in")],
            aperture=0.02,
        ),
    ]
    return "\n".join(parts)


def _build_s15(meta: dict[str, Any]) -> str:
    """S15: Slam onto BOUNCE MIKE's mattresses — left side sparkling clean!"""
    bounce_z = "keys(t,[(0,0.0),(0.32,-0.14,\"out\"),(0.7,0.05,\"bounce\"),(1.2,0.0,\"smooth\"),(4.0,0.0)])"
    hero_z = "keys(t,[(0,3.15),(0.36,2.15,\"in\"),(0.68,2.52,\"out\"),(1.05,2.22,\"bounce\"),(4.0,2.22)])"
    dent_z = "keys(t,[(0,3.35),(0.55,2.24,\"out\"),(4.0,2.24)])"
    parts = [
        emit_city_street("street", mood="sunny_pastel_street"),
        emit_bounce_truck(
            "btruck",
            pos=(0.32, 0.55, bounce_z),
            yaw=88,
            banner_texture=tex("sign_bounce_mike.png"),
            unit_quad_obj=UNIT_QUAD,
        ),
        emit_hero(
            "hero",
            pos=(-0.06, 0.45, hero_z),
            yaw=-14,
            expr="shocked",
            seated=True,
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="keys(t,[(0,30),(0.8,8,\"out\"),(4.0,5)])",
            arm_l=-48,
            arm_r=-35,
        ),
        emit_dentist(
            "dentist",
            pos=(0.88, 0.47, dent_z),
            yaw=22,
            expr="happy",
            arm_r=-46,
            hold_tool=True,
        ),
        _emit_sparkle_burst("sp_cheek", pos=(0.24, 0.08, 3.16), scale=0.09, phase=0.4),
        _emit_camera(
            [(0.0, (0.42, -9.2, 3.15)), (0.45, (0.34, -8.7, 2.95), "bounce"), (1.8, (0.32, -8.35, 3.00), "smooth"), (4.0, (0.32, -8.15, 2.98), "smooth")],
            [(0.0, (0.32, 0.45, 2.28)), (0.45, (0.32, 0.45, 2.15), "bounce"), (4.0, (0.32, 0.42, 2.18), "smooth")],
            [(0.0, 58.0), (0.45, 56.0, "bounce"), (4.0, 55.0, "smooth")],
            aperture=0.015,
        ),
    ]
    return "\n".join(parts)


# ---------------------------------------------------------------------------
# ACT 4: Eclipse City + Space Flight + Neon Villain Lair (S16 - S20)
# ---------------------------------------------------------------------------
def _build_s16(meta: dict[str, Any]) -> str:
    """S16: Sky darkens — giant hovering electric toothbrush descends with cyan beams."""
    parts = [
        emit_city_street("street", mood="eclipse_dark_city"),
        emit_giant_toothbrush(
            "brush",
            pos=(0.0, 5.2, "keys(t,[(0,7.2),(3.5,3.85,\"out\")])"),
            yaw="12*sin(t*1.4)",
            pitch=-10,
            roll=6,
            scale=0.92,
            with_beam=True,
        ),
        emit_hero(
            "hero",
            pos=(-0.58, -0.85, 0.0),
            yaw=155,
            expr="shocked",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="14+8*sin(t*5)",
            head_rot=(-26, 0, 0),
        ),
        emit_dentist(
            "dentist",
            pos=(0.64, -0.72, 0.0),
            yaw=-160,
            expr="wide",
            head_rot=(-24, 0, 0),
            arm_r=-52,
            hold_tool=True,
        ),
        emit_crowd_person("c1", pos=(-1.55, 1.15, 0.0), yaw=165, skin_color="#c68b59", shirt_color="#e05a47", hair_style="bun", cheer_amp=0.06, phase=0.2),
        _emit_camera(
            [(0.0, (0.12, -4.45, 1.05)), (3.5, (0.04, -4.65, 0.92), "smooth")],
            [(0.0, (0.0, 3.2, 1.55)), (1.7, (0.0, 4.4, 3.85), "smooth"), (3.5, (0.0, 4.6, 4.35), "smooth")],
            [(0.0, 54.0), (3.5, 60.0, "smooth")],
            aperture=0.012,
        ),
    ]
    return "\n".join(parts)


def _build_s17(meta: dict[str, Any]) -> str:
    """S17: Rapid gag snaps — blinding veneers hit grandma, pink dog, and pigeon!"""
    parts = [
        emit_city_street("street", mood="eclipse_dark_city", show_wire_pigeon=True),
        emit_grandma("grandma", pos=(-1.25, 0.25, 0.0), yaw=-5, expr="happy", blinding_teeth=True),
        _emit_sparkle_burst("sp_gm", pos=(-1.06, -0.10, 0.86), scale=0.085, phase=0.0),
        emit_dog("dog", pos=(0.0, 0.15, 0.0), yaw=0, expr="happy", wag="35*sin(t*12)", blinding_teeth=True),
        _emit_sparkle_burst("sp_dog", pos=(0.18, -0.22, 0.54), scale=0.085, phase=1.1),
        emit_pigeon("pigeon", pos=(1.25, 0.25, 1.66), yaw=-12, scale=1.15, variant="pink_plucked", wing_flap="18*sin(t*12)", blinding_teeth=True),
        _emit_sparkle_burst("sp_pg", pos=(1.38, -0.02, 1.88), scale=0.08, phase=2.2),
        _emit_camera(
            [
                (0.0, (-1.25, -2.02, 1.02)),
                (0.95, (-1.20, -1.88, 1.02), "smooth"),
                (1.02, (0.04, -1.72, 0.72), "hold"),
                (1.95, (0.02, -1.62, 0.70), "smooth"),
                (2.02, (1.25, -1.48, 1.86), "hold"),
                (3.0, (1.22, -1.36, 1.86), "smooth"),
            ],
            [
                (0.0, (-1.25, 0.25, 0.88)),
                (1.02, (0.0, 0.15, 0.54), "hold"),
                (2.02, (1.25, 0.25, 1.78), "hold"),
                (3.0, (1.25, 0.25, 1.78), "smooth"),
            ],
            [(0.0, 42.0), (1.02, 38.0, "hold"), (2.02, 38.0, "hold"), (3.0, 36.0, "smooth")],
            aperture=0.025,
        ),
    ]
    return "\n".join(parts)


def _build_s18(meta: dict[str, Any]) -> str:
    """S18: Ride the giant toothbrush bristles straight into deep space!"""
    parts = [
        emit_space_flight("spflight", earth_pos=(-1.8, 9.6, -2.8), earth_radius=3.2),
        # Base positioned so rotated bristle head (local (0,-0.72,6.20)*0.62) lands right under riders at (0,0.15,0.56)!
        emit_giant_toothbrush(
            "brush",
            pos=(-1.10, "-3.24+0.42*t", "-0.93+0.10*sin(t*14)"),
            yaw=-18,
            pitch=-74,
            roll=0,
            scale=0.62,
            with_beam=False,
        ),
        emit_hero(
            "hero",
            pos=(-0.34, "0.05+0.42*t", "0.58+0.10*sin(t*14)"),
            yaw=-14,
            pitch=38,
            expr="shocked",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="34+14*sin(t*18)",
            arm_l=-120,
            arm_r=-120,
        ),
        emit_dentist(
            "dentist",
            pos=(0.36, "0.18+0.42*t", "0.52+0.10*cos(t*14)"),
            yaw=12,
            pitch=36,
            expr="wide",
            arm_r=-118,
            arm_l=-55,
            hold_tool=True,
        ),
        _emit_camera(
            [(0.0, (1.65, -4.35, 1.05)), (3.0, (0.98, -3.55, 0.88), "smooth")],
            [(0.0, (0.0, 0.65, 0.65)), (3.0, (0.0, 1.65, 0.82), "smooth")],
            [(0.0, 56.0), (3.0, 52.0, "smooth")],
            aperture=0.012,
        ),
    ]
    return "\n".join(parts)


def _build_s19(meta: dict[str, Any]) -> str:
    """S19: Deep-space neon lair — throne spins, holds closed red-eye visor, lifts to reveal photo!"""
    spin_expr = 'keys(t,[(0,170),(0.85,0,"smooth"),(4.0,0)])'
    visor_expr = 'keys(t,[(0,0),(1.55,0,"hold"),(2.15,56,"out"),(4.0,56)])'
    parts = [
        emit_space_lair("lair", show_braces=False, earth_yaw="8*t"),
        emit_villain_throne("throne", pos=(0.0, 0.95, 0.0), yaw=spin_expr, scale=1.0),
        emit_villain(
            "villain",
            pos=(0.0, 0.92, 0.14),
            yaw=spin_expr,
            expr="angry",
            seated=True,
            show_visor=True,
            visor_angle=visor_expr,
            arm_r='keys(t,[(0,-18),(2.05,-18,"hold"),(2.45,-78,"out"),(4.0,-78)])',
            arm_l=-22,
        ),
        emit_photo_frame(
            "photo",
            pos=(
                -0.34,
                0.38,
                'keys(t,[(0,-2.0),(2.08,-2.0,"hold"),(2.12,0.72,"hold"),(2.5,0.82,"out"),(4.0,0.82)])',
            ),
            yaw=12,
            scale=1.02,
            texture=tex("photo_no_cavities.png"),
            unit_quad_obj=UNIT_QUAD,
        ),
        emit_hero(
            "hero",
            pos=(-1.02, -1.25, 0.0),
            yaw=148,
            expr="shocked",
            has_apron=True,
            has_cape=True,
            has_shades=True,
            cape_billow="8+4*sin(t*2.8)",
        ),
        emit_dentist(
            "dentist",
            pos=(1.02, -1.25, 0.0),
            yaw=-148,
            expr="wide",
        ),
        _emit_camera(
            [(0.0, (0.0, -4.15, 1.48)), (1.85, (0.0, -2.95, 1.32), "smooth"), (2.0, (-0.10, -2.35, 1.24), "hold"), (4.0, (-0.10, -2.18, 1.22), "smooth")],
            [(0.0, (0.0, 1.85, 1.28)), (1.85, (0.0, 1.25, 1.18), "smooth"), (2.0, (-0.08, 0.88, 1.04), "hold"), (4.0, (-0.08, 0.88, 1.04), "smooth")],
            [(0.0, 52.0), (1.85, 48.0, "smooth"), (2.0, 47.0, "hold"), (4.0, 45.0, "smooth")],
            aperture=0.022,
        ),
    ]
    return "\n".join(parts)


def _build_s20(meta: dict[str, Any]) -> str:
    """S20: 'One cleaning!' / 'ONE CLEANING?!' — trio cries, hugs, flips switch, Earth gets braces!"""
    lever_expr = 'keys(t,[(0,-35),(2.45,-35,"hold"),(2.75,38,"bounce"),(4.0,38)])'
    parts = [
        emit_space_lair("lair", show_braces=True, earth_yaw="6*t"),
        emit_clean_switch(
            "sw",
            pos=(1.55, 2.95, 1.35),
            yaw=-14,
            scale=1.1,
            lever_angle=lever_expr,
            label_texture=tex("switch_clean_unclean.png"),
            unit_quad_obj=UNIT_QUAD,
        ),
        emit_hero(
            "hero",
            pos=(-0.56, 0.25, "0.06+0.04*abs(sin(t*7))"),
            yaw=22,
            expr="crying",
            has_apron=True,
            has_cape=True,
            has_shades=False,
            cape_billow="10+6*sin(t*5)",
            tears_float="0.18*(t%1.6)",
            arm_l=-72,
            arm_r=-45,
        ),
        emit_dentist(
            "dentist",
            pos=(0.56, 0.25, "0.06+0.04*abs(sin(t*7+0.9))"),
            yaw=-22,
            expr="crying",
            tears_float="0.18*((t+0.4)%1.6)",
            arm_r=-72,
            arm_l=-45,
        ),
        emit_villain(
            "villain",
            pos=(0.0, 0.56, "0.05+0.04*abs(sin(t*6.5+1.8))"),
            yaw=0,
            expr="crying",
            show_visor=False,
            tears_float="0.18*((t+0.8)%1.6)",
            arm_l=-68,
            arm_r=-68,
        ),
        _emit_teardrops("td_trio", origin=(0.0, 0.15, 0.95), count=6, speed=0.28, radius=0.72),
        _emit_camera(
            [(0.0, (0.0, -3.55, 1.24)), (2.15, (0.0, -2.65, 1.18), "smooth"), (2.65, (0.48, -3.65, 1.32), "hold"), (4.0, (0.22, -4.35, 1.38), "smooth")],
            [(0.0, (0.0, 0.55, 0.98)), (2.15, (0.0, 0.55, 1.02), "smooth"), (2.65, (0.0, 2.85, 1.42), "hold"), (4.0, (0.0, 3.65, 1.58), "smooth")],
            [(0.0, 48.0), (2.15, 44.0, "smooth"), (2.65, 52.0, "hold"), (4.0, 56.0, "smooth")],
            aperture=0.018,
        ),
    ]
    return "\n".join(parts)


# ---------------------------------------------------------------------------
# ACT 5: Snap Back to Reality + Tiny Red Convertible (S21 - S22)
# ---------------------------------------------------------------------------
def _build_s21(meta: dict[str, Any]) -> str:
    """S21: Instant snap back to dentist chair — NO REFUNDS mirror, chipmunk cheeks, $480 bill."""
    parts = [
        emit_dentist_office("office"),
        emit_dental_chair("chair", pos=(0.0, 0.15, 0.0), yaw=0, recline=12, with_lamp=False),
        emit_hero(
            "hero",
            pos=(0.0, 0.06, 0.22),
            yaw=0,
            expr="chipmunk",
            seated=True,
            has_apron=True,
            has_cape=True,
            has_shades=False,
            arm_r="-35-38*keys(t,[(0,0),(2.9,0,\"hold\"),(3.4,1,\"out\"),(4.5,1)])",
            arm_l=-22,
        ),
        emit_dentist(
            "dentist",
            pos=(-0.74, 0.26, 0.0),
            yaw=30,
            expr="happy",
            arm_r=-68,
            arm_l=-16,
        ),
        emit_no_refunds_mirror(
            "mirror",
            pos=(-0.22, -0.82, "keys(t,[(0,0.68),(0.35,0.72,\"out\"),(3.0,0.72),(3.4,0.58,\"smooth\"),(4.5,0.58)])"),
            yaw=8,
            scale=0.98,
            back_texture=tex("mirror_no_refunds.png"),
            unit_quad_obj=UNIT_QUAD,
        ),
        emit_cash_bill(
            "cash",
            pos=(
                'keys(t,[(0,0.28),(2.95,0.28,"hold"),(3.55,0.24,"out"),(4.5,0.22)])',
                'keys(t,[(0,-0.45),(2.95,-0.45,"hold"),(3.55,-0.62,"out"),(4.5,-0.64)])',
                'keys(t,[(0,-2.0),(2.95,-2.0,"hold"),(3.0,0.82,"hold"),(3.55,0.90,"out"),(4.5,0.90)])',
            ),
            yaw=-8,
            scale=1.18,
            texture=tex("cash_480.png"),
            unit_quad_obj=UNIT_QUAD,
        ),
        _emit_camera(
            [(0.0, (0.08, -2.58, 1.18)), (1.4, (0.14, -2.72, 1.18), "smooth"), (3.1, (0.08, -2.52, 1.14), "smooth"), (4.5, (0.12, -2.62, 1.10), "smooth")],
            [(0.0, (-0.06, 0.08, 1.00)), (1.4, (-0.08, 0.08, 1.00), "smooth"), (4.5, (-0.02, 0.06, 0.94), "smooth")],
            [(0.0, 46.0), (1.4, 46.0, "smooth"), (3.1, 44.0, "smooth"), (4.5, 45.0, "smooth")],
            aperture=0.025,
        ),
    ]
    return "\n".join(parts)


def _build_s22(meta: dict[str, Any]) -> str:
    """S22: Sobbing in a tiny red convertible parked outside BRIGHT BITE DENTAL."""
    parts = [
        emit_city_street("street", mood="sunny_pastel_street", storefront_at_back=True, show_side_signs=False),
        emit_red_convertible(
            "car",
            pos=(0.24, 0.0, "0.01*sin(t*22)"),
            yaw=-34,
            scale=1.08,
        ),
        emit_hero(
            "hero",
            pos=(0.14, 0.22, "0.64+0.03*abs(sin(t*8))"),
            yaw=-34,
            scale=1.08,
            expr="crying",
            seated=True,
            has_apron=False,
            has_cape=False,
            has_shades=False,
            head_rot=("6+5*sin(t*7)", 0, 0),
            arm_l=-56,
            arm_r=-56,
            tears_float="0.14*(t%1.2)",
        ),
        _emit_teardrops("td_car", origin=(0.06, -0.08, 1.56), count=5, speed=0.22, radius=0.34),
        _emit_camera(
            [(0.0, (0.95, -3.65, 1.52)), (3.5, (1.65, -5.15, 1.88), "smooth")],
            [(0.0, (0.08, 0.55, 1.32)), (3.5, (0.08, 1.75, 1.76), "smooth")],
            [(0.0, 50.0), (3.5, 55.0, "smooth")],
            aperture=0.018,
        ),
    ]
    return "\n".join(parts)


SHOT_BUILDERS: dict[str, Callable[[dict[str, Any]], str]] = {
    "S01": _build_s01,
    "S02": _build_s02,
    "S03": _build_s03,
    "S04": _build_s04,
    "S05": _build_s05,
    "S06": _build_s06,
    "S07": _build_s07,
    "S08": _build_s08,
    "S09": _build_s09,
    "S10": _build_s10,
    "S11": _build_s11,
    "S12": _build_s12,
    "S13": _build_s13,
    "S14": _build_s14,
    "S15": _build_s15,
    "S16": _build_s16,
    "S17": _build_s17,
    "S18": _build_s18,
    "S19": _build_s19,
    "S20": _build_s20,
    "S21": _build_s21,
    "S22": _build_s22,
}


def load_storyboard(path: Path = STORYBOARD_PATH) -> dict[str, Any]:
    with open(path, "r", encoding="utf-8") as fh:
        return json.load(fh)


def build_shot_pipe(
    shot_id: str,
    shot_meta: dict[str, Any],
    *,
    size: tuple[int, int] = (1080, 1920),
    spp: int = 32,
    bounces: int = 6,
    fps: int = 24,
    frames_override: int | None = None,
) -> str:
    """Return complete Bob v1.3.1 `.pipe` script text for `shot_id`."""
    if shot_id not in SHOT_BUILDERS:
        raise KeyError(f"Unknown shot id: {shot_id}")
    dur_sec = float(shot_meta.get("durationSec") or ((shot_meta["endFrame"] - shot_meta["startFrame"]) / 24.0))
    frames = frames_override if frames_override is not None else max(1, int(round(dur_sec * fps)))
    bloom = 0.24 if shot_meta["lightingMood"] in ("deep_space_neon", "neon_studio", "eclipse_dark_city") else 0.14
    header = _emit_header(shot_meta, size=size, spp=spp, bounces=bounces, frames=frames, fps=fps, bloom=bloom)
    body = SHOT_BUILDERS[shot_id](shot_meta)
    return header + "\n" + body + "\n"
