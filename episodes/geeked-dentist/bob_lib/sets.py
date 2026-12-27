"""Reusable Bob v1.3.1 3D environments/sets for `geeked-dentist`.

Style target: stylized chibi-vinyl toy aesthetic matching `@fried.gary`
(vibrant teal dentist office, sunny/sunset/eclipse pastel city street, cozy
wood-paneled treehouse kitchen, rushing skyscraper grid facade, neon 20th-floor
animator studio, deep-space bristle flight, and glowing magenta/cyan villain
space lair).

All asset paths emitted inside `.pipe` scripts are repo-relative so both local
VM renders and Google Colab GPU renders resolve cleanly from repo root.
"""

from __future__ import annotations

import math
from typing import Iterable, Tuple, Union

from .props import emit_earth_with_braces

Num = Union[int, float, str]
Vec3 = Tuple[Num, Num, Num]

TEX_DIR = "episodes/geeked-dentist/assets/textures"
MESH_DIR = "episodes/geeked-dentist/assets/meshes"
UNIT_QUAD = f"{MESH_DIR}/unit_quad.obj"
UNIT_QUAD_UP = f"{MESH_DIR}/unit_quad_up.obj"
UNIT_SPHERE = f"{MESH_DIR}/unit_sphere_uv.obj"


def tex(name: str) -> str:
    """Return repo-relative texture path for `name`."""
    return f"{TEX_DIR}/{name}"


def _fmt(v: Num) -> str:
    if isinstance(v, str):
        return v
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, int):
        return str(v)
    return f"{v:.4f}".rstrip("0").rstrip(".") or "0"


def _p3(x: Num, y: Num, z: Num) -> str:
    return f"({_fmt(x)},{_fmt(y)},{_fmt(z)})"


def _mat_std(
    color: str,
    *,
    preset: str = "plastic",
    roughness: float = 0.55,
    metallic: float = 0.0,
    clearcoat: float = 0.0,
    sheen: float = 0.0,
    wear: float = 0.0,
) -> str:
    parts = [f'"{preset}"', f'color="{color}"', f"roughness={_fmt(roughness)}"]
    if metallic > 0:
        parts.append(f"metallic={_fmt(metallic)}")
    if clearcoat > 0:
        parts.append(f"clearcoat={_fmt(clearcoat)}")
    if sheen > 0:
        parts.append(f"sheen={_fmt(sheen)}")
    parts.append(f"wear={_fmt(wear)}")
    return f"mat({', '.join(parts)})"


def _mat_emissive(color: str, emission: Num = 5.0, roughness: float = 0.18) -> str:
    return f'mat("neon", color="{color}", emissive="{color}", emission={_fmt(emission)}, roughness={_fmt(roughness)}, wear=0)'


def _mat_tex(
    texture_name: str,
    *,
    roughness: float = 0.38,
    emissive: bool = False,
    emission: Num = 1.6,
    tint: str = "#ffffff",
) -> str:
    path = tex(texture_name)
    if emissive:
        return (
            f'mat("plastic", texture="{path}", color="{tint}", '
            f'emissive="{tint}", emission={_fmt(emission)}, roughness={_fmt(roughness)}, wear=0)'
        )
    return f'mat("plastic", texture="{path}", roughness={_fmt(roughness)}, wear=0)'


def _emit_sign(
    lines: list[str],
    name: str,
    texture_name: str,
    w: float,
    h: float,
    pos: Vec3,
    *,
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    frame_color: str | None = None,
    emissive: bool = False,
    emission: Num = 1.6,
    roughness: float = 0.32,
    backing_depth: float = 0.035,
    frame_pad: float = 0.045,
) -> None:
    """Emit a crisp UV-mapped vertical sign/poster facing `-Y` with optional 3D frame."""
    rot_s = "" if (yaw == 0 and pitch == 0 and roll == 0) else f" | rot({_fmt(pitch)},{_fmt(roll)},{_fmt(yaw)})"
    mv_s = f" | move({_fmt(pos[0])},{_fmt(pos[1])},{_fmt(pos[2])})"
    if frame_color is not None:
        fw = w + frame_pad * 2
        fh = h + frame_pad * 2
        # Backing sits slightly behind the UV quad (+Y) so there is zero z-fighting
        lines.append(
            f"{name}_frame = box({_fmt(fw)},{_fmt(backing_depth)},{_fmt(fh)}, at=(0,{_fmt(backing_depth*0.5 + 0.008)},0)) "
            f"| bevel(all, 0.014, segs=2){rot_s}{mv_s} | {_mat_std(frame_color, roughness=0.40, clearcoat=0.18)}"
        )
    lines.append(
        f'{name}_img = load("{UNIT_QUAD}") | scale({_fmt(w)},1,{_fmt(h)}){rot_s}{mv_s} '
        f"| {_mat_tex(texture_name, roughness=roughness, emissive=emissive, emission=emission)}"
    )


def _emit_floor_mat(
    lines: list[str],
    name: str,
    texture_name: str,
    w: float,
    d: float,
    pos: Vec3,
    *,
    yaw: Num = 0,
    trim_color: str | None = None,
) -> None:
    """Emit a horizontal UV-mapped floor mat/decal facing `+Z`."""
    rot_s = "" if yaw == 0 else f" | rot(0,0,{_fmt(yaw)})"
    mv_s = f" | move({_fmt(pos[0])},{_fmt(pos[1])},{_fmt(pos[2])})"
    if trim_color is not None:
        lines.append(
            f"{name}_base = box({_fmt(w+0.06)},{_fmt(d+0.06)},0.016, at=(0,0,-0.006)) "
            f"| bevel(top_rim, 0.005, segs=2){rot_s}{mv_s} | {_mat_std(trim_color, roughness=0.88)}"
        )
    lines.append(
        f'{name}_img = load("{UNIT_QUAD_UP}") | scale({_fmt(w)},{_fmt(d)},1){rot_s}{mv_s} '
        f"| {_mat_tex(texture_name, roughness=0.86)}"
    )


