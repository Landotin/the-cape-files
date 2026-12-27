"""Procedural Bob v1.3.1 hero prop & vehicle library for `geeked-dentist`.

Conventions:
- Bob uses Z-up, metres, degrees, front facing `-Y`.
- Ground contact at `z = pos[2]` when resting on the floor.
- Every emitted non-underscored variable is prefixed with `prefix`.
- Transform params accept Python numbers OR Bob animation expression strings.
"""

from __future__ import annotations

import math
from typing import Optional, Tuple, Union

Num = Union[int, float, str]
Vec3 = Tuple[Num, Num, Num]


def _fmt(v: Num) -> str:
    if isinstance(v, str):
        return v.strip()
    fv = float(v)
    if abs(fv) < 1e-6:
        return "0"
    return f"{fv:.4f}".rstrip("0").rstrip(".")


def _is_zero(v: Num) -> bool:
    if isinstance(v, str):
        return v.strip() in ("0", "0.0")
    return abs(float(v)) < 1e-6


def _p3(x: Num, y: Num, z: Num) -> str:
    return f"({_fmt(x)},{_fmt(y)},{_fmt(z)})"


def _world_chain(pos: Vec3 = (0, 0, 0), yaw: Num = 0, pitch: Num = 0, roll: Num = 0, scale: Num = 1.0) -> str:
    ops = []
    if not _is_zero(pitch) or not _is_zero(roll):
        ops.append(f"rot({_fmt(pitch)},{_fmt(roll)},0)")
    if not _is_zero(yaw):
        ops.append(f"rot(0,0,{_fmt(yaw)})")
    if not (isinstance(scale, (int, float)) and abs(float(scale) - 1.0) < 1e-6):
        ops.append(f"scale({_fmt(scale)})")
    if not all(_is_zero(c) for c in pos):
        ops.append(f"move({_fmt(pos[0])},{_fmt(pos[1])},{_fmt(pos[2])})")
    return " | ".join(ops)


def _mat_vinyl(color: str, roughness: float = 0.42, clearcoat: float = 0.0, metallic: float = 0.0, sheen: float = 0.0) -> str:
    parts = [f'color="{color}"', f"roughness={_fmt(roughness)}", "wear=0"]
    if clearcoat > 0:
        parts.append(f"clearcoat={_fmt(clearcoat)}")
    if metallic > 0:
        parts.append(f"metallic={_fmt(metallic)}")
    if sheen > 0:
        parts.append(f"sheen={_fmt(sheen)}")
    return f'mat("plastic", {", ".join(parts)})'


def _mat_chrome(color: str = "#dfe4ea", roughness: float = 0.12, metallic: float = 0.96) -> str:
    return f'mat("chrome", color="{color}", metallic={_fmt(metallic)}, roughness={_fmt(roughness)}, wear=0)'


def _mat_emissive(color: str, emission: float = 5.0) -> str:
    return f'mat("neon", color="{color}", emissive="{color}", emission={_fmt(emission)}, wear=0)'


def _emit(lines: list[str], name: str, geom: str, mat: str, xform: str, smooth_deg: int | None = 50) -> None:
    parts = [geom]
    if xform:
        parts.append(xform)
    if smooth_deg is not None:
        parts.append(f"smooth({smooth_deg})")
    parts.append(mat)
    lines.append(f"{name} = " + " | ".join(parts))


