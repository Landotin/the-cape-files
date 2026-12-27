"""Procedural Bob v1.3.1 chibi-vinyl character library for `geeked-dentist`.

Conventions:
- Bob uses Z-up, metres, degrees.
- Characters are modelled facing `-Y` (front camera at negative Y looking +Y).
- Ground contact at `z = pos[2]` when standing (`seated=False`, `flying=False`).
- Every emitted non-underscored variable is prefixed with `prefix` (`f"{prefix}_..."`).
- Numeric pose/transform params accept Python `int`/`float` OR Bob expression
  strings (e.g. `"15*sin(t*3)"`, `"keys(t,[(0,0),(1,45)])"`).
"""

from __future__ import annotations

import math
from typing import Sequence, Tuple, Union

Num = Union[int, float, str]
Vec3 = Tuple[Num, Num, Num]

# ---------------------------------------------------------------------------
# Expression presets (angles in degrees, right-hand rule around Bob axes)
#   upper_lid: negative = lifts UP (opens); positive = drops DOWN (closes)
#   lower_lid: positive = drops DOWN (opens); negative = lifts UP (closes)
#   lid_tilt:  +Y roll applied symmetrically (L gets +tilt, R gets -tilt)
#   brow_tilt: +Y roll (+ tilts outer edge UP -> sad; - tilts inner DOWN -> angry)
# ---------------------------------------------------------------------------
EXPRESSION_PRESETS = {
    "geeked": {
        "upper_lid": -2,
        "lower_lid": 36,
        "lid_tilt": 0,
        "brow_dz": -0.006,
        "brow_tilt": 5,
        "pupil_scale": 1.08,
        "mouth": "smirk",
    },
    "wide": {
        "upper_lid": -52,
        "lower_lid": 50,
        "lid_tilt": 0,
        "brow_dz": 0.022,
        "brow_tilt": 4,
        "pupil_scale": 1.25,
        "mouth": "grin",
    },
    "happy": {
        "upper_lid": -40,
        "lower_lid": 28,
        "lid_tilt": 0,
        "brow_dz": 0.015,
        "brow_tilt": 5,
        "pupil_scale": 1.02,
        "mouth": "d_happy",
    },
    "shocked": {
        "upper_lid": -56,
        "lower_lid": 52,
        "lid_tilt": 0,
        "brow_dz": 0.032,
        "brow_tilt": 8,
        "pupil_scale": 0.78,
        "mouth": "o_shock",
    },
    "angry": {
        "upper_lid": -14,
        "lower_lid": 34,
        "lid_tilt": -14,
        "brow_dz": -0.020,
        "brow_tilt": -22,
        "pupil_scale": 0.90,
        "mouth": "frown_tight",
    },
    "sad": {
        "upper_lid": -18,
        "lower_lid": 38,
        "lid_tilt": 12,
        "brow_dz": 0.004,
        "brow_tilt": 20,
        "pupil_scale": 1.05,
        "mouth": "frown",
    },
    "crying": {
        "upper_lid": 38,
        "lower_lid": -38,
        "lid_tilt": 0,
        "brow_dz": -0.004,
        "brow_tilt": 22,
        "pupil_scale": 1.0,
        "mouth": "wail",
        "tears": True,
    },
    "chipmunk": {
        "upper_lid": -44,
        "lower_lid": 38,
        "lid_tilt": 0,
        "brow_dz": 0.018,
        "brow_tilt": 14,
        "pupil_scale": 0.88,
        "mouth": "chipmunk",
        "cheeks": True,
    },
    "sleepy": {
        "upper_lid": 6,
        "lower_lid": 30,
        "lid_tilt": 0,
        "brow_dz": -0.010,
        "brow_tilt": -6,
        "pupil_scale": 0.95,
        "mouth": "flat",
    },
    "neutral": {
        "upper_lid": -38,
        "lower_lid": 40,
        "lid_tilt": 0,
        "brow_dz": 0.002,
        "brow_tilt": 0,
        "pupil_scale": 1.0,
        "mouth": "smile_small",
    },
}


# ---------------------------------------------------------------------------
# Low-level formatting & transform helpers
# ---------------------------------------------------------------------------
def _fmt(v: Num) -> str:
    if isinstance(v, str):
        return v.strip()
    fv = float(v)
    if abs(fv) < 1e-6:
        return "0"
    return f"{fv:.4f}".rstrip("0").rstrip(".")


def _p3(x: Num, y: Num, z: Num) -> str:
    return f"({_fmt(x)},{_fmt(y)},{_fmt(z)})"


def _is_zero(v: Num) -> bool:
    if isinstance(v, str):
        return v.strip() in ("0", "0.0")
    return abs(float(v)) < 1e-6


def _neg(v: Num) -> Num:
    if isinstance(v, str):
        return f"-({v})"
    return -float(v)


def _add(a: Num, b: Num) -> Num:
    if _is_zero(a):
        return b
    if _is_zero(b):
        return a
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return float(a) + float(b)
    return f"({_fmt(a)})+({_fmt(b)})"


def _mat_vinyl(color: str, roughness: float = 0.56, subsurface: float = 0.0, clearcoat: float = 0.0, sheen: float = 0.0, metallic: float = 0.0) -> str:
    parts = [f'color="{color}"', f"roughness={_fmt(roughness)}", "wear=0"]
    if subsurface > 0:
        parts.append(f"subsurface={_fmt(subsurface)}")
    if clearcoat > 0:
        parts.append(f"clearcoat={_fmt(clearcoat)}")
    if sheen > 0:
        parts.append(f"sheen={_fmt(sheen)}")
    if metallic > 0:
        parts.append(f"metallic={_fmt(metallic)}")
    return f'mat("plastic", {", ".join(parts)})'


def _mat_skin(color: str, roughness: float = 0.48, subsurface: float = 0.18) -> str:
    return f'mat("skin", color="{color}", roughness={_fmt(roughness)}, subsurface={_fmt(subsurface)}, wear=0)'


def _mat_emissive(color: str, emission: float = 5.0) -> str:
    return f'mat("neon", color="{color}", emissive="{color}", emission={_fmt(emission)}, wear=0)'


def _mat_chrome(color: str = "#dfe4ea", roughness: float = 0.13, metallic: float = 0.96) -> str:
    return f'mat("chrome", color="{color}", metallic={_fmt(metallic)}, roughness={_fmt(roughness)}, wear=0)'


def _mat_glass_tint(color: str = "#d8eeff", alpha: float = 0.18, roughness: float = 0.04) -> str:
    return f'mat("glass", color="{color}", alpha={_fmt(alpha)}, roughness={_fmt(roughness)}, wear=0)'


def _world_chain(
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    head_rot: Vec3 = (0, 0, 0),
    is_head: bool = False,
    head_pivot: Vec3 = (0, 0, 0.68),
    tilt_pivot: Vec3 = (0, 0, 0.0),
) -> str:
    ops = []
    if is_head and (not _is_zero(head_rot[0]) or not _is_zero(head_rot[1]) or not _is_zero(head_rot[2])):
        ops.append(f"rot({_fmt(head_rot[0])},{_fmt(head_rot[1])},{_fmt(head_rot[2])},origin={_p3(*head_pivot)})")
    if not _is_zero(pitch) or not _is_zero(roll):
        if not all(_is_zero(c) for c in tilt_pivot):
            ops.append(f"rot({_fmt(pitch)},{_fmt(roll)},0,origin={_p3(*tilt_pivot)})")
        else:
            ops.append(f"rot({_fmt(pitch)},{_fmt(roll)},0)")
    if not _is_zero(yaw):
        ops.append(f"rot(0,0,{_fmt(yaw)})")
    if not (isinstance(scale, (int, float)) and abs(float(scale) - 1.0) < 1e-6):
        ops.append(f"scale({_fmt(scale)})")
    if not all(_is_zero(c) for c in pos):
        ops.append(f"move({_fmt(pos[0])},{_fmt(pos[1])},{_fmt(pos[2])})")
    return " | ".join(ops)


def _emit_part(lines: list[str], name: str, geom: str, mat: str, xform: str, smooth_deg: int | None = 50) -> None:
    chain = [geom]
    if xform:
        chain.append(xform)
    if smooth_deg is not None:
        chain.append(f"smooth({smooth_deg})")
    chain.append(mat)
    lines.append(f"{name} = " + " | ".join(chain))