# ---------------------------------------------------------------------------
# 1. Teal Dentist Office (`warm_teal_office`)
# ---------------------------------------------------------------------------
def emit_dentist_office(
    prefix: str = "office",
    *,
    fan_speed: float = 115.0,
    show_waiting_chairs: bool = True,
    show_bottles: bool = True,
    show_barber_pole: bool = True,
    bright_bite_z: float = 2.52,
) -> str:
    """Emit the iconic teal Bright Bite Dental interior matching `@fried.gary`."""
    lines = [f"# === SET: Dentist Office ({prefix}) ==="]

    # Room shell & world (warm enclosed interior, zero void behind camera)
    lines.append('world(color="#203b3e", strength=0.30)')
    lines.append(
        f'{prefix}_floor = box(9.2, 9.6, 0.10, at=(0,-0.9,-0.05)) '
        f'| mat("ceramic", color="#eceef0", color2="#1d2229", shader="checker", scale=1.55, roughness=0.26, clearcoat=0.28, wear=0)'
    )
    # Walls: rich deep teal #107270 (matches @fried.gary under AgX)
    teal_mat = _mat_std("#107270", roughness=0.72)
    lines.append(f"{prefix}_wall_back = box(9.2, 0.16, 3.65, at=(0,2.38,1.825)) | {teal_mat}")
    lines.append(f"{prefix}_wall_l = box(0.16, 9.6, 3.65, at=(-3.85,-0.9,1.825)) | {teal_mat}")
    lines.append(f"{prefix}_wall_r = box(0.16, 9.6, 3.65, at=(3.85,-0.9,1.825)) | {teal_mat}")
    lines.append(f"{prefix}_wall_front = box(9.2, 0.16, 3.65, at=(0,-5.65,1.825)) | {teal_mat}")
    lines.append(f"{prefix}_ceiling = box(9.2, 9.6, 0.14, at=(0,-0.9,3.62)) | {_mat_std('#e9e6dc', roughness=0.78)}")

    # Crisp white wainscot + rail + crown molding
    white_trim = _mat_std("#f0eee8", roughness=0.45, clearcoat=0.12)
    lines.append(
        f"{prefix}_wainscot = join("
        f"box(7.8, 0.06, 0.88, at=(0,2.27,0.44)), "
        f"box(7.8, 0.11, 0.06, at=(0,2.26,0.90)), "
        f"box(0.06, 8.2, 0.88, at=(-3.74,-1.0,0.44)), "
        f"box(0.11, 8.2, 0.06, at=(-3.73,-1.0,0.90)), "
        f"box(0.06, 8.2, 0.88, at=(3.74,-1.0,0.44)), "
        f"box(0.11, 8.2, 0.06, at=(3.73,-1.0,0.90)), "
        f"box(7.8, 0.14, 0.16, at=(0,2.26,3.47)), "
        f"box(0.14, 8.2, 0.16, at=(-3.73,-1.0,3.47)), "
        f"box(0.14, 8.2, 0.16, at=(3.73,-1.0,3.47))"
        f") | {white_trim}"
    )

    # Two iconic circular vanity mirrors with warm bulb rings
    for idx, mx in enumerate((-1.12, 1.12)):
        lines.append(
            f"{prefix}_mframe_{idx} = pipe(0.59, 0.50, 0.075, axis=y, at=({_fmt(mx)},2.25,1.68), segs=32) "
            f"| {white_trim}"
        )
        lines.append(
            f"{prefix}_mglass_{idx} = cyl(0.505, 0.025, axis=y, at=({_fmt(mx)},2.26,1.68), segs=32) "
            f'| mat("chrome", color="#cfe0e4", roughness=0.06, metallic=0.96, wear=0)'
        )
        bulbs = []
        for bi in range(12):
            ang = bi * (2 * math.pi / 12.0)
            bx = mx + 0.545 * math.cos(ang)
            bz = 1.68 + 0.545 * math.sin(ang)
            bulbs.append(f"sphere(0.036, segs=10, rings=8, at=({_fmt(bx)},2.205,{_fmt(bz)}))")
        lines.append(
            f"{prefix}_mbulbs_{idx} = join({', '.join(bulbs)}) | {_mat_emissive('#fff0c0', emission=7.0)}"
        )

    # Back vanity wood shelf + teal cabinet blocks
    lines.append(
        f"{prefix}_vanity_top = box(3.65, 0.52, 0.06, at=(0,2.04,0.88)) | bevel(all,0.015,segs=2) "
        f"| {_mat_std('#b88352', preset='wood', roughness=0.42)}"
    )
    lines.append(
        f"{prefix}_vanity_cab = box(3.55, 0.44, 0.84, at=(0,2.06,0.42)) | bevel(vertical,0.02,segs=2) "
        f"| {_mat_std('#f0f2f4', roughness=0.38)}"
    )

    if show_bottles:
        bottle_specs = [
            (-1.42, 1.98, 0.16, 0.045, "#e86452"),
            (-1.26, 1.94, 0.21, 0.048, "#4ecdc4"),
            (-1.08, 2.02, 0.15, 0.042, "#ffd166"),
            (-0.88, 1.96, 0.19, 0.040, "#6fa8dc"),
            (0.86, 1.97, 0.18, 0.044, "#92d050"),
            (1.06, 1.94, 0.22, 0.048, "#ff7eb6"),
            (1.28, 2.00, 0.16, 0.042, "#46b8da"),
            (1.46, 1.96, 0.20, 0.045, "#f4a261"),
        ]
        for bi, (bx, by, bh, br, col) in enumerate(bottle_specs):
            lines.append(
                f"{prefix}_btl_{bi} = cyl({_fmt(br)},{_fmt(bh)}, z0=0.91, at=({_fmt(bx)},{_fmt(by)},0), segs=12) "
                f"| {_mat_std(col, roughness=0.25, clearcoat=0.45)}"
            )
            lines.append(
                f"{prefix}_cap_{bi} = cyl({_fmt(br*0.65)},0.045, z0={_fmt(0.91+bh)}, at=({_fmt(bx)},{_fmt(by)},0), segs=10) "
                f"| {_mat_std('#f5f7f9', roughness=0.30)}"
            )

    # Signature clinic signs & posters
    _emit_sign(
        lines,
        f"{prefix}_sign_bb",
        "sign_bright_bite.png",
        2.04,
        0.68,
        (0.0, 2.24, bright_bite_z),
        frame_color="#2d1e1e",
        roughness=0.48,
        emissive=False,
    )
    _emit_sign(
        lines,
        f"{prefix}_poster_pain",
        "poster_pain_scale.png",
        0.58,
        0.77,
        (-2.28, 2.23, 1.72),
        frame_color="#1d1d22",
        roughness=0.32,
    )
    _emit_sign(
        lines,
        f"{prefix}_poster_noref",
        "poster_no_refunds.png",
        0.58,
        0.77,
        (2.28, 2.23, 1.72),
        frame_color="#1d1d22",
        roughness=0.32,
    )

    if show_barber_pole:
        lines.append(
            f"{prefix}_pole_col = cyl(0.11, 1.55, z0=0.72, at=(-2.12,1.98,0), segs=20) "
            f'| mat("plastic", color="#d82b2b", color2="#f7f9fc", shader="stripes", scale=12, roughness=0.18, clearcoat=0.75, wear=0)'
        )
        lines.append(
            f"{prefix}_pole_caps = join("
            f"cyl(0.145, 0.12, z0=0.62, at=(-2.12,1.98,0), segs=18), "
            f"sphere(0.135, segs=16, rings=10, at=(-2.12,1.98,2.30))"
            f") | {_mat_std('#d9dfe6', preset='chrome', roughness=0.15, metallic=0.92)}"
        )

    if show_waiting_chairs:
        for ci, cy in enumerate((0.95, -0.35)):
            seat = f"box(0.56, 0.56, 0.10, at=(2.95,{_fmt(cy)},0.46)) | bevel(all,0.03,segs=2)"
            back = f"box(0.10, 0.54, 0.52, at=(3.20,{_fmt(cy)},0.74)) | bevel(all,0.03,segs=2)"
            lines.append(
                f"{prefix}_wchair_{ci} = join({seat},{back}) | {_mat_std('#f0c23a', roughness=0.44, clearcoat=0.18)}"
            )
            legs = [
                f"cyl(0.025, 0.44, z0=0.0, at=({_fmt(2.95+dx)},{_fmt(cy+dy)},0), segs=8)"
                for dx in (-0.22, 0.22)
                for dy in (-0.22, 0.22)
            ]
            lines.append(
                f"{prefix}_wlegs_{ci} = join({', '.join(legs)}) | {_mat_std('#c9d0d8', preset='chrome', roughness=0.18, metallic=0.88)}"
            )

    # Spinning wooden/gold ceiling fan (animated with `t`)
    fan_blades = [
        f"box(0.95, 0.17, 0.024, at=(0.56,0,3.26)) | bevel(all,0.008,segs=2) | rot(6,0,{bi*90})"
        for bi in range(4)
    ]
    lines.append(
        f"{prefix}_fan_rod = cyl(0.035, 0.34, z0=3.24, at=(0,0.35,0), segs=12) "
        f"| {_mat_std('#d4a842', preset='brass', roughness=0.22, metallic=0.90)}"
    )
    lines.append(
        f"{prefix}_fan_hub = cyl(0.14, 0.09, at=(0,0.35,3.25), segs=18) "
        f"| {_mat_std('#d4a842', preset='brass', roughness=0.22, metallic=0.90)}"
    )
    lines.append(
        f"{prefix}_fan_blades = join({', '.join(fan_blades)}) | rot(0,0,{_fmt(fan_speed)}*t) | move(0,0.35,0) "
        f"| {_mat_std('#8d5830', preset='wood', roughness=0.40)}"
    )

    # Side wall mint shelf / potted plant on left
    lines.append(
        f"{prefix}_pot = cone(0.14, 0.20, 0.32, z0=0.0, at=(-2.95,1.45,0), segs=14) "
        f"| {_mat_std('#d47a52', preset='clay', roughness=0.72)}"
    )
    lines.append(
        f"{prefix}_plant = join("
        f"sphere(0.24, segs=12, rings=10, at=(-2.95,1.45,0.52)), "
        f"sphere(0.18, segs=12, rings=10, at=(-2.78,1.38,0.68)), "
        f"sphere(0.17, segs=12, rings=10, at=(-3.10,1.50,0.66))"
        f") | {_mat_std('#4ea854', preset='leaf', roughness=0.68)}"
    )

    # Warm bright path-traced lighting (rich velvety contrast under AgX)
    lines.append('light("area", at=(0,-0.4,3.30), look=(0,0.3,0.9), color="#fff0d2", power=960, size=(3.4,2.6))')
    lines.append('light("area", at=(-1.9,-2.7,2.15), look=(0,0.2,1.05), color="#fff2dc", power=460, size=(1.6,1.4))')
    lines.append('light("area", at=(2.3,-2.2,1.9), look=(0,0.2,1.0), color="#bcebe6", power=260, size=(1.5,1.5))')
    lines.append('light("point", at=(0,1.75,2.25), color="#ffe4a8", power=100)')
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 2. City Street (`sunny_pastel_street` | `sunset_crowd` | `eclipse_dark_city`)
# ---------------------------------------------------------------------------
def _emit_pastel_building(
    lines: list[str],
    name: str,
    x: float,
    y: float,
    w: float,
    d: float,
    h: float,
    wall_color: str,
    trim_color: str = "#f3f4f6",
    glass_color: str = "#2a4466",
    *,
    lit: float = 0.25,
    floors: int = 3,
    bays: int = 2,
    face_axis: str = "+x",
) -> None:
    """Emit a crisp chunky cartoon building with recessed white-framed windows."""
    lines.append(
        f"{name}_body = box({_fmt(w)},{_fmt(d)},{_fmt(h)}, at=({_fmt(x)},{_fmt(y)},{_fmt(h*0.5)})) "
        f"| bevel(vertical,0.06,segs=2) | {_mat_std(wall_color, roughness=0.72)}"
    )
    # White roof cornice ledge
    lines.append(
        f"{name}_roof = box({_fmt(w+0.24)},{_fmt(d+0.24)},0.30, at=({_fmt(x)},{_fmt(y)},{_fmt(h+0.12)})) "
        f"| bevel(all,0.04,segs=2) | {_mat_std(trim_color, roughness=0.52)}"
    )
    # Window arrays facing street
    frames: list[str] = []
    panes: list[str] = []
    if face_axis in ("+x", "-x"):
        sgn = 1.0 if face_axis == "+x" else -1.0
        wx = x + sgn * (w * 0.5 + 0.02)
        for fi in range(floors):
            wz = 2.6 + fi * 2.15
            if wz + 0.8 > h:
                break
            for bi in range(bays):
                wy = y - d * 0.30 + (bi * (d * 0.60 / max(1, bays - 1)) if bays > 1 else 0)
                frames.append(f"box(0.14, 1.06, 1.30, at=({_fmt(wx)},{_fmt(wy)},{_fmt(wz)}))")
                panes.append(f"box(0.10, 0.82, 1.06, at=({_fmt(wx+sgn*0.04)},{_fmt(wy)},{_fmt(wz)}))")
    else:
        sgn = 1.0 if face_axis == "+y" else -1.0
        wy = y + sgn * (d * 0.5 + 0.02)
        for fi in range(floors):
            wz = 2.6 + fi * 2.15
            if wz + 0.8 > h:
                break
            for bi in range(bays):
                wx = x - w * 0.30 + (bi * (w * 0.60 / max(1, bays - 1)) if bays > 1 else 0)
                frames.append(f"box(1.06, 0.14, 1.30, at=({_fmt(wx)},{_fmt(wy)},{_fmt(wz)}))")
                panes.append(f"box(0.82, 0.10, 1.06, at=({_fmt(wx)},{_fmt(wy+sgn*0.04)},{_fmt(wz)}))")
    if frames:
        lines.append(f"{name}_wframes = join({', '.join(frames)}) | {_mat_std(trim_color, roughness=0.45)}")
        if lit > 0.65:
            lines.append(f"{name}_wpanes = join({', '.join(panes)}) | {_mat_emissive('#ffd67e', emission=2.2)}")
        else:
            lines.append(
                f"{name}_wpanes = join({', '.join(panes)}) "
                f"| {_mat_std(glass_color, roughness=0.10, clearcoat=0.88)}"
            )