# ---------------------------------------------------------------------------
# 1. Retro-Modern Red Dental Chair (with chrome base & articulated lamp arm)
# ---------------------------------------------------------------------------
def emit_dental_chair(
    prefix: str = "chair",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
    cushion_color: str = "#d13030",
    recline: Num = 16,
    with_lamp: bool = True,
) -> str:
    """Emit the iconic red cushioned dental chair (seat top z ≈ 0.48m, faces -Y)."""
    lines = [f"# --- Dental Chair ({prefix}) ---"]
    xf = _world_chain(pos, yaw, scale=scale)

    # Heavy chrome hydraulic base
    base = (
        "join("
        "cyl(0.36, 0.06, z0=0.0, segs=24) | bevel(top_rim, 0.015, segs=3), "
        "cyl(0.11, 0.40, z0=0.04, segs=18), "
        "box(0.42, 0.42, 0.07, at=(0, 0, 0.42)) | bevel(all, 0.018, segs=2)"
        ")"
    )
    _emit(lines, f"{prefix}_base", base, _mat_chrome("#d8dee6", roughness=0.14), xf)

    # Plush cushions: seat, footrest, reclined backrest, headrest
    seat = "box(0.62, 0.56, 0.14, at=(0, -0.04, 0.49)) | bevel(all, 0.052, segs=4)"
    leg_rest = "box(0.56, 0.36, 0.12, at=(0, -0.44, 0.34)) | rot(36,0,0,origin=(0,-0.28,0.44)) | bevel(all, 0.042, segs=3)"
    back = (
        f"join("
        f"box(0.60, 0.15, 0.72, at=(0, 0.25, 0.84)) | bevel(all, 0.052, segs=4), "
        f"box(0.36, 0.14, 0.22, at=(0, 0.23, 1.29)) | bevel(all, 0.055, segs=4)"
        f") | rot({_fmt(recline)},0,0,origin=(0,0.22,0.52))"
    )
    _emit(lines, f"{prefix}_cushion", f"join({seat}, {leg_rest}, {back})", _mat_vinyl(cushion_color, roughness=0.34, clearcoat=0.32), xf)

    # Chrome-framed armrests
    arms = (
        "join("
        "box(0.085, 0.46, 0.065, at=(0.37, -0.02, 0.69)) | bevel(all, 0.024, segs=3), "
        "box(0.085, 0.46, 0.065, at=(-0.37, -0.02, 0.69)) | bevel(all, 0.024, segs=3), "
        "tube([(0.34,0.18,0.46),(0.37,0.18,0.68)], 0.022, segs=10), "
        "tube([(-0.34,0.18,0.46),(-0.37,0.18,0.68)], 0.022, segs=10)"
        ")"
    )
    _emit(lines, f"{prefix}_armrests", arms, _mat_chrome("#cfd6de", roughness=0.16), xf)

    if with_lamp:
        lamp_arm = (
            "tube([(-0.36,0.08,0.34),(-0.62,0.08,0.40),(-0.76,0.08,0.52),(-0.78,0.08,0.70),"
            "(-0.78,0.08,1.76),(-0.72,0.06,1.94),(-0.56,-0.02,2.04),(-0.34,-0.16,2.07),"
            "(-0.14,-0.32,2.02),(-0.04,-0.46,1.89)], 0.032, segs=12)"
        )
        lamp_head = "box(0.32, 0.14, 0.24, at=(-0.02,-0.48,1.84)) | rot(36,0,0,origin=(-0.02,-0.48,1.84)) | bevel(all, 0.038, segs=3)"
        _emit(lines, f"{prefix}_lamp_arm", f"join({lamp_arm}, {lamp_head})", _mat_chrome("#d8dee6", roughness=0.14), xf)
        lamp_glow = "cyl(0.095, 0.030, axis=y, at=(-0.02,-0.415,1.79), segs=16) | rot(36,0,0,origin=(-0.02,-0.48,1.84))"
        _emit(lines, f"{prefix}_lamp_glow", lamp_glow, _mat_emissive("#fffaf0", emission=7.0), xf)

    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 2. Giant Hovering Electric Toothbrush (with optional blinding whitening beam!)
# ---------------------------------------------------------------------------
def emit_giant_toothbrush(
    prefix: str = "brush",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    with_beam: bool = False,
) -> str:
    """Emit the colossal sci-fi hovering electric toothbrush (~7.0m tall at scale=1)."""
    lines = [f"# --- Giant Electric Toothbrush ({prefix}) ---"]
    xf = _world_chain(pos, yaw, pitch, roll, scale)

    # Sleek tapered glossy white handle
    body = "cyl(0.56, 3.8, z0=0.0, segs=24) | bevel(bottom_rim, 0.18, segs=4)"
    neck = "tube([(0,0,3.65),(0,-0.08,5.0),(0,-0.22,6.05)], [0.36,0.22,0.18], segs=18)"
    head_base = "box(1.15, 0.42, 1.55, at=(0, -0.26, 6.20)) | bevel(all, 0.18, segs=4)"
    _emit(lines, f"{prefix}_body", f"join({body}, {neck}, {head_base})", _mat_vinyl("#f4f7fb", roughness=0.18, clearcoat=0.72), xf)

    # Teal rubber ergonomic grip + power button ring
    grip = "cyl(0.585, 1.85, z0=1.05, segs=24) | scale(0.86, 1.04, 1.0)"
    _emit(lines, f"{prefix}_grip", grip, _mat_vinyl("#27b8a3", roughness=0.68), xf)
    btn_ring = "torus(0.20, 0.042, segs=20, rings=8) | rot(90,0,0) | move(0, -0.58, 2.38)"
    _emit(lines, f"{prefix}_btn_glow", btn_ring, _mat_emissive("#3ef6ff", emission=5.8), xf)

    # Dense vibrant cyan & white bristle tufts
    tufts_w = []
    tufts_c = []
    for ix in range(4):
        for iz in range(5):
            bx = -0.34 + ix * 0.226
            bz = 5.66 + iz * 0.27
            t = f"cyl(0.088, 0.56, axis=y, at=({_fmt(bx)}, -0.72, {_fmt(bz)}), segs=10)"
            if (ix + iz) % 2 == 0:
                tufts_w.append(t)
            else:
                tufts_c.append(t)
    _emit(lines, f"{prefix}_bristles_w", f"join({', '.join(tufts_w)})", _mat_vinyl("#f7fbff", roughness=0.62), xf)
    _emit(lines, f"{prefix}_bristles_c", f"join({', '.join(tufts_c)})", _mat_vinyl("#3de2f7", roughness=0.58), xf)

    # Glowing thruster ring on base
    thruster = "torus(0.46, 0.068, segs=24, rings=8) | move(0, 0, 0.02)"
    _emit(lines, f"{prefix}_thruster", thruster, _mat_emissive("#66f2ff", emission=6.0), xf)

    if with_beam:
        beam = "cone(3.2, 0.42, 7.5, at=(0, 0, -3.75), segs=24)"
        _emit(lines, f"{prefix}_beam", beam, f'mat("neon", color="#a8f8ff", emissive="#7ef2ff", emission=4.2, alpha=0.28, wear=0)', xf)

    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 3. Standalone X-Ray Helmet Visor