# ---------------------------------------------------------------------------
# Face, eyes, eyelids, mouth, tears, cotton-roll cheeks
# ---------------------------------------------------------------------------
def _emit_face(
    lines: list[str],
    prefix: str,
    expr: str,
    head_center: Tuple[float, float, float],
    head_radii: Tuple[float, float, float],
    skin_color: str,
    brow_color: str,
    head_xform: str,
    *,
    eye_dx: float = 0.104,
    eye_y: float = -0.228,
    eye_z_off: float = 0.012,
    eye_r: float = 0.086,
    iris_color: str = "#22140d",
    eye_look: Tuple[Num, Num] = (0, 0),
    nose_color: str | None = None,
    nose_r: float = 0.032,
    brow_thick: float = 0.018,
    blinding_teeth: bool = False,
    mustache_color: str | None = None,
    ear_stud_color: str | None = None,
    ears: bool = True,
    tears_float: Num = 0.0,
    cotton_rolls: bool = False,
    skip_eyes: bool = False,
    skin_subsurface: float = 0.18,
    brow_y_shift: float = -0.008,
    mouth_z_off: float = -0.145,
    bloodshot_eyes: bool = False,
    dental_guard: bool = False,
) -> None:
    preset = EXPRESSION_PRESETS.get(expr, EXPRESSION_PRESETS["neutral"])
    hx, hy, hz = head_center
    rx, ry, rz = head_radii
    ez = hz + eye_z_off
    gx, gz = eye_look

    # Side ears
    if ears:
        ear_geoms = []
        for sgn in (-1, 1):
            ex = sgn * (rx - 0.015)
            ear_geoms.append(f"sphere(0.052, segs=14, rings=10) | scale(0.55,0.85,1.05) | move({_fmt(ex)},{_fmt(hy+0.01)},{_fmt(hz-0.012)})")
        _emit_part(lines, f"{prefix}_ears", f"join({', '.join(ear_geoms)})", _mat_skin(skin_color, subsurface=skin_subsurface), head_xform)
        if ear_stud_color:
            stud = f"sphere(0.015, segs=10, rings=8) | move({_fmt(rx+0.004)},{_fmt(hy-0.005)},{_fmt(hz-0.044)})"
            _emit_part(lines, f"{prefix}_ear_stud", stud, _mat_chrome(ear_stud_color, roughness=0.18, metallic=0.95), head_xform)

    # Button nose (sits smoothly on -Y face surface)
    nose_y = hy - ry - 0.010
    nose_z = hz - 0.072
    nc = nose_color or skin_color
    nose_geom = f"sphere({_fmt(nose_r)}, segs=14, rings=10) | scale(1.12,0.88,0.84) | move(0,{_fmt(nose_y)},{_fmt(nose_z)})"
    nose_mat = _mat_skin(nc, roughness=0.45, subsurface=skin_subsurface) if nose_color is None else _mat_vinyl(nc, roughness=0.28, clearcoat=0.35)
    _emit_part(lines, f"{prefix}_nose", nose_geom, nose_mat, head_xform)

    # Eyes + eyelids + eyebrows
    up_ang = preset["upper_lid"]
    lo_ang = preset["lower_lid"]
    lid_tilt = preset["lid_tilt"]
    brow_dz = preset["brow_dz"]
    brow_tilt = preset["brow_tilt"]
    p_scale = preset["pupil_scale"]

    if not skip_eyes:
        sclera_list = []
        iris_list = []
        pupil_list = []
        catch_list = []
        lid_list = []
        vein_list = []
        sore_rim_list = []

        for sgn, tag in ((-1, "r"), (1, "l")):
            ex = sgn * eye_dx
            ey = hy + eye_y
            # Sclera glossy ball
            sclera_list.append(f"sphere({_fmt(eye_r)}, segs=22, rings=14, at={_p3(ex, ey, ez)})")

            # Iris + pupil + catchlight (positioned right on front of sclera)
            iris_r = eye_r * 0.50 * p_scale
            pupil_r = iris_r * 0.58
            catch_r = max(0.0085, iris_r * 0.25)

            # Eye gaze offset clamped nicely inside visible sclera
            ix_off = _add(0.0, f"0.022*({_fmt(gx)})" if isinstance(gx, str) else 0.022 * float(gx))
            iz_off = _add(0.0, f"0.018*({_fmt(gz)})" if isinstance(gz, str) else 0.018 * float(gz))

            ix = _add(ex, ix_off)
            iz = _add(ez, iz_off)
            iy = ey - eye_r * 0.91

            iris_list.append(
                f"sphere({_fmt(iris_r)}, segs=16, rings=10) | scale(1,0.28,1) | move({_fmt(ix)},{_fmt(iy)},{_fmt(iz)})"
            )
            pupil_list.append(
                f"sphere({_fmt(pupil_r)}, segs=14, rings=8) | scale(1,0.24,1) | move({_fmt(ix)},{_fmt(iy-0.0055)},{_fmt(iz)})"
            )
            catch_list.append(
                f"sphere({_fmt(catch_r)}, segs=10, rings=6) | scale(1,0.45,1) | move({_fmt(_add(ix, eye_r*0.20))},{_fmt(iy-0.009)},{_fmt(_add(iz, eye_r*0.24))})"
            )

            # Bloodshot red sore-eyes veins, crimson corner blotches, and inflamed eyelid waterlines
            if bloodshot_eyes and expr != "crying":
                rv = eye_r + 0.0022

                def _eye_pt(az_deg: float, el_deg: float) -> str:
                    az = math.radians(az_deg)
                    el = math.radians(el_deg)
                    vx = ex + rv * math.cos(el) * math.sin(az)
                    vy = ey - rv * math.cos(el) * math.cos(az)
                    vz = ez + rv * math.sin(el)
                    return f"({_fmt(vx)},{_fmt(vy)},{_fmt(vz)})"

                # Outer & inner crimson inflamed bloodshot corner veins snaking toward iris
                for side_sgn in (-1, 1):
                    # Upper-side jagged capillary
                    vein_list.append(
                        f"tube([{_eye_pt(side_sgn*56, -4)},{_eye_pt(side_sgn*44, -10)},{_eye_pt(side_sgn*33, -4)},{_eye_pt(side_sgn*23, -8)}], [0.0062,0.0046,0.0036,0.0022], segs=7)"
                    )
                    # Lower-side jagged capillary
                    vein_list.append(
                        f"tube([{_eye_pt(side_sgn*52, -22)},{_eye_pt(side_sgn*38, -28)},{_eye_pt(side_sgn*26, -20)},{_eye_pt(side_sgn*18, -24)}], [0.0055,0.0042,0.0032,0.0020], segs=7)"
                    )
                    # Swollen crimson inner/outer corner patch
                    vein_list.append(
                        f"sphere(0.018, segs=10, rings=8) | scale(1.1,0.55,1.25) | move{_eye_pt(side_sgn*52, -12)}"
                    )
                # Bottom-center bloodshot streak
                vein_list.append(
                    f"tube([{_eye_pt(-12, -38)},{_eye_pt(-3, -28)},{_eye_pt(6, -34)},{_eye_pt(14, -26)}], [0.0040,0.0032,0.0030,0.0022], segs=7)"
                )
                # Inflamed sore-eye red waterline rims right around the eye opening
                sore_rim_list.append(
                    f"torus({_fmt(eye_r + 0.005)}, 0.0085, segs=22, rings=8) | rot(90,0,0) | scale(1.02,0.85,0.88) | move({_fmt(ex)},{_fmt(ey - eye_r*0.28)},{_fmt(ez - 0.006)})"
                )

            # Heavy curved skin eyelid shells wrapping tightly around sclera!
            r_in = eye_r + 0.0025
            r_out = eye_r + 0.0155
            roll_sgn = sgn * lid_tilt
            # Upper lid: top hemisphere (z >= 0) rotated about X (positive closes down)
            ul_cut = f"box({_fmt(r_out*2.4)},{_fmt(r_out*2.4)},{_fmt(r_out*1.4)},at=(0,0,{_fmt(-r_out*0.7)}))"
            ul = (
                f"sphere({_fmt(r_out)}, segs=20, rings=12) | cut(sphere({_fmt(r_in)}, segs=16, rings=10)) | cut({ul_cut}) "
                f"| rot({_fmt(up_ang)},{_fmt(roll_sgn)},0) | move({_fmt(ex)},{_fmt(ey)},{_fmt(ez)})"
            )
            # Lower lid: bottom hemisphere (z <= 0) rotated about X (positive opens down)
            ll_cut = f"box({_fmt(r_out*2.4)},{_fmt(r_out*2.4)},{_fmt(r_out*1.4)},at=(0,0,{_fmt(r_out*0.7)}))"
            ll = (
                f"sphere({_fmt(r_out)}, segs=20, rings=12) | cut(sphere({_fmt(r_in)}, segs=16, rings=10)) | cut({ll_cut}) "
                f"| rot({_fmt(lo_ang)},{_fmt(-roll_sgn*0.3)},0) | move({_fmt(ex)},{_fmt(ey)},{_fmt(ez)})"
            )
            lid_list.append(ul)
            lid_list.append(ll)

        sclera_col = "#f59ca4" if bloodshot_eyes else "#f9fafc"
        _emit_part(lines, f"{prefix}_sclera", f"join({', '.join(sclera_list)})", _mat_vinyl(sclera_col, roughness=0.05, clearcoat=0.95), head_xform)
        if vein_list:
            _emit_part(lines, f"{prefix}_bloodshot", f"join({', '.join(vein_list)})", _mat_vinyl("#d61526", roughness=0.08, clearcoat=0.92), head_xform)
        if sore_rim_list:
            _emit_part(lines, f"{prefix}_sore_rims", f"join({', '.join(sore_rim_list)})", _mat_vinyl("#b82c3a", roughness=0.28, clearcoat=0.55), head_xform)
        if expr != "crying":
            _emit_part(lines, f"{prefix}_iris", f"join({', '.join(iris_list)})", _mat_vinyl(iris_color, roughness=0.05, clearcoat=0.95), head_xform)
            _emit_part(lines, f"{prefix}_pupil", f"join({', '.join(pupil_list)})", _mat_vinyl("#09090c", roughness=0.04, clearcoat=0.98), head_xform)
            _emit_part(lines, f"{prefix}_catchlight", f"join({', '.join(catch_list)})", _mat_emissive("#ffffff", emission=1.25), head_xform)
        _emit_part(lines, f"{prefix}_lids", f"join({', '.join(lid_list)})", _mat_skin(skin_color, roughness=0.49, subsurface=skin_subsurface), head_xform)

        # Expressive thick chunky curved eyebrows
        brow_list = []
        brow_y = hy - ry - 0.004 + brow_y_shift
        for sgn in (-1, 1):
            bx = sgn * (eye_dx + 0.002)
            bz = ez + eye_r + 0.026 + brow_dz
            bt = sgn * brow_tilt
            brow_list.append(
                f"arc_tube((0,0,0), 0.068, 0.022, start=18, end=162, r={_fmt(brow_thick)}, segs=10) "
                f"| rot(0,{_fmt(bt)},0) | move({_fmt(bx)},{_fmt(brow_y)},{_fmt(bz)})"
            )
        _emit_part(lines, f"{prefix}_brows", f"join({', '.join(brow_list)})", _mat_vinyl(brow_color, roughness=0.60), head_xform)

    # Mustache (Dr. Rinse & Villain!)
    if mustache_color:
        my = hy - ry - 0.012
        mz = hz - 0.114
        stache_l = f"tube([(-0.004,0,0.005),(-0.042,-0.006,0.002),(-0.078,0.008,-0.014)], [0.020,0.022,0.011], segs=10)"
        stache_r = f"tube([(0.004,0,0.005),(0.042,-0.006,0.002),(0.078,0.008,-0.014)], [0.020,0.022,0.011], segs=10)"
        _emit_part(lines, f"{prefix}_mustache", f"join({stache_l},{stache_r}) | move(0,{_fmt(my)},{_fmt(mz)})", _mat_vinyl(mustache_color, roughness=0.58), head_xform)

    # Mouths
    mouth_kind = "dental_guard" if dental_guard else ("grin" if blinding_teeth else preset["mouth"])
    my_base = hy - ry + 0.016
    mz_base = hz + mouth_z_off
    if mouth_kind == "dental_guard":
        # Dental cheek retractor / lip expander guard (photo-1.jpg!) stretching lips wide over upper+lower teeth
        mc_y = my_base - 0.012
        mc_z = mz_base + 0.006
        # Wide-open dark oral cavity
        cavity = f"sphere(0.088, segs=20, rings=12) | scale(1.26, 0.42, 0.88) | move(0,{_fmt(mc_y+0.006)},{_fmt(mc_z)})"
        _emit_part(lines, f"{prefix}_guard_cavity", cavity, _mat_vinyl("#420e16", roughness=0.52), head_xform)
        # Pink arched upper & lower gums + visible stretched inner lip ring
        gums = (
            f"join("
            f"torus(0.082, 0.017, segs=22, rings=10) | rot(90,0,0) | scale(1.18, 0.65, 0.80) | move(0,{_fmt(mc_y-0.010)},{_fmt(mc_z)}), "
            f"sphere(0.042, segs=14, rings=10) | scale(1.25, 0.55, 0.52) | move(0,{_fmt(mc_y-0.010)},{_fmt(mc_z-0.028)})"
            f")"
        )
        _emit_part(lines, f"{prefix}_guard_gums_tongue", gums, _mat_vinyl("#e8758a", roughness=0.28, clearcoat=0.45), head_xform)
        # Full curved upper (7) and lower (6) rows of glossy sculpted 3D white teeth!
        teeth_parts = []
        for tx in (-0.069, -0.046, -0.023, 0.0, 0.023, 0.046, 0.069):
            ty_off = (tx * tx) * 4.5
            yaw_t = -tx * 220.0
            teeth_parts.append(
                f"box(0.0205, 0.024, 0.028, at=(0,0,0)) | bevel(all, 0.0055, segs=2) "
                f"| rot(0,0,{_fmt(yaw_t)}) | move({_fmt(tx)},{_fmt(mc_y-0.026+ty_off)},{_fmt(mc_z+0.030)})"
            )
        for tx in (-0.056, -0.034, -0.011, 0.011, 0.034, 0.056):
            ty_off = (tx * tx) * 4.5
            yaw_t = -tx * 220.0
            teeth_parts.append(
                f"box(0.0195, 0.022, 0.024, at=(0,0,0)) | bevel(all, 0.0052, segs=2) "
                f"| rot(0,0,{_fmt(yaw_t)}) | move({_fmt(tx)},{_fmt(mc_y-0.024+ty_off)},{_fmt(mc_z-0.028)})"
            )
        _emit_part(lines, f"{prefix}_guard_teeth", f"join({', '.join(teeth_parts)})", _mat_vinyl("#fbfdff", roughness=0.09, clearcoat=0.88), head_xform)
        # Iconic frosted-white plastic dental cheek retractor / lip expander flange (OptraGate style)
        outer_ring = f"torus(0.106, 0.021, segs=28, rings=12) | rot(90,0,0) | scale(1.22, 0.58, 0.84) | move(0,{_fmt(mc_y-0.028)},{_fmt(mc_z)})"
        inner_cuff = f"torus(0.092, 0.013, segs=24, rings=10) | rot(90,0,0) | scale(1.20, 0.88, 0.82) | move(0,{_fmt(mc_y-0.016)},{_fmt(mc_z)})"
        wing_l = f"sphere(0.044, segs=14, rings=10) | scale(0.75, 0.34, 1.38) | rot(0,0,-24) | move(0.132,{_fmt(mc_y-0.014)},{_fmt(mc_z)})"
        wing_r = f"sphere(0.044, segs=14, rings=10) | scale(0.75, 0.34, 1.38) | rot(0,0,24) | move(-0.132,{_fmt(mc_y-0.014)},{_fmt(mc_z)})"
        _emit_part(
            lines,
            f"{prefix}_dental_guard",
            f"join({outer_ring}, {inner_cuff}, {wing_l}, {wing_r})",
            _mat_vinyl("#edf4fa", roughness=0.18, clearcoat=0.85),
            head_xform,
        )
    elif blinding_teeth:
        # Curved 6-tooth piano-key blinding Hollywood veneer grin!
        backing = f"box(0.174, 0.026, 0.052, at=(0,{_fmt(my_base-0.016)},{_fmt(mz_base+0.004)})) | bevel(all, 0.012, segs=2)"
        _emit_part(lines, f"{prefix}_mouth_blind", backing, _mat_vinyl("#2c0f14", roughness=0.45), head_xform)
        teeth_parts = []
        xs = (-0.075, -0.045, -0.015, 0.015, 0.045, 0.075)
        for tx in xs:
            ty_off = (tx * tx) * 4.2
            tz_off = (tx * tx) * 2.2
            yaw_t = -tx * 210.0
            teeth_parts.append(
                f"box(0.0265, 0.032, 0.050, at=(0,0,0)) | bevel(all, 0.0065, segs=2) "
                f"| rot(0,0,{_fmt(yaw_t)}) | move({_fmt(tx)},{_fmt(my_base-0.034+ty_off)},{_fmt(mz_base+0.004+tz_off)})"
            )
        _emit_part(lines, f"{prefix}_teeth_blind", f"join({', '.join(teeth_parts)})", _mat_emissive("#f7fbff", emission=5.8), head_xform)
    elif mouth_kind == "smirk":
        m = f"arc_tube((0,{_fmt(my_base-0.014)},{_fmt(mz_base+0.016)}), 0.058, 0.020, start=205, end=342, r=0.0085, segs=8) | rot(0,-8,0,origin=(0,{_fmt(my_base-0.014)},{_fmt(mz_base+0.016)}))"
        _emit_part(lines, f"{prefix}_mouth", m, _mat_vinyl("#3a1b16", roughness=0.42), head_xform)
    elif mouth_kind == "smile_small":
        m = f"arc_tube((0,{_fmt(my_base-0.014)},{_fmt(mz_base+0.018)}), 0.056, 0.022, start=200, end=340, r=0.0085, segs=8)"
        _emit_part(lines, f"{prefix}_mouth", m, _mat_vinyl("#3a1b16", roughness=0.42), head_xform)
    elif mouth_kind == "flat":
        m = f"tube([(-0.048,{_fmt(my_base-0.010)},{_fmt(mz_base)}), (0.048,{_fmt(my_base-0.010)},{_fmt(mz_base)})], 0.0085, segs=8)"
        _emit_part(lines, f"{prefix}_mouth", m, _mat_vinyl("#3a1b16", roughness=0.45), head_xform)
    elif mouth_kind == "frown" or mouth_kind == "frown_tight":
        rr = 0.018 if mouth_kind == "frown_tight" else 0.024
        m = f"arc_tube((0,{_fmt(my_base-0.014)},{_fmt(mz_base-0.018)}), 0.056, {_fmt(rr)}, start=22, end=158, r=0.009, segs=8)"
        _emit_part(lines, f"{prefix}_mouth", m, _mat_vinyl("#3a1b16", roughness=0.42), head_xform)
    elif mouth_kind == "d_happy" or mouth_kind == "grin":
        cavity = f"sphere(0.068, segs=16, rings=10) | cut(box(0.2,0.2,0.12,at=(0,0,0.06))) | scale(1.22,0.42,0.88) | move(0,{_fmt(my_base-0.004)},{_fmt(mz_base+0.018)})"
        _emit_part(lines, f"{prefix}_mouth", cavity, _mat_vinyl("#42141a", roughness=0.55), head_xform)
        teeth = f"box(0.118, 0.024, 0.020, at=(0,{_fmt(my_base-0.020)},{_fmt(mz_base+0.008)})) | bevel(all, 0.006, segs=2)"
        _emit_part(lines, f"{prefix}_teeth", teeth, _mat_vinyl("#f7f8fa", roughness=0.14, clearcoat=0.6), head_xform)
        tongue = f"sphere(0.036, segs=12, rings=8) | scale(1.15,0.48,0.52) | move(0,{_fmt(my_base-0.014)},{_fmt(mz_base-0.026)})"
        _emit_part(lines, f"{prefix}_tongue", tongue, _mat_vinyl("#e05e73", roughness=0.35), head_xform)
    elif mouth_kind == "o_shock":
        cavity = f"sphere(0.046, segs=16, rings=10) | scale(0.95,0.45,1.25) | move(0,{_fmt(my_base-0.006)},{_fmt(mz_base-0.004)})"
        _emit_part(lines, f"{prefix}_mouth", cavity, _mat_vinyl("#331015", roughness=0.58), head_xform)
        rim = f"torus(0.044, 0.010, segs=18, rings=8) | rot(90,0,0) | scale(0.95,1,1.25) | move(0,{_fmt(my_base-0.018)},{_fmt(mz_base-0.004)})"
        _emit_part(lines, f"{prefix}_mouth_rim", rim, _mat_skin(skin_color, subsurface=skin_subsurface), head_xform)
    elif mouth_kind == "wail":
        cavity = f"sphere(0.078, segs=16, rings=10) | scale(1.18,0.42,0.92) | move(0,{_fmt(my_base-0.004)},{_fmt(mz_base-0.010)})"
        _emit_part(lines, f"{prefix}_mouth", cavity, _mat_vinyl("#3d1016", roughness=0.55), head_xform)
        tongue = f"sphere(0.044, segs=12, rings=8) | scale(1.12,0.45,0.45) | move(0,{_fmt(my_base-0.016)},{_fmt(mz_base-0.056)})"
        _emit_part(lines, f"{prefix}_tongue", tongue, _mat_vinyl("#e25c73", roughness=0.35), head_xform)
    elif mouth_kind == "chipmunk":
        m = f"arc_tube((0,{_fmt(my_base-0.022)},{_fmt(mz_base-0.008)}), 0.036, 0.012, start=20, end=160, r=0.008, segs=8)"
        _emit_part(lines, f"{prefix}_mouth", m, _mat_vinyl("#3a1b16", roughness=0.45), head_xform)

    # Puffed chipmunk cheeks + white cotton roll tips!
    if preset.get("cheeks") or cotton_rolls:
        cheeks = []
        rolls = []
        for sgn in (-1, 1):
            cheeks.append(f"sphere(0.118, segs=16, rings=12) | scale(1.06,0.92,0.88) | move({_fmt(sgn*0.215)},{_fmt(hy-0.165)},{_fmt(hz-0.125)})")
            rolls.append(
                f"cyl(0.026, 0.088, axis=x, segs=12) | rot(0,{_fmt(sgn*-12)},{_fmt(sgn*26)}) "
                f"| move({_fmt(sgn*0.095)},{_fmt(hy-ry-0.020)},{_fmt(hz-0.145)})"
            )
        _emit_part(lines, f"{prefix}_chipmunk_cheeks", f"join({', '.join(cheeks)})", _mat_skin(skin_color, subsurface=skin_subsurface), head_xform)
        _emit_part(lines, f"{prefix}_cotton_rolls", f"join({', '.join(rolls)})", _mat_vinyl("#f8f9fb", roughness=0.88), head_xform)

    # Crying glossy blue teardrop spheres (optional floating outward offset for space crying!)
    if preset.get("tears"):
        tears = []
        for sgn in (-1, 1):
            tx = _add(sgn * (eye_dx + 0.055), f"({sgn})*0.18*({_fmt(tears_float)})" if isinstance(tears_float, str) else sgn * 0.18 * float(tears_float))
            ty = _add(hy - ry - 0.018, f"-0.16*({_fmt(tears_float)})" if isinstance(tears_float, str) else -0.16 * float(tears_float))
            tz = _add(ez - 0.055, f"0.04*({_fmt(tears_float)})" if isinstance(tears_float, str) else 0.04 * float(tears_float))
            tears.append(f"sphere(0.028, segs=12, rings=8) | scale(0.85,0.85,1.28) | move({_fmt(tx)},{_fmt(ty)},{_fmt(tz)})")
            tears.append(f"sphere(0.018, segs=10, rings=6) | move({_fmt(_add(tx, sgn*0.028))},{_fmt(_add(ty, -0.022))},{_fmt(_add(tz, -0.052))})")
        _emit_part(lines, f"{prefix}_tears", f"join({', '.join(tears)})", _mat_vinyl("#4ec8ff", roughness=0.05, clearcoat=0.98), head_xform)