def _emit_street_tree(lines: list[str], name: str, x: float, y: float, scale: float = 1.0) -> None:
    lines.append(
        f"{name}_trunk = cyl({_fmt(0.18*scale)},{_fmt(1.75*scale)}, z0=0.14, at=({_fmt(x)},{_fmt(y)},0), segs=10) "
        f"| {_mat_std('#7f5232', preset='wood', roughness=0.78)}"
    )
    canopy = (
        f"join("
        f"sphere({_fmt(0.95*scale)}, segs=14, rings=10, at=({_fmt(x)},{_fmt(y)},{_fmt(2.35*scale)})), "
        f"sphere({_fmt(0.72*scale)}, segs=12, rings=9, at=({_fmt(x+0.55*scale)},{_fmt(y-0.25*scale)},{_fmt(2.10*scale)})), "
        f"sphere({_fmt(0.74*scale)}, segs=12, rings=9, at=({_fmt(x-0.52*scale)},{_fmt(y+0.20*scale)},{_fmt(2.05*scale)})), "
        f"sphere({_fmt(0.66*scale)}, segs=12, rings=9, at=({_fmt(x+0.12*scale)},{_fmt(y+0.18*scale)},{_fmt(2.92*scale)}))"
        f")"
    )
    lines.append(f"{name}_canopy = {canopy} | {_mat_std('#4ea854', preset='leaf', roughness=0.68)}")


