"""Pure Bob v1.3.1 animated 3D scene library for `doom-becomes-iron-man`.

6 bespoke Marvel diorama sets (zero coplanar floor flicker, zero CPU-only
fog/rain/fur, zero enumerate(), upright seamless `unit_quad.obj` backdrops,
scale-before-move transforms, and transparent FG occlusion passes).
"""
from __future__ import annotations

EP_REL = "episodes/doom-becomes-iron-man"
QUAD_OBJ = f"{EP_REL}/bob_sets/unit_quad.obj"
BD_DIR = f"{EP_REL}/assets/backdrops"


def _fmt_vec(v) -> str:
    return f"({v[0]:.4f}, {v[1]:.4f}, {v[2]:.4f})"


def _bob_keys_expr(key_list: list, default_ease: str = "smooth") -> str:
    items = []
    for k in key_list:
        kt = float(k[0])
        kv = k[1]
        ke = k[2] if len(k) > 2 and k[2] else None
        v_str = _fmt_vec(kv) if isinstance(kv, (list, tuple)) else f"{float(kv):.4f}"
        if ke:
            items.append(f'({kt:.4f}, {v_str}, "{ke}")')
        else:
            items.append(f"({kt:.4f}, {v_str})")
    return f'keys(t, [{", ".join(items)}], ease="{default_ease}")'


def _shake_expr(shakes: list[dict], axis: int) -> str:
    if not shakes:
        return "0"
    terms = []
    freq = [37.0, 29.0, 43.0][axis]
    phase = [0.0, 1.3, 2.7][axis]
    for sh in shakes:
        t0 = float(sh["at"])
        dur = float(sh.get("dur", 0.30))
        amp = float(sh.get("amp", 0.10)) * (0.45 if axis == 1 else 1.0)
        terms.append(
            f"(({amp:.4f} * (1.0 - clamp((t - {t0:.4f}) / {dur:.4f}, 0, 1)) "
            f"* sin((t - {t0:.4f}) * {freq:.1f} + {phase:.1f})) "
            f"if (t >= {t0:.4f} and t <= {t0 + dur:.4f}) else 0)"
        )
    return " + ".join(terms)


def build_camera_block(shot: dict) -> str:
    ck = shot["camKeys"]
    at_keys = [[k[0], k[1], k[4] if len(k) > 4 else None] for k in ck]
    lk_keys = [[k[0], k[2], k[4] if len(k) > 4 else None] for k in ck]
    fv_keys = [[k[0], k[3], k[4] if len(k) > 4 else None] for k in ck]
    at_e = _bob_keys_expr(at_keys, "smooth")
    lk_e = _bob_keys_expr(lk_keys, "smooth")
    fv_e = _bob_keys_expr(fv_keys, "smooth")

    shakes = shot.get("shakes", [])
    if shakes:
        sx = _shake_expr(shakes, 0)
        sy = _shake_expr(shakes, 1)
        sz = _shake_expr(shakes, 2)
        return (
            f"_cam_at = {at_e}\n"
            f"_cam_lk = {lk_e}\n"
            f"_cam_fv = {fv_e}\n"
            f"camera((_cam_at[0] + ({sx}), _cam_at[1] + ({sy}), _cam_at[2] + ({sz})), "
            f"(_cam_lk[0] + ({sx}) * 0.6, _cam_lk[1], _cam_lk[2] + ({sz}) * 0.6), fov=_cam_fv)\n"
        )
    return f"camera({at_e}, {lk_e}, fov={fv_e})\n"


def _backdrop_block(
    filename: str,
    w: float,
    h: float,
    y: float,
    z: float,
    emission: float = 1.20,
    name: str = "sky_backdrop",
) -> str:
    return (
        f'{name} = load("{QUAD_OBJ}") '
        f"| scale({w:.3f}, 1.0, {h:.3f}) | move(0, {y:.3f}, {z:.3f}) "
        f'| mat("{name}_m", texture="{BD_DIR}/{filename}", emissive="#ffffff", emission={emission:.2f}, roughness=1.0)\n'
    )


def _med_pod_bg() -> str:
    """Rear cradle, mattress, pillow, EKG monitor stand & cyan base glow (behind sleeping Tony)."""
    return """
# --- Glass Coma Med-Pod (Rear Half + EKG Stand) ---
_pod_x = -0.56
_pod_y = 0.28
_pod_base = box(1.24, 0.72, 0.24, z0=0.0) | bevel(all, 0.03, segs=1) | move(_pod_x, _pod_y, 0.0)
_pod_ped = box(0.92, 0.56, 0.22, z0=0.24) | move(_pod_x, _pod_y, 0.0)
_pod_trim = box(1.28, 0.76, 0.035, z0=0.455) | bevel(all, 0.008, segs=1) | move(_pod_x, _pod_y, 0.0)
_pod_headboard = box(0.24, 0.74, 1.38, z0=0.22) | bevel(all, 0.025, segs=1) | move(_pod_x - 0.56, _pod_y, 0.0)
_pod_back_arc = cyl(0.54, 1.32, segs=24) | scale(1.0, 0.24, 1.0) | move(_pod_x, _pod_y + 0.34, 1.12)
pod_shell = join([_pod_base, _pod_ped, _pod_headboard]) | mat("pod_white", color="#dce3ec", metallic=0.18, roughness=0.34, clearcoat=0.35)
pod_steel_rim = join([_pod_trim, _pod_back_arc]) | mat("pod_steel", color="#687687", metallic=0.78, roughness=0.28)
pod_mattress = box(1.02, 0.54, 0.14, z0=0.48) | bevel(all, 0.02, segs=1) | move(_pod_x + 0.04, _pod_y, 0.0) | mat("pod_sheet", color="#cde5f0", roughness=0.80)
pod_pillow = box(0.32, 0.44, 0.14, z0=0.60) | bevel(all, 0.05, segs=2) | rot(0, 14, 0) | move(_pod_x - 0.32, _pod_y, 0.0) | mat("pod_pill", color="#eff6ff", roughness=0.88)
pod_glow_strip = box(1.18, 0.04, 0.03, z0=0.47) | move(_pod_x, _pod_y - 0.36, 0.0) | mat("pod_cyan", color="#7cf4ff", emissive="#22ddff", emission=4.6 + 1.4 * sin(t * 3.8))
_pod_back_light = box(0.86, 0.05, 1.16, z0=0.52) | move(_pod_x + 0.04, _pod_y + 0.24, 0.0)
pod_inner_glow = _pod_back_light | mat("pod_inner_c", color="#68e2ff", emissive="#1ac8f5", emission=0.85 + 0.3 * sin(t * 3.2), alpha=0.45)

# EKG vertical monitor beside pod
_ekg_pole = cyl(0.032, 1.66, at=(_pod_x - 0.82, _pod_y + 0.10, 0.83), segs=12)
_ekg_foot = box(0.36, 0.34, 0.05, z0=0.0) | move(_pod_x - 0.82, _pod_y + 0.10, 0.0)
_ekg_frame = box(0.56, 0.08, 0.42) | bevel(all, 0.015, segs=1) | rot(0, 0, 14) | move(_pod_x - 0.78, _pod_y + 0.04, 1.78)
ekg_stand = join([_ekg_pole, _ekg_foot, _ekg_frame]) | mat("ekg_dark", color="#222a36", metallic=0.68, roughness=0.35)
ekg_screen = box(0.46, 0.02, 0.32) | rot(0, 0, 14) | move(_pod_x - 0.77, _pod_y - 0.005, 1.78) | mat("ekg_scr", color="#0c2630", emissive="#18d9a8", emission=1.8 + 0.9 * max(0, sin(t * 6.5)))
"""


def _med_pod_fg() -> str:
    """Translucent glass coma med-pod front dome/rim sitting IN FRONT of sleeping Tony."""
    return """
# --- Transparent FG Glass Coma Med-Pod Dome & Rim ---
_fg_x = -0.56
_fg_y = 0.00
_fg_glass = box(1.16, 0.045, 1.18) | bevel(all, 0.018, segs=1) | rot(-6, 0, 0) | move(_fg_x, _fg_y - 0.08, 1.06)
pod_fg_glass = _fg_glass | mat("pod_fg_glass_m", color="#9cf2ff", emissive="#22ccff", emission=0.65, roughness=0.08, alpha=0.22)
_fg_rail_b = box(1.24, 0.075, 0.065) | move(_fg_x, _fg_y - 0.14, 0.49)
_fg_rail_t = box(1.24, 0.065, 0.055) | move(_fg_x, _fg_y - 0.02, 1.66)
_fg_rib_l = box(0.055, 0.070, 1.22) | rot(-6, 0, 0) | move(_fg_x - 0.58, _fg_y - 0.08, 1.08)
_fg_rib_r = box(0.055, 0.070, 1.22) | rot(-6, 0, 0) | move(_fg_x + 0.58, _fg_y - 0.08, 1.08)
pod_fg_frame = join([_fg_rail_b, _fg_rail_t, _fg_rib_l, _fg_rib_r]) | mat("pod_fg_metal", color="#8596aa", metallic=0.84, roughness=0.24)
pod_fg_glow = box(1.12, 0.022, 0.020) | move(_fg_x, _fg_y - 0.16, 0.525) | mat("pod_fg_led", color="#7cf4ff", emissive="#24dcff", emission=3.8 + 1.2 * sin(t * 3.8))
"""


def _stark_lab_fg(shot: dict | None = None) -> str:
    return (
        _med_pod_fg()
        + """
world(top="#182a4a", horizon="#2a4870", bottom="#111926", strength=0.65)
light("area", at=(-0.6, -2.8, 2.8), look=(-0.56, 0.1, 1.1), color="#bdeeff", power=850, size=(2.2, 2.2))
light("area", at=(2.4, -2.2, 3.6), look=(-0.56, 0.0, 1.1), color="#ffe8c8", power=520, size=(2.0, 2.0))
"""
    )