# ---------------------------------------------------------------------------
# Reusable humanoid chibi body helpers
# ---------------------------------------------------------------------------
def _emit_humanoid_limbs(
    lines: list[str],
    prefix: str,
    skin_color: str,
    sleeve_color: str,
    pants_color: str,
    shoe_color: str,
    body_xform: str,
    *,
    arm_l: Num = 0,
    arm_r: Num = 0,
    arm_l_out: Num = -10,
    arm_r_out: Num = 10,
    leg_l: Num = 0,
    leg_r: Num = 0,
    seated: bool = False,
    shoe_accent: str | None = None,
    skin_subsurface: float = 0.18,
    sleeve_r: float = 0.068,
) -> None:
    """Emit chunky vinyl arms, hands, legs & sneakers.

    Note: In Bob Z-up facing `-Y`:
      - `rot(-deg, 0, 0, origin=shoulder)` swings hanging arm FORWARD toward `-Y`.
      - `rot(0, -deg, 0, origin=l_shoulder)` swings LEFT arm (`+X`) OUTWARD.
      - `rot(0, +deg, 0, origin=r_shoulder)` swings RIGHT arm (`-X`) OUTWARD.
    """
    # Left (+X) and Right (-X) arms
    for sgn, side, swing, spread in ((1, "l", arm_l, arm_l_out), (-1, "r", arm_r, arm_r_out)):
        sh = (sgn * 0.195, 0.0, 0.595)
        sx, sy, sz = sh
        sl_geom = (
            f"join("
            f"sphere({_fmt(sleeve_r*1.02)}, segs=12, rings=10, at={_p3(*sh)}), "
            f"tube([({_fmt(sx)},{_fmt(sy)},{_fmt(sz)}),({_fmt(sx+sgn*0.025)},{_fmt(sy-0.01)},{_fmt(sz-0.12)}),({_fmt(sx+sgn*0.032)},{_fmt(sy-0.02)},{_fmt(sz-0.225)})], "
            f"[{_fmt(sleeve_r)},{_fmt(sleeve_r*0.92)},{_fmt(sleeve_r*0.85)}], segs=12)"
            f") | rot({_fmt(swing)},{_fmt(spread)},0,origin={_p3(*sh)})"
        )
        _emit_part(lines, f"{prefix}_arm_{side}", sl_geom, _mat_vinyl(sleeve_color, roughness=0.70, sheen=0.14), body_xform)

        hand_geom = (
            f"sphere(0.056, segs=12, rings=10) | scale(0.95,0.92,1.08) "
            f"| move({_fmt(sx+sgn*0.032)},{_fmt(sy-0.022)},{_fmt(sz-0.258)}) "
            f"| rot({_fmt(swing)},{_fmt(spread)},0,origin={_p3(*sh)})"
        )
        _emit_part(lines, f"{prefix}_hand_{side}", hand_geom, _mat_skin(skin_color, subsurface=skin_subsurface), body_xform)

    # Legs & Sneakers
    if seated:
        # Seated knees bent forward toward -Y, resting around seat z=0.40
        for sgn, side in ((1, "l"), (-1, "r")):
            lx = sgn * 0.095
            leg_geom = (
                f"tube([({_fmt(lx)},0.02,0.36),({_fmt(lx)},-0.20,0.35),({_fmt(lx)},-0.24,0.12)], "
                f"[0.072,0.066,0.058], segs=12)"
            )
            _emit_part(lines, f"{prefix}_leg_{side}", leg_geom, _mat_vinyl(pants_color, roughness=0.74), body_xform)
            shoe_geom = (
                f"box(0.118, 0.195, 0.088, at=({_fmt(lx)},-0.30,0.068)) | bevel(all, 0.028, segs=3)"
            )
            _emit_part(lines, f"{prefix}_shoe_{side}", shoe_geom, _mat_vinyl(shoe_color, roughness=0.35, clearcoat=0.25), body_xform)
    else:
        for sgn, side, l_swing in ((1, "l", leg_l), (-1, "r", leg_r)):
            hp = (sgn * 0.090, 0.0, 0.365)
            hx, hy, hz = hp
            leg_geom = (
                f"tube([({_fmt(hx)},{_fmt(hy)},{_fmt(hz)}),({_fmt(hx)},{_fmt(hy)},0.22),({_fmt(hx)},{_fmt(hy)},0.095)], "
                f"[0.074,0.066,0.058], segs=12) "
                f"| rot({_fmt(l_swing)},0,0,origin={_p3(*hp)})"
            )
            _emit_part(lines, f"{prefix}_leg_{side}", leg_geom, _mat_vinyl(pants_color, roughness=0.74), body_xform)

            # Chunky sneaker flat on z = 0
            shoe_body = (
                f"box(0.118, 0.210, 0.104, z0=0.0, at=({_fmt(hx)},-0.048,0.0)) | bevel(all, 0.032, segs=3)"
            )
            if shoe_accent:
                toe = f"sphere(0.058, segs=12, rings=8) | scale(1.0,1.0,0.72) | move({_fmt(hx)},-0.115,0.042)"
                shoe_geom = f"add({shoe_body}, {toe}) | rot({_fmt(l_swing)},0,0,origin={_p3(*hp)})"
            else:
                shoe_geom = f"{shoe_body} | rot({_fmt(l_swing)},0,0,origin={_p3(*hp)})"
            _emit_part(lines, f"{prefix}_shoe_{side}", shoe_geom, _mat_vinyl(shoe_color, roughness=0.34, clearcoat=0.25), body_xform)