def emit_city_street(
    prefix: str = "street",
    *,
    mood: str = "sunny_pastel_street",
    show_treehouse: bool = False,
    show_wire_pigeon: bool = False,
    storefront_at_back: bool = False,
    show_side_signs: bool = True,
) -> str:
    """Emit the pastel cartoon city street supporting 3 lighting moods."""
    lines = [f"# === SET: City Street ({prefix}) mood={mood} ==="]
    eclipse = mood == "eclipse_dark_city"
    sunset = mood == "sunset_crowd"

    # Mood-specific world & primary lighting
    if mood == "sunny_pastel_street":
        lines.append('world(top="#2578e0", horizon="#9dd6ff", bottom="#d4ecff", strength=1.35)')
        lines.append('light("sun", dir=(0.45,0.55,-0.72), color="#fff4de", power=4.6)')
        lines.append('light("area", at=(-3.5,-4.5,6.0), look=(0,0.8,1.0), color="#e8f3ff", power=620, size=(5,4))')
        # Fluffy 3-puff bright daytime sky clouds high above skyline (scale BEFORE move!)
        day_clouds = []
        for cx, cy, cz, cr in [(-4.8, 30.0, 19.5, 2.0), (1.4, 34.0, 21.5, 2.4), (6.8, 32.0, 18.8, 1.9)]:
            puff = (
                f"join("
                f"sphere({_fmt(cr)}, segs=10, rings=8) | scale(1.35,0.85,0.68), "
                f"sphere({_fmt(cr*0.78)}, segs=10, rings=8) | scale(1.15,0.85,0.72) | move({_fmt(cr*1.15)},0,{_fmt(-cr*0.18)}), "
                f"sphere({_fmt(cr*0.74)}, segs=10, rings=8) | scale(1.15,0.85,0.70) | move({_fmt(-cr*1.12)},0,{_fmt(-cr*0.20)})"
                f") | move({_fmt(cx)},{_fmt(cy)},{_fmt(cz)})"
            )
            day_clouds.append(puff)
        lines.append(f"{prefix}_day_clouds = join({', '.join(day_clouds)}) | {_mat_std('#f7faff', preset='clay', roughness=0.95)}")
    elif mood == "sunset_crowd":
        lines.append('world(top="#243f82", horizon="#ff925c", bottom="#ffd0a0", strength=1.28)')
        lines.append('light("sun", dir=(-0.25,-0.88,-0.22), color="#ffb05c", power=4.2)')
        lines.append('light("area", at=(-4.2,-3.8,3.8), look=(0,0.5,1.0), color="#9e88f0", power=780, size=(4.5,3.5))')
        lines.append('light("area", at=(2.8,-3.5,2.4), look=(0,0.2,1.0), color="#ffd2a6", power=580, size=(2.6,2.2))')
    else:  # eclipse_dark_city
        lines.append('world(top="#091024", horizon="#1a2c4f", bottom="#070a14", strength=0.85, glow=(0.14,0.34,0.58), glow_height=0.22)')
        lines.append('light("spot", at=(0,2.5,10.5), look=(0,0.2,0.8), color="#8ef0ff", power=5800, angle=52, blend=0.45)')
        lines.append('light("area", at=(-3.2,-4.0,3.8), look=(0,0.2,1.0), color="#7898e8", power=760, size=(4,3))')
        lines.append('light("area", at=(3.0,-2.8,2.2), look=(0,0.2,1.0), color="#ffd2a6", power=480, size=(2.5,2.0))')
        # Ominous dark matte clouds overhead (scale BEFORE move! zero plastic sheen)
        clouds = []
        for cx, cy, cz, cr in [
            (-5.4, 8.2, 6.8, 2.2), (-1.8, 9.6, 7.6, 2.6), (2.8, 8.4, 6.9, 2.3),
            (6.0, 10.6, 7.5, 2.1), (-4.2, 14.5, 8.4, 3.0), (3.4, 14.2, 8.1, 2.9),
        ]:
            clouds.append(f"sphere({_fmt(cr)}, segs=12, rings=8) | scale(1.4,1.0,0.55) | move({_fmt(cx)},{_fmt(cy)},{_fmt(cz)})")
        lines.append(f"{prefix}_eclipse_clouds = join({', '.join(clouds)}) | {_mat_std('#1c2436', preset='clay', roughness=0.98)}")

    # Matte concrete asphalt road + crisp white dashed lane markers + crosswalk zebra bars
    lines.append(f"{prefix}_road = box(8.6, 56.0, 0.12, at=(0,16.0,-0.06)) | {_mat_std('#363c46', preset='concrete', roughness=0.94)}")
    dashes = [f"box(0.22, 1.85, 0.014, at=(0,{_fmt(dy)},0.008))" for dy in range(-6, 38, 4)]
    lines.append(f"{prefix}_lane_dash = join({', '.join(dashes)}) | {_mat_std('#f2f4f7', preset='concrete', roughness=0.82)}")
    crosswalk = [f"box(0.52, 1.95, 0.016, at=({_fmt(cx)},-0.35,0.010))" for cx in (-3.2, -2.1, -1.0, 0.1, 1.2, 2.3, 3.4)]
    lines.append(f"{prefix}_crosswalk = join({', '.join(crosswalk)}) | {_mat_std('#f5f7fa', preset='concrete', roughness=0.80)}")

    # Matte concrete sidewalks
    sw_mat = _mat_std("#b8bfc8", preset="concrete", roughness=0.92)
    lines.append(f"{prefix}_sw_l = box(6.8, 56.0, 0.14, at=(-7.7,16.0,0.07)) | bevel(top_rim,0.03,segs=2) | {sw_mat}")
    lines.append(f"{prefix}_sw_r = box(6.8, 56.0, 0.14, at=(7.7,16.0,0.07)) | bevel(top_rim,0.03,segs=2) | {sw_mat}")
    # Far ground plane so no horizon gap ever shows
    lines.append(f"{prefix}_far_ground = box(80.0, 80.0, 0.10, at=(0,24.0,-0.12)) | {_mat_std('#4a5c4e' if not eclipse else '#121826', preset='concrete', roughness=0.96)}")

    # Street-lining pastel buildings
    lit_lvl = 0.85 if eclipse else (0.55 if sunset else 0.15)
    b_left = [
        ("bl0", -7.8, 4.0, 5.2, 6.2, 8.8, "#4db0a6", 3, 2),
        ("bl1", -7.8, 11.4, 5.2, 6.8, 11.2, "#8f83c7", 4, 2),
        ("bl2", -7.8, 19.6, 5.2, 7.6, 9.6, "#e37e70", 3, 3),
        ("bl3", -7.8, 28.0, 5.2, 7.2, 12.6, "#6ec2a0", 5, 2),
    ]
    b_right = [
        ("br0", 7.8, 4.2, 5.2, 6.4, 9.4, "#e6cf84", 3, 2),
        ("br1", 7.8, 12.0, 5.2, 7.0, 10.6, "#78a9de", 4, 2),
        ("br2", 7.8, 20.2, 5.2, 7.4, 8.6, "#e58fa0", 3, 2),
        ("br3", 7.8, 28.6, 5.2, 7.6, 13.0, "#52b2a4", 5, 3),
    ]
    if not storefront_at_back:
        for bn, bx, by, bw, bd, bh, col, fl, ba in b_left:
            _emit_pastel_building(lines, f"{prefix}_{bn}", bx, by, bw, bd, bh, col, lit=lit_lvl, floors=fl, bays=ba, face_axis="+x")
        for bn, bx, by, bw, bd, bh, col, fl, ba in b_right:
            _emit_pastel_building(lines, f"{prefix}_{bn}", bx, by, bw, bd, bh, col, lit=lit_lvl, floors=fl, bays=ba, face_axis="-x")
    else:
        # S22 Dentist Exterior: Bright Bite Dental storefront RIGHT behind the red convertible!
        _emit_pastel_building(lines, f"{prefix}_bb_bldg", 0.0, 5.6, 7.8, 4.6, 7.4, "#238e8b", lit=0.25, floors=2, bays=3, face_axis="-y")
        # Glass door + clinic window frames
        lines.append(
            f"{prefix}_bb_door = box(1.25, 0.14, 2.25, at=(0.0,3.26,1.12)) "
            f"| {_mat_std('#1e3d4f', roughness=0.08, clearcoat=0.9)}"
        )
        lines.append(
            f"{prefix}_bb_door_trim = box(1.42, 0.18, 2.38, at=(0.0,3.30,1.16)) "
            f"| {_mat_std('#f4f5f7', roughness=0.45)}"
        )
        # Iconic red-and-white striped storefront awning!
        lines.append(
            f"{prefix}_bb_awning = box(6.8, 1.35, 0.42, at=(0.0,2.75,2.30)) | rot(-18,0,0,origin=(0,3.30,2.42)) "
            f'| mat("plastic", color="#df3131", color2="#f8f9fb", shader="stripes", scale=4.5, roughness=0.48, wear=0)'
        )
        _emit_sign(
            lines,
            f"{prefix}_bb_main_sign",
            "sign_bright_bite.png",
            3.9,
            1.3,
            (0.0, 3.16, 3.42),
            frame_color="#2a1d1d",
            emissive=True,
            emission=0.35,
        )
        # Flanking side buildings for rich framing
        _emit_pastel_building(lines, f"{prefix}_side_l", -7.4, 6.2, 5.6, 5.4, 9.2, "#8f83c7", lit=0.15, floors=3, bays=2, face_axis="-y")
        _emit_pastel_building(lines, f"{prefix}_side_r", 7.4, 6.2, 5.6, 5.4, 8.8, "#e37e70", lit=0.15, floors=3, bays=2, face_axis="-y")

    # Side storefront awnings & crisp comedic signs (TACO BOUT IT, GYM CLOSED, BRIGHT BITE)
    if show_side_signs and not storefront_at_back:
        # Left awning + Bright Bite Dental sign angled to street
        lines.append(
            f"{prefix}_awn_l = box(1.25, 4.6, 0.34, at=(-4.65,4.0,2.38)) | rot(0,-16,0,origin=(-5.2,4.0,2.50)) "
            f'| mat("plastic", color="#df3131", color2="#f8f9fb", shader="stripes", scale=4.2, roughness=0.48, wear=0)'
        )
        _emit_sign(
            lines, f"{prefix}_sign_bb_st", "sign_bright_bite.png", 3.3, 1.1,
            (-5.10, 4.0, 3.22), yaw=90, frame_color="#291e1e", emissive=eclipse, emission=1.2,
        )
        _emit_sign(
            lines, f"{prefix}_sign_taco", "sign_taco_bout_it.png", 3.2, 0.96,
            (5.10, 4.2, 3.10), yaw=-90, frame_color="#2b2016", emissive=eclipse, emission=1.2,
        )
        _emit_sign(
            lines, f"{prefix}_sign_gym", "sign_gym_closed.png", 3.2, 0.96,
            (-5.10, 11.4, 3.20), yaw=90, frame_color="#1d222a", emissive=eclipse, emission=1.1,
        )

    # Distant skyline silhouette towers
    for ti, (tx, ty, tw, td, th, col) in enumerate([
        (-8.5, 40.0, 5.2, 4.8, 19.0, "#5e7496" if not eclipse else "#162138"),
        (-2.2, 43.0, 4.6, 4.4, 23.0, "#7086a8" if not eclipse else "#1b2844"),
        (3.8, 42.0, 5.0, 4.6, 20.5, "#657d9e" if not eclipse else "#17233b"),
        (9.5, 40.5, 4.8, 4.8, 17.5, "#596f8f" if not eclipse else "#141d30"),
    ]):
        lines.append(
            f"{prefix}_skyline_{ti} = box({_fmt(tw)},{_fmt(td)},{_fmt(th)}, at=({_fmt(tx)},{_fmt(ty)},{_fmt(th*0.5)})) "
            f"| {_mat_std(col, roughness=0.82)}"
        )

    # Streetlamps along both curbs
    lamp_emit = 9.0 if eclipse else (5.5 if sunset else 2.2)
    for li, (lx, ly) in enumerate([(-4.45, 1.8), (4.45, 1.8), (-4.45, 9.8), (4.45, 9.8), (-4.45, 18.0), (4.45, 18.0)]):
        lines.append(
            f"{prefix}_lpole_{li} = cyl(0.065, 3.85, z0=0.14, at=({_fmt(lx)},{_fmt(ly)},0), segs=10) "
            f"| {_mat_std('#252a33', metallic=0.65, roughness=0.38)}"
        )
        lines.append(
            f"{prefix}_lbulb_{li} = sphere(0.18, segs=12, rings=8, at=({_fmt(lx)},{_fmt(ly)},4.06)) "
            f"| {_mat_emissive('#ffefc0', emission=lamp_emit)}"
        )

    # Fluffy cartoon street trees
    if show_treehouse:
        # Giant park tree & red-roofed wooden treehouse perched proudly atop canopy (S05)!
        _emit_street_tree(lines, f"{prefix}_giant_tree", 0.25, 4.6, scale=1.25)
        th_x, th_y, th_z = 0.25, 4.25, 4.55
        lines.append(
            f"{prefix}_th_body = box(2.15, 1.85, 1.42, at=({_fmt(th_x)},{_fmt(th_y)},{_fmt(th_z)})) "
            f"| bevel(all,0.06,segs=2) | {_mat_std('#a46838', preset='wood', roughness=0.55)}"
        )
        lines.append(
            f"{prefix}_th_door = box(0.58, 0.14, 0.86, at=({_fmt(th_x-0.42)},{_fmt(th_y-0.91)},{_fmt(th_z-0.18)})) "
            f"| {_mat_std('#6b3f1e', preset='wood', roughness=0.62)}"
        )
        lines.append(
            f"{prefix}_th_win = box(0.62, 0.14, 0.56, at=({_fmt(th_x+0.42)},{_fmt(th_y-0.91)},{_fmt(th_z+0.08)})) "
            f"| {_mat_emissive('#ffd67a', emission=4.2)}"
        )
        lines.append(
            f"{prefix}_th_roof = box(2.65, 2.35, 0.28, at=({_fmt(th_x)},{_fmt(th_y)},{_fmt(th_z+0.84)})) "
            f"| bevel(all,0.04,segs=2) | {_mat_std('#d43636', roughness=0.42)}"
        )
        lines.append(
            f"{prefix}_th_roof2 = box(1.85, 1.65, 0.34, at=({_fmt(th_x)},{_fmt(th_y)},{_fmt(th_z+1.12)})) "
            f"| bevel(all,0.04,segs=2) | {_mat_std('#c42e2e', roughness=0.42)}"
        )
    else:
        _emit_street_tree(lines, f"{prefix}_tree_l0", -5.2, 7.6, scale=1.05)
        _emit_street_tree(lines, f"{prefix}_tree_r0", 5.2, 8.2, scale=1.10)
        _emit_street_tree(lines, f"{prefix}_tree_l1", -5.4, 23.6, scale=1.20)
        _emit_street_tree(lines, f"{prefix}_tree_r1", 5.4, 24.4, scale=1.15)

    # Overhead wire for S17 pigeon!
    if show_wire_pigeon:
        lines.append(
            f"{prefix}_pwire = cyl(0.018, 9.4, axis=x, at=(0,0.25,1.65), segs=8) "
            f"| {_mat_std('#181c22', roughness=0.55, metallic=0.6)}"
        )

    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 3. Park Gazebo / Treehouse Kitchen (`cozy_gazebo`)