def _build_stark_lab(shot: dict) -> str:
    opts = shot.get("setOpts", {})
    lighting = shot.get("lighting", "stark_lab_blue")
    is_coma = lighting == "stark_lab_coma"
    gantry_active = bool(opts.get("gantryActive", False))
    show_pod = bool(opts.get("showMedPod", False))
    show_console = bool(opts.get("showConsole", False))
    show_chair = bool(opts.get("showSwivelChair", False))

    src = """
# --- Stark Lab Floor (strict Z separation: sub -0.138..-0.018, tiles -0.018..0, trim 0..+0.012) ---
floor_sub = box(14.0, 14.0, 0.12, z0=-0.138) | mat("st_sub", color="#18202c", roughness=0.86)
_tile_a = [box(0.94, 0.94, 0.018, at=(-4.5 + ci * 1.0, -3.5 + ri * 1.0, -0.009)) for ri in range(10) for ci in range(10) if (ri + ci) % 2 == 0]
_tile_b = [box(0.94, 0.94, 0.018, at=(-4.5 + ci * 1.0, -3.5 + ri * 1.0, -0.009)) for ri in range(10) for ci in range(10) if (ri + ci) % 2 == 1]
floor_a = join(_tile_a) | flat() | mat("st_conc_a", color="#3a4554", roughness=0.52, wear=0.22)
floor_b = join(_tile_b) | flat() | mat("st_conc_b", color="#2f3947", roughness=0.56, wear=0.25)
_trim_strips = [
  box(0.06, 9.6, 0.012, z0=0.0) | move(-1.52, 0.8, 0.0),
  box(0.06, 9.6, 0.012, z0=0.0) | move(1.52, 0.8, 0.0),
  box(8.8, 0.06, 0.012, z0=0.0) | move(0.0, 1.85, 0.0),
]
_pad_ring = pipe(1.14, 1.06, 0.012, at=(0, 0.14, 0.006), segs=48)
floor_steel_trim = join(_trim_strips + [_pad_ring]) | mat("st_trim", color="#9aaab8", metallic=0.84, roughness=0.28)
_pad_led = pipe(1.06, 1.02, 0.010, at=(0, 0.14, 0.005), segs=48)
floor_arc_led = _pad_led | mat("st_led_c", color="#8ef6ff", emissive="#2ae0ff", emission=3.6 + 1.0 * sin(t * 3.0))

# --- Rear Window Wall + Side Walls ---
_win_cut = box(6.8, 1.2, 5.8, at=(0, 4.9, 3.8))
wall_rear = box(13.6, 0.44, 7.6, z0=0.0) | move(0, 4.9, 0.0) | cut(_win_cut) | flat() | mat("st_wall", color="#2b3442", roughness=0.58)
wall_side_l = box(0.42, 11.4, 7.6, z0=0.0) | move(-4.6, 0.0, 0.0) | flat() | mat("st_wall_l", color="#252e3a", roughness=0.62)
wall_side_r = box(0.42, 11.4, 7.6, z0=0.0) | move(4.6, 0.0, 0.0) | flat() | mat("st_wall_r", color="#252e3a", roughness=0.62)
ceiling_slab = box(10.0, 11.4, 0.36, z0=6.3) | move(0, 0.2, 0.0) | flat() | mat("st_ceil", color="#1e2530", roughness=0.68)

# Window mullions
_mull = [
  box(0.14, 0.24, 5.9, z0=0.85) | move(-3.4, 4.82, 0.0),
  box(0.14, 0.24, 5.9, z0=0.85) | move(-1.7, 4.82, 0.0),
  box(0.14, 0.24, 5.9, z0=0.85) | move(0.0, 4.82, 0.0),
  box(0.14, 0.24, 5.9, z0=0.85) | move(1.7, 4.82, 0.0),
  box(0.14, 0.24, 5.9, z0=0.85) | move(3.4, 4.82, 0.0),
  box(7.0, 0.26, 0.16, z0=0.85) | move(0.0, 4.82, 0.0),
  box(7.0, 0.22, 0.12, z0=3.55) | move(0.0, 4.82, 0.0),
  box(7.0, 0.26, 0.16, z0=6.12) | move(0.0, 4.82, 0.0),
]
win_mullions = join(_mull) | mat("st_mull", color="#1c232d", metallic=0.76, roughness=0.34)

# --- Recessed Illuminated Vertical Armor Alcoves (left & right flanking) ---
def _armor_bay(bx) = join([
  box(1.18, 0.64, 3.65, z0=0.0) | move(bx, 3.65, 0.0) | cut(box(0.86, 0.56, 3.12, z0=0.28) | move(bx, 3.45, 0.0)),
  cyl(0.42, 0.24, segs=24, at=(bx, 3.56, 0.14)),
])
armor_bays = join([_armor_bay(-2.22), _armor_bay(2.22)]) | mat("st_bay", color="#333f4f", metallic=0.68, roughness=0.36)
_bay_leds = [
  box(0.04, 0.04, 3.12, z0=0.28) | move(-2.65, 3.32, 0.0),
  box(0.04, 0.04, 3.12, z0=0.28) | move(-1.79, 3.32, 0.0),
  box(0.04, 0.04, 3.12, z0=0.28) | move(1.79, 3.32, 0.0),
  box(0.04, 0.04, 3.12, z0=0.28) | move(2.65, 3.32, 0.0),
  box(0.86, 0.06, 0.05, z0=3.36) | move(-2.22, 3.40, 0.0),
  box(0.86, 0.06, 0.05, z0=3.36) | move(2.22, 3.40, 0.0),
]
armor_bay_leds = join(_bay_leds) | mat("st_bay_led", color="#a6f7ff", emissive="#2bdcff", emission=4.2)

# Standby Iron Man silhouette bust in right alcove (left alcove empty!)
_bust_ped = cyl(0.18, 0.72, segs=16, at=(2.22, 3.56, 0.62))
_bust_torso = box(0.48, 0.26, 0.62) | bevel(all, 0.06, segs=1) | move(2.22, 3.56, 1.32)
_bust_head = cyl(0.15, 0.28, segs=16, at=(2.22, 3.56, 1.82))
_bust_arms = join([box(0.14, 0.16, 0.56) | move(1.88, 3.56, 1.32), box(0.14, 0.16, 0.56) | move(2.56, 3.56, 1.32)])
standby_suit = join([_bust_ped, _bust_torso, _bust_head, _bust_arms]) | mat("st_suit", color="#687a8d", metallic=0.86, roughness=0.26)
standby_arc = cyl(0.075, 0.06, axis=y, at=(2.22, 3.41, 1.40), segs=16) | mat("st_suit_arc", color="#b8f8ff", emissive="#3ee8ff", emission=5.5)

# Overhead structural ceiling light truss
_ceil_truss = [
  box(7.8, 0.24, 0.22, z0=5.35) | move(0, 1.2, 0.0),
  box(7.8, 0.24, 0.22, z0=5.35) | move(0, 2.8, 0.0),
  box(0.18, 6.2, 0.18, z0=5.42) | move(-2.4, 2.0, 0.0),
  box(0.18, 6.2, 0.18, z0=5.42) | move(2.4, 2.0, 0.0),
]
ceiling_truss = join(_ceil_truss) | mat("st_truss", color="#232b36", metallic=0.72, roughness=0.38)
ceiling_light_bars = join([
  box(2.2, 0.14, 0.05, z0=5.30) | move(-1.5, 1.2, 0.0),
  box(2.2, 0.14, 0.05, z0=5.30) | move(1.5, 1.2, 0.0),
]) | mat("st_clight", color="#e6f7ff", emissive="#8ee8ff", emission=3.6)
"""
    # Gantry articulated robotic arms (extra active on S02 suit-up!)
    ang_base = "28 + 18 * sin(t * 2.4)" if gantry_active else "8 + 4 * sin(t * 0.9)"
    ang_arm = "42 + 16 * cos(t * 2.8)" if gantry_active else "22 + 5 * cos(t * 1.1)"
    z_reach = "2.55" if gantry_active else "3.35"
    src += f"""
# --- Articulated Suspended Gantry Robot Arms (mathematically connected elbows!) ---
_g_ang1 = {ang_base}
_g_ang2 = {ang_arm}
_el_dx = 1.62 * sin(radians(_g_ang1))
_el_dz = 1.62 * cos(radians(_g_ang1))
_el_lx = -1.45 + _el_dx
_el_rx = 1.45 - _el_dx
_el_z = 5.25 - _el_dz
_arm_l_u = box(0.14, 0.14, 1.65) | move(0, 0, -0.825) | rot(0, -_g_ang1, 0) | move(-1.45, 0.72, 5.25)
_arm_l_l = box(0.10, 0.10, 1.25) | move(0, 0, -0.625) | rot(0, _g_ang2, 0) | move(_el_lx, 0.72, _el_z)
_arm_r_u = box(0.14, 0.14, 1.65) | move(0, 0, -0.825) | rot(0, _g_ang1, 0) | move(1.45, 0.72, 5.25)
_arm_r_l = box(0.10, 0.10, 1.25) | move(0, 0, -0.625) | rot(0, -_g_ang2, 0) | move(_el_rx, 0.72, _el_z)
gantry_arms = join([_arm_l_u, _arm_l_l, _arm_r_u, _arm_r_l]) | mat("st_gantry", color="#4e5c6e", metallic=0.84, roughness=0.28)
gantry_joints = join([
  sphere(0.13, at=(-1.45, 0.72, 5.25), segs=12, rings=8),
  sphere(0.13, at=(1.45, 0.72, 5.25), segs=12, rings=8),
  sphere(0.11, at=(_el_lx, 0.72, _el_z), segs=12, rings=8),
  sphere(0.11, at=(_el_rx, 0.72, _el_z), segs=12, rings=8),
]) | mat("st_gold_j", color="#d1a648", metallic=0.88, roughness=0.25)
"""

    if show_console:
        src += """
# --- Holographic Console Desk ---
_desk_ped = box(1.12, 0.48, 0.86, z0=0.0) | bevel(all, 0.025, segs=1) | move(0.42, 0.56, 0.0)
_desk_top = box(1.46, 0.68, 0.06, z0=0.86) | bevel(all, 0.015, segs=1) | move(0.42, 0.56, 0.0)
console_body = join([_desk_ped, _desk_top]) | mat("st_desk", color="#3a4554", metallic=0.72, roughness=0.32)
console_emitter = pipe(0.28, 0.22, 0.03, at=(0.42, 0.52, 0.935), segs=24) | mat("st_emit", color="#9cf7ff", emissive="#2ae0ff", emission=6.0 + 1.5 * sin(t * 5.0))
_holo_bars = [box(0.08, 0.02, 0.14 + 0.08 * sin(t * 4.0 + i * 1.1)) | move(0.18 + i * 0.12, 0.62, 1.10) for i in range(5)]
console_holo_bars = join(_holo_bars) | mat("st_holo_b", color="#8ef6ff", emissive="#3ce8ff", emission=3.8, alpha=0.68)
"""

    if show_pod:
        src += _med_pod_bg()

    if show_chair:
        src += """
# --- Executive Leather Swivel Chair (S24: sculpted wide high-back + chrome trim & armrests at x=0.70) ---
_ch_x = 0.70
_ch_y = 0.16
_ch_sw = 1.5 * sin(t * 1.1)
_ch_spokes = [box(0.060, 0.48, 0.046) | move(0, 0.22, 0.085) | rot(0, 0, i * 72 + _ch_sw) | move(_ch_x, _ch_y, 0.0) for i in range(5)]
_ch_casters = [cyl(0.036, 0.042, axis=x) | move(0, 0.45, 0.040) | rot(0, 0, i * 72 + _ch_sw) | move(_ch_x, _ch_y, 0.0) for i in range(5)]
_ch_stem = cyl(0.060, 0.44, at=(_ch_x, _ch_y, 0.29), segs=14)
_ch_arm_bar = box(1.04, 0.068, 0.050) | move(0.0, 0.02, 0.48)
_ch_arm_st_l = box(0.058, 0.068, 0.34) | move(-0.49, 0.02, 0.65)
_ch_arm_st_r = box(0.058, 0.068, 0.34) | move(0.49, 0.02, 0.65)
_ch_arm_l = box(0.10, 0.56, 0.066) | bevel(all, 0.018, segs=1) | move(-0.49, -0.04, 0.82)
_ch_arm_r = box(0.10, 0.56, 0.066) | bevel(all, 0.018, segs=1) | move(0.49, -0.04, 0.82)
_ch_arm_back_l = box(0.058, 0.26, 0.058) | move(-0.49, 0.16, 0.82)
_ch_arm_back_r = box(0.058, 0.26, 0.058) | move(0.49, 0.16, 0.82)
_ch_rail_l = box(0.055, 0.09, 0.88) | rot(-6, 0, 0) | move(-0.52, 0.11, 0.97)
_ch_rail_r = box(0.055, 0.09, 0.88) | rot(-6, 0, 0) | move(0.52, 0.11, 0.97)
_ch_head_top_trim = box(0.78, 0.09, 0.048) | rot(-6, 0, 0) | move(0.0, 0.28, 1.58)
_ch_head_trim_l = box(0.050, 0.09, 0.28) | rot(-6, 0, 0) | move(-0.38, 0.27, 1.45)
_ch_head_trim_r = box(0.050, 0.09, 0.28) | rot(-6, 0, 0) | move(0.38, 0.27, 1.45)
_ch_spine = box(0.14, 0.07, 0.92) | rot(-6, 0, 0) | move(0.0, 0.30, 0.94)
_ch_arms_silver = join([_ch_arm_bar, _ch_arm_st_l, _ch_arm_st_r, _ch_arm_l, _ch_arm_r, _ch_arm_back_l, _ch_arm_back_r, _ch_rail_l, _ch_rail_r, _ch_head_top_trim, _ch_head_trim_l, _ch_head_trim_r, _ch_spine]) | rot(0, 0, _ch_sw) | move(_ch_x, _ch_y, 0.0)
chair_chrome = join(_ch_spokes + [_ch_stem, _ch_arms_silver]) | mat("ch_chrome", color="#d8e2ee", metallic=0.90, roughness=0.22)
chair_casters = join(_ch_casters) | mat("ch_caster", color="#181c22", roughness=0.58)
_ch_seat = box(0.92, 0.62, 0.12) | bevel(all, 0.030, segs=1) | move(0, -0.02, 0.52)
_ch_back = box(0.92, 0.14, 0.86) | bevel(all, 0.042, segs=1) | rot(-6, 0, 0) | move(0, 0.22, 0.96)
_ch_neck = box(0.68, 0.15, 0.14) | bevel(all, 0.035, segs=1) | rot(-6, 0, 0) | move(0, 0.26, 1.35)
_ch_head = box(0.74, 0.16, 0.26) | bevel(all, 0.050, segs=1) | rot(-6, 0, 0) | move(0, 0.27, 1.45)
_ch_wing_l = box(0.16, 0.22, 0.86) | bevel(all, 0.030, segs=1) | rot(-6, 0, 18) | move(-0.46, 0.16, 0.97)
_ch_wing_r = box(0.16, 0.22, 0.86) | bevel(all, 0.030, segs=1) | rot(-6, 0, -18) | move(0.46, 0.16, 0.97)
chair_leather = join([_ch_seat, _ch_back, _ch_neck, _ch_head, _ch_wing_l, _ch_wing_r]) | rot(0, 0, _ch_sw) | move(_ch_x, _ch_y, 0.0) | mat("ch_leather", color="#1a1e26", roughness=0.38, wear=0.18)
"""

    src += "\n" + _backdrop_block(
        "stark_skyline_dusk.png", w=12.8, h=14.0, y=6.2, z=3.4, emission=1.20, name="stark_sky_bg"
    )

    if is_coma:
        src += """
world(top="#182a4a", horizon="#3e5f8c", bottom="#121822", strength=0.60)
light("area", at=(-0.6, -2.5, 4.2), look=(-0.3, 0.4, 1.1), color="#c8f2ff", power=1500, size=(3.0, 2.4))
light("area", at=(2.2, -2.4, 3.8), look=(0.6, 0.2, 1.2), color="#ffd8ad", power=1250, size=(2.6, 2.2))
light("point", at=(-0.56, 0.28, 1.25), color="#3ce8ff", power=180 + 40 * sin(t * 3.8))
"""
    else:
        src += """
world(top="#102446", horizon="#2a5788", bottom="#0f1722", strength=0.60)
light("area", at=(0.0, -2.4, 4.6), look=(0.0, 0.3, 1.3), color="#dff7ff", power=1700, size=(3.4, 2.4))
light("area", at=(-2.6, -1.6, 3.2), look=(0.0, 0.2, 1.2), color="#58dcff", power=1150, size=(2.2, 2.4))
light("area", at=(2.6, -1.6, 3.2), look=(0.0, 0.2, 1.2), color="#ffcf99", power=980, size=(2.2, 2.4))
light("point", at=(0.0, 0.14, 0.65), color="#3ae6ff", power=220 + 80 * sin(t * 4.5))
"""
    return src