# ---------------------------------------------------------------------------
def emit_xray_helmet_visor(
    prefix: str = "visor",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    scale: Num = 1.0,
) -> str:
    """Emit standalone dark-chrome X-ray helmet visor with glowing red-orange slits."""
    lines = [f"# --- X-Ray Visor ({prefix}) ---"]
    xf = _world_chain(pos, yaw, pitch, scale=scale)
    shell = (
        "sphere(0.358, segs=24, rings=14) | cut(sphere(0.332, segs=20, rings=12)) "
        "| cut(box(0.9, 0.6, 0.9, at=(0, 0.28, 0))) "
        "| cut(box(0.9, 0.9, 0.5, at=(0, 0, -0.34))) "
        "| cut(box(0.9, 0.9, 0.5, at=(0, 0, 0.42)))"
    )
    _emit(lines, f"{prefix}_shell", shell, _mat_chrome("#1b1f2a", roughness=0.14, metallic=0.92), xf)
    slits = (
        "join("
        "box(0.115, 0.025, 0.024, at=(0.105, -0.352, 0.015)) | bevel(all, 0.008, segs=2), "
        "box(0.115, 0.025, 0.024, at=(-0.105, -0.352, 0.015)) | bevel(all, 0.008, segs=2)"
        ")"
    )
    _emit(lines, f"{prefix}_slits", slits, _mat_emissive("#ff3b1f", emission=6.5), xf)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 4. Chrome Dental Polisher
# ---------------------------------------------------------------------------
def emit_dental_polisher(
    prefix: str = "polisher",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
) -> str:
    """Emit standalone handheld chrome dental polisher with glowing red LED."""
    lines = [f"# --- Dental Polisher ({prefix}) ---"]
    xf = _world_chain(pos, yaw, pitch, roll, scale)
    body = "tube([(0,0.12,0),(0,-0.08,0),(0,-0.16,0.045)], [0.022,0.015,0.011], segs=12)"
    _emit(lines, f"{prefix}_body", body, _mat_chrome("#dfe4ea", roughness=0.12), xf)
    cup = "cone(0.018, 0.008, 0.036, at=(0,-0.16,0.068), segs=12)"
    _emit(lines, f"{prefix}_cup", cup, _mat_vinyl("#27b895", roughness=0.58), xf)
    led = "sphere(0.011, segs=10, rings=8, at=(0,-0.04,0.022))"
    _emit(lines, f"{prefix}_led", led, _mat_emissive("#ff2a2a", emission=5.5), xf)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 5. Red Circular "NO REFUNDS" Hand Mirror
# ---------------------------------------------------------------------------
def emit_no_refunds_mirror(
    prefix: str = "mirror",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    back_texture: Optional[str] = None,
    unit_quad_obj: Optional[str] = None,
) -> str:
    """Emit glossy red circular hand mirror with chrome face & optional back texture."""
    lines = [f"# --- No Refunds Mirror ({prefix}) ---"]
    xf = _world_chain(pos, yaw, pitch, roll, scale)
    frame = "cyl(0.24, 0.042, axis=y, at=(0,0,0.34), segs=28) | bevel(all, 0.012, segs=3)"
    handle = "cyl(0.028, 0.30, z0=-0.10, segs=14)"
    _emit(lines, f"{prefix}_frame", f"join({frame}, {handle})", _mat_vinyl("#d92626", roughness=0.22, clearcoat=0.68), xf)
    glass = "cyl(0.205, 0.012, axis=y, at=(0,0.022,0.34), segs=24)"
    _emit(lines, f"{prefix}_glass", glass, _mat_chrome("#eef2f6", roughness=0.04, metallic=0.98), xf)
    if back_texture and unit_quad_obj:
        # Quad faces -Y (towards viewer) displaying NO REFUNDS graphic cleanly!
        decal = f'load("{unit_quad_obj}") | scale(0.36, 1, 0.36) | move(0, -0.024, 0.34)'
        _emit(lines, f"{prefix}_label", decal, f'mat("plastic", texture="{back_texture}", roughness=0.28, wear=0)', xf, smooth_deg=None)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 6. Cotton Rolls