# ---------------------------------------------------------------------------
def emit_park_gazebo(prefix: str = "gazebo") -> str:
    """Emit the cozy warm wood-paneled cat kitchen interior matching ref row 1 col 6."""
    lines = [f"# === SET: Park Gazebo Kitchen ({prefix}) ==="]
    lines.append('world(color="#88c2f2", strength=0.75)')

    wood_wall = f'mat("wood", color="#a86d3b", color2="#8e582c", shader="wood", plank=0.22, roughness=0.56, wear=0)'
    wood_floor = f'mat("wood", color="#9c6436", color2="#7c4b25", shader="wood", plank=0.20, roughness=0.44, clearcoat=0.14, wear=0)'

    # Shell
    lines.append(f"{prefix}_floor = box(6.2, 5.8, 0.10, at=(0,-0.2,-0.05)) | {wood_floor}")
    lines.append(f"{prefix}_wall_back = box(6.2, 0.16, 3.15, at=(0,1.72,1.575)) | {wood_wall}")
    lines.append(f"{prefix}_wall_l = box(0.16, 5.8, 3.15, at=(-2.65,-0.2,1.575)) | {wood_wall}")
    lines.append(f"{prefix}_wall_r = box(0.16, 5.8, 3.15, at=(2.65,-0.2,1.575)) | {wood_wall}")
    lines.append(f"{prefix}_wall_front = box(6.2, 0.16, 3.15, at=(0,-3.9,1.575)) | {wood_wall}")
    lines.append(f"{prefix}_ceiling = box(6.2, 5.8, 0.14, at=(0,-0.2,3.12)) | {_mat_std('#6b4223', preset='wood', roughness=0.65)}")

    # Ceiling beams
    beams = [f"box(5.6, 0.18, 0.18, at=(0,{_fmt(by)},2.96))" for by in (-0.8, 0.4, 1.35)]
    lines.append(f"{prefix}_beams = join({', '.join(beams)}) | {_mat_std('#4f2e17', preset='wood', roughness=0.68)}")

    # White fridge on left-back
    lines.append(
        f"{prefix}_fridge = box(0.86, 0.72, 1.88, z0=0.0, at=(-1.42,1.18,0)) | bevel(all,0.045,segs=3) "
        f"| {_mat_std('#eef1f4', roughness=0.28, clearcoat=0.42)}"
    )
    lines.append(
        f"{prefix}_fridge_seam = box(0.84, 0.025, 0.025, at=(-1.42,0.815,1.22)) "
        f"| {_mat_std('#c4cad0', roughness=0.45)}"
    )
    lines.append(
        f"{prefix}_fridge_handles = join("
        f"cyl(0.018, 0.34, at=(-1.12,0.78,1.46), segs=10), "
        f"cyl(0.018, 0.46, at=(-1.12,0.78,0.86), segs=10)"
        f") | {_mat_std('#cfd6de', preset='chrome', metallic=0.88, roughness=0.18)}"
    )

    # Kitchen counter / stove / cabinets on right-back
    lines.append(
        f"{prefix}_cabinet = box(2.10, 0.68, 0.82, z0=0.0, at=(0.55,1.26,0)) | bevel(all,0.02,segs=2) "
        f"| {_mat_std('#f0ece2', roughness=0.42)}"
    )
    lines.append(
        f"{prefix}_counter = box(2.18, 0.74, 0.06, z0=0.82, at=(0.55,1.25,0)) | bevel(all,0.015,segs=2) "
        f"| {_mat_std('#c99562', preset='wood', roughness=0.38)}"
    )

    # Window with sunny sky pane + red-and-white striped curtains above counter
    lines.append(
        f"{prefix}_win_glass = box(1.18, 0.04, 0.88, at=(0.68,1.64,1.68)) "
        f"| {_mat_emissive('#9cd2ff', emission=1.8)}"
    )
    lines.append(
        f"{prefix}_win_frame = join("
        f"box(1.30, 0.09, 0.08, at=(0.68,1.61,2.14)), "
        f"box(1.30, 0.09, 0.08, at=(0.68,1.61,1.22)), "
        f"box(0.08, 0.09, 0.96, at=(0.06,1.61,1.68)), "
        f"box(0.08, 0.09, 0.96, at=(1.30,1.61,1.68))"
        f") | {_mat_std('#f4f2ec', roughness=0.45)}"
    )
    curtain_mat = 'mat("fabric", color="#d93838", color2="#f8f6f2", shader="stripes", scale=7.0, roughness=0.82, wear=0)'
    lines.append(
        f"{prefix}_curtain_l = box(0.28, 0.09, 1.02, at=(0.12,1.56,1.66)) | bevel(all,0.02,segs=2) | {curtain_mat}"
    )
    lines.append(
        f"{prefix}_curtain_r = box(0.28, 0.09, 1.02, at=(1.24,1.56,1.66)) | bevel(all,0.02,segs=2) | {curtain_mat}"
    )

    # Hanging warm pendant lamp
    lines.append(
        f"{prefix}_lamp_cord = cyl(0.014, 0.82, at=(-0.22,0.32,2.68), segs=8) "
        f"| {_mat_std('#1e1f24', roughness=0.65)}"
    )
    lines.append(
        f"{prefix}_lamp_shade = cone(0.28, 0.09, 0.22, at=(-0.22,0.32,2.24), segs=20) "
        f"| {_mat_std('#e8d9bd', roughness=0.45)}"
    )
    lines.append(
        f"{prefix}_lamp_bulb = sphere(0.085, segs=12, rings=8, at=(-0.22,0.32,2.14)) "
        f"| {_mat_emissive('#ffdfa0', emission=7.5)}"
    )

    # Framed LIVE LAUGH CRUMB poster & WIPE PAWS green doormat
    _emit_sign(
        lines, f"{prefix}_poster_ll", "poster_live_laugh.png",
        0.54, 0.72, (-0.38, 1.61, 1.68), frame_color="#2a201b", roughness=0.35,
    )
    _emit_floor_mat(
        lines, f"{prefix}_mat_wp", "mat_wipe_paws.png",
        1.08, 0.54, (0.58, -0.35, 0.012), trim_color="#2b4f2b",
    )

    # Warm cozy interior lighting
    lines.append('light("area", at=(-0.2,-0.5,2.72), look=(-0.15,0.45,0.85), color="#ffe0a8", power=1180, size=(2.0,1.8))')
    lines.append('light("area", at=(0.5,-2.4,1.85), look=(-0.2,0.45,0.92), color="#ffebd0", power=540, size=(1.6,1.4))')
    lines.append('light("point", at=(-0.22,0.32,2.05), color="#ffd282", power=240)')
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 4. Skyscraper Flying World (`sky_high_day`)
# ---------------------------------------------------------------------------
def emit_skyscraper_fly(
    prefix: str = "sky",
    *,
    scroll_expr: Num = 0,
    rooftop: bool = False,
    dutch_roll: float = 0.0,
) -> str:
    """Emit rushing pastel skyscraper grid facade, clouds, and optional rooftop edge."""
    lines = [f"# === SET: Skyscraper Fly ({prefix}) rooftop={rooftop} ==="]
    lines.append('world(top="#2578e0", horizon="#9dd6ff", bottom="#d4ecff", strength=1.35)')
    lines.append('light("sun", dir=(0.55,0.45,-0.65), color="#fff4de", power=4.6)')
    lines.append('light("area", at=(-2.5,-4.2,2.8), look=(0,0,0.4), color="#d8ecff", power=680, size=(4.0,3.5))')

    # Towering rushing pastel skyscraper wall behind characters (`y=2.8`)
    scroll_s = _fmt(scroll_expr)
    if rooftop:
        # Static building dropping away visually as camera/characters descend
        bldg_z = -7.2
        lines.append(
            f"{prefix}_tower = box(11.0, 2.2, 18.0, at=(0,3.0,{_fmt(bldg_z)})) "
            f'| mat("windows", scale=0.46, bay=0.95, lit=0.18, color="#e8dec8", color2="#588ec2", roughness=0.22, wear=0)'
        )
        # Concrete rooftop parapet ledge at z=1.8
        lines.append(
            f"{prefix}_roof_edge = box(11.4, 2.6, 0.36, at=(0,3.0,1.76)) | bevel(top_rim,0.05,segs=2) "
            f"| {_mat_std('#b8bec7', preset='concrete', roughness=0.86)}"
        )
        # Red-and-white water tower on left roof
        lines.append(
            f"{prefix}_wt_legs = join("
            f"cyl(0.06, 1.4, at=(-2.3,2.8,2.6), segs=8), "
            f"cyl(0.06, 1.4, at=(-1.5,2.8,2.6), segs=8), "
            f"cyl(0.06, 1.4, at=(-1.9,3.4,2.6), segs=8)"
            f") | {_mat_std('#3e434d', metallic=0.65, roughness=0.45)}"
        )
        lines.append(
            f"{prefix}_wt_tank = cyl(0.68, 1.25, z0=3.15, at=(-1.9,3.0,0), segs=18) "
            f"| {_mat_std('#9c6840', preset='wood', roughness=0.65)}"
        )
        lines.append(
            f"{prefix}_wt_cone = cone(0.76, 0.06, 0.62, z0=4.38, at=(-1.9,3.0,0), segs=18) "
            f"| {_mat_std('#cf3636', roughness=0.48)}"
        )
        # Iconic VERY TALL BUILDING billboard raised cleanly above leaping characters!
        lines.append(
            f"{prefix}_bb_poles = join("
            f"cyl(0.06, 2.4, z0=1.85, at=(-0.48,2.7,0), segs=8), "
            f"cyl(0.06, 2.4, z0=1.85, at=(0.78,2.7,0), segs=8)"
            f") | {_mat_std('#3a404a', metallic=0.7, roughness=0.4)}"
        )
        _emit_sign(
            lines, f"{prefix}_sign_vtall", "sign_very_tall.png",
            2.30, 1.15, (0.15, 2.58, 3.68), frame_color="#2a2d36", roughness=0.38,
        )
    else:
        # Rushing diagonal/vertical grid skyscraper facade (matches ref row 2 col 3!)
        roll_s = f" | rot(0,{_fmt(dutch_roll)},0)" if dutch_roll else ""
        lines.append(
            f"{prefix}_grid_wall = box(24.0, 1.6, 56.0, at=(0,3.8,0)) "
            f"| move(0,0,{scroll_s}){roll_s} "
            f'| mat("windows", scale=0.62, bay=1.0, lit=0.22, color="#d8c3a5", color2="#4c88c4", roughness=0.24, wear=0)'
        )
        # Chunky recessed facade divider ribs for unmistakable comic depth
        ribs_z = [f"box(24.2, 0.24, 0.22, at=(0,2.92,{_fmt(rz)}))" for rz in range(-18, 22, 3)]
        lines.append(
            f"{prefix}_ribs_h = join({', '.join(ribs_z)}) | move(0,0,{scroll_s}){roll_s} "
            f"| {_mat_std('#d4b898', roughness=0.62)}"
        )
        ribs_x = [f"box(0.24, 0.24, 48.0, at=({_fmt(rx)},2.92,0))" for rx in range(-9, 12, 3)]
        lines.append(
            f"{prefix}_ribs_v = join({', '.join(ribs_x)}) | move(0,0,{scroll_s}){roll_s} "
            f"| {_mat_std('#c9ad8d', roughness=0.62)}"
        )

    # Fluffy white 3D cartoon cloud puffs around periphery
    cloud_locs = [
        (-3.6, 2.2, 2.6, 0.85), (3.8, 1.8, -1.2, 0.95),
        (-4.8, 5.2, -1.8, 1.25), (4.6, 5.5, 2.8, 1.20),
        (-2.2, 6.2, 4.8, 1.10), (2.4, 6.0, -3.5, 1.05),
    ]
    for ci, (cx, cy, cz, cr) in enumerate(cloud_locs):
        lines.append(
            f"{prefix}_cloud_{ci} = join("
            f"sphere({_fmt(cr)}, segs=12, rings=8, at=({_fmt(cx)},{_fmt(cy)},{_fmt(cz)})), "
            f"sphere({_fmt(cr*0.72)}, segs=10, rings=8, at=({_fmt(cx+cr*0.65)},{_fmt(cy)},{_fmt(cz-cr*0.18)})), "
            f"sphere({_fmt(cr*0.68)}, segs=10, rings=8, at=({_fmt(cx-cr*0.62)},{_fmt(cy)},{_fmt(cz-cr*0.16)}))"
            f") | {_mat_std('#f7f9fc', roughness=0.90)}"
        )
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 5. Cozy Neon Animator Studio (`neon_studio`)
# ---------------------------------------------------------------------------
def emit_animator_studio(prefix: str = "studio") -> str:
    """Emit the 20th-floor meta studio with giant vertical Bob monitor & LED strips."""
    lines = [f"# === SET: Animator Studio ({prefix}) ==="]
    lines.append('world(color="#1a1f36", strength=0.45)')

    # Cozy dark indigo walls + warm wood floor
    lines.append(f"{prefix}_floor = box(6.8, 6.4, 0.10, at=(0,-0.4,-0.05)) | {_mat_std('#734828', preset='wood', roughness=0.46)}")
    wall_mat = _mat_std("#272e45", roughness=0.72)
    lines.append(f"{prefix}_wall_back = box(6.8, 0.16, 3.35, at=(0,1.95,1.675)) | {wall_mat}")
    lines.append(f"{prefix}_wall_l = box(0.16, 6.4, 3.35, at=(-2.95,-0.4,1.675)) | {wall_mat}")
    lines.append(f"{prefix}_wall_r = box(0.16, 6.4, 3.35, at=(2.95,-0.4,1.675)) | {wall_mat}")
    lines.append(f"{prefix}_wall_front = box(6.8, 0.16, 3.35, at=(0,-4.4,1.675)) | {wall_mat}")
    lines.append(f"{prefix}_ceiling = box(6.8, 6.4, 0.14, at=(0,-0.4,3.30)) | {_mat_std('#1e2236', roughness=0.80)}")

    # Bright window view on left-back looking out at sky blue!
    lines.append(
        f"{prefix}_win_sky = box(1.25, 0.05, 1.38, at=(-1.92,1.86,1.62)) "
        f"| {_mat_emissive('#7dbef5', emission=1.75)}"
    )
    lines.append(
        f"{prefix}_win_frame = join("
        f"box(1.38, 0.10, 0.08, at=(-1.92,1.83,2.32)), "
        f"box(1.38, 0.10, 0.08, at=(-1.92,1.83,0.92)), "
        f"box(0.08, 0.10, 1.46, at=(-2.58,1.83,1.62)), "
        f"box(0.08, 0.10, 1.46, at=(-1.26,1.83,1.62))"
        f") | {_mat_std('#3a4258', roughness=0.45)}"
    )

    # Warm wood desk
    lines.append(
        f"{prefix}_desk_top = box(1.92, 0.80, 0.06, z0=0.71, at=(-0.38,0.46,0)) | bevel(all,0.015,segs=2) "
        f"| {_mat_std('#ad7040', preset='wood', roughness=0.38)}"
    )
    legs = [
        f"box(0.06, 0.06, 0.71, z0=0.0, at=({_fmt(-0.38+dx)},{_fmt(0.46+dy)},0))"
        for dx in (-0.86, 0.86)
        for dy in (-0.32, 0.32)
    ]
    lines.append(f"{prefix}_desk_legs = join({', '.join(legs)}) | {_mat_std('#20242e', metallic=0.6, roughness=0.38)}")

    # Glowing cyan + purple LED strips along desk rear edge
    lines.append(
        f"{prefix}_led_cyan = box(0.95, 0.04, 0.035, at=(-0.82,0.86,0.75)) "
        f"| {_mat_emissive('#34f0ff', emission=6.5)}"
    )
    lines.append(
        f"{prefix}_led_purple = box(0.95, 0.04, 0.035, at=(0.08,0.86,0.75)) "
        f"| {_mat_emissive('#ba4fff', emission=6.5)}"
    )

    # HUGE vertical monitor displaying screen_bob_editor.png (9:16, emissive!)
    lines.append(
        f"{prefix}_mon_stand = join("
        f"box(0.28, 0.24, 0.03, z0=0.77, at=(-0.36,0.68,0)), "
        f"cyl(0.032, 0.38, z0=0.79, at=(-0.36,0.68,0), segs=12)"
        f") | {_mat_std('#1e212b', metallic=0.5, roughness=0.32)}"
    )
    _emit_sign(
        lines,
        f"{prefix}_monitor",
        "screen_bob_editor.png",
        0.74,
        1.315,
        (-0.36, 0.62, 1.54),
        yaw=-12,
        frame_color="#171922",
        backing_depth=0.055,
        frame_pad=0.045,
        emissive=True,
        emission=0.85,
        roughness=0.22,
    )

    # Back wall studio posters
    _emit_sign(
        lines, f"{prefix}_poster_sleep", "poster_sleep_render.png",
        0.58, 0.77, (0.64, 1.84, 1.70), frame_color="#1a1d28", roughness=0.38,
    )
    _emit_sign(
        lines, f"{prefix}_poster_dnd", "poster_dnd_3pct.png",
        0.56, 0.75, (-0.82, 1.84, 1.98), frame_color="#1a1d28", roughness=0.35,
    )

    # Tiny potted desk plant
    lines.append(
        f"{prefix}_plant_pot = cyl(0.075, 0.11, z0=0.77, at=(-1.12,0.34,0), segs=12) "
        f"| {_mat_std('#d97a54', preset='clay', roughness=0.72)}"
    )
    lines.append(
        f"{prefix}_plant_top = join("
        f"sphere(0.09, segs=10, rings=8, at=(-1.12,0.34,0.92)), "
        f"sphere(0.06, segs=10, rings=8, at=(-1.05,0.30,0.98))"
        f") | {_mat_std('#4ea854', preset='leaf', roughness=0.68)}"
    )

    # Moody neon studio lighting
    lines.append('light("area", at=(0.65,-1.8,2.2), look=(0.15,0.3,1.05), color="#ffd9ad", power=860, size=(1.6,1.6))')
    lines.append('light("area", at=(-1.4,-1.2,1.65), look=(0.0,0.35,1.05), color="#48e8ff", power=580, size=(1.2,1.4))')
    lines.append('light("area", at=(1.5,0.8,2.45), look=(0.0,0.3,1.05), color="#bc58ff", power=680, size=(1.5,1.2))')
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 6. Deep Space Flight (`space_flight`) & Neon Villain Space Lair (`space_lair`)
# ---------------------------------------------------------------------------
def _emit_starfield(lines: list[str], prefix: str, count: int = 44, y_min: float = 7.5, y_max: float = 16.0) -> None:
    stars_w = []
    stars_c = []
    for i in range(count):
        # Deterministic golden-ratio spiral distribution
        t = (i + 0.5) / count
        ang = i * 2.3999632
        sx = math.cos(ang) * (1.8 + 7.2 * math.sqrt(t))
        sz = math.sin(ang) * (1.2 + 5.8 * math.sqrt(t)) + 1.2
        sy = y_min + ((i * 37) % 100) / 100.0 * (y_max - y_min)
        sr = 0.032 if i % 4 else 0.058
        s = f"sphere({_fmt(sr)}, segs=6, rings=5, at=({_fmt(sx)},{_fmt(sy)},{_fmt(sz)}))"
        if i % 3 == 0:
            stars_c.append(s)
        else:
            stars_w.append(s)
    lines.append(f"{prefix}_stars_w = join({', '.join(stars_w)}) | {_mat_emissive('#ffffff', emission=6.5)}")
    lines.append(f"{prefix}_stars_c = join({', '.join(stars_c)}) | {_mat_emissive('#8eefff', emission=7.0)}")