def _build_warehouse_alley(shot: dict) -> str:
    opts = shot.get("setOpts", {})
    diablo_blast = bool(opts.get("diabloBlast", False))
    teleport_glow = bool(opts.get("teleportGlow", False))

    src = """
# --- Warehouse Alley Dual-Height Physical 3D Cobblestones (zero coplanar flicker!) ---
floor_mortar = box(16.0, 16.0, 0.12, z0=-0.138) | mat("wh_mortar", color="#1b1e24", roughness=0.92)
_cob_a = [box(0.56, 0.38, 0.018, at=(-3.6 + ci * 0.62 + (0.31 if ri % 2 else 0), -3.8 + ri * 0.44, -0.009)) for ri in range(15) for ci in range(13) if (ri + ci) % 2 == 0]
_cob_b = [box(0.56, 0.38, 0.016, at=(-3.6 + ci * 0.62 + (0.31 if ri % 2 else 0), -3.8 + ri * 0.44, -0.010)) for ri in range(15) for ci in range(13) if (ri + ci) % 2 == 1]
cobbles_a = join(_cob_a) | flat() | mat("wh_cob_a", color="#3a414c", roughness=0.40, wear=0.35)
cobbles_b = join(_cob_b) | flat() | mat("wh_cob_b", color="#2d333c", roughness=0.48, wear=0.40)
_curbs = [
  box(10.0, 0.64, 0.014, z0=0.0) | move(0, 2.55, 0.0),
  box(0.42, 9.0, 0.014, z0=0.0) | move(-2.85, 0.2, 0.0),
  box(0.42, 9.0, 0.014, z0=0.0) | move(2.85, 0.2, 0.0),
]
alley_curbs = join(_curbs) | flat() | mat("wh_curb", color="#50545e", roughness=0.78)

# --- Brick Side Walls + Arched Warehouse Portal ---
_arch_cut = box(3.4, 1.4, 3.6, z0=0.0) | add(cyl(1.7, 1.4, axis=y, at=(0, 0, 3.6), segs=28)) | move(0, 4.6, 0.0)
wall_back = box(11.6, 0.68, 7.6, z0=0.0) | move(0, 4.6, 0.0) | cut(_arch_cut) | flat() | mat("wh_brick", color="#6d3b32", color2="#4d2a24", shader="brick", scale=9.0, roughness=0.84, grime=0.55)
wall_left = box(0.55, 11.4, 7.6, z0=0.0) | move(-3.55, 0.2, 0.0) | flat() | mat("wh_brick_l", color="#62342c", color2="#46251f", shader="brick", scale=9.0, roughness=0.86, grime=0.60)
wall_right = box(0.55, 11.4, 7.6, z0=0.0) | move(3.55, 0.2, 0.0) | flat() | mat("wh_brick_r", color="#62342c", color2="#46251f", shader="brick", scale=9.0, roughness=0.86, grime=0.60)

# Arch voussoir rim & steel girders
_arch_rim = arc_tube((0, 4.24, 3.6), 1.72, 1.72, start=0, end=180, r=0.14, segs=28)
_girders = [
  box(7.2, 0.28, 0.28, z0=4.65) | move(0, 1.5, 0.0),
  box(7.2, 0.28, 0.28, z0=4.65) | move(0, 3.2, 0.0),
  box(0.24, 0.24, 5.2, z0=0.0) | move(-2.45, 2.35, 0.0),
  box(0.24, 0.24, 5.2, z0=0.0) | move(2.45, 2.35, 0.0),
  cyl(0.055, 5.0, at=(-3.10, 1.15, 2.50), segs=10),
  cyl(0.055, 5.0, at=(3.10, 1.15, 2.50), segs=10),
]
steel_girders = join(_girders + [_arch_rim]) | mat("wh_steel", color="#2c3138", metallic=0.78, roughness=0.46, dirt=0.45)

# --- Overhead Amber Industrial Lamps with Warm Cones ---
_l_sw = 2.4 * sin(t * 1.4)
_lamp_l_rod = cyl(0.025, 1.15) | move(0, 0, -0.575) | rot(0, _l_sw, 0) | move(-1.35, 0.85, 4.65)
_lamp_l_sh = cone(0.32, 0.10, 0.22) | move(0, 0, -1.16) | rot(0, _l_sw, 0) | move(-1.35, 0.85, 4.65)
_lamp_r_rod = cyl(0.025, 1.15) | move(0, 0, -0.575) | rot(0, -_l_sw, 0) | move(1.35, 1.25, 4.65)
_lamp_r_sh = cone(0.32, 0.10, 0.22) | move(0, 0, -1.16) | rot(0, -_l_sw, 0) | move(1.35, 1.25, 4.65)
lamp_shades = join([_lamp_l_rod, _lamp_l_sh, _lamp_r_rod, _lamp_r_sh]) | mat("wh_lamp", color="#25282c", metallic=0.68, roughness=0.42)
lamp_bulbs = join([
  sphere(0.09, segs=12, rings=8) | move(0, 0, -1.26) | rot(0, _l_sw, 0) | move(-1.35, 0.85, 4.65),
  sphere(0.09, segs=12, rings=8) | move(0, 0, -1.26) | rot(0, -_l_sw, 0) | move(1.35, 1.25, 4.65),
]) | mat("wh_bulb", color="#ffe4a3", emissive="#ff9e2c", emission=8.5)

# --- Stacked 3D Wooden Crates (left cluster grounded at z=0) ---
def _crate(s, x, y, z0, rz=0) = box(s, s, s, z0=0.0) | bevel(all, 0.02, segs=1) | rot(0, 0, rz) | move(x, y, z0)
crates_static = join([
  _crate(0.76, -1.92, 1.75, 0.0, 12),
  _crate(0.68, -1.95, 1.04, 0.0, -8),
  _crate(0.56, -1.88, 1.62, 0.76, 22),
  _crate(0.72, 2.02, 2.15, 0.0, -16),
]) | mat("wh_wood", color="#7c5634", roughness=0.78, plank=0.18, dirt=0.35)
"""

    if diablo_blast:
        src += """
# --- S03 Animated Tumbling Crates & Shattering Glowing Green Alchemy Vials ---
_bt = clamp(t - 0.42, 0, 2.5)
_c1 = box(0.66, 0.66, 0.66) | bevel(all, 0.02, segs=1) | rot(_bt * 165, _bt * 110, 14) | move(1.52 + _bt * 0.75, 1.05 + _bt * 0.55, max(0.33, 0.33 + _bt * 2.1 - 4.4 * _bt * _bt))
_c2 = box(0.48, 0.48, 0.48) | bevel(all, 0.018, segs=1) | rot(_bt * -190, _bt * 145, -24) | move(1.18 + _bt * 1.15, 0.78 + _bt * 0.72, max(0.24, 0.85 + _bt * 2.4 - 4.6 * _bt * _bt))
_spl = [
  box(0.28, 0.06, 0.04) | rot(_bt * (260 + i * 33), _bt * 180, i * 41)
  | move(0.95 + (i - 2.5) * 0.25 + _bt * (i - 2.0) * 0.65, 0.45 + _bt * 0.75, max(0.04, 0.72 + _bt * (1.8 + 0.3 * i) - 4.5 * _bt * _bt))
  for i in range(6)
]
blast_crates = join([_c1, _c2] + _spl) | mat("wh_blast_w", color="#8c6239", roughness=0.76)

_vshards = [
  cyl(0.032, 0.14, segs=8) | rot(_bt * (320 + i * 45), _bt * 240, i * 50)
  | move(0.88 + cos(radians(i * 45)) * _bt * 1.25, 0.28 + sin(radians(i * 45)) * _bt * 0.65, max(0.03, 0.92 + _bt * (2.2 + 0.18 * (i % 3)) - 4.8 * _bt * _bt))
  for i in range(8)
]
alchemy_vials = join(_vshards) | mat("wh_vial_g", color="#7dff9b", emissive="#22ff55", emission=6.5)
vial_puddle = cyl(0.46, 0.010, at=(1.02, 0.35, 0.006), segs=22) | mat("wh_pud_g", color="#3dff6e", emissive="#16dd48", emission=2.6, roughness=0.14)
"""
    else:
        src += """
# --- Scattered Glowing Green Alchemy Vials & Spilled Puddle ---
_v_stat = [
  cyl(0.036, 0.16, at=(1.08, 0.62, 0.08), segs=10),
  cyl(0.036, 0.16, rot=(88, 0, 28), at=(1.22, 0.48, 0.036), segs=10),
  cyl(0.032, 0.14, rot=(86, 0, -40), at=(0.92, 0.85, 0.032), segs=10),
]
alchemy_vials = join(_v_stat) | mat("wh_vial_s", color="#7cff9a", emissive="#22ff55", emission=5.2)
vial_puddle = cyl(0.32, 0.009, at=(1.14, 0.56, 0.005), segs=20) | mat("wh_pud_s", color="#39ff6a", emissive="#12cc40", emission=2.0, roughness=0.16)
"""

    if teleport_glow:
        src += """
_tp_r = 0.58 + 0.14 * sin(t * 9.0)
tp_floor_ring = pipe(_tp_r, _tp_r - 0.07, 0.012, at=(0.48, 0.08, 0.007), segs=32) | mat("wh_tp_r", color="#9effdf", emissive="#28ffa8", emission=5.8)
"""

    src += "\n" + _backdrop_block(
        "alley_rain_night.png", w=14.0, h=16.0, y=6.8, z=4.0, emission=1.18, name="alley_sky_bg"
    )
    src += """
world(top="#0f182a", horizon="#263855", bottom="#0b0d12", strength=0.60)
light("point", at=(-1.35, 0.85, 3.25), color="#ffaa48", power=2200)
light("point", at=(1.35, 1.25, 3.25), color="#ffb65c", power=1900)
light("area", at=(0.0, -3.6, 4.8), look=(0.0, 0.6, 1.1), color="#92baff", power=1150, size=(3.2, 2.6))
"""
    if diablo_blast:
        src += 'light("point", at=(0.88, 0.22, 1.15), color="#4dff7c", power=240 + 480 * (1.0 - clamp(abs(t - 0.44) / 0.25, 0, 1)))\n'
    return src