def _emit_striped_cape(
    lines: list[str],
    prefix: str,
    body_xform: str,
    *,
    num_stripes: int = 7,
    red: str = "#d83333",
    white: str = "#f5f6f8",
    billow: Num = 0.0,
    front_bib: bool = True,
) -> None:
    """Emit crisp vertical red-and-white striped barber/dentist bib-cape."""
    # Back flowing cape built from curved alternating vertical strips (watertight solid strips!)
    red_strips = []
    white_strips = []
    width_top = 0.36
    width_bot = 0.76
    strip_w_top = width_top / num_stripes
    strip_w_bot = width_bot / num_stripes
    for i in range(num_stripes):
        u0 = -0.5 + i / num_stripes
        u1 = -0.5 + (i + 1) / num_stripes
        uc = 0.5 * (u0 + u1)
        x_top = uc * width_top
        x_bot = uc * width_bot
        # Gentle billow curve extending backward (+Y) and flaring slightly down
        pts = (
            f"[({_fmt(x_top)},0.06,0.66),"
            f"({_fmt(x_top*1.22)},0.20,0.48),"
            f"({_fmt(x_bot*0.86)},0.32,0.28),"
            f"({_fmt(x_bot)},0.42,0.08)]"
        )
        # Overlap widths subtly so zero daylight gaps between stripes
        prof = f"rect2d({_fmt(strip_w_bot*1.04)}, 0.022)"
        strip = f"sweep({prof}, {pts}, scale=[0.55,0.72,0.90,1.02], cap=\"flat\")"
        if i % 2 == 0:
            red_strips.append(strip)
        else:
            white_strips.append(strip)

    cape_rot = f" | rot({_fmt(_neg(_add(10, billow)))},0,0,origin=(0,0.06,0.66))" if not _is_zero(billow) else ""
    _emit_part(lines, f"{prefix}_cape_red", f"join({', '.join(red_strips)}){cape_rot}", _mat_vinyl(red, roughness=0.46, clearcoat=0.18), body_xform)
    _emit_part(lines, f"{prefix}_cape_white", f"join({', '.join(white_strips)}){cape_rot}", _mat_vinyl(white, roughness=0.48, clearcoat=0.15), body_xform)

    if front_bib:
        bib_r = []
        bib_w = []
        n_b = 5
        bw = 0.30
        sw = bw / n_b
        for i in range(n_b):
            xc = (-0.5 + (i + 0.5) / n_b) * bw
            pts = f"[({_fmt(xc)},-0.115,0.65),({_fmt(xc*1.04)},-0.165,0.52),({_fmt(xc*1.06)},-0.158,0.38)]"
            s = f"sweep(rect2d({_fmt(sw*1.08)}, 0.018), {pts}, cap=\"flat\")"
            if i % 2 == 0:
                bib_r.append(s)
            else:
                bib_w.append(s)
        _emit_part(lines, f"{prefix}_bib_red", f"join({', '.join(bib_r)})", _mat_vinyl(red, roughness=0.46, clearcoat=0.18), body_xform)
        _emit_part(lines, f"{prefix}_bib_white", f"join({', '.join(bib_w)})", _mat_vinyl(white, roughness=0.48, clearcoat=0.15), body_xform)


def _emit_glasses(
    lines: list[str],
    prefix: str,
    head_center: Tuple[float, float, float],
    head_xform: str,
    frame_color: str,
    *,
    eye_dx: float = 0.104,
    eye_y: float = -0.326,
    eye_z_off: float = 0.012,
    rim_r: float = 0.098,
    rim_t: float = 0.015,
    shades: bool = False,
    lens_alpha: float = 0.14,
    frame_roughness: float = 0.20,
    lens_color: str = "#0d121a",
    lens_roughness: float = 0.06,
) -> None:
    hx, hy, hz = head_center
    gz = hz + eye_z_off
    gy = hy + eye_y
    rims = []
    lenses = []
    for sgn in (-1, 1):
        gx = sgn * eye_dx
        rims.append(f"torus({_fmt(rim_r)}, {_fmt(rim_t)}, segs=24, rings=10) | rot(90,0,0) | move({_fmt(gx)},{_fmt(gy)},{_fmt(gz)})")
        if shades:
            lenses.append(f"cyl({_fmt(rim_r-rim_t*0.5)}, 0.012, axis=y, segs=20) | move({_fmt(gx)},{_fmt(gy-0.002)},{_fmt(gz)})")
        else:
            lenses.append(f"cyl({_fmt(rim_r-rim_t*0.5)}, 0.008, axis=y, segs=20) | move({_fmt(gx)},{_fmt(gy-0.001)},{_fmt(gz)})")
        # Temple arm back to ear
        arm_x = sgn * (eye_dx + rim_r * 0.92)
        rims.append(
            f"tube([({_fmt(arm_x)},{_fmt(gy+0.01)},{_fmt(gz+0.01)}),({_fmt(sgn*0.33)},{_fmt(hy+0.02)},{_fmt(hz+0.01)})], 0.011, segs=8)"
        )
    # Bridge
    bridge_w = max(0.015, (eye_dx - rim_r) * 2 + 0.03)
    rims.append(f"box({_fmt(bridge_w)}, 0.018, 0.020, at=(0,{_fmt(gy)},{_fmt(gz+0.012)})) | bevel(all, 0.005, segs=2)")
    _emit_part(lines, f"{prefix}_glasses_frame", f"join({', '.join(rims)})", _mat_vinyl(frame_color, roughness=frame_roughness, clearcoat=0.35 if frame_roughness > 0.3 else 0.65), head_xform)
    if shades:
        _emit_part(lines, f"{prefix}_glasses_lens", f"join({', '.join(lenses)})", _mat_vinyl(lens_color, roughness=lens_roughness, clearcoat=0.92), head_xform)
    else:
        _emit_part(lines, f"{prefix}_glasses_lens", f"join({', '.join(lenses)})", _mat_glass_tint("#e4f4ff", alpha=lens_alpha, roughness=0.04), head_xform)