def emit_space_flight(
    prefix: str = "spflight",
    *,
    earth_pos: Vec3 = (-1.6, 8.8, -2.5),
    earth_radius: float = 3.1,
) -> str:
    """Emit deep space backdrop, UV Earth below, starfield, and EXIT (TO SPACE) airlock."""
    lines = [f"# === SET: Deep Space Flight ({prefix}) ==="]
    lines.append('world(top="#040614", horizon="#120b2e", bottom="#04040e", strength=0.90)')
    _emit_starfield(lines, prefix, count=48, y_min=7.2, y_max=15.0)

    lines.append(
        emit_earth_with_braces(
            prefix=f"{prefix}_earth",
            pos=earth_pos,
            yaw="12*t",
            radius=earth_radius,
            show_braces=False,
            earth_texture=tex("earth_map.png"),
            unit_sphere_obj=UNIT_SPHERE,
        )
    )

    # Neon airlock portal ahead with EXIT (TO SPACE) sign
    lines.append(
        f"{prefix}_airlock_ring = torus(1.85, 0.11, segs=36, rings=10) | rot(90,0,0) | move(0,4.6,1.15) "
        f"| {_mat_emissive('#ff2e7a', emission=7.5)}"
    )
    _emit_sign(
        lines, f"{prefix}_sign_exit", "sign_exit_space.png",
        1.75, 0.875, (0.0, 4.42, 3.18),
        frame_color="#220d16", emissive=True, emission=2.2,
    )

    lines.append('light("area", at=(-2.5,-2.8,2.2), look=(0,0.2,0.5), color="#7ef2ff", power=1100, size=(2.6,2.6))')
    lines.append('light("area", at=(2.8,-2.0,1.6), look=(0,0.2,0.5), color="#ff55aa", power=520, size=(2.4,2.4))')
    lines.append('light("area", at=(0.2,-3.2,0.9), look=(0,0.2,0.6), color="#fff2e2", power=680, size=(1.8,1.8))')
    return "\n".join(lines) + "\n"