def _herbies_neon_strokes() -> str:
    """Crisp 3D glowing red neon tube letters spelling HERBIE'S on back wall!"""
    # Centered at x=0, y=3.62, z=3.35. Width ~ 2.9m, height ~ 0.42m.
    s = []
    def seg(x0, z0, x1, z1):
        cx = (x0 + x1) * 0.5
        cz = (z0 + z1) * 0.5
        dx = x1 - x0
        dz = z1 - z0
        ln = (dx * dx + dz * dz) ** 0.5
        import math
        ang = math.degrees(math.atan2(dx, dz))
        s.append(f"cyl(0.019, {ln:.4f}, segs=8) | rot(0, {ang:.2f}, 0) | move({cx:.4f}, 3.60, {cz:.4f})")

    z0, z1 = 3.16, 3.56
    zm = 3.36
    # H
    seg(-1.42, z0, -1.42, z1); seg(-1.18, z0, -1.18, z1); seg(-1.42, zm, -1.18, zm)
    # E
    seg(-1.02, z0, -1.02, z1); seg(-1.02, z1, -0.78, z1); seg(-1.02, zm, -0.84, zm); seg(-1.02, z0, -0.78, z0)
    # R
    seg(-0.62, z0, -0.62, z1); seg(-0.62, z1, -0.40, z1); seg(-0.40, z1, -0.40, zm); seg(-0.62, zm, -0.40, zm); seg(-0.52, zm, -0.38, z0)
    # B
    seg(-0.22, z0, -0.22, z1); seg(-0.22, z1, 0.00, z1); seg(0.00, z1, 0.00, z0); seg(-0.22, zm, 0.00, zm); seg(-0.22, z0, 0.00, z0)
    # I
    seg(0.18, z0, 0.18, z1); seg(0.12, z1, 0.24, z1); seg(0.12, z0, 0.24, z0)
    # E
    seg(0.40, z0, 0.40, z1); seg(0.40, z1, 0.64, z1); seg(0.40, zm, 0.58, zm); seg(0.40, z0, 0.64, z0)
    # '
    seg(0.78, 3.44, 0.80, 3.57)
    # S
    seg(0.94, z1, 1.18, z1); seg(0.94, z1, 0.94, zm); seg(0.94, zm, 1.18, zm); seg(1.18, zm, 1.18, z0); seg(0.94, z0, 1.18, z0)
    return "[\n  " + ",\n  ".join(s) + "\n]"


def _herbies_fg_barstools(shot: dict | None = None) -> str:
    """Transparent FG wooden barstool backs framing the bottom edge of S08."""
    return """
# --- Transparent FG Wooden Barstool Backs (S08) ---
def _fg_stool(sx, sy, rz) = join([
  box(0.44, 0.06, 0.34) | bevel(all, 0.015, segs=1) | move(0, 0, 0.72),
  cyl(0.022, 0.74, at=(-0.18, 0.0, 0.37), segs=10),
  cyl(0.022, 0.74, at=(0.18, 0.0, 0.37), segs=10),
  box(0.46, 0.08, 0.05, at=(0, 0, 0.52)),
]) | rot(0, 0, rz) | move(sx, sy, 0.0)
fg_stools_wood = join([
  _fg_stool(-0.98, -1.85, 16),
  _fg_stool(0.02, -1.96, -4),
  _fg_stool(1.00, -1.82, -18),
]) | mat("fg_st_wood", color="#3a2216", roughness=0.58)
fg_stools_vinyl = join([
  box(0.36, 0.075, 0.24) | bevel(all, 0.015, segs=1) | rot(0, 0, 16) | move(-0.98, -1.84, 0.72),
  box(0.36, 0.075, 0.24) | bevel(all, 0.015, segs=1) | rot(0, 0, -4) | move(0.02, -1.95, 0.72),
  box(0.36, 0.075, 0.24) | bevel(all, 0.015, segs=1) | rot(0, 0, -18) | move(1.00, -1.81, 0.72),
]) | mat("fg_st_red", color="#6d1c22", roughness=0.45)
world(top="#2b1616", horizon="#4a281d", bottom="#140c0a", strength=0.6)
light("area", at=(0, -3.8, 3.0), look=(0, -1.8, 0.6), color="#ffca88", power=950, size=(3.0, 2.0))
light("point", at=(0.0, 1.0, 3.2), color="#ff3b30", power=300)
"""