# ---------------------------------------------------------------------------
# 1. HERO ("You" — mint hoodie, coiled hair locs, optional lead vest/cape/shades)
# ---------------------------------------------------------------------------
def emit_hero(
    prefix: str = "hero",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    expr: str = "geeked",
    head_rot: Vec3 = (0, 0, 0),
    eye_look: Tuple[Num, Num] = (0, 0),
    arm_l: Num = 0,
    arm_r: Num = 0,
    arm_l_out: Num = -10,
    arm_r_out: Num = 10,
    leg_l: Num = 0,
    leg_r: Num = 0,
    seated: bool = False,
    flying: bool = False,
    has_apron: bool = False,
    has_cape: bool = False,
    has_shades: bool = False,
    cape_billow: Num = 0,
    tears_float: Num = 0,
    blinding_teeth: bool = False,
    bloodshot_eyes: bool = True,
    dental_guard: bool = False,
) -> str:
    """Emit the chibi-vinyl Hero character (~1.28m tall, facing -Y)."""
    lines = [f"# --- Hero ({prefix}) expr={expr} ---"]
    eff_pitch = 78 if (flying and _is_zero(pitch)) else pitch
    tilt_pivot = (0, 0, 0.56) if (flying or not _is_zero(eff_pitch)) else (0, 0, 0)
    if flying and _is_zero(arm_l) and _is_zero(arm_r):
        arm_l = -148
        arm_r = -148

    body_xf = _world_chain(pos, yaw, eff_pitch, roll, scale, is_head=False, tilt_pivot=tilt_pivot)
    head_xf = _world_chain(pos, yaw, eff_pitch, roll, scale, head_rot=head_rot, is_head=True, head_pivot=(0, 0, 0.67), tilt_pivot=tilt_pivot)

    skin = "#7a4a2b"
    hoodie = "#2eb895"
    hoodie_dark = "#239679"
    jeans = "#283a5e"
    sneaker = "#eceef2"

    # Torso: rounded vinyl hoodie
    torso = "sphere(0.195, segs=22, rings=14) | scale(1.02, 0.80, 1.06) | move(0, 0, 0.505)"
    hood_bun = "torus(0.135, 0.052, segs=20, rings=10) | rot(16, 0, 0) | move(0, 0.032, 0.665)"
    pocket = "box(0.22, 0.08, 0.115, at=(0, -0.132, 0.415)) | bevel(all, 0.025, segs=3)"
    _emit_part(lines, f"{prefix}_torso", f"join({torso}, {hood_bun}, {pocket})", _mat_vinyl(hoodie, roughness=0.72, sheen=0.16), body_xf)

    # White hoodie drawstrings
    ds_l = "tube([(0.048,-0.145,0.635),(0.052,-0.162,0.555),(0.050,-0.158,0.485)], 0.0085, segs=8)"
    ds_r = "tube([(-0.048,-0.145,0.635),(-0.052,-0.162,0.555),(-0.050,-0.158,0.485)], 0.0085, segs=8)"
    _emit_part(lines, f"{prefix}_drawstrings", f"join({ds_l},{ds_r})", _mat_vinyl("#f2f4f7", roughness=0.55), body_xf)

    # Subtle lower hem cuff
    hem = "cyl(0.172, 0.045, z0=0.335, segs=20) | scale(1.04, 0.82, 1.0)"
    _emit_part(lines, f"{prefix}_hem", hem, _mat_vinyl(hoodie_dark, roughness=0.72), body_xf)

    # Limbs + chunky sneakers
    _emit_humanoid_limbs(
        lines,
        prefix,
        skin_color=skin,
        sleeve_color=hoodie,
        pants_color=jeans,
        shoe_color=sneaker,
        body_xform=body_xf,
        arm_l=arm_l,
        arm_r=arm_r,
        arm_l_out=arm_l_out,
        arm_r_out=arm_r_out,
        leg_l=leg_l,
        leg_r=leg_r,
        seated=seated,
        shoe_accent=hoodie,
    )

    # Optional heavy draped dental lead X-ray apron (thyroid collar + wide chest + lap shield + X-ray patch)
    if has_apron:
        lap_flap = (
            "box(0.38, 0.24, 0.058, at=(0, -0.25, 0.405)) | bevel(all, 0.018, segs=3)"
            if seated
            else "box(0.38, 0.058, 0.165, at=(0, -0.175, 0.285)) | rot(-18,0,0,origin=(0,-0.155,0.345)) | bevel(all, 0.018, segs=3)"
        )
        chest_f = (
            "join("
            "box(0.36, 0.062, 0.36, at=(0, -0.155, 0.445)) | bevel(all, 0.024, segs=3), "
            "box(0.28, 0.056, 0.072, at=(0, -0.148, 0.642)) | bevel(all, 0.020, segs=3), "
            f"{lap_flap}"
            ")"
        )
        chest_b = "box(0.32, 0.055, 0.30, at=(0, 0.142, 0.485)) | bevel(all, 0.020, segs=3)"
        strap_l = "tube([(0.118,-0.145,0.60),(0.118,0.0,0.678),(0.118,0.14,0.60)], 0.024, segs=8)"
        strap_r = "tube([(-0.118,-0.145,0.60),(-0.118,0.0,0.678),(-0.118,0.14,0.60)], 0.024, segs=8)"
        belt = "box(0.39, 0.076, 0.038, at=(0, -0.155, 0.395)) | bevel(all, 0.012, segs=2)"
        quilt_h = (
            "join("
            "box(0.32, 0.012, 0.012, at=(0,-0.186,0.52)), "
            "box(0.32, 0.012, 0.012, at=(0,-0.186,0.46))"
            ")"
        )
        _emit_part(lines, f"{prefix}_apron", f"join({chest_f},{chest_b},{strap_l},{strap_r},{belt},{quilt_h})", _mat_vinyl("#3c4d63", roughness=0.44, metallic=0.26, clearcoat=0.18), body_xf)
        trim_buckles = (
            "join("
            "box(0.018, 0.064, 0.32, at=(0.175,-0.155,0.445)) | bevel(all, 0.006, segs=2), "
            "box(0.018, 0.064, 0.32, at=(-0.175,-0.155,0.445)) | bevel(all, 0.006, segs=2), "
            "box(0.052, 0.024, 0.036, at=(0.118,-0.182,0.592)) | bevel(all, 0.006, segs=2), "
            "box(0.052, 0.024, 0.036, at=(-0.118,-0.182,0.592)) | bevel(all, 0.006, segs=2), "
            "box(0.070, 0.024, 0.048, at=(0,-0.194,0.395)) | bevel(all, 0.008, segs=2)"
            ")"
        )
        _emit_part(lines, f"{prefix}_apron_buckles", trim_buckles, _mat_chrome("#d6dce4", roughness=0.20, metallic=0.90), body_xf)
        xray_patch = "cyl(0.034, 0.014, axis=y, at=(0.092,-0.188,0.548), segs=14)"
        _emit_part(lines, f"{prefix}_apron_patch", xray_patch, _mat_vinyl("#f5c542", roughness=0.32, clearcoat=0.30), body_xf)

    # Optional red-and-white vertical striped dentist bib-cape!
    if has_cape:
        _emit_striped_cape(lines, prefix, body_xf, billow=cape_billow, front_bib=(not has_apron))

    # Neck + HUGE chibi-vinyl head
    neck = "cyl(0.084, 0.14, z0=0.615, segs=16)"
    head_c = (0.0, 0.0, 0.96)
    head_r = (0.33, 0.302, 0.312)
    head = "sphere(0.312, segs=26, rings=18) | scale(1.058, 0.968, 1.0) | move(0, 0, 0.96)"
    _emit_part(lines, f"{prefix}_head", f"join({neck}, {head})", _mat_skin(skin, roughness=0.48, subsurface=0.18), head_xf)

    # Sculpted chunky black 3D hair coil-locs cluster covering top & back!
    coils = []
    # Inner dome cap so zero brown skull pokes between coils
    coils.append("sphere(0.308, segs=22, rings=14) | scale(1.045, 0.96, 0.85) | move(0, 0.042, 1.045)")
    # Tighter concentric rows of plump matte coil bumps
    rows = [
        (82, 7, 0.054),
        (66, 14, 0.052),
        (48, 20, 0.050),
        (28, 22, 0.048),
        (10, 16, 0.044),
    ]
    for idx_r, (lat_deg, count, cr) in enumerate(rows):
        lat = math.radians(lat_deg)
        for i in range(count):
            ang = 2.0 * math.pi * (i / count) + (0.23 * idx_r)
            px = math.cos(lat) * math.sin(ang) * 0.312
            py = math.cos(lat) * math.cos(ang) * 0.286
            pz = 0.965 + math.sin(lat) * 0.295
            # Leave front face & ears clear
            if py < -0.09 and pz < 1.135:
                continue
            if abs(px) > 0.285 and pz < 1.06:
                continue
            coils.append(
                f"sphere({_fmt(cr)}, segs=9, rings=7) | scale(0.96, 0.96, 1.14) "
                f"| move({_fmt(px)},{_fmt(py)},{_fmt(pz)})"
            )
    # Tight front hairline coil bangs
    for fx in (-0.21, -0.155, -0.098, -0.036, 0.026, 0.088, 0.148, 0.205):
        fy = -0.228 + abs(fx) * 0.30
        fz = 1.170 - abs(fx) * 0.11
        coils.append(f"sphere(0.044, segs=9, rings=7) | scale(0.96, 0.88, 1.12) | move({_fmt(fx)},{_fmt(fy)},{_fmt(fz)})")

    _emit_part(lines, f"{prefix}_hair", f"join({', '.join(coils)})", _mat_vinyl("#141212", roughness=0.72), head_xf)

    # Face (eyes, eyelids, brows, nose, ears + gold stud, mouth, tears/cheeks)
    _emit_face(
        lines,
        prefix,
        expr=expr,
        head_center=head_c,
        head_radii=head_r,
        skin_color=skin,
        brow_color="#161414",
        head_xform=head_xf,
        eye_look=eye_look,
        ear_stud_color="#f0c84b",
        tears_float=tears_float,
        blinding_teeth=blinding_teeth,
        bloodshot_eyes=bloodshot_eyes,
        dental_guard=dental_guard,
    )

    # Optional sleek dark charcoal protective X-ray shades
    if has_shades:
        _emit_glasses(
            lines,
            prefix,
            head_c,
            head_xf,
            frame_color="#181d26",
            rim_r=0.088,
            rim_t=0.013,
            shades=True,
            eye_y=-0.326,
            frame_roughness=0.36,
            lens_color="#0b0f18",
            lens_roughness=0.12,
        )

    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 2. DR. RINSE (Dentist — burgundy glasses, white coat, mustache, headlamp)
# ---------------------------------------------------------------------------
def emit_dentist(
    prefix: str = "dentist",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    expr: str = "wide",
    head_rot: Vec3 = (0, 0, 0),
    eye_look: Tuple[Num, Num] = (0, 0),
    arm_l: Num = 0,
    arm_r: Num = 0,
    arm_l_out: Num = -10,
    arm_r_out: Num = 10,
    leg_l: Num = 0,
    leg_r: Num = 0,
    seated: bool = False,
    flying: bool = False,
    hold_tool: bool = False,
    tears_float: Num = 0,
    blinding_teeth: bool = False,
) -> str:
    """Emit Dr. Rinse (~1.26m tall, signature huge burgundy round glasses & white coat)."""
    lines = [f"# --- Dr. Rinse ({prefix}) expr={expr} ---"]
    eff_pitch = 78 if (flying and _is_zero(pitch)) else pitch
    tilt_pivot = (0, 0, 0.56) if (flying or not _is_zero(eff_pitch)) else (0, 0, 0)
    if flying and _is_zero(arm_l) and _is_zero(arm_r):
        arm_l = -140
        arm_r = -140

    body_xf = _world_chain(pos, yaw, eff_pitch, roll, scale, is_head=False, tilt_pivot=tilt_pivot)
    head_xf = _world_chain(pos, yaw, eff_pitch, roll, scale, head_rot=head_rot, is_head=True, head_pivot=(0, 0, 0.67), tilt_pivot=tilt_pivot)

    skin = "#dfb088"
    coat = "#f3f5f8"
    slacks = "#2c303a"
    shoe = "#18191e"
    glasses_col = "#8b2252"

    # Torso: crisp white dental coat slightly longer over hips
    torso = "sphere(0.192, segs=22, rings=14) | scale(1.02, 0.80, 1.08) | move(0, 0, 0.505)"
    skirt = "cyl(0.188, 0.16, z0=0.295, segs=20) | scale(1.03, 0.82, 1.0)"
    lapel_l = "box(0.065, 0.030, 0.16, at=(0.062,-0.145,0.585)) | rot(0,22,0,origin=(0.062,-0.145,0.585))"
    lapel_r = "box(0.065, 0.030, 0.16, at=(-0.062,-0.145,0.585)) | rot(0,-22,0,origin=(-0.062,-0.145,0.585))"
    _emit_part(lines, f"{prefix}_coat", f"join({torso}, {skirt}, {lapel_l}, {lapel_r})", _mat_vinyl(coat, roughness=0.58, sheen=0.10), body_xf)

    # Dark tie + gold badge
    tie = "box(0.044, 0.022, 0.17, at=(0,-0.160,0.545)) | bevel(all, 0.008, segs=2)"
    _emit_part(lines, f"{prefix}_tie", tie, _mat_vinyl("#272b38", roughness=0.50), body_xf)
    badge = "box(0.056, 0.016, 0.026, at=(0.092,-0.165,0.545)) | bevel(all, 0.005, segs=2)"
    _emit_part(lines, f"{prefix}_badge", badge, _mat_chrome("#e6be4c", roughness=0.22, metallic=0.92), body_xf)

    _emit_humanoid_limbs(
        lines,
        prefix,
        skin_color=skin,
        sleeve_color=coat,
        pants_color=slacks,
        shoe_color=shoe,
        body_xform=body_xf,
        arm_l=arm_l,
        arm_r=arm_r,
        arm_l_out=arm_l_out,
        arm_r_out=arm_r_out,
        leg_l=leg_l,
        leg_r=leg_r,
        seated=seated,
    )

    # Optional handheld chrome dental polisher with glowing red LED on right hand (-X)
    if hold_tool:
        sh = (-0.195, 0.0, 0.595)
        tx, ty, tz = -0.228, -0.050, 0.340
        tool = (
            f"tube([({_fmt(tx)},{_fmt(ty)},{_fmt(tz)}),({_fmt(tx)},{_fmt(ty-0.16)},{_fmt(tz+0.02)}),({_fmt(tx)},{_fmt(ty-0.23)},{_fmt(tz+0.06)})], "
            f"[0.020,0.014,0.010], segs=10) | rot({_fmt(arm_r)},{_fmt(arm_r_out)},0,origin={_p3(*sh)})"
        )
        _emit_part(lines, f"{prefix}_polisher", tool, _mat_chrome("#dfe4ea", roughness=0.12), body_xf)
        led = f"sphere(0.011, segs=10, rings=8) | move({_fmt(tx)},{_fmt(ty-0.11)},{_fmt(tz+0.032)}) | rot({_fmt(arm_r)},{_fmt(arm_r_out)},0,origin={_p3(*sh)})"
        _emit_part(lines, f"{prefix}_polisher_led", led, _mat_emissive("#ff2a2a", emission=5.5), body_xf)

    # Neck + Head
    neck = "cyl(0.082, 0.14, z0=0.615, segs=16)"
    head_c = (0.0, 0.0, 0.96)
    head_r = (0.325, 0.30, 0.312)
    head = "sphere(0.310, segs=26, rings=18) | scale(1.048, 0.968, 1.0) | move(0, 0, 0.96)"
    _emit_part(lines, f"{prefix}_head", f"join({neck}, {head})", _mat_skin(skin, roughness=0.50, subsurface=0.18), head_xf)

    # Neat dark brown side-parted hair cap
    hair = (
        "join("
        "sphere(0.318, segs=22, rings=14) | scale(1.04,0.97,0.78) | move(0,0.028,1.065), "
        "sphere(0.19, segs=16, rings=12) | scale(1.38,0.88,0.60) | move(0.055,-0.085,1.195), "
        "box(0.08, 0.12, 0.13, at=(0.305,0.01,0.995)) | bevel(all, 0.025, segs=2), "
        "box(0.08, 0.12, 0.13, at=(-0.305,0.01,0.995)) | bevel(all, 0.025, segs=2)"
        ")"
    )
    _emit_part(lines, f"{prefix}_hair", hair, _mat_vinyl("#231b17", roughness=0.54), head_xf)

    # Silver forehead headlamp / mirror band
    band = "torus(0.318, 0.012, segs=26, rings=8) | scale(1.04, 0.96, 1.0) | rot(8,0,0) | move(0, 0.0, 1.115)"
    mirror_disk = "cyl(0.056, 0.022, axis=y, segs=18) | move(0.0, -0.318, 1.132)"
    _emit_part(lines, f"{prefix}_headlamp_band", f"join({band}, {mirror_disk})", _mat_chrome("#dce2e8", roughness=0.12, metallic=0.95), head_xf)
    lamp_lens = "cyl(0.036, 0.010, axis=y, segs=14) | move(0.0, -0.330, 1.132)"
    _emit_part(lines, f"{prefix}_headlamp_lens", lamp_lens, _mat_emissive("#f5f9ff", emission=1.6), head_xf)

    # Face + mustache
    _emit_face(
        lines,
        prefix,
        expr=expr,
        head_center=head_c,
        head_radii=head_r,
        skin_color=skin,
        brow_color="#231b17",
        head_xform=head_xf,
        eye_look=eye_look,
        mustache_color="#231b17",
        tears_float=tears_float,
        blinding_teeth=blinding_teeth,
        eye_r=0.084,
    )

    # Signature HUGE thick burgundy/magenta round glasses
    _emit_glasses(lines, prefix, head_c, head_xf, frame_color=glasses_col, rim_r=0.102, rim_t=0.017, shades=False, lens_alpha=0.12)

    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 3. GRUMPY CAT (Orange tabby in sky-blue striped pajama onesie)