def emit_villain_throne(
    prefix: str = "throne",
    pos: Vec3 = (0, 0.95, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
) -> str:
    """Emit the purple villain dental throne on a glowing rotating pedestal."""
    lines = [f"# --- Villain Throne ({prefix}) ---"]
    xf = f" | scale({_fmt(scale)}) | rot(0,0,{_fmt(yaw)}) | move({_fmt(pos[0])},{_fmt(pos[1])},{_fmt(pos[2])})"
    pedestal = "cyl(0.68, 0.16, z0=0.0, segs=28) | bevel(top_rim,0.03,segs=2)"
    lines.append(f"{prefix}_ped = {pedestal}{xf} | {_mat_std('#252042', metallic=0.55, roughness=0.28)}")
    ring = "torus(0.66, 0.032, segs=28, rings=8) | move(0,0,0.16)"
    lines.append(f"{prefix}_pring = {ring}{xf} | {_mat_emissive('#c44bff', emission=6.5)}")

    seat = "box(0.84, 0.72, 0.18, at=(0,-0.04,0.34)) | bevel(all,0.055,segs=3)"
    back = "box(0.92, 0.18, 1.24, at=(0,0.26,0.98)) | bevel(all,0.065,segs=3)"
    arms = (
        "join("
        "box(0.16, 0.62, 0.14, at=(0.44,-0.02,0.58)) | bevel(all,0.04,segs=2), "
        "box(0.16, 0.62, 0.14, at=(-0.44,-0.02,0.58)) | bevel(all,0.04,segs=2)"
        ")"
    )
    lines.append(f"{prefix}_body = join({seat},{back},{arms}){xf} | {_mat_std('#4a2f7d', roughness=0.36, clearcoat=0.35)}")
    trim = "box(0.46, 0.08, 0.20, at=(0,0.22,1.52)) | bevel(all,0.03,segs=2)"
    lines.append(f"{prefix}_crest = {trim}{xf} | {_mat_std('#e0b844', preset='gold', metallic=0.92, roughness=0.22)}")
    return "\n".join(lines) + "\n"


def emit_space_lair(
    prefix: str = "lair",
    *,
    show_braces: bool = False,
    earth_yaw: Num = "10*t",
) -> str:
    """Emit the deep-indigo neon villain space lair framing Earth inside a magenta portal."""
    lines = [f"# === SET: Space Lair ({prefix}) braces={show_braces} ==="]
    lines.append('world(top="#070618", horizon="#180b32", bottom="#05040f", strength=0.80)')
    _emit_starfield(lines, prefix, count=42, y_min=8.2, y_max=15.0)

    # Glossy deep-indigo reflective floor + dark indigo walls framing portal window
    lines.append(
        f"{prefix}_floor = box(10.8, 12.0, 0.12, at=(0,0.0,-0.06)) "
        f"| {_mat_std('#121329', roughness=0.14, clearcoat=0.88, metallic=0.18)}"
    )
    # Bulkhead back wall built with left/right/top/bottom pieces leaving huge open portal hole!
    bulk_mat = _mat_std("#181634", roughness=0.48, metallic=0.22)
    lines.append(f"{prefix}_bw_l = box(3.4, 0.35, 6.2, at=(-3.45,3.85,2.8)) | {bulk_mat}")
    lines.append(f"{prefix}_bw_r = box(3.4, 0.35, 6.2, at=(3.45,3.85,2.8)) | {bulk_mat}")
    lines.append(f"{prefix}_bw_t = box(10.4, 0.35, 2.2, at=(0,3.85,4.15)) | {bulk_mat}")
    lines.append(f"{prefix}_bw_b = box(10.4, 0.35, 0.65, at=(0,3.85,0.18)) | {bulk_mat}")
    lines.append(f"{prefix}_wall_l = box(0.24, 12.0, 5.8, at=(-4.8,0.0,2.8)) | {bulk_mat}")
    lines.append(f"{prefix}_wall_r = box(0.24, 12.0, 5.8, at=(4.8,0.0,2.8)) | {bulk_mat}")
    lines.append(f"{prefix}_ceiling = box(10.8, 12.0, 0.20, at=(0,0.0,4.65)) | {_mat_std('#0f0e22', roughness=0.58)}")

    # HUGE glowing circular crimson/magenta neon portal ring framing Earth
    lines.append(
        f"{prefix}_portal_outer = torus(1.88, 0.13, segs=44, rings=10) | rot(90,0,0) | move(0,3.62,1.52) "
        f"| {_mat_emissive('#ff2a78', emission=7.8)}"
    )
    lines.append(
        f"{prefix}_portal_inner = torus(1.68, 0.048, segs=44, rings=8) | rot(90,0,0) | move(0,3.58,1.52) "
        f"| {_mat_emissive('#ff90cf', emission=9.5)}"
    )

    # Vibrant Earth globe right inside the portal ring (raised so equatorial braces shine above trio in S20!)
    lines.append(
        emit_earth_with_braces(
            prefix=f"{prefix}_earth",
            pos=(0.0, 7.6, 1.92),
            yaw=earth_yaw,
            radius=2.45,
            show_braces=show_braces,
            earth_texture=tex("earth_map.png"),
            unit_sphere_obj=UNIT_SPHERE,
        )
    )

    # Glowing horizontal cyan/violet neon ceiling bars!
    for bi, (by, bz, col) in enumerate([
        (-1.6, 3.62, "#8f5bff"),
        (0.35, 3.85, "#3ef0ff"),
        (2.35, 3.72, "#a84fff"),
    ]):
        lines.append(
            f"{prefix}_cbar_{bi} = box(8.6, 0.10, 0.08, at=(0,{_fmt(by)},{_fmt(bz)})) "
            f"| {_mat_emissive(col, emission=7.5)}"
        )

    # Two glowing red/white striped neon dentist-poles flanking the portal!
    for pi, px in enumerate((-2.35, 2.35)):
        lines.append(
            f"{prefix}_dpole_{pi} = cyl(0.145, 2.55, z0=0.28, at=({_fmt(px)},3.35,0), segs=20) "
            f'| mat("neon", color="#ff3344", color2="#f7f9fc", emissive="#ff5266", emission=3.8, shader="stripes", scale=10, roughness=0.14, wear=0)'
        )
        lines.append(
            f"{prefix}_dcaps_{pi} = join("
            f"cyl(0.19, 0.14, z0=0.16, at=({_fmt(px)},3.35,0), segs=16), "
            f"cyl(0.19, 0.14, z0=2.82, at=({_fmt(px)},3.35,0), segs=16)"
            f") | {_mat_std('#d4dce6', preset='chrome', metallic=0.90, roughness=0.16)}"
        )

    # Neon motto above portal + EXIT (TO SPACE) sign on side bulkhead
    _emit_sign(
        lines, f"{prefix}_sign_motto", "sign_space_motto.png",
        2.95, 0.7375, (0.0, 3.48, 3.45),
        frame_color="#2a0d26", emissive=True, emission=1.45,
    )
    _emit_sign(
        lines, f"{prefix}_sign_exit", "sign_exit_space.png",
        1.25, 0.625, (-3.45, 3.48, 2.95),
        frame_color="#260c14", emissive=True, emission=2.0,
    )

    # Dramatic sci-fi neon lighting
    lines.append('light("area", at=(0,3.1,2.2), look=(0,0.4,1.0), color="#ff2f88", power=2300, size=(3.0,2.2))')
    lines.append('light("area", at=(-2.6,-2.4,2.8), look=(0,0.6,1.1), color="#68eeff", power=1050, size=(2.6,2.2))')
    lines.append('light("area", at=(2.6,-2.4,2.6), look=(0,0.6,1.1), color="#aa58ff", power=1020, size=(2.4,2.0))')
    lines.append('light("area", at=(0.0,-3.4,1.65), look=(0,0.5,1.08), color="#ffe8d4", power=480, size=(2.0,1.5))')
    return "\n".join(lines) + "\n"