def _build_herbies_pub(shot: dict) -> str:
    opts = shot.get("setOpts", {})
    lighting = shot.get("lighting", "pub_warm_dim")
    is_breach = bool(opts.get("roofBreach", False)) or lighting == "pub_breach_flash"
    ceiling_crack = bool(opts.get("ceilingCrack", False) or opts.get("pubCracks", False))
    show_chalk = bool(opts.get("showChalkboard", True))
    neon_expr = _herbies_neon_strokes()
    neon_emit = "5.0 + 0.6 * sin(t * 7.5)" if (ceiling_crack and not is_breach) else "8.0 + 1.0 * sin(t * 7.5)"

    src = f"""
# --- Herbie's Pub Floor (strict Z separation: sub -0.138..-0.018, planks -0.018..0, trim 0..+0.012) ---
floor_sub = box(14.0, 14.0, 0.12, z0=-0.138) | mat("pb_sub", color="#20140e", roughness=0.88)
_pl_a = [box(0.54, 12.0, 0.018, at=(-5.6 + i * 1.12, 0.4, -0.009)) for i in range(11)]
_pl_b = [box(0.54, 12.0, 0.018, at=(-5.04 + i * 1.12, 0.4, -0.009)) for i in range(10)]
planks_a = join(_pl_a) | flat() | mat("pb_wood_a", color="#5b3a24", roughness=0.60, plank=0.54)
planks_b = join(_pl_b) | flat() | mat("pb_wood_b", color="#482c1b", roughness=0.64, plank=0.54)
brass_rail = join([
  box(7.8, 0.06, 0.012, z0=0.0) | move(0, 2.55, 0.0),
  box(0.06, 6.2, 0.012, z0=0.0) | move(-2.05, 0.5, 0.0),
  box(0.06, 6.2, 0.012, z0=0.0) | move(2.05, 0.5, 0.0),
]) | mat("pb_brass", color="#c6963e", metallic=0.84, roughness=0.30)

# --- Dive Bar Walls & Wainscot ---
wall_back = box(11.0, 0.45, 6.8, z0=0.0) | move(0, 4.15, 0.0) | flat() | mat("pb_brick", color="#4a2822", color2="#321a16", shader="brick", scale=9.5, roughness=0.86, grime=0.5)
wall_wain = box(10.8, 0.08, 1.35, z0=0.0) | move(0, 3.88, 0.0) | flat() | mat("pb_wain", color="#3a2316", roughness=0.66)
wall_left = box(0.45, 11.0, 6.8, z0=0.0) | move(-3.45, 0.2, 0.0) | flat() | mat("pb_side_l", color="#3d2218", roughness=0.72)
wall_right = box(0.45, 11.0, 6.8, z0=0.0) | move(3.45, 0.2, 0.0) | flat() | mat("pb_side_r", color="#3d2218", roughness=0.72)

# --- Back Bar & Bottle Silhouettes ---
bar_counter = box(4.6, 0.62, 1.08, z0=0.0) | move(0, 3.35, 0.0) | mat("pb_bar", color="#3f2416", roughness=0.52)
bar_top = box(4.8, 0.74, 0.06, z0=1.08) | bevel(all, 0.015, segs=1) | move(0, 3.35, 0.0) | mat("pb_bartop", color="#52301e", roughness=0.36)
_bottles = [cyl(0.042, 0.24 + 0.05 * (i % 3), at=(-1.65 + i * 0.24, 3.55, 1.30 + 0.025 * (i % 3)), segs=10) for i in range(15)]
bottles_amber = join(_bottles) | mat("pb_bot", color="#b86b24", emissive="#662208", emission=0.4, roughness=0.18)

# --- Glowing Red "HERBIE'S" Neon Sign ---
neon_frame = box(3.05, 0.10, 0.72) | move(-0.10, 3.74, 3.36) | mat("pb_nframe", color="#110e10", metallic=0.45, roughness=0.65)
neon_tubes = join({neon_expr}) | mat("pb_neon_red", color="#ff7777", emissive="#ff141c", emission={neon_emit})

# --- Dark Wood Booths Flanking Left & Right ---
def _booth(bx, rotz) = join([
  box(1.15, 0.62, 0.44, z0=0.0) | move(0, -0.58, 0.0),
  box(1.15, 0.18, 1.02, z0=0.0) | move(0, -0.82, 0.0),
  box(1.15, 0.62, 0.44, z0=0.0) | move(0, 0.58, 0.0),
  box(1.15, 0.18, 1.02, z0=0.0) | move(0, 0.82, 0.0),
  box(1.06, 0.64, 0.06, z0=0.72),
  cyl(0.055, 0.72, at=(0, 0, 0.36), segs=10),
]) | rot(0, 0, rotz) | move(bx, 1.45, 0.0)
booths_wood = join([_booth(-2.45, 90), _booth(2.45, -90)]) | mat("pb_booth", color="#3a2014", roughness=0.60)
_cush = [
  box(1.10, 0.56, 0.10, z0=0.44) | rot(0, 0, 90) | move(-1.87, 1.45, 0.0),
  box(1.10, 0.56, 0.10, z0=0.44) | rot(0, 0, -90) | move(1.87, 1.45, 0.0),
]
booths_red = join(_cush) | mat("pb_bred", color="#6d1c22", roughness=0.52)

# --- Green-Shaded Pool Lamps (widened clear of HERBIE'S neon!) ---
_pl_sw = 2.0 * sin(t * 1.5)
_p_rods = join([
  cyl(0.02, 0.72) | move(0, 0, -0.36) | rot(0, _pl_sw, 0) | move(-1.58, 1.10, 4.45),
  cyl(0.02, 0.72) | move(0, 0, -0.36) | rot(0, -_pl_sw, 0) | move(1.58, 1.10, 4.45),
])
_p_shades = join([
  cone(0.36, 0.10, 0.22) | move(0, 0, -0.82) | rot(0, _pl_sw, 0) | move(-1.58, 1.10, 4.45),
  cone(0.36, 0.10, 0.22) | move(0, 0, -0.82) | rot(0, -_pl_sw, 0) | move(1.58, 1.10, 4.45),
])
pool_lamp_rods = _p_rods | mat("pb_lrod", color="#b8923e", metallic=0.82, roughness=0.28)
pool_lamp_shades = _p_shades | mat("pb_lgreen", color="#18683a", roughness=0.30, clearcoat=0.5)
pool_lamp_bulbs = join([
  sphere(0.08, segs=12, rings=8) | move(0, 0, -0.92) | rot(0, _pl_sw, 0) | move(-1.58, 1.10, 4.45),
  sphere(0.08, segs=12, rings=8) | move(0, 0, -0.92) | rot(0, -_pl_sw, 0) | move(1.58, 1.10, 4.45),
]) | mat("pb_lbulb", color="#fff1c4", emissive="#ffbe55", emission=6.5)
"""

    if show_chalk:
        src += f"""
# --- Wall Chalkboard Frame + Textured 3D Slate (S08-S11 continuous perspective) ---
chalk_frame = box(2.12, 0.08, 1.38) | move(-0.18, 2.95, 2.15) | mat("pb_cf", color="#5a3822", roughness=0.62)
chalk_slate = box(1.94, 0.04, 1.20) | move(-0.18, 2.91, 2.15) | mat("pb_cs", color="#1b2622", roughness=0.92)
chalk_art = load("{QUAD_OBJ}") | scale(1.90, 1.0, 1.16) | move(-0.18, 2.875, 2.15) | mat("pb_chalk_art", texture="{BD_DIR}/pub_chalkboard.png", emissive="#ffffff", emission=0.72, roughness=1.0)
"""

    if is_breach:
        src += """
# --- S11 Roof Breach: Blown-Open Rafters + Cyan Sky Shaft + Bold Tumbling 3D Timber Beams & Bricks ---
rafters_broken = join([
  box(2.6, 0.28, 0.28) | rot(0, -28, 0) | move(-2.35, 0.65, 4.35),
  box(2.6, 0.28, 0.28) | rot(0, 26, 0) | move(2.35, 0.65, 4.35),
  box(7.2, 0.28, 0.28) | move(0, 2.25, 4.65),
  box(1.9, 0.24, 0.22) | rot(0, 38, 14) | move(-1.55, 1.95, 3.82),
  box(1.8, 0.24, 0.22) | rot(0, -34, -12) | move(1.62, 1.85, 3.74),
]) | mat("pb_raf_b", color="#3a2315", roughness=0.80)

_bt = clamp(t - 0.14, 0, 3.2)
_beams = [
  box(2.05, 0.24, 0.24) | rot(_bt * 128 + i * 28, _bt * 98 - i * 36, i * 30)
  | move((-1.05 + i * 0.56) + _bt * (-0.52 + i * 0.34), 0.22 + _bt * 0.42, max(0.14, 3.95 - 4.2 * _bt * _bt + _bt * 0.55))
  for i in range(5)
]
falling_beams = join(_beams) | mat("pb_fbeam", color="#684024", roughness=0.78)
_bricks = [
  box(0.30, 0.16, 0.14) | bevel(all, 0.014, segs=1) | rot(_bt * (215 + i * 33), _bt * 170, i * 38)
  | move(cos(radians(i * 26)) * (0.48 + _bt * 1.48), 0.24 + sin(radians(i * 26)) * _bt * 0.72, max(0.08, 3.85 + _bt * 0.65 - 4.6 * _bt * _bt))
  for i in range(14)
]
falling_bricks = join(_bricks) | mat("pb_fbrick", color="#8c392e", roughness=0.86)
world(top="#1a344c", horizon="#3a526e", bottom="#120c0c", strength=0.65)
light("point", at=(0.0, 0.16, 4.65), color="#56eaff", power=3400)
light("point", at=(0.0, 3.1, 3.35), color="#ff2a30", power=720)
light("area", at=(0.0, -3.5, 3.8), look=(0.0, 0.4, 1.2), color="#ffe0b8", power=1450, size=(3.2, 2.4))
"""
    else:
        src += """
# --- Intact Ceiling Rafters ---
rafters = join([
  box(7.2, 0.24, 0.24, z0=4.55) | move(0, 0.35, 0.0),
  box(7.2, 0.24, 0.24, z0=4.55) | move(0, 1.65, 0.0),
  box(7.2, 0.24, 0.24, z0=4.55) | move(0, 2.95, 0.0),
]) | mat("pb_raf", color="#331e12", roughness=0.78)
"""
        if ceiling_crack:
            src += """
# --- S10 Dramatic 3D Jagged Ceiling Crack Beams + Chunky Falling Plaster Debris ---
_cw = clamp(t - 0.15, 0, 2.4)
_sag = 0.22 * _cw
_crack_beams = [
  box(2.25, 0.18, 0.18) | rot(0, -16 - _cw * 8, 6) | move(-0.92, 2.15, 4.18 - _sag),
  box(2.25, 0.18, 0.18) | rot(0, 18 + _cw * 9, -5) | move(0.92, 2.15, 4.14 - _sag),
  box(1.55, 0.16, 0.14) | rot(8, -28 - _cw * 6, 12) | move(-0.42, 2.38, 3.92 - _sag * 0.9),
  box(1.55, 0.16, 0.14) | rot(-6, 26 + _cw * 7, -10) | move(0.46, 2.38, 3.88 - _sag * 0.9),
  box(0.14, 0.10, 0.68) | rot(10, 32, 0) | move(-0.18, 2.28, 3.86 - _sag),
  box(0.14, 0.10, 0.62) | rot(-8, -36, 0) | move(0.24, 2.28, 3.84 - _sag),
]
ceiling_crack_beams = join(_crack_beams) | mat("pb_crack_dark", color="#18100c", roughness=0.92)
_crack_jags = [
  box(0.95, 0.08, 0.11) | rot(0, -26 + (i % 2) * 52, 0) | move(-0.95 + i * 0.48, 2.72, 3.92 - _sag * 0.5)
  for i in range(5)
]
ceiling_crack_fissure = join(_crack_jags) | mat("pb_fissure", color="#0c0806", roughness=0.96)
_dust = [
  box(0.16 + 0.05 * (i % 3), 0.12 + 0.04 * (i % 2), 0.08 + 0.04 * (i % 2))
  | bevel(all, 0.015, segs=1)
  | rot(t * (165 + i * 28), t * (115 + i * 19), i * 33)
  | move(-1.12 + i * 0.20, 0.48 + (i % 3) * 0.32, 4.10 - (((t * (1.7 + 0.28 * (i % 4)) + i * 0.34) % 3.4)))
  for i in range(13)
]
ceiling_dust = join(_dust) | mat("pb_dust", color="#e0ceb0", roughness=0.90)
"""
        if ceiling_crack:
            src += """
world(top="#1f1414", horizon="#3e241b", bottom="#120c0a", strength=0.52)
light("point", at=(-1.05, 1.15, 3.05), color="#ffd288", power=760)
light("point", at=(1.05, 1.15, 3.05), color="#ffd288", power=760)
light("point", at=(0.0, 3.1, 3.35), color="#ff2a30", power=460)
light("area", at=(0.0, -3.5, 3.8), look=(0.0, 0.5, 1.3), color="#ffdfc0", power=680, size=(3.0, 2.2))
"""
        else:
            src += """
world(top="#1f1414", horizon="#3e241b", bottom="#120c0a", strength=0.58)
light("point", at=(-1.05, 1.15, 3.05), color="#ffd288", power=1400)
light("point", at=(1.05, 1.15, 3.05), color="#ffd288", power=1400)
light("point", at=(0.0, 3.1, 3.35), color="#ff2a30", power=850)
light("area", at=(0.0, -3.5, 3.8), look=(0.0, 0.5, 1.3), color="#ffdfc0", power=1050, size=(3.0, 2.2))
"""
    return src


def _shield_cell_lasers_fg(shot: dict | None = None) -> str:
    """Transparent FG glowing cyan vertical containment laser bars sitting IN FRONT of Doom (S16).
    Wide center gap (-0.34, +0.34) keeps Doom's eyes completely unobstructed."""
    return """
# --- Transparent FG Cyan Containment Laser Bars (S16: widened center gap clear of eyes!) ---
_lx = [-0.68, -0.34, 0.34, 0.68]
_vbars = [cyl(0.022, 2.85, at=(x, -0.22, 1.48), segs=12) for x in _lx]
_hbars = [
  cyl(0.016, 1.60, axis=x, at=(0.0, -0.22, 0.55), segs=10),
  cyl(0.016, 1.60, axis=x, at=(0.0, -0.22, 1.98), segs=10),
]
fg_laser_bars = join(_vbars + _hbars) | mat("fg_las_c", color="#b8f8ff", emissive="#22e0ff", emission=7.2 + 1.6 * sin(t * 11.0), alpha=0.82)
fg_laser_caps = join([
  box(1.68, 0.14, 0.10) | move(0.0, -0.22, 0.05),
  box(1.68, 0.14, 0.10) | move(0.0, -0.22, 2.92),
]) | mat("fg_las_st", color="#3a4552", metallic=0.82, roughness=0.30)
world(top="#2c0c12", horizon="#46141a", bottom="#12090c", strength=0.6)
light("point", at=(0.0, -0.5, 1.5), color="#3ce8ff", power=650)
"""