# ---------------------------------------------------------------------------
def emit_cotton_rolls(prefix: str = "cotton", pos: Vec3 = (0, 0, 0), yaw: Num = 0, scale: Num = 1.0, count: int = 3) -> str:
    lines = [f"# --- Cotton Rolls ({prefix}) ---"]
    xf = _world_chain(pos, yaw, scale=scale)
    rolls = []
    for i in range(max(1, count)):
        ox = (i - (count - 1) * 0.5) * 0.042
        rolls.append(f"cyl(0.018, 0.075, axis=y, at=({_fmt(ox)},0,0.018), segs=12) | bevel(all, 0.006, segs=2)")
    _emit(lines, f"{prefix}_rolls", f"join({', '.join(rolls)})", _mat_vinyl("#f8f9fb", roughness=0.90), xf)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 7. $480 Cash Bill
# ---------------------------------------------------------------------------
def emit_cash_bill(
    prefix: str = "cash",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    texture: Optional[str] = None,
    unit_quad_obj: Optional[str] = None,
) -> str:
    lines = [f"# --- Cash Bill ({prefix}) ---"]
    xf = _world_chain(pos, yaw, pitch, roll, scale)
    if texture and unit_quad_obj:
        g = f'load("{unit_quad_obj}") | scale(0.28, 1, 0.13)'
        _emit(lines, f"{prefix}_bill", g, f'mat("plastic", texture="{texture}", roughness=0.78, wear=0)', xf, smooth_deg=None)
    else:
        g = "box(0.28, 0.006, 0.13) | bevel(all, 0.002, segs=1)"
        _emit(lines, f"{prefix}_bill", g, _mat_vinyl("#4ca85a", roughness=0.78), xf)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 8. Gold-Framed "NO CAVITIES 2014" Photo
# ---------------------------------------------------------------------------
def emit_photo_frame(
    prefix: str = "photo",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    texture: Optional[str] = None,
    unit_quad_obj: Optional[str] = None,
) -> str:
    lines = [f"# --- Photo Frame ({prefix}) ---"]
    xf = _world_chain(pos, yaw, pitch, roll, scale)
    frame = "box(0.38, 0.032, 0.30) | cut(box(0.31, 0.06, 0.23, at=(0,-0.012,0))) | bevel(all, 0.008, segs=2)"
    _emit(lines, f"{prefix}_frame", frame, _mat_chrome("#e0b844", roughness=0.22, metallic=0.92), xf)
    if texture and unit_quad_obj:
        pic = f'load("{unit_quad_obj}") | scale(0.32, 1, 0.24) | move(0, -0.008, 0)'
        _emit(lines, f"{prefix}_pic", pic, f'mat("plastic", texture="{texture}", roughness=0.62, wear=0)', xf, smooth_deg=None)
    else:
        pic = "box(0.32, 0.010, 0.24, at=(0, 0.002, 0))"
        _emit(lines, f"{prefix}_pic", pic, _mat_vinyl("#f2e6cf", roughness=0.62), xf)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 9. Red Racing Gamer Chair
# ---------------------------------------------------------------------------
def emit_gamer_chair(
    prefix: str = "gchair",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
) -> str:
    lines = [f"# --- Red Gamer Chair ({prefix}) ---"]
    xf = _world_chain(pos, yaw, scale=scale)
    legs = [f"box(0.052, 0.36, 0.042, at=(0,-0.16,0.065)) | rot(0,0,{i*72})" for i in range(5)]
    base = f"join(cyl(0.045, 0.34, z0=0.06, segs=12), {', '.join(legs)})"
    _emit(lines, f"{prefix}_base", base, _mat_vinyl("#1a1c24", roughness=0.42), xf)

    seat_r = "box(0.54, 0.50, 0.11, at=(0, -0.02, 0.42)) | bevel(all, 0.036, segs=3)"
    back_r = "box(0.50, 0.11, 0.88, at=(0, 0.22, 0.88)) | rot(8,0,0,origin=(0,0.22,0.44)) | bevel(all, 0.038, segs=3)"
    _emit(lines, f"{prefix}_red", f"join({seat_r}, {back_r})", _mat_vinyl("#d63333", roughness=0.38, clearcoat=0.22), xf)

    bolsters = (
        "join("
        "box(0.09, 0.14, 0.72, at=(0.25, 0.16, 0.86)) | rot(8,0,0,origin=(0,0.22,0.44)) | bevel(all, 0.028, segs=2), "
        "box(0.09, 0.14, 0.72, at=(-0.25, 0.16, 0.86)) | rot(8,0,0,origin=(0,0.22,0.44)) | bevel(all, 0.028, segs=2), "
        "box(0.28, 0.09, 0.15, at=(0, 0.16, 1.24)) | rot(8,0,0,origin=(0,0.22,0.44)) | bevel(all, 0.035, segs=3), "
        "box(0.07, 0.34, 0.045, at=(0.29, -0.02, 0.62)) | bevel(all, 0.015, segs=2), "
        "box(0.07, 0.34, 0.045, at=(-0.29, -0.02, 0.62)) | bevel(all, 0.015, segs=2)"
        ")"
    )
    _emit(lines, f"{prefix}_black", bolsters, _mat_vinyl("#1d1f28", roughness=0.52), xf)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 10. Glowing RGB Mechanical Keyboard