# ---------------------------------------------------------------------------
def emit_cat(
    prefix: str = "cat",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    expr: str = "sleepy",
    head_rot: Vec3 = (0, 0, 0),
    arm_l: Num = 0,
    arm_r: Num = -35,
    hold_mug: bool = False,
) -> str:
    """Emit the grumpy orange tabby bipedal cat in striped sky-blue pajamas."""
    lines = [f"# --- Grumpy Cat ({prefix}) expr={expr} ---"]
    body_xf = _world_chain(pos, yaw, pitch, roll, scale)
    head_xf = _world_chain(pos, yaw, pitch, roll, scale, head_rot=head_rot, is_head=True, head_pivot=(0, 0, 0.62))

    fur_orange = "#eb8c3c"
    fur_dark = "#c96620"
    cream = "#f7ead6"
    pj_blue = "#7eb8e2"
    pj_light = "#d4e8f7"

    # Chubby pajama torso with vertical light stripes
    torso = "sphere(0.210, segs=22, rings=14) | scale(1.06, 0.88, 1.05) | move(0, 0, 0.455)"
    _emit_part(lines, f"{prefix}_pj_body", torso, f'mat("plastic", color="{pj_blue}", color2="{pj_light}", shader="stripes", scale=28, roughness=0.72, wear=0)', body_xf)

    # Cream paws & chunky legs
    for sgn, side, swing in ((1, "l", arm_l), (-1, "r", arm_r)):
        sh = (sgn * 0.210, 0.0, 0.56)
        sl = f"join(sphere(0.070, segs=12, rings=10, at={_p3(*sh)}), tube([({_fmt(sh[0])},0,{_fmt(sh[2])}),({_fmt(sh[0]+sgn*0.025)},-0.02,0.40)], [0.068,0.062], segs=12)) | rot({_fmt(swing)},{_fmt(sgn*-10)},0,origin={_p3(*sh)})"
        _emit_part(lines, f"{prefix}_arm_{side}", sl, _mat_vinyl(pj_blue, roughness=0.72), body_xf)
        paw = f"sphere(0.058, segs=12, rings=10) | move({_fmt(sh[0]+sgn*0.025)},-0.025,0.365) | rot({_fmt(swing)},{_fmt(sgn*-10)},0,origin={_p3(*sh)})"
        _emit_part(lines, f"{prefix}_paw_{side}", paw, _mat_vinyl(cream, roughness=0.68), body_xf)

        lx = sgn * 0.095
        leg = f"cyl(0.072, 0.22, z0=0.08, segs=12) | move({_fmt(lx)},0,0)"
        _emit_part(lines, f"{prefix}_leg_{side}", leg, _mat_vinyl(pj_blue, roughness=0.72), body_xf)
        foot = f"sphere(0.072, segs=12, rings=8) | scale(0.95, 1.38, 0.68) | move({_fmt(lx)},-0.038,0.048)"
        _emit_part(lines, f"{prefix}_foot_{side}", foot, _mat_vinyl(cream, roughness=0.68), body_xf)

    # Tail curling up behind
    tail = "tube([(0,0.16,0.32),(0,0.32,0.36),(0.04,0.39,0.52),(0.02,0.35,0.68)], [0.048,0.046,0.044,0.036], segs=10)"
    _emit_part(lines, f"{prefix}_tail", tail, _mat_vinyl(fur_orange, roughness=0.68), body_xf)

    # Optional white ceramic mug in right paw (rotates cleanly with arm_r!)
    if hold_mug:
        mx, my, mz = -0.23, -0.05, 0.37
        mug = f"cyl(0.055, 0.115, at=({_fmt(mx)},{_fmt(my)},{_fmt(mz)}), segs=16) | bevel(top_rim, 0.006, segs=2)"
        mh = f"torus(0.032, 0.009, segs=14, rings=8) | rot(0,90,0) | move({_fmt(mx-0.055)},{_fmt(my)},{_fmt(mz)})"
        mug_geom = f"join({mug}, {mh}) | rot({_fmt(arm_r)},10,0,origin=(-0.21,0,0.56))"
        _emit_part(lines, f"{prefix}_mug", mug_geom, _mat_vinyl("#f7f8fa", roughness=0.14, clearcoat=0.75), body_xf)

    # Huge cute round cat head
    head_c = (0.0, 0.0, 0.90)
    head_r = (0.315, 0.295, 0.295)
    head = "sphere(0.295, segs=24, rings=16) | scale(1.07, 1.0, 0.98) | move(0, 0, 0.90)"
    _emit_part(lines, f"{prefix}_head", head, _mat_vinyl(fur_orange, roughness=0.66, sheen=0.15), head_xf)

    # Pointy cat ears + pink inner ear
    ears_o = (
        "join("
        "cone(0.095, 0.018, 0.17, at=(0.20, 0.02, 1.18)) | rot(0,20,0,origin=(0.20,0.02,1.18)), "
        "cone(0.095, 0.018, 0.17, at=(-0.20, 0.02, 1.18)) | rot(0,-20,0,origin=(-0.20,0.02,1.18))"
        ")"
    )
    ears_i = (
        "join("
        "cone(0.055, 0.010, 0.11, at=(0.198, -0.026, 1.168)) | rot(0,20,0,origin=(0.198,-0.026,1.168)), "
        "cone(0.055, 0.010, 0.11, at=(-0.198, -0.026, 1.168)) | rot(0,-20,0,origin=(-0.198,-0.026,1.168))"
        ")"
    )
    _emit_part(lines, f"{prefix}_ears", ears_o, _mat_vinyl(fur_orange, roughness=0.66), head_xf)
    _emit_part(lines, f"{prefix}_ears_inner", ears_i, _mat_vinyl("#eea1a8", roughness=0.58), head_xf)

    # Tabby forehead stripes
    stripes = (
        "join("
        "box(0.026, 0.06, 0.095, at=(0, -0.245, 1.095)) | rot(26,0,0,origin=(0,-0.245,1.095)), "
        "box(0.022, 0.05, 0.078, at=(0.062, -0.238, 1.085)) | rot(24,10,0,origin=(0.062,-0.238,1.085)), "
        "box(0.022, 0.05, 0.078, at=(-0.062, -0.238, 1.085)) | rot(24,-10,0,origin=(-0.062,-0.238,1.085))"
        ")"
    )
    _emit_part(lines, f"{prefix}_stripes", stripes, _mat_vinyl(fur_dark, roughness=0.68), head_xf)

    # Twin cream muzzle pads + whiskers
    muzzle = (
        "join("
        "sphere(0.072, segs=12, rings=10) | scale(1.1,0.75,0.85) | move(0.052,-0.278,0.805), "
        "sphere(0.072, segs=12, rings=10) | scale(1.1,0.75,0.85) | move(-0.052,-0.278,0.805)"
        ")"
    )
    _emit_part(lines, f"{prefix}_muzzle", muzzle, _mat_vinyl(cream, roughness=0.64), head_xf)

    whiskers = (
        "join("
        "tube([(0.09,-0.295,0.81),(0.24,-0.27,0.825)], 0.005, segs=6), "
        "tube([(0.09,-0.295,0.79),(0.24,-0.27,0.775)], 0.005, segs=6), "
        "tube([(-0.09,-0.295,0.81),(-0.24,-0.27,0.825)], 0.005, segs=6), "
        "tube([(-0.09,-0.295,0.79),(-0.24,-0.27,0.775)], 0.005, segs=6)"
        ")"
    )
    _emit_part(lines, f"{prefix}_whiskers", whiskers, _mat_vinyl("#f7f5f2", roughness=0.50), head_xf)

    _emit_face(
        lines,
        prefix,
        expr=expr,
        head_center=head_c,
        head_radii=head_r,
        skin_color=fur_orange,
        brow_color=fur_dark,
        head_xform=head_xf,
        nose_color="#ef8ea0",
        nose_r=0.028,
        eye_r=0.078,
        eye_dx=0.100,
        eye_y=-0.226,
        ears=False,
        iris_color="#4b2f16",
        mouth_z_off=-0.135,
    )
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 4. CHIBI ANIMATOR (Cobalt hoodie, oversized white headphones + pink earcups)
# ---------------------------------------------------------------------------
def emit_animator(
    prefix: str = "animator",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    expr: str = "wide",
    head_rot: Vec3 = (0, 0, 0),
    arm_l: Num = -55,
    arm_r: Num = -55,
    seated: bool = True,
) -> str:
    """Emit the chibi animator in cobalt-blue hoodie & glowing pink-earcup headphones."""
    lines = [f"# --- Chibi Animator ({prefix}) expr={expr} ---"]
    body_xf = _world_chain(pos, yaw, pitch, roll, scale)
    head_xf = _world_chain(pos, yaw, pitch, roll, scale, head_rot=head_rot, is_head=True, head_pivot=(0, 0, 0.67))

    skin = "#f0c8b0"
    hoodie = "#2b5bd7"
    pants = "#222938"

    torso = "sphere(0.188, segs=22, rings=14) | scale(1.02, 0.80, 1.06) | move(0, 0, 0.50)"
    hood = "torus(0.132, 0.048, segs=18, rings=10) | rot(16,0,0) | move(0, 0.032, 0.66)"
    _emit_part(lines, f"{prefix}_torso", f"join({torso}, {hood})", _mat_vinyl(hoodie, roughness=0.70, sheen=0.14), body_xf)

    _emit_humanoid_limbs(
        lines,
        prefix,
        skin_color=skin,
        sleeve_color=hoodie,
        pants_color=pants,
        shoe_color="#f0f2f6",
        body_xform=body_xf,
        arm_l=arm_l,
        arm_r=arm_r,
        seated=seated,
    )

    head_c = (0.0, 0.0, 0.96)
    head_r = (0.318, 0.295, 0.305)
    head = "join(cyl(0.078,0.13,z0=0.615,segs=14), sphere(0.305, segs=24, rings=16) | scale(1.045, 0.968, 1.0) | move(0, 0, 0.96))"
    _emit_part(lines, f"{prefix}_head", head, _mat_skin(skin, roughness=0.48, subsurface=0.18), head_xf)

    hair = "sphere(0.314, segs=20, rings=12) | scale(1.05, 0.98, 0.80) | move(0, 0.032, 1.055)"
    _emit_part(lines, f"{prefix}_hair", hair, _mat_vinyl("#2c221d", roughness=0.58), head_xf)

    # Oversized white headphones + glowing neon-pink earcups!
    hp_band = "arc_tube((0,0,0.985), 0.345, 0.325, start=5, end=175, r=0.028, segs=12)"
    hp_cups = (
        "join("
        "cyl(0.105, 0.088, axis=x, at=(0.335, 0.0, 0.96), segs=18) | bevel(all, 0.022, segs=2), "
        "cyl(0.105, 0.088, axis=x, at=(-0.335, 0.0, 0.96), segs=18) | bevel(all, 0.022, segs=2)"
        ")"
    )
    _emit_part(lines, f"{prefix}_headphones", f"join({hp_band}, {hp_cups})", _mat_vinyl("#f3f5f8", roughness=0.22, clearcoat=0.55), head_xf)

    glow_cups = (
        "join("
        "torus(0.068, 0.014, segs=18, rings=8) | rot(0,90,0) | move(0.382, 0.0, 0.96), "
        "torus(0.068, 0.014, segs=18, rings=8) | rot(0,90,0) | move(-0.382, 0.0, 0.96)"
        ")"
    )
    _emit_part(lines, f"{prefix}_hp_glow", glow_cups, _mat_emissive("#ff3e9e", emission=5.2), head_xf)

    _emit_face(
        lines,
        prefix,
        expr=expr,
        head_center=head_c,
        head_radii=head_r,
        skin_color=skin,
        brow_color="#2c221d",
        head_xform=head_xf,
        ears=False,
    )
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 5. GRANDMA (Silver hair bun, huge red glasses, purple hoodie, blinding teeth!)
# ---------------------------------------------------------------------------
def emit_grandma(
    prefix: str = "grandma",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    expr: str = "happy",
    head_rot: Vec3 = (0, 0, 0),
    arm_l: Num = 0,
    arm_r: Num = 0,
    blinding_teeth: bool = False,
) -> str:
    """Emit Grandma with silver hair bun, red round glasses, purple hoodie."""
    lines = [f"# --- Grandma ({prefix}) expr={expr} ---"]
    body_xf = _world_chain(pos, yaw, pitch, roll, scale)
    head_xf = _world_chain(pos, yaw, pitch, roll, scale, head_rot=head_rot, is_head=True, head_pivot=(0, 0, 0.66))

    skin = "#e2b99b"
    hoodie = "#7c48a8"
    pants = "#5d606c"

    torso = "sphere(0.195, segs=20, rings=14) | scale(1.06, 0.85, 1.05) | move(0, 0, 0.495)"
    _emit_part(lines, f"{prefix}_torso", torso, _mat_vinyl(hoodie, roughness=0.72, sheen=0.14), body_xf)

    _emit_humanoid_limbs(
        lines,
        prefix,
        skin_color=skin,
        sleeve_color=hoodie,
        pants_color=pants,
        shoe_color="#8a5f78",
        body_xform=body_xf,
        arm_l=arm_l,
        arm_r=arm_r,
    )

    head_c = (0.0, 0.0, 0.95)
    head_r = (0.315, 0.295, 0.305)
    head = "join(cyl(0.080,0.13,z0=0.61,segs=14), sphere(0.305, segs=24, rings=16) | scale(1.03, 0.96, 1.0) | move(0, 0, 0.95))"
    _emit_part(lines, f"{prefix}_head", head, _mat_skin(skin, roughness=0.52, subsurface=0.16), head_xf)

    hair = (
        "join("
        "sphere(0.312, segs=20, rings=12) | scale(1.04, 0.96, 0.80) | move(0, 0.032, 1.045), "
        "sphere(0.125, segs=14, rings=10) | move(0, 0.22, 1.24)"
        ")"
    )
    _emit_part(lines, f"{prefix}_hair", hair, _mat_vinyl("#dcdde2", roughness=0.62), head_xf)

    _emit_face(
        lines,
        prefix,
        expr=expr,
        head_center=head_c,
        head_radii=head_r,
        skin_color=skin,
        brow_color="#c6c8cf",
        head_xform=head_xf,
        blinding_teeth=blinding_teeth,
        eye_r=0.080,
    )
    _emit_glasses(lines, prefix, head_c, head_xf, frame_color="#d42e2e", rim_r=0.098, rim_t=0.017, shades=False, lens_alpha=0.12)
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 6. PINK DOG (Floppy ears, red collar + gold tag, big wide eyes, blinding teeth!)
# ---------------------------------------------------------------------------
def emit_dog(
    prefix: str = "dog",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    expr: str = "wide",
    head_rot: Vec3 = (0, 0, 0),
    wag: Num = 0,
    blinding_teeth: bool = False,
) -> str:
    """Emit the stylized pink cartoon dog with floppy ears and red collar."""
    lines = [f"# --- Pink Dog ({prefix}) expr={expr} ---"]
    body_xf = _world_chain(pos, yaw, pitch, roll, scale)
    head_xf = _world_chain(pos, yaw, pitch, roll, scale, head_rot=head_rot, is_head=True, head_pivot=(0, 0, 0.56))

    fur = "#e8a8a8"
    belly = "#f7e2e2"

    body = "sphere(0.165, segs=20, rings=12) | scale(0.92, 1.05, 1.25) | move(0, 0.04, 0.36)"
    _emit_part(lines, f"{prefix}_body", body, _mat_vinyl(fur, roughness=0.68, sheen=0.12), body_xf)

    # Soft rounded front legs & cute cream paws
    legs = (
        "join("
        "tube([(0.088,-0.04,0.28),(0.088,-0.06,0.06)], [0.058,0.046], segs=10), "
        "tube([(-0.088,-0.04,0.28),(-0.088,-0.06,0.06)], [0.058,0.046], segs=10)"
        ")"
    )
    _emit_part(lines, f"{prefix}_legs", legs, _mat_vinyl(fur, roughness=0.68, sheen=0.12), body_xf)
    paws = (
        "join("
        "sphere(0.062, segs=10, rings=8) | scale(0.92, 1.32, 0.68) | move(0.088, -0.082, 0.042), "
        "sphere(0.062, segs=10, rings=8) | scale(0.92, 1.32, 0.68) | move(-0.088, -0.082, 0.042), "
        "sphere(0.078, segs=10, rings=8) | scale(0.85, 1.25, 0.72) | move(0.11, 0.12, 0.058), "
        "sphere(0.078, segs=10, rings=8) | scale(0.85, 1.25, 0.72) | move(-0.11, 0.12, 0.058)"
        ")"
    )
    _emit_part(lines, f"{prefix}_paws", paws, _mat_vinyl(belly, roughness=0.68), body_xf)

    # Wagging tail
    tail = f"tube([(0,0.18,0.28),(0,0.32,0.38),(0,0.36,0.52)], [0.036,0.032,0.022], segs=8) | rot(0,{_fmt(wag)},0,origin=(0,0.18,0.28))"
    _emit_part(lines, f"{prefix}_tail", tail, _mat_vinyl(fur, roughness=0.68), body_xf)

    # Red collar + round gold tag
    collar = "torus(0.132, 0.024, segs=20, rings=8) | rot(10,0,0) | move(0, -0.02, 0.56)"
    _emit_part(lines, f"{prefix}_collar", collar, _mat_vinyl("#d92c2c", roughness=0.35, clearcoat=0.35), body_xf)
    tag = "cyl(0.032, 0.012, axis=y, at=(0, -0.155, 0.52), segs=14)"
    _emit_part(lines, f"{prefix}_tag", tag, _mat_chrome("#f0c243", roughness=0.18, metallic=0.95), body_xf)

    # Head + snout + adorable droopy floppy ears hanging downward!
    head_c = (0.0, -0.04, 0.80)
    head_r = (0.24, 0.24, 0.24)
    head = "sphere(0.235, segs=22, rings=14) | scale(1.02, 1.0, 0.98) | move(0, -0.04, 0.80)"
    ears = (
        "join("
        "sphere(0.108, segs=14, rings=10) | scale(0.46, 0.84, 1.62) | move(0.225, -0.02, 0.72) | rot(-8,-22,0,origin=(0.21,-0.02,0.88)), "
        "sphere(0.108, segs=14, rings=10) | scale(0.46, 0.84, 1.62) | move(-0.225, -0.02, 0.72) | rot(-8,22,0,origin=(-0.21,-0.02,0.88))"
        ")"
    )
    _emit_part(lines, f"{prefix}_head", f"join({head}, {ears})", _mat_vinyl(fur, roughness=0.66, sheen=0.12), head_xf)
    snout = "sphere(0.095, segs=14, rings=10) | scale(1.10, 1.20, 0.74) | move(0, -0.255, 0.72)"
    _emit_part(lines, f"{prefix}_snout", snout, _mat_vinyl(belly, roughness=0.66), head_xf)

    _emit_face(
        lines,
        prefix,
        expr=expr,
        head_center=head_c,
        head_radii=head_r,
        skin_color=fur,
        brow_color="#b86c6c",
        head_xform=head_xf,
        eye_dx=0.090,
        eye_y=-0.185,
        eye_z_off=0.032,
        eye_r=0.072,
        nose_color="#181515",
        nose_r=0.036,
        ears=False,
        blinding_teeth=blinding_teeth,
        mouth_z_off=-0.125,
    )
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 7. PIGEON (Plump smooth 3D pigeon — blue_gray or pink_plucked + wing flap!)
# ---------------------------------------------------------------------------
def emit_pigeon(
    prefix: str = "pigeon",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    variant: str = "blue_gray",
    wing_flap: Num = 0,
    blinding_teeth: bool = False,
) -> str:
    """Emit a plump stylized 3D pigeon (`blue_gray` or `pink_plucked`)."""
    lines = [f"# --- Pigeon ({prefix}) variant={variant} ---"]
    body_xf = _world_chain(pos, yaw, pitch, roll, scale)

    if variant == "pink_plucked":
        body_col = "#efb2b2"
        wing_col = "#de9292"
        neck_col = "#f5c2c2"
    else:
        body_col = "#7e8da0"
        wing_col = "#434e5e"
        neck_col = "#3f8e76"

    body = "sphere(0.165, segs=18, rings=12) | scale(0.95, 1.32, 0.92) | move(0, 0.04, 0.24)"
    head = "sphere(0.105, segs=16, rings=12) | move(0, -0.14, 0.39)"
    tail = "box(0.14, 0.22, 0.032, at=(0, 0.26, 0.22)) | rot(16,0,0,origin=(0,0.26,0.22)) | bevel(all, 0.012, segs=2)"
    _emit_part(lines, f"{prefix}_body", f"join({body}, {head}, {tail})", _mat_vinyl(body_col, roughness=0.58, sheen=0.14), body_xf)

    neck_ring = "torus(0.088, 0.022, segs=16, rings=8) | move(0, -0.12, 0.33)"
    _emit_part(lines, f"{prefix}_neck", neck_ring, _mat_vinyl(neck_col, roughness=0.36, metallic=0.25), body_xf)

    # Flapping wings
    wl = f"sphere(0.12, segs=12, rings=8) | scale(1.65, 0.72, 0.22) | move(0.22, 0.02, 0.27) | rot(0,{_fmt(_neg(wing_flap))},0,origin=(0.11,0.02,0.27))"
    wr = f"sphere(0.12, segs=12, rings=8) | scale(1.65, 0.72, 0.22) | move(-0.22, 0.02, 0.27) | rot(0,{_fmt(wing_flap)},0,origin=(-0.11,0.02,0.27))"
    _emit_part(lines, f"{prefix}_wings", f"join({wl}, {wr})", _mat_vinyl(wing_col, roughness=0.56), body_xf)

    # Orange beak & tiny feet
    beak = "cone(0.034, 0.005, 0.085, at=(0, -0.255, 0.382)) | rot(-90,0,0,origin=(0,-0.255,0.382))"
    feet = (
        "join("
        "cyl(0.012, 0.11, z0=0.0, at=(0.055, -0.02, 0.0), segs=8), "
        "cyl(0.012, 0.11, z0=0.0, at=(-0.055, -0.02, 0.0), segs=8), "
        "box(0.048, 0.075, 0.016, z0=0.0, at=(0.055, -0.04, 0.0)), "
        "box(0.048, 0.075, 0.016, z0=0.0, at=(-0.055, -0.04, 0.0))"
        ")"
    )
    _emit_part(lines, f"{prefix}_beak_feet", f"join({beak}, {feet})", _mat_vinyl("#f28b2c", roughness=0.38), body_xf)

    # Cute big glossy cartoon pigeon eyes
    eyes = "join(sphere(0.028, segs=10, rings=8, at=(0.072, -0.205, 0.422)), sphere(0.028, segs=10, rings=8, at=(-0.072, -0.205, 0.422)))"
    pupils = "join(sphere(0.015, segs=8, rings=6, at=(0.078, -0.228, 0.422)), sphere(0.015, segs=8, rings=6, at=(-0.078, -0.228, 0.422)))"
    _emit_part(lines, f"{prefix}_eyes", eyes, _mat_vinyl("#f8fafc", roughness=0.06, clearcoat=0.9), body_xf)
    _emit_part(lines, f"{prefix}_pupils", pupils, _mat_vinyl("#0d0d10", roughness=0.04, clearcoat=0.95), body_xf)

    if blinding_teeth:
        backing = "box(0.088, 0.018, 0.028, at=(0, -0.252, 0.356)) | bevel(all, 0.006, segs=2)"
        _emit_part(lines, f"{prefix}_mouth_blind", backing, _mat_vinyl("#2c0f14", roughness=0.45), body_xf)
        teeth_parts = []
        for tx in (-0.033, -0.011, 0.011, 0.033):
            ty_off = (tx * tx) * 8.0
            tz_off = (tx * tx) * 3.0
            yaw_t = -tx * 280.0
            teeth_parts.append(
                f"box(0.0185, 0.020, 0.026, at=(0,0,0)) | bevel(all, 0.0045, segs=2) "
                f"| rot(0,0,{_fmt(yaw_t)}) | move({_fmt(tx)},{_fmt(-0.262+ty_off)},{_fmt(0.356+tz_off)})"
            )
        _emit_part(lines, f"{prefix}_teeth_blind", f"join({', '.join(teeth_parts)})", _mat_emissive("#f7fbff", emission=5.8), body_xf)

    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 8. CHILDHOOD PEDIATRIC DENTIST VILLAIN (Purple suit, white hair/stache, visor!)