def _shield_fg(shot: dict | None = None) -> str:
    """Transparent FG occlusion pass for S.H.I.E.L.D. facility:
    - S12 (`deskInFg=True`): right-side steel intake desk top + front counter facade (x=0.08..1.65) in front of Maria Hill.
    - S16 (`showCellLasersFg=True`): glowing cyan containment laser bars in front of Doom."""
    opts = (shot or {}).get("setOpts", {})
    if opts.get("deskInFg", False) and not opts.get("showCellLasersFg", False):
        return """
# --- Transparent FG Right-Side Steel Intake Desk (S12: desk top lowered to z=0.72m, monitor far right) ---
_fg_d_body = box(1.57, 0.44, 0.66, z0=0.0) | bevel(all, 0.02, segs=1) | move(0.865, 0.10, 0.0)
_fg_d_top = box(1.62, 0.56, 0.06, z0=0.66) | bevel(all, 0.014, segs=1) | move(0.865, 0.10, 0.0)
_fg_d_trim = box(1.56, 0.04, 0.06) | move(0.865, -0.115, 0.58)
fg_intake_desk = join([_fg_d_body, _fg_d_top]) | mat("sh_desk_fg", color="#505e6e", metallic=0.74, roughness=0.34)
fg_intake_trim = _fg_d_trim | mat("sh_desk_trim_fg", color="#90a2b4", metallic=0.86, roughness=0.26)
fg_intake_crowbar = cyl(0.022, 0.48, axis=x, rot=(0, 0, 18), at=(0.38, -0.02, 0.742), segs=10) | mat("sh_cb_fg", color="#b8c4d0", metallic=0.92, roughness=0.22)
fg_intake_monitor = box(0.42, 0.06, 0.30) | rot(0, 0, -18) | move(1.22, 0.14, 0.87) | mat("sh_mon_fg", color="#222a34", metallic=0.72, roughness=0.30)
fg_intake_scr = box(0.36, 0.03, 0.23) | rot(0, 0, -18) | move(1.211, 0.112, 0.87) | mat("sh_mscr_fg", color="#8beeff", emissive="#22b8e8", emission=2.6)
world(top="#18222c", horizon="#2d3e4f", bottom="#11161c", strength=0.60)
light("area", at=(0.0, -3.2, 4.6), look=(0.8, 0.1, 1.0), color="#dceeff", power=1650, size=(3.4, 2.4))
light("area", at=(2.4, -1.2, 3.6), look=(0.8, 0.1, 1.0), color="#d0e8ff", power=860, size=(2.2, 2.2))
"""
    return _shield_cell_lasers_fg(shot)


def _build_shield_facility(shot: dict) -> str:
    opts = shot.get("setOpts", {})
    red_alert = bool(opts.get("redAlert", False)) or shot.get("lighting") == "shield_red_alert"
    show_desk = bool(opts.get("showIntakeDesk", False)) and not bool(opts.get("deskInFg", False))
    show_cell = bool(opts.get("showCell", False))
    spectral = bool(opts.get("spectralGlow", False))

    src = """
# --- S.H.I.E.L.D. Gunmetal Corridor Floor (strict Z separation: sub -0.138..-0.018, plates -0.018..0, hazard 0..+0.013) ---
floor_sub = box(14.0, 14.0, 0.12, z0=-0.138) | mat("sh_sub", color="#181e24", roughness=0.86)
_gp_a = [box(0.95, 0.95, 0.018, at=(-4.5 + ci * 1.0, -3.5 + ri * 1.0, -0.009)) for ri in range(10) for ci in range(10) if (ri + ci) % 2 == 0]
_gp_b = [box(0.95, 0.95, 0.018, at=(-4.5 + ci * 1.0, -3.5 + ri * 1.0, -0.009)) for ri in range(10) for ci in range(10) if (ri + ci) % 2 == 1]
plates_a = join(_gp_a) | flat() | mat("sh_pl_a", color="#3a4550", metallic=0.58, roughness=0.42)
plates_b = join(_gp_b) | flat() | mat("sh_pl_b", color="#303a45", metallic=0.62, roughness=0.46)
_haz_y = [box(0.22, 0.34, 0.013, z0=0.0) | move(sx, -2.5 + i * 0.68, 0.0) for sx in (-1.45, 1.45) for i in range(11)]
_haz_k = [box(0.22, 0.34, 0.013, z0=0.0) | move(sx, -2.16 + i * 0.68, 0.0) for sx in (-1.45, 1.45) for i in range(10)]
hazard_yellow = join(_haz_y) | flat() | mat("sh_hy", color="#e6b822", roughness=0.46)
hazard_black = join(_haz_k) | flat() | mat("sh_hk", color="#1b1f24", roughness=0.55)

# --- Steel Security Corridor Walls + Structural Ribs + Catwalk ---
wall_back = box(10.8, 0.48, 6.8, z0=0.0) | move(0, 4.15, 0.0) | flat() | mat("sh_wall", color="#2d3844", metallic=0.62, roughness=0.44)
wall_left = box(0.45, 11.4, 6.8, z0=0.0) | move(-3.4, 0.2, 0.0) | flat() | mat("sh_wl", color="#27313d", metallic=0.62, roughness=0.46)
wall_right = box(0.45, 11.4, 6.8, z0=0.0) | move(3.4, 0.2, 0.0) | flat() | mat("sh_wr", color="#27313d", metallic=0.62, roughness=0.46)
_ribs = [
  box(0.24, 0.34, 6.2, z0=0.0) | move(-2.45, 3.82, 0.0),
  box(0.24, 0.34, 6.2, z0=0.0) | move(2.45, 3.82, 0.0),
  box(0.24, 0.34, 6.2, z0=0.0) | move(-1.25, 3.82, 0.0),
  box(0.24, 0.34, 6.2, z0=0.0) | move(1.25, 3.82, 0.0),
  box(6.9, 0.44, 0.28, z0=4.55) | move(0, 2.2, 0.0),
  box(6.9, 0.22, 0.16, z0=4.65) | move(0, 0.8, 0.0),
]
steel_ribs = join(_ribs) | mat("sh_ribs", color="#465464", metallic=0.78, roughness=0.34)
wall_led_strips = join([
  box(0.06, 0.05, 3.2, z0=0.65) | move(-1.25, 3.63, 0.0),
  box(0.06, 0.05, 3.2, z0=0.65) | move(1.25, 3.63, 0.0),
]) | mat("sh_led", color="#cceeff", emissive="#5ac8ff", emission=3.4)
shield_crest = join([
  pipe(0.56, 0.46, 0.06, rot=(90, 0, 0), at=(0, 3.86, 2.75), segs=28),
  box(0.68, 0.06, 0.12) | rot(0, 14, 0) | move(-0.22, 3.85, 2.84),
  box(0.68, 0.06, 0.12) | rot(0, -14, 0) | move(0.22, 3.85, 2.84),
  box(0.14, 0.06, 0.56) | move(0.0, 3.85, 2.70),
  box(0.42, 0.06, 0.10) | move(0.0, 3.85, 2.66),
]) | mat("sh_crest", color="#8da6be", metallic=0.86, roughness=0.26)
"""

    if show_desk:
        src += """
# --- S12 Steel Intake Security Counter ---
_d_body = box(2.35, 0.68, 0.94, z0=0.0) | bevel(all, 0.02, segs=1) | move(0.08, 0.22, 0.0)
_d_top = box(2.48, 0.82, 0.06, z0=0.94) | bevel(all, 0.014, segs=1) | move(0.08, 0.22, 0.0)
intake_desk = join([_d_body, _d_top]) | mat("sh_desk", color="#505e6e", metallic=0.74, roughness=0.34)
intake_crowbar = cyl(0.024, 0.56, axis=x, rot=(0, 0, 22), at=(-0.48, 0.04, 1.03), segs=10) | mat("sh_cb", color="#b8c4d0", metallic=0.92, roughness=0.22)
intake_monitor = box(0.46, 0.06, 0.34) | rot(0, 0, -18) | move(0.84, 0.34, 1.24) | mat("sh_mon", color="#222a34", metallic=0.72, roughness=0.30)
intake_scr = box(0.40, 0.02, 0.26) | rot(0, 0, -18) | move(0.83, 0.30, 1.24) | mat("sh_mscr", color="#8beeff", emissive="#22b8e8", emission=2.6)
"""

    if show_cell:
        src += """
# --- S16 Containment Cell Chamber & Steel Chair ---
_c_back = box(1.92, 0.14, 2.95, z0=0.0) | move(0.0, 1.02, 0.0)
_c_sl = box(0.14, 1.32, 2.95, z0=0.0) | move(-0.92, 0.42, 0.0)
_c_sr = box(0.14, 1.32, 2.95, z0=0.0) | move(0.92, 0.42, 0.0)
_c_chair = join([
  box(0.56, 0.48, 0.08, z0=0.44) | move(0.0, 0.42, 0.0),
  cyl(0.05, 0.44, at=(0.0, 0.42, 0.22), segs=12),
  box(0.56, 0.08, 0.56, z0=0.52) | move(0.0, 0.64, 0.0),
])
cell_chamber = join([_c_back, _c_sl, _c_sr, _c_chair]) | mat("sh_cell", color="#3a4552", metallic=0.76, roughness=0.36)
cell_glow_trim = join([
  box(0.06, 0.06, 2.8, z0=0.08) | move(-0.82, -0.18, 0.0),
  box(0.06, 0.06, 2.8, z0=0.08) | move(0.82, -0.18, 0.0),
]) | mat("sh_ctrim", color="#9cf7ff", emissive="#20dcff", emission=5.4)
"""

    if red_alert:
        src += """
# --- Spinning Red Alert Beacons ---
_b_ang = t * 280.0
_b_l = box(0.24, 0.14, 0.16) | rot(0, 0, _b_ang) | move(-1.45, 0.95, 4.18)
_b_r = box(0.24, 0.14, 0.16) | rot(0, 0, -_b_ang) | move(1.45, 0.95, 4.18)
alert_beacons = join([_b_l, _b_r]) | mat("sh_beacon", color="#ff8080", emissive="#ff1a22", emission=9.0 + 3.5 * abs(sin(t * 6.5)))
alert_domes = join([
  sphere(0.18, at=(-1.45, 0.95, 4.18), segs=14, rings=10),
  sphere(0.18, at=(1.45, 0.95, 4.18), segs=14, rings=10),
]) | mat("sh_adome", color="#ff4444", emissive="#cc1018", emission=2.0, alpha=0.32)
world(top="#2c0f16", horizon="#4a1820", bottom="#120c10", strength=0.60)
light("point", at=(-1.45, 0.95, 3.85), color="#ff242c", power=1500 + 950 * abs(sin(t * 6.5)))
light("point", at=(1.45, 0.95, 3.85), color="#ff242c", power=1500 + 950 * abs(cos(t * 6.5)))
light("area", at=(0.0, -3.2, 4.0), look=(0.0, 0.3, 1.1), color="#c8e6ff", power=980, size=(3.0, 2.4))
"""
    else:
        src += """
world(top="#18222c", horizon="#2d3e4f", bottom="#11161c", strength=0.60)
light("area", at=(0.0, -3.2, 4.6), look=(0.0, 0.4, 1.2), color="#dceeff", power=1650, size=(3.4, 2.4))
light("area", at=(-2.4, -1.2, 3.6), look=(0.0, 0.4, 1.2), color="#98c8ff", power=920, size=(2.2, 2.2))
light("area", at=(2.4, -1.2, 3.6), look=(0.0, 0.4, 1.2), color="#d0e8ff", power=860, size=(2.2, 2.2))
"""
        if spectral:
            src += 'light("point", at=(-0.56, 0.20, 0.95), color="#4dff9b", power=420 + 140 * sin(t * 4.2))\n'
    return src