# ---------------------------------------------------------------------------
def emit_rgb_keyboard(
    prefix: str = "kbd",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
) -> str:
    lines = [f"# --- RGB Keyboard ({prefix}) ---"]
    xf = _world_chain(pos, yaw, scale=scale)
    frame = "box(0.46, 0.17, 0.028, z0=0.0) | bevel(all, 0.008, segs=2)"
    _emit(lines, f"{prefix}_frame", frame, _mat_vinyl("#1b1d24", roughness=0.35), xf)
    row_colors = ("#ff3e9e", "#45f0ff", "#a259ff", "#3dff9e")
    for r_idx, col in enumerate(row_colors):
        ry = -0.056 + r_idx * 0.036
        keys = f"box(0.41, 0.024, 0.016, at=(0, {_fmt(ry)}, 0.030)) | bevel(all, 0.004, segs=1)"
        _emit(lines, f"{prefix}_rgb_{r_idx}", keys, _mat_emissive(col, emission=3.8), xf)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 11. White Ceramic Mug ("NO. 1 DAD")
# ---------------------------------------------------------------------------
def emit_mug(
    prefix: str = "mug",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
    decal_texture: Optional[str] = None,
    unit_quad_obj: Optional[str] = None,
) -> str:
    lines = [f"# --- Ceramic Mug ({prefix}) ---"]
    xf = _world_chain(pos, yaw, scale=scale)
    body = "cyl(0.058, 0.125, z0=0.0, segs=20) | bevel(top_rim, 0.006, segs=2)"
    handle = "torus(0.036, 0.010, segs=14, rings=8) | rot(0,90,0) | move(-0.062, 0, 0.062)"
    _emit(lines, f"{prefix}_ceramic", f"join({body}, {handle})", _mat_vinyl("#f7f8fa", roughness=0.14, clearcoat=0.78), xf)
    coffee = "cyl(0.050, 0.010, z0=0.105, segs=16)"
    _emit(lines, f"{prefix}_coffee", coffee, _mat_vinyl("#2c190e", roughness=0.08, clearcoat=0.9), xf)
    if decal_texture and unit_quad_obj:
        decal = f'load("{unit_quad_obj}") | scale(0.078, 1, 0.064) | move(0, -0.061, 0.062)'
        _emit(lines, f"{prefix}_label", decal, f'mat("plastic", texture="{decal_texture}", roughness=0.25, wear=0)', xf, smooth_deg=None)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 12. Runaway Yellow City Van / Bus ("9 NOWHERE")
# ---------------------------------------------------------------------------
def emit_runaway_van(
    prefix: str = "van",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
    wheel_spin: Num = 0,
    marquee_texture: Optional[str] = None,
    unit_quad_obj: Optional[str] = None,
) -> str:
    """Emit the chunky yellow runaway city bus/van (faces -Y, grounded z=0)."""
    lines = [f"# --- Runaway Yellow Van ({prefix}) ---"]
    xf = _world_chain(pos, yaw, scale=scale)

    body = "box(2.35, 5.40, 2.55, z0=0.45) | bevel(all, 0.16, segs=4)"
    _emit(lines, f"{prefix}_body", body, _mat_vinyl("#f2b938", roughness=0.28, clearcoat=0.55), xf)

    # Front windshield & side windows
    windshield = "box(2.02, 0.10, 1.05, at=(0, -2.67, 1.92)) | bevel(all, 0.04, segs=2)"
    side_wins = (
        "join("
        "box(0.08, 4.2, 0.85, at=(1.15, 0.1, 2.02)) | bevel(all, 0.03, segs=2), "
        "box(0.08, 4.2, 0.85, at=(-1.15, 0.1, 2.02)) | bevel(all, 0.03, segs=2)"
        ")"
    )
    _emit(lines, f"{prefix}_windows", f"join({windshield}, {side_wins})", _mat_vinyl("#1d2838", roughness=0.08, clearcoat=0.92), xf)

    # Bumper + dark rubber wheels
    bumper = "box(2.44, 0.24, 0.28, at=(0, -2.72, 0.62)) | bevel(all, 0.05, segs=2)"
    wheels = []
    for sx in (-1.12, 1.12):
        for sy in (-1.65, 1.65):
            wheels.append(f"cyl(0.46, 0.30, axis=x, segs=18) | rot({_fmt(wheel_spin)},0,0) | move({_fmt(sx)},{_fmt(sy)},0.46)")
    _emit(lines, f"{prefix}_trim", f"join({bumper}, {', '.join(wheels)})", _mat_vinyl("#1e2026", roughness=0.78), xf)

    # Headlights
    lights = (
        "join("
        "cyl(0.16, 0.08, axis=y, at=(0.82, -2.71, 0.96), segs=14), "
        "cyl(0.16, 0.08, axis=y, at=(-0.82, -2.71, 0.96), segs=14)"
        ")"
    )
    _emit(lines, f"{prefix}_headlights", lights, _mat_emissive("#fff3b8", emission=6.5), xf)

    # Optional LED marquee ("9 NOWHERE") above windshield
    if marquee_texture and unit_quad_obj:
        mq = f'load("{unit_quad_obj}") | scale(1.65, 1, 0.36) | move(0, -2.72, 2.66)'
        _emit(lines, f"{prefix}_marquee", mq, f'mat("neon", texture="{marquee_texture}", emissive="#ffb830", emission=2.6, wear=0)', xf, smooth_deg=None)

    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 13. Tiny Red Cartoon Convertible