# ---------------------------------------------------------------------------
def emit_villain(
    prefix: str = "villain",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    pitch: Num = 0,
    roll: Num = 0,
    scale: Num = 1.0,
    expr: str = "wide",
    head_rot: Vec3 = (0, 0, 0),
    eye_look: Tuple[Num, Num] = (0, 0),
    arm_l: Num = 0,
    arm_r: Num = 0,
    seated: bool = False,
    show_visor: bool = False,
    visor_angle: Num = 0,
    tears_float: Num = 0,
) -> str:
    """Emit the older pediatric dentist villain in deep purple suit + X-ray visor."""
    lines = [f"# --- Villain ({prefix}) expr={expr} visor={show_visor} ---"]
    body_xf = _world_chain(pos, yaw, pitch, roll, scale)
    head_xf = _world_chain(pos, yaw, pitch, roll, scale, head_rot=head_rot, is_head=True, head_pivot=(0, 0, 0.67))

    skin = "#e0b898"
    suit = "#4a3278"
    suit_dark = "#2f1f52"
    white_hair = "#f0f2f5"

    torso = "sphere(0.195, segs=22, rings=14) | scale(1.04, 0.82, 1.08) | move(0, 0, 0.505)"
    skirt = "cyl(0.190, 0.14, z0=0.31, segs=20) | scale(1.04, 0.82, 1.0)"
    _emit_part(lines, f"{prefix}_suit", f"join({torso}, {skirt})", _mat_vinyl(suit, roughness=0.58, sheen=0.12), body_xf)

    collar = (
        "join("
        "box(0.08, 0.036, 0.14, at=(0.068,-0.148,0.59)) | rot(0,22,0,origin=(0.068,-0.148,0.59)), "
        "box(0.08, 0.036, 0.14, at=(-0.068,-0.148,0.59)) | rot(0,-22,0,origin=(-0.068,-0.148,0.59))"
        ")"
    )
    _emit_part(lines, f"{prefix}_collar", collar, _mat_vinyl(suit_dark, roughness=0.50), body_xf)

    buttons = (
        "join("
        "sphere(0.022, segs=12, rings=8, at=(0,-0.165,0.525)), "
        "sphere(0.022, segs=12, rings=8, at=(0,-0.165,0.445))"
        ")"
    )
    _emit_part(lines, f"{prefix}_buttons", buttons, _mat_chrome("#efc148", roughness=0.18, metallic=0.95), body_xf)

    _emit_humanoid_limbs(
        lines,
        prefix,
        skin_color=skin,
        sleeve_color=suit,
        pants_color=suit_dark,
        shoe_color="#18181d",
        body_xform=body_xf,
        arm_l=arm_l,
        arm_r=arm_r,
        seated=seated,
    )

    head_c = (0.0, 0.0, 0.96)
    head_r = (0.325, 0.30, 0.312)
    head = "join(cyl(0.082,0.14,z0=0.615,segs=14), sphere(0.310, segs=26, rings=18) | scale(1.048, 0.968, 1.0) | move(0, 0, 0.96))"
    _emit_part(lines, f"{prefix}_head", head, _mat_skin(skin, roughness=0.50, subsurface=0.18), head_xf)

    hair = (
        "join("
        "sphere(0.318, segs=22, rings=14) | scale(1.04, 0.97, 0.78) | move(0, 0.032, 1.072), "
        "box(0.085, 0.14, 0.14, at=(0.305,0.02,1.00)) | bevel(all, 0.025, segs=2), "
        "box(0.085, 0.14, 0.14, at=(-0.305,0.02,1.00)) | bevel(all, 0.025, segs=2)"
        ")"
    )
    _emit_part(lines, f"{prefix}_hair", hair, _mat_vinyl(white_hair, roughness=0.58), head_xf)

    _emit_face(
        lines,
        prefix,
        expr=expr,
        head_center=head_c,
        head_radii=head_r,
        skin_color=skin,
        brow_color=white_hair,
        head_xform=head_xf,
        eye_look=eye_look,
        mustache_color=white_hair,
        brow_thick=0.024,
        eye_r=0.088,
        tears_float=tears_float,
    )

    # Optional hinged dark-chrome X-ray helmet visor with glowing red-orange eye slits!
    if show_visor:
        vp = (0, 0.0, 0.96)
        # Curved front visor shell concentric with head (0=down covering eyes, 75..90=flipped up!)
        visor_shell = (
            "sphere(0.358, segs=24, rings=14) | cut(sphere(0.330, segs=20, rings=12)) "
            "| cut(box(0.9, 0.6, 0.9, at=(0, 0.28, 0))) "
            "| cut(box(0.9, 0.9, 0.5, at=(0, 0, -0.35))) "
            "| cut(box(0.9, 0.9, 0.5, at=(0, 0, 0.44))) "
            f"| move(0, 0, 0.96) | rot({_fmt(_neg(visor_angle))},0,0,origin={_p3(*vp)})"
        )
        _emit_part(lines, f"{prefix}_visor", visor_shell, _mat_chrome("#1b1f2a", roughness=0.14, metallic=0.92), head_xf)

        slits = (
            "join("
            "box(0.108, 0.024, 0.022, at=(0.102, -0.338, 0.975)) | bevel(all, 0.007, segs=2), "
            "box(0.108, 0.024, 0.022, at=(-0.102, -0.338, 0.975)) | bevel(all, 0.007, segs=2)"
            f") | rot({_fmt(_neg(visor_angle))},0,0,origin={_p3(*vp)})"
        )
        _emit_part(lines, f"{prefix}_visor_slits", slits, _mat_emissive("#ff3b1f", emission=6.5), head_xf)

    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------------------