def _apartment_table_block(lift_cloche: bool = False) -> str:
    src = """
# --- White-Cloth Dinner Table + Brass Candlesticks ---
_tx = 0.22
_ty = 0.12
_tbl_base = cyl(0.28, 0.06, at=(_tx, _ty, 0.03), segs=18)
_tbl_ped = cyl(0.065, 0.72, at=(_tx, _ty, 0.39), segs=14)
table_stand = join([_tbl_base, _tbl_ped]) | mat("ap_tb_st", color="#3a2315", roughness=0.56)
table_cloth = join([
  cyl(0.56, 0.05, at=(_tx, _ty, 0.76), segs=28),
  pipe(0.58, 0.54, 0.24, at=(_tx, _ty, 0.64), segs=28),
]) | mat("ap_cloth", color="#efe9dc", roughness=0.86)
table_plate = cyl(0.22, 0.03, at=(_tx, _ty, 0.80), segs=24) | mat("ap_plate", color="#fbfbfd", roughness=0.22)
table_pasta = sphere(0.14, segs=16, rings=10) | scale(1.15, 1.0, 0.45) | move(_tx, _ty, 0.83) | mat("ap_pasta", color="#e09a3c", roughness=0.65)
_c_l = cyl(0.045, 0.24, at=(_tx - 0.34, _ty + 0.12, 0.90), segs=12)
_c_r = cyl(0.045, 0.24, at=(_tx + 0.34, _ty + 0.12, 0.90), segs=12)
candlesticks = join([_c_l, _c_r]) | mat("ap_brass", color="#d8a83e", metallic=0.88, roughness=0.24)
candle_flames = join([
  sphere(0.028, at=(_tx - 0.34, _ty + 0.12, 1.068), segs=10, rings=8),
  sphere(0.028, at=(_tx + 0.34, _ty + 0.12, 1.068), segs=10, rings=8),
]) | mat("ap_cfl", color="#ffe896", emissive="#ffaa22", emission=7.5 + 1.5 * sin(t * 15.0))
"""
    if lift_cloche:
        src += """
# --- S14 Sculpted Gleaming 3D Silver Serving Cloche Levitated Cleanly Right Over Table by Doom's Raised Left Hand ---
_cl_dx = keys(t, [(0.0, 0.0), (0.45, 0.03), (1.50, 0.08, "out"), (3.292, 0.10, "smooth")])
_cl_dz = keys(t, [(0.0, 0.02), (0.45, 0.08), (1.50, 0.22, "out"), (3.292, 0.24, "smooth")])
_cl_ry = keys(t, [(0.0, 0.0), (0.45, -3.0), (1.50, -8.0, "out"), (3.292, -10.0, "smooth")])
_cl_dome = sphere(0.20, segs=28, rings=14) | cut(box(0.56, 0.56, 0.30, at=(0, 0, -0.15)))
_cl_rim = pipe(0.225, 0.185, 0.024, at=(0, 0, 0.012), segs=28)
_cl_stem = cyl(0.016, 0.044, at=(0, 0, 0.212), segs=12)
_cl_knob = sphere(0.034, at=(0, 0, 0.246), segs=14, rings=10)
silver_cloche = join([_cl_dome, _cl_rim, _cl_stem, _cl_knob]) | rot(0, _cl_ry, 0) | move(_tx + _cl_dx, _ty, 0.82 + _cl_dz) | mat("ap_cloche", color="#dfe6ee", metallic=0.92, roughness=0.14)
cloche_magic_ring = torus(0.265, 0.012, segs=28, rings=10) | rot(0, _cl_ry, 0) | move(_tx + _cl_dx, _ty, 0.825 + _cl_dz) | mat("ap_cloche_mg", color="#68ffbe", emissive="#22ff88", emission=4.2 + 1.4 * sin(t * 7.0))
"""
    return src


def _apartment_door_jamb_fg(shot: dict | None = None) -> str:
    """Transparent FG occlusion pass for Brooklyn apartment:
    - S13 (`showDoorJambFg=True`): door jamb + open door leaf + candlelit dinner table.
    - S14 (`tableInFg=True`, `showDoorJambFg=False`): candlelit dinner table + candlesticks ONLY."""
    opts = (shot or {}).get("setOpts", {})
    show_jamb = bool(opts.get("showDoorJambFg", False))
    show_table_fg = bool(opts.get("tableInFg", False))
    lift_cloche = bool(opts.get("liftCloche", False))
    src = ""
    if show_jamb:
        src += """
# --- Transparent FG Apartment Door Jamb & Open Door Edge (S13) ---
fg_jamb_l = box(0.24, 0.26, 3.2, z0=0.0) | move(-1.18, -1.85, 0.0) | mat("fg_jamb_m", color="#3a2314", roughness=0.58)
fg_jamb_r = box(0.18, 0.22, 3.2, z0=0.0) | move(1.22, -1.85, 0.0) | mat("fg_jamb_r", color="#3a2314", roughness=0.58)
fg_header = box(2.68, 0.26, 0.20, z0=3.02) | move(0.02, -1.85, 0.0) | mat("fg_hdr_m", color="#3a2314", roughness=0.58)
fg_door_leaf = box(0.08, 0.56, 3.04, z0=0.0) | rot(0, 0, -28) | move(-1.02, -1.56, 0.0) | mat("fg_dl_m", color="#5a3620", roughness=0.54)
"""
    if show_table_fg:
        src += _apartment_table_block(lift_cloche=lift_cloche)
    src += """
world(top="#40241c", horizon="#a85c3a", bottom="#1c120d", strength=0.6)
light("area", at=(0.85, 3.6, 2.85), look=(-0.2, 0.2, 1.0), color="#ffb878", power=2100, size=(2.4, 2.8))
light("area", at=(-0.4, -3.4, 3.4), look=(0.0, 0.2, 1.0), color="#ffead0", power=1250, size=(3.0, 2.4))
light("point", at=(0.22, 0.24, 1.25), color="#ffc866", power=125 + 25 * sin(t * 14.0))
"""
    return src


def _build_ben_apartment(shot: dict) -> str:
    opts = shot.get("setOpts", {})
    show_table = bool(opts.get("showDinnerTable", False)) and not bool(opts.get("tableInFg", False))
    lift_cloche = bool(opts.get("liftCloche", False))

    src = """
# --- Brooklyn Apartment Floor (strict Z separation: sub -0.138..-0.018, oak -0.018..0, rug 0..+0.014) ---
floor_sub = box(14.0, 14.0, 0.12, z0=-0.138) | mat("ap_sub", color="#2c1d12", roughness=0.88)
_oak_a = [box(0.54, 12.0, 0.018, at=(-5.6 + i * 1.12, 0.4, -0.009)) for i in range(11)]
_oak_b = [box(0.54, 12.0, 0.018, at=(-5.04 + i * 1.12, 0.4, -0.009)) for i in range(10)]
oak_a = join(_oak_a) | flat() | mat("ap_oak_a", color="#9c6a3e", roughness=0.52, plank=0.54)
oak_b = join(_oak_b) | flat() | mat("ap_oak_b", color="#855832", roughness=0.56, plank=0.54)
rug_border = box(3.25, 2.45, 0.012, z0=0.0) | move(0.0, 0.42, 0.0) | mat("ap_rug_b", color="#5e2324", roughness=0.92)
rug_center = box(2.85, 2.05, 0.014, z0=0.0) | move(0.0, 0.42, 0.0) | mat("ap_rug_c", color="#b88d5c", roughness=0.92)

# --- Terracotta Brooklyn Brick Back Wall + Tall Sunset Window ---
_win_cut = box(2.35, 1.2, 3.05, z0=0.95) | move(0.85, 4.15, 0.0)
wall_back = box(10.8, 0.46, 6.8, z0=0.0) | move(0, 4.15, 0.0) | cut(_win_cut) | flat() | mat("ap_brick", color="#a34d36", color2="#7a3524", shader="brick", scale=9.0, roughness=0.84, grime=0.35)
wall_left = box(0.45, 11.4, 6.8, z0=0.0) | move(-3.55, 0.2, 0.0) | flat() | mat("ap_side_l", color="#7e5b44", roughness=0.78)
wall_right = box(0.45, 11.4, 6.8, z0=0.0) | move(3.55, 0.2, 0.0) | flat() | mat("ap_side_r", color="#7e5b44", roughness=0.78)
_trim = [
  box(10.4, 0.14, 0.24, z0=0.0) | move(0, 3.88, 0.0),
  box(2.55, 0.56, 0.12, z0=0.90) | move(0.85, 4.10, 0.0),
  box(2.55, 0.54, 0.12, z0=3.98) | move(0.85, 4.10, 0.0),
  box(0.12, 0.54, 3.16, z0=0.92) | move(-0.36, 4.10, 0.0),
  box(0.12, 0.54, 3.16, z0=0.92) | move(2.06, 4.10, 0.0),
  box(0.05, 0.08, 3.04, z0=0.96) | move(0.85, 4.08, 0.0),
  box(2.35, 0.08, 0.06, z0=2.48) | move(0.85, 4.08, 0.0),
]
ap_trim = join(_trim) | mat("ap_trim", color="#3a2315", roughness=0.58)

# --- Framed Fantastic Four Wall Plaque ---
ff_frame = box(1.10, 0.08, 1.10) | move(-1.25, 3.86, 2.52) | mat("ap_ff_fr", color="#3f2414", roughness=0.54)
ff_field = box(0.92, 0.05, 0.92) | move(-1.25, 3.83, 2.52) | mat("ap_ff_bl", color="#2360a8", roughness=0.45)
ff_ring = pipe(0.36, 0.28, 0.04, rot=(90, 0, 0), at=(-1.25, 3.80, 2.52), segs=28) | mat("ap_ff_w1", color="#f2f6fb", roughness=0.38)
ff_four = join([
  box(0.075, 0.04, 0.42) | move(-1.17, 3.80, 2.52),
  box(0.28, 0.04, 0.075) | move(-1.24, 3.80, 2.48),
  box(0.075, 0.04, 0.28) | rot(0, 24, 0) | move(-1.28, 3.80, 2.60),
]) | mat("ap_ff_w2", color="#f2f6fb", roughness=0.38)

# Cozy side bookshelf & lamp clutter
bookshelf = box(0.46, 1.45, 2.25, z0=0.0) | move(-2.85, 2.45, 0.0) | mat("ap_bs", color="#4e2e1a", roughness=0.62)
_books = [box(0.26, 0.14, 0.28 + 0.06 * (i % 3)) | move(-2.72, 1.95 + i * 0.18, 1.42) for i in range(6)]
books_row = join(_books) | mat("ap_bks", color="#2e5266", roughness=0.72)
"""

    if show_table:
        src += _apartment_table_block(lift_cloche=lift_cloche)

    src += "\n" + _backdrop_block(
        "brooklyn_sunset.png", w=6.8, h=8.8, y=5.5, z=2.7, emission=1.18, name="bk_sunset_bg"
    )
    src += """
world(top="#482838", horizon="#d97b4c", bottom="#241612", strength=0.62)
light("area", at=(0.85, 3.6, 2.85), look=(-0.2, 0.2, 1.0), color="#ffb878", power=2200, size=(2.4, 2.8))
light("area", at=(-0.4, -3.4, 3.6), look=(0.0, 0.3, 1.1), color="#ffead0", power=1250, size=(3.0, 2.4))
light("point", at=(0.22, 0.24, 1.25), color="#ffc866", power=110 + 25 * sin(t * 14.0))
"""
    return src