# ---------------------------------------------------------------------------
def emit_red_convertible(
    prefix: str = "car",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
    wheel_spin: Num = 0,
) -> str:
    """Emit the tiny bright-red cartoon convertible sized for chibi Hero (faces -Y)."""
    lines = [f"# --- Red Convertible ({prefix}) ---"]
    xf = _world_chain(pos, yaw, scale=scale)

    chassis = (
        "box(1.52, 2.85, 0.56, z0=0.28) "
        "| cut(box(1.22, 1.38, 0.52, at=(0, 0.12, 0.66))) "
        "| bevel(all, 0.09, segs=3)"
    )
    _emit(lines, f"{prefix}_body", chassis, _mat_vinyl("#db2f2f", roughness=0.22, clearcoat=0.80), xf)

    # Tan interior seats + steering wheel
    seats = "join(box(1.12, 0.42, 0.36, at=(0, 0.56, 0.58)) | bevel(all, 0.06, segs=2), box(1.12, 0.46, 0.14, at=(0, 0.18, 0.42)) | bevel(all, 0.04, segs=2))"
    _emit(lines, f"{prefix}_seats", seats, _mat_vinyl("#c99d6e", roughness=0.62), xf)

    # Windshield glass + chrome frame
    ws_frame = "box(1.38, 0.08, 0.44, at=(0, -0.52, 0.96)) | rot(-26,0,0,origin=(0,-0.52,0.82)) | bevel(all, 0.025, segs=2)"
    _emit(lines, f"{prefix}_ws_frame", ws_frame, _mat_chrome("#dfe4ea", roughness=0.14), xf)
    ws_glass = "box(1.26, 0.04, 0.36, at=(0, -0.54, 0.96)) | rot(-26,0,0,origin=(0,-0.52,0.82))"
    _emit(lines, f"{prefix}_ws_glass", ws_glass, f'mat("glass", color="#d8f0ff", alpha=0.25, roughness=0.05, wear=0)', xf)

    steering = "torus(0.14, 0.022, segs=16, rings=8) | rot(62,0,0) | move(-0.28, -0.34, 0.78)"
    tires = []
    rims = []
    for sx in (-0.76, 0.76):
        for sy in (-0.90, 0.92):
            tires.append(f"cyl(0.30, 0.22, axis=x, segs=16) | rot({_fmt(wheel_spin)},0,0) | move({_fmt(sx)},{_fmt(sy)},0.30)")
            rims.append(f"cyl(0.17, 0.24, axis=x, segs=12) | rot({_fmt(wheel_spin)},0,0) | move({_fmt(sx)},{_fmt(sy)},0.30)")
    _emit(lines, f"{prefix}_tires", f"join({steering}, {', '.join(tires)})", _mat_vinyl("#1a1b20", roughness=0.78), xf)
    _emit(lines, f"{prefix}_rims", f"join({', '.join(rims)})", _mat_chrome("#e2e6ec", roughness=0.14), xf)

    hlights = "join(sphere(0.12, segs=12, rings=8, at=(0.52,-1.40,0.58)), sphere(0.12, segs=12, rings=8, at=(-0.52,-1.40,0.58)))"
    _emit(lines, f"{prefix}_headlights", hlights, _mat_emissive("#fff5c2", emission=5.2), xf)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 14. "BOUNCE MIKE" Mattress Flatbed Truck