# 9. CROWD PERSON (Lightweight animated cheering chibi bystander)
# ---------------------------------------------------------------------------
def emit_crowd_person(
    prefix: str = "crowd0",
    pos: Vec3 = (0, 0, 0),
    yaw: Num = 0,
    scale: Num = 1.0,
    skin_color: str = "#c68b59",
    shirt_color: str = "#e05a47",
    pants_color: str = "#2a354a",
    hair_color: str = "#1c1816",
    hair_style: str = "short",
    cheer_amp: float = 0.0,
    phase: float = 0.0,
    blinding_teeth: bool = False,
) -> str:
    """Emit a fast lightweight cheering chibi bystander for street crowds."""
    lines = [f"# --- Crowd Person ({prefix}) ---"]
    bounce = f"{_fmt(cheer_amp)}*abs(sin(t*7.2+{_fmt(phase)}))" if cheer_amp > 0 else 0
    b_pos = (pos[0], pos[1], _add(pos[2], bounce))
    body_xf = _world_chain(b_pos, yaw, 0, 0, scale)

    torso = "sphere(0.185, segs=14, rings=10) | scale(1.0, 0.80, 1.05) | move(0, 0, 0.49)"
    arm_wave = f"-145+20*sin(t*7.2+{_fmt(phase)})" if cheer_amp > 0 else -138
    arm_l = f"cyl(0.056, 0.28, z0=-0.14, at=(0.20,0,0.45), segs=8) | rot({_fmt(arm_wave)},-18,0,origin=(0.20,0,0.59))"
    arm_r = f"cyl(0.056, 0.28, z0=-0.14, at=(-0.20,0,0.45), segs=8) | rot({_fmt(arm_wave)},18,0,origin=(-0.20,0,0.59))"
    _emit_part(lines, f"{prefix}_shirt", f"join({torso},{arm_l},{arm_r})", _mat_vinyl(shirt_color, roughness=0.72), body_xf)

    legs = "join(cyl(0.064,0.34,z0=0.05,at=(0.085,0,0),segs=8), cyl(0.064,0.34,z0=0.05,at=(-0.085,0,0),segs=8))"
    _emit_part(lines, f"{prefix}_pants", legs, _mat_vinyl(pants_color, roughness=0.74), body_xf)

    head = "sphere(0.295, segs=16, rings=12) | move(0, 0, 0.94)"
    hands = (
        f"join("
        f"sphere(0.048, segs=8, rings=6, at=(0.20,0,0.30)) | rot({_fmt(arm_wave)},-18,0,origin=(0.20,0,0.59)),"
        f"sphere(0.048, segs=8, rings=6, at=(-0.20,0,0.30)) | rot({_fmt(arm_wave)},18,0,origin=(-0.20,0,0.59))"
        f")"
    )
    _emit_part(lines, f"{prefix}_skin", f"join({head},{hands})", _mat_skin(skin_color, roughness=0.52, subsurface=0.14), body_xf)

    if hair_style == "bun":
        hair = "join(sphere(0.298, segs=14, rings=10) | scale(1.03,0.96,0.78) | move(0,0.03,1.03), sphere(0.11,segs=10,rings=8,at=(0,0.20,1.22)))"
    elif hair_style == "afro":
        hair = "sphere(0.325, segs=14, rings=10) | move(0, 0.05, 1.05)"
    else:
        hair = "sphere(0.302, segs=14, rings=10) | scale(1.03,0.96,0.76) | move(0,0.03,1.04)"
    _emit_part(lines, f"{prefix}_hair", hair, _mat_vinyl(hair_color, roughness=0.62), body_xf)

    eyes = "join(sphere(0.068, segs=10, rings=8, at=(0.095,-0.225,0.955)), sphere(0.068, segs=10, rings=8, at=(-0.095,-0.225,0.955)))"
    pupils = "join(sphere(0.028, segs=8, rings=6, at=(0.095,-0.288,0.955)), sphere(0.028, segs=8, rings=6, at=(-0.095,-0.288,0.955)))"
    _emit_part(lines, f"{prefix}_eyes", eyes, _mat_vinyl("#f9fafc", roughness=0.08, clearcoat=0.8), body_xf)
    _emit_part(lines, f"{prefix}_pupils", pupils, _mat_vinyl("#111114", roughness=0.05), body_xf)

    if blinding_teeth:
        backing = "box(0.148, 0.024, 0.046, at=(0,-0.260,0.815)) | bevel(all, 0.010, segs=2)"
        _emit_part(lines, f"{prefix}_mouth_blind", backing, _mat_vinyl("#2c0f14", roughness=0.45), body_xf)
        teeth_parts = []
        for tx in (-0.060, -0.030, 0.0, 0.030, 0.060):
            ty_off = (tx * tx) * 4.5
            tz_off = (tx * tx) * 2.0
            yaw_t = -tx * 210.0
            teeth_parts.append(
                f"box(0.025, 0.028, 0.044, at=(0,0,0)) | bevel(all, 0.006, segs=2) "
                f"| rot(0,0,{_fmt(yaw_t)}) | move({_fmt(tx)},{_fmt(-0.274+ty_off)},{_fmt(0.815+tz_off)})"
            )
        _emit_part(lines, f"{prefix}_teeth_blind", f"join({', '.join(teeth_parts)})", _mat_emissive("#f7fbff", emission=5.6), body_xf)
    else:
        mouth = "sphere(0.048, segs=10, rings=8) | scale(1.2,0.4,0.8) | move(0,-0.262,0.815)"
        _emit_part(lines, f"{prefix}_mouth", mouth, _mat_vinyl("#3c1318", roughness=0.55), body_xf)

    return "\n".join(lines) + "\n"