def _pegasus_barricade_fg(shot: dict | None = None) -> str:
    """Transparent FG concrete security barricade with hazard stripes framing S22.
    Lowered -0.26m in Z (top edge z=0.36m, hazard stripe on lower face below y=83%)."""
    return """
# --- Transparent FG Concrete Security Barricade (S22: lowered -0.26m, stripe below captions!) ---
_bar_body = box(2.85, 0.34, 0.18, z0=0.0) | bevel(all, 0.03, segs=1) | move(0.0, -1.92, 0.0)
_bar_top = box(2.82, 0.18, 0.22, z0=0.14) | bevel(all, 0.03, segs=1) | move(0.0, -1.92, 0.0)
fg_barricade = join([_bar_body, _bar_top]) | mat("fg_bar_c", color="#68707a", roughness=0.86, dirt=0.4)
_hy = [box(0.24, 0.03, 0.11) | move(-1.12 + i * 0.44, -2.095, 0.105) for i in range(6)]
_hk = [box(0.20, 0.03, 0.11) | move(-0.90 + i * 0.44, -2.095, 0.105) for i in range(5)]
fg_bar_hy = join(_hy) | mat("fg_bar_y", color="#eab820", roughness=0.46)
fg_bar_hk = join(_hk) | mat("fg_bar_k", color="#1b1e24", roughness=0.56)
world(top="#2b0c12", horizon="#66141a", bottom="#12090c", strength=0.6)
light("area", at=(0, -3.8, 2.8), look=(0, -1.9, 0.3), color="#ffcaaa", power=1100, size=(3.0, 2.0))
light("point", at=(0, 1.0, 3.8), color="#ff3a22", power=1100)
"""


def _build_pegasus_courtyard(shot: dict) -> str:
    opts = shot.get("setOpts", {})
    show_rift = bool(opts.get("showRift", True))
    show_embers = bool(opts.get("showEmbers", True))
    tribeam = bool(opts.get("tribeamFlash", False)) or shot.get("lighting") == "tribeam_white_flash"
    rift_closing = bool(opts.get("riftClosing", False))
    rift_scale = float(opts.get("riftScale", 1.05))

    src = """
# --- Project P.E.G.A.S.U.S. Concrete Plaza (strict Z separation: sub -0.138..-0.018, slabs -0.018..0, curbs 0..+0.014) ---
floor_sub = box(20.0, 20.0, 0.12, z0=-0.138) | mat("pg_sub", color="#1b1d22", roughness=0.92)
_sl_a = [box(1.16, 1.16, 0.018, at=(-4.8 + ci * 1.2, -3.6 + ri * 1.2, -0.009)) for ri in range(10) for ci in range(9) if (ri + ci) % 2 == 0]
_sl_b = [box(1.16, 1.16, 0.018, at=(-4.8 + ci * 1.2, -3.6 + ri * 1.2, -0.009)) for ri in range(10) for ci in range(9) if (ri + ci) % 2 == 1]
slabs_a = join(_sl_a) | flat() | mat("pg_sl_a", color="#4e545e", roughness=0.76, wear=0.35)
slabs_b = join(_sl_b) | flat() | mat("pg_sl_b", color="#424852", roughness=0.80, wear=0.40)
_curbs = [
  box(12.0, 0.34, 0.014, z0=0.0) | move(0, 3.85, 0.0),
  box(0.24, 9.0, 0.014, z0=0.0) | move(-3.2, 0.4, 0.0),
  box(0.24, 9.0, 0.014, z0=0.0) | move(3.2, 0.4, 0.0),
]
plaza_curbs = join(_curbs) | flat() | mat("pg_curb", color="#6a707a", roughness=0.72)
_lane_stripes = [box(0.22, 0.72, 0.014, z0=0.0) | move(sx, -1.6 + i * 1.35, 0.0) for sx in (-2.05, 2.05) for i in range(4)]
plaza_stripes = join(_lane_stripes) | flat() | mat("pg_stripe", color="#d8a820", roughness=0.52)

# --- Perimeter Chain-Link Steel Fence Posts & Rails + Radar Towers ---
_fposts = [cyl(0.045, 2.25, at=(-4.2 + i * 1.2, 4.15, 1.125), segs=8) for i in range(8)]
_frails = [
  cyl(0.03, 8.6, axis=x, at=(0.0, 4.15, 2.20), segs=8),
  cyl(0.025, 8.6, axis=x, at=(0.0, 4.15, 1.15), segs=8),
  cyl(0.025, 8.6, axis=x, at=(0.0, 4.15, 0.22), segs=8),
]
_fdiag = [box(0.022, 0.022, 2.35) | rot(0, 28, 0) | move(-3.6 + i * 1.2, 4.15, 1.15) for i in range(7)]
fence_steel = join(_fposts + _frails + _fdiag) | mat("pg_fence", color="#3a424d", metallic=0.80, roughness=0.44)

# Twin Radar Towers rising against hellfire sky
def _tower(tx) = join([
  box(0.32, 0.32, 5.2, z0=0.0) | move(tx, 5.4, 0.0),
  box(0.95, 0.95, 0.22, z0=4.95) | move(tx, 5.4, 0.0),
  box(0.45, 0.45, 0.45, z0=0.0) | move(tx, 5.4, 0.0),
])
radar_towers = join([_tower(-2.95), _tower(2.95)]) | mat("pg_twr", color="#2d343d", metallic=0.76, roughness=0.46)
_r_ang = t * 55.0
radar_dishes = join([
  cyl(0.68, 0.14, segs=18) | rot(70, 0, _r_ang) | move(-2.95, 5.4, 5.55),
  cyl(0.68, 0.14, segs=18) | rot(70, 0, -_r_ang) | move(2.95, 5.4, 5.55),
]) | mat("pg_dish", color="#7e8896", metallic=0.82, roughness=0.34)
tower_beacons = join([
  sphere(0.11, at=(-2.95, 5.4, 6.25), segs=10, rings=8),
  sphere(0.11, at=(2.95, 5.4, 6.25), segs=10, rings=8),
]) | mat("pg_tbc", color="#ff6a6a", emissive="#ff1c24", emission=7.5 + 3.0 * abs(sin(t * 4.5)))

# Side concrete bunker pilasters
bunkers = join([
  box(1.2, 4.8, 3.8, z0=0.0) | move(-4.3, 1.8, 0.0),
  box(1.2, 4.8, 3.8, z0=0.0) | move(4.3, 1.8, 0.0),
]) | mat("pg_bunk", color="#3a3f46", roughness=0.82)
"""

    if show_rift:
        if rift_closing:
            r_expr = f"max(0.18, {rift_scale:.3f} * 1.48 * (1.0 - clamp((t - 1.55) / 1.05, 0, 0.88)) + 0.10 * sin(t * 14.0))"
        else:
            r_expr = f"{rift_scale:.3f} * (1.42 + 0.14 * sin(t * 5.2))"
        src += f"""
# --- Pulsing Crimson Hellfire Sky Rift Ring & Shards ---
_rf_r = {r_expr}
_rf_y = 6.2
_rf_z = 3.65
hellfire_rift_ring = torus(_rf_r, 0.16, segs=44, rings=12) | rot(90, 0, t * 42.0) | move(0.0, _rf_y, _rf_z)
  | mat("pg_rift", color="#ff5522", emissive="#ff2408", emission=4.8 + 1.4 * sin(t * 8.0))
_rshard = [
  box(0.18, 0.12, 0.56) | rot(0, i * 30 + t * 55.0, 0)
  | move(cos(radians(i * 30 + t * 38.0)) * (_rf_r + 0.28), _rf_y - 0.15, _rf_z + sin(radians(i * 30 + t * 38.0)) * (_rf_r + 0.28))
  for i in range(12)
]
hellfire_shards = join(_rshard) | mat("pg_rsh", color="#ff8844", emissive="#ff2208", emission=6.5)
"""

    if show_embers:
        src += """
# --- Animated Rising Glowing Lava-Ember Shards ---
_emb = [
  box(0.09, 0.06, 0.16) | rot(t * (180 + i * 25), t * 140, i * 36)
  | move(sin(t * 1.4 + i * 1.7) * (1.4 + 0.3 * (i % 3)),
         1.2 + (i % 4) * 0.72,
         0.25 + ((t * (1.25 + 0.22 * (i % 4)) + i * 0.43) % 4.6))
  for i in range(12)
]
lava_embers = join(_emb) | mat("pg_emb", color="#ffcc66", emissive="#ff4411", emission=8.0)
"""

    src += "\n" + _backdrop_block(
        "pegasus_hellfire_sky.png", w=22.0, h=24.0, y=9.5, z=5.0, emission=1.20, name="pegasus_sky_bg"
    )

    if tribeam:
        src += """
# --- S23 Blinding White-Cyan Tri-Beam Flash Lighting ---
_fl = 1.0 - clamp(abs(t - 0.35) / 0.55, 0, 0.65)
world(top="#2c1220", horizon="#784248", bottom="#18141c", strength=0.72)
light("area", at=(-0.4, -2.8, 2.2), look=(0.4, 0.2, 1.3), color="#dff9ff", power=2200 + 2600 * _fl, size=(3.2, 2.6))
light("point", at=(-0.2, 0.15, 1.35), color="#58f0ff", power=1400 + 2200 * _fl)
light("point", at=(0.55, 0.25, 1.45), color="#ffaa40", power=900 + 1200 * _fl)
light("point", at=(0.0, 5.2, 3.6), color="#ff2a14", power=1600)
"""
    else:
        src += """
world(top="#240b12", horizon="#681c1a", bottom="#120c10", strength=0.62)
light("area", at=(-2.4, -3.4, 4.2), look=(0.0, 0.3, 1.2), color="#ff7a52", power=1850, size=(3.2, 2.8))
light("area", at=(2.4, -2.6, 3.8), look=(0.0, 0.3, 1.2), color="#9bc8ff", power=1150, size=(2.6, 2.4))
light("point", at=(0.0, 4.8, 3.6), color="#ff2814", power=2200 + 500 * sin(t * 5.2))
"""
    return src


BUILDERS = {
    "stark_lab": _build_stark_lab,
    "warehouse_alley": _build_warehouse_alley,
    "herbies_pub": _build_herbies_pub,
    "shield_facility": _build_shield_facility,
    "ben_apartment": _build_ben_apartment,
    "pegasus_courtyard": _build_pegasus_courtyard,
}

FG_BUILDERS = {
    "stark_lab": _stark_lab_fg,
    "herbies_pub": _herbies_fg_barstools,
    "ben_apartment": _apartment_door_jamb_fg,
    "shield_facility": _shield_fg,
    "pegasus_courtyard": _pegasus_barricade_fg,
}


def build_shot_pipe(
    shot: dict,
    size: tuple[int, int] = (720, 1280),
    spp: int = 12,
    bounces: int = 3,
    fps: int = 24,
    fg_only: bool = False,
) -> str:
    set_name = shot["set"]
    if fg_only:
        assert set_name in FG_BUILDERS, f"No FG occlusion builder for set {set_name} ({shot['id']})"
        body = FG_BUILDERS[set_name](shot)
    else:
        body = BUILDERS[set_name](shot)
    n_frames = int(shot["endFrame"]) - int(shot["startFrame"])
    shutter = 0.0 if fg_only else float(shot.get("shutter", 0.28))
    transparent = "true" if fg_only else "false"
    cam_block = build_camera_block(shot)
    render_block = (
        f"render(size=({size[0]}, {size[1]}), spp={spp}, bounces={bounces}, "
        f"frames={n_frames}, fps={fps}, shutter={shutter:.2f}, "
        f'ground=false, transparent={transparent}, tonemap="aces")\n'
    )
    header = (
        f"# Auto-generated pure Bob v1.3.1 shot: {shot['id']} ({set_name}"
        f"{' FG OCCLUSION' if fg_only else ''})\n"
        f"# Frames: {shot['startFrame']}..{shot['endFrame']} ({n_frames}f @ {fps}fps)\n"
    )
    return header + body + "\n" + cam_block + render_block