# ---------------------------------------------------------------------------
def emit_bounce_truck(
    prefix: str = "btruck",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
    banner_texture: Optional[str] = None,
    unit_quad_obj: Optional[str] = None,
) -> str:
    """Emit flatbed delivery truck carrying a giant plush mattress stack."""
    lines = [f"# --- Bounce Mike Mattress Truck ({prefix}) ---"]
    xf = _world_chain(pos, yaw, scale=scale)

    cab = "box(2.2, 1.9, 2.0, at=(0, -2.55, 1.48)) | bevel(all, 0.14, segs=3)"
    bed = "box(2.4, 4.6, 0.28, at=(0, 0.72, 0.88)) | bevel(all, 0.04, segs=2)"
    _emit(lines, f"{prefix}_cab", f"join({cab}, {bed})", _mat_vinyl("#356dc4", roughness=0.28, clearcoat=0.55), xf)

    matt1 = "box(2.35, 4.4, 0.65, at=(0, 0.72, 1.34)) | bevel(all, 0.14, segs=4)"
    matt2 = "box(2.25, 4.2, 0.62, at=(0, 0.72, 1.94)) | bevel(all, 0.15, segs=4)"
    _emit(lines, f"{prefix}_mattress", f"join({matt1}, {matt2})", _mat_vinyl("#f2f5fa", roughness=0.78, sheen=0.18), xf)

    wheels = []
    for sx in (-1.08, 1.08):
        for sy in (-2.55, 1.95):
            wheels.append(f"cyl(0.46, 0.28, axis=x, at=({_fmt(sx)},{_fmt(sy)},0.46), segs=16)")
    _emit(lines, f"{prefix}_wheels", f"join({', '.join(wheels)})", _mat_vinyl("#1a1c22", roughness=0.78), xf)

    if banner_texture and unit_quad_obj:
        b_l = f'load("{unit_quad_obj}") | rot(0,0,90) | scale(1, 3.8, 0.82) | move(1.22, 0.72, 1.62)'
        b_r = f'load("{unit_quad_obj}") | rot(0,0,-90) | scale(1, 3.8, 0.82) | move(-1.22, 0.72, 1.62)'
        _emit(lines, f"{prefix}_banner", f"join({b_l}, {b_r})", f'mat("plastic", texture="{banner_texture}", roughness=0.42, wear=0)', xf, smooth_deg=None)

    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 15. Giant Stylized Earth with Sparkling Cartoon Braces!
# ---------------------------------------------------------------------------
def emit_earth_with_braces(
    prefix: str = "earth",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    radius: float = 2.6,
    show_braces: bool = True,
    earth_texture: Optional[str] = None,
    unit_sphere_obj: Optional[str] = None,
) -> str:
    """Emit stylized cartoon Earth globe with optional gleaming metallic braces."""
    lines = [f"# --- Earth ({prefix}) braces={show_braces} ---"]
    xf = _world_chain(pos, yaw)

    if earth_texture and unit_sphere_obj:
        globe = f'load("{unit_sphere_obj}") | scale({_fmt(radius)})'
        _emit(lines, f"{prefix}_globe", globe, f'mat("plastic", texture="{earth_texture}", roughness=0.42, wear=0)', xf)
    else:
        globe = f"sphere({_fmt(radius)}, segs=32, rings=20)"
        _emit(lines, f"{prefix}_globe", globe, f'mat("plastic", color="#2d7fe0", color2="#3ec25c", shader="noise", scale=0.65, roughness=0.45, wear=0)', xf)

    if show_braces:
        # Sweeping chrome orthodontic archwire angled downward toward camera (-14 deg)
        wire = f"torus({_fmt(radius+0.11)}, {_fmt(radius*0.028)}, segs=44, rings=10)"
        brackets = []
        bands_cyan = []
        bands_pink = []
        for idx, deg in enumerate((-64, -42, -21, 0, 21, 42, 64)):
            rad = math.radians(deg - 90)
            bx = math.cos(rad) * (radius + 0.11)
            by = math.sin(rad) * (radius + 0.11)
            brackets.append(
                f"box({_fmt(radius*0.185)}, {_fmt(radius*0.105)}, {_fmt(radius*0.185)}) "
                f"| rot(0,0,{_fmt(deg)}) | move({_fmt(bx)},{_fmt(by)},0) | bevel(all, {_fmt(radius*0.020)}, segs=2)"
            )
            band = (
                f"torus({_fmt(radius*0.112)}, {_fmt(radius*0.024)}, segs=12, rings=6) "
                f"| rot(90,0,{_fmt(deg)}) | move({_fmt(bx*1.015)},{_fmt(by*1.015)},0)"
            )
            if idx % 2 == 0:
                bands_cyan.append(band)
            else:
                bands_pink.append(band)
        _emit(lines, f"{prefix}_braces_metal", f"join({wire}, {', '.join(brackets)}) | rot(-14,0,0)", _mat_chrome("#eef3fa", roughness=0.08, metallic=0.98), xf)
        _emit(lines, f"{prefix}_braces_cyan", f"join({', '.join(bands_cyan)}) | rot(-14,0,0)", _mat_emissive("#48f0ff", emission=3.6), xf)
        _emit(lines, f"{prefix}_braces_pink", f"join({', '.join(bands_pink)}) | rot(-14,0,0)", _mat_emissive("#ff4fb8", emission=3.6), xf)

    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 16. CLEAN / UN-CLEAN Industrial Toggle Switch
# ---------------------------------------------------------------------------
def emit_clean_switch(
    prefix: str = "switch",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
    lever_angle: Num = -35,
    label_texture: Optional[str] = None,
    unit_quad_obj: Optional[str] = None,
) -> str:
    """Emit industrial wall toggle switch (`lever_angle`: -35=CLEAN up, +35=UN-CLEAN down)."""
    lines = [f"# --- Clean/Un-Clean Switch ({prefix}) ---"]
    xf = _world_chain(pos, yaw, scale=scale)
    plate = "box(0.56, 0.14, 0.88) | bevel(all, 0.032, segs=3)"
    _emit(lines, f"{prefix}_plate", plate, _mat_vinyl("#2c3240", roughness=0.38, metallic=0.35), xf)

    lever = (
        f"join("
        f"cyl(0.032, 0.36, axis=y, at=(0,-0.22,0), segs=12), "
        f"sphere(0.072, segs=14, rings=10, at=(0,-0.40,0))"
        f") | rot({_fmt(lever_angle)},0,0,origin=(0,-0.04,0))"
    )
    _emit(lines, f"{prefix}_lever", lever, _mat_vinyl("#e03434", roughness=0.22, clearcoat=0.7), xf)
    led_top = "sphere(0.042, segs=10, rings=8, at=(0,-0.075,0.28))"
    led_bot = "sphere(0.042, segs=10, rings=8, at=(0,-0.075,-0.28))"
    _emit(lines, f"{prefix}_led_clean", led_top, _mat_emissive("#3dff9e", emission=4.2), xf)
    _emit(lines, f"{prefix}_led_unclean", led_bot, _mat_emissive("#ff3434", emission=4.8), xf)
    if label_texture and unit_quad_obj:
        lb = f'load("{unit_quad_obj}") | scale(0.46, 1, 0.74) | move(0, -0.078, 0)'
        _emit(lines, f"{prefix}_label", lb, f'mat("plastic", texture="{label_texture}", roughness=0.35, wear=0)', xf, smooth_deg=None)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 17. Laughing Gas Nose Mask (S01 opening!)
# ---------------------------------------------------------------------------
def emit_gas_mask(
    prefix: str = "gmask",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
) -> str:
    lines = [f"# --- Laughing Gas Mask ({prefix}) ---"]
    xf = _world_chain(pos, yaw, scale=scale)
    hood = "cone(0.068, 0.042, 0.088, segs=16) | rot(82,0,0) | bevel(all, 0.012, segs=2)"
    _emit(lines, f"{prefix}_hood", hood, f'mat("glass", color="#78cfc4", alpha=0.58, roughness=0.14, wear=0)', xf)
    hoses = (
        "join("
        "tube([(0.062,0,0.01),(0.18,0.12,-0.02),(0.26,0.28,-0.14)], 0.017, segs=10), "
        "tube([(-0.062,0,0.01),(-0.18,0.12,-0.02),(-0.26,0.28,-0.14)], 0.017, segs=10)"
        ")"
    )
    _emit(lines, f"{prefix}_hoses", hoses, _mat_vinyl("#78cfc4", roughness=0.45), xf)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 18. Cozy Retro Microwave with Cheesy Lasagna
# ---------------------------------------------------------------------------
def emit_microwave(
    prefix: str = "micro",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
) -> str:
    lines = [f"# --- Microwave ({prefix}) ---"]
    xf = _world_chain(pos, yaw, scale=scale)
    body = "box(0.68, 0.44, 0.42, z0=0.0) | bevel(all, 0.025, segs=3)"
    _emit(lines, f"{prefix}_body", body, _mat_vinyl("#eceef2", roughness=0.28, clearcoat=0.45), xf)
    window = "box(0.42, 0.025, 0.28, at=(-0.09, -0.218, 0.21)) | bevel(all, 0.010, segs=2)"
    _emit(lines, f"{prefix}_window", window, _mat_emissive("#ffbf52", emission=2.6), xf)
    panel = "box(0.14, 0.024, 0.30, at=(0.22, -0.218, 0.21)) | bevel(all, 0.008, segs=2)"
    handle = "tube([(0.12,-0.24,0.10),(0.12,-0.28,0.14),(0.12,-0.28,0.28),(0.12,-0.24,0.32)], 0.012, segs=8)"
    _emit(lines, f"{prefix}_panel", f"join({panel}, {handle})", _mat_vinyl("#252830", roughness=0.35), xf)
    return "\n".join(lines) + "\n"
