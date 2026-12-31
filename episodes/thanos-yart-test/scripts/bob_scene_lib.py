"""Pure Bob v1.3.3 Animated 3D Diorama Scene Library for `thanos-yart-test`.

5 bespoke story-native MCU sets matching our 9.4/10 Pure Bob thumbnail craft:
  1. sanctuary_ii_bridge   — Ribbed obsidian command bridge, throne, holographic war-table, space nebula & drifting asteroids
  2. titan_ruins           — Warm amber-ochre alien wasteland, tilted monolith rings, Q-Ship wreck, therapy boulder, animated Moon Drop!
  3. sanctuary_training_pit— Industrial riveted gladiator ring, upper catwalk rail, swinging surgical spotlight & animated 3D wrench
  4. vormir_cliff          — Jagged obsidian cliff altar, twin monolith pillars, glowing violet eclipse mist chasm
  5. wakanda_snap_clearing — Exact 9.4/10 Wakanda twilight/golden clearing + animated Snap whiteout + 3D path-traced feast mound!

Rules strictly enforced:
  - Physical Z-separation on ALL floor/stripe layers (ZERO coplanar floor blinking!)
  - ZERO CPU-only fog/rain/fur; ZERO enumerate()
  - Scale-before-move on every scaled shape
  - Smooth 24fps keys(t, ...) camera motion + trauma camera shake
  - Transparent FG occlusion passes (`fg_only=True`) locked to exact same camera!
"""
from __future__ import annotations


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
        dur = float(sh.get("dur", 0.32))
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

    hh = float(shot.get("handheld", 0.022))
    hh_x = f"({hh:.4f} * (0.65 * sin(t * 2.1 + 0.4) + 0.35 * sin(t * 4.7 + 1.9)))" if hh > 0 else "0"
    hh_z = f"({hh * 0.85:.4f} * (0.60 * cos(t * 1.8 + 1.1) + 0.40 * sin(t * 3.9 + 2.5)))" if hh > 0 else "0"

    shakes = shot.get("shakes", [])
    sx = _shake_expr(shakes, 0) if shakes else "0"
    sy = _shake_expr(shakes, 1) if shakes else "0"
    sz = _shake_expr(shakes, 2) if shakes else "0"

    return (
        f"_cam_at = {at_e}\n"
        f"_cam_lk = {lk_e}\n"
        f"_cam_fv = {fv_e}\n"
        f"_hh_x = {hh_x}\n"
        f"_hh_z = {hh_z}\n"
        f"camera((_cam_at[0] + _hh_x + ({sx}), _cam_at[1] + ({sy}), _cam_at[2] + _hh_z + ({sz})), "
        f"(_cam_lk[0] + _hh_x * 0.45 + ({sx}) * 0.6, _cam_lk[1], _cam_lk[2] + _hh_z * 0.45 + ({sz}) * 0.6), fov=_cam_fv)\n"
    )


# =========================================================================
# SET 1: SANCTUARY II COMMAND BRIDGE (`sanctuary_ii_bridge`)
# =========================================================================
def _sanctuary_holo_table(holo_mode: str = "idle", table_y: float = -1.15, food_scale: float = 1.0, food_z_offset: float = 0.0) -> str:
    src = f"""
# --- Obsidian & Gold Holographic War-Table ---
_ty = {table_y:.3f}
_fs_h = {food_scale:.3f}
_fz_h = {food_z_offset:.3f}
ht_base = box(1.90, 0.92, 0.56, z0=0.0) | bevel(vertical, 0.14, segs=2) | move(0, _ty, 0.0) | mat("ht_obs", color="#181c28", metallic=0.55, roughness=0.42, wear=0.25)
ht_top = box(2.14, 1.08, 0.10, z0=0.56) | bevel(all, 0.025, segs=2) | move(0, _ty, 0.0) | mat("ht_top_m", color="#22283a", metallic=0.65, roughness=0.30)
ht_gold = box(2.18, 1.12, 0.026, z0=0.61) | bevel(vertical, 0.02, segs=2) | move(0, _ty, 0.0) | mat("ht_gold_m", color="#deb042", roughness=0.24, aniso=0.5)
ht_pad = box(1.72, 0.78, 0.018, z0=0.66) | move(0, _ty, 0.0) | mat("ht_glow_pad", color="#1b1438", emissive="#4c28b8", emission=0.65 + 0.15 * sin(t * 3.5))
"""
    if holo_mode == "scale_to_burger":
        src += """
# Animated balance scale tipping away (t < 1.15) -> rich multi-material glowing burger popping in (t >= 1.15)!
_sw = clamp((t - 1.05) / 0.28, 0, 1)
_sc_s = max(0.01, 1.0 - _sw)
_bg_s = max(0.01, _sw)
_tilt = clamp(t * 28.0, 0, 48)
_pole = cyl(0.025, 0.44, z0=0.0, segs=12)
_bar = box(0.76, 0.035, 0.035) | rot(0, _tilt, 0) | move(0, 0, 0.42)
_pan_l = cyl(0.14, 0.02, segs=18) | move(-0.34, 0, 0.30 - _tilt * 0.004)
_pan_r = cyl(0.14, 0.02, segs=18) | move(0.34, 0, 0.30 + _tilt * 0.004)
holo_scale = join([_pole, _bar, _pan_l, _pan_r]) | scale(_sc_s) | move(0, _ty, 0.72) | mat("hs_m", color="#ff6080", emissive="#ff3868", emission=2.6, alpha=0.88)

_bz_h = 0.82 + 0.03 * sin(t * 4.0)
hb_bot = cyl(0.24, 0.065, z0=0.0, segs=24) | scale(_bg_s) | rot(0, 0, t * 44) | move(0, _ty, _bz_h) | mat("hb_bun", color="#d88632", emissive="#b86418", emission=1.15)
hb_pat = cyl(0.25, 0.068, z0=0.062, segs=24) | scale(_bg_s) | rot(0, 0, t * 44) | move(0, _ty, _bz_h) | mat("hb_pat", color="#522614", emissive="#3a180c", emission=0.85)
hb_chs = box(0.42, 0.42, 0.022, z0=0.126) | rot(0, 0, 24 + t * 44) | scale(_bg_s) | move(0, _ty, _bz_h) | mat("hb_chs", color="#ffbe26", emissive="#e89a12", emission=1.45)
hb_let = cyl(0.255, 0.028, z0=0.146, segs=20) | scale(_bg_s) | rot(0, 0, t * 44) | move(0, _ty, _bz_h) | mat("hb_let", color="#3cc448", emissive="#28a836", emission=1.25)
hb_top = sphere(0.24) | scale(1.0 * _bg_s, 1.0 * _bg_s, 0.56 * _bg_s) | move(0, _ty, _bz_h + 0.18 * _bg_s) | mat("hb_bun2", color="#e09038", emissive="#c46c1c", emission=1.20)
"""
    elif holo_mode == "planets_wipe":
        src += """
# 6 orbiting mini-planets (all inside 9:16 frame!) where 3 crumble/shrink as Thanos says 'deleting half the universe'!
_w = clamp((t - 0.45) / 0.85, 0, 1)
_s_half = max(0.01, 1.0 - _w)
holo_planets_keep = join([
    sphere(0.095) | move(-0.32, -0.06, 1.04 + 0.04 * sin(t * 3.0)),
    sphere(0.115) | move(0.02, 0.08, 1.14 + 0.04 * cos(t * 2.8)),
    sphere(0.090) | move(0.32, -0.05, 1.02 + 0.04 * sin(t * 3.4)),
]) | move(0, _ty, 0) | mat("hp_k", color="#4cc8ff", color2="#2478d8", shader="noise", scale=0.18, emissive="#2ca8f0", emission=1.75)

holo_saturn_ring = torus(0.175, 0.014, segs=28) | rot(26, -18, t * 35) | move(0.02, _ty + 0.08, 1.14 + 0.04 * cos(t * 2.8)) | mat("hp_ring", color="#9be8ff", emissive="#4ed0ff", emission=2.1)

holo_planets_gone = join([
    sphere(0.105 * _s_half) | move(-0.20, 0.06, 1.24 - _w * 0.16),
    sphere(0.098 * _s_half) | move(0.22, -0.06, 1.22 - _w * 0.16),
    sphere(0.105 * _s_half) | move(0.00, -0.10, 0.94 - _w * 0.14),
]) | move(0, _ty, 0) | mat("hp_g", color="#ff4a5e", emissive="#ff203c", emission=2.6, alpha=0.90)
"""
    elif holo_mode == "food_multiply":
        src += """
# Distinct multi-material glowing burgers + pizza + shawarma pyramid (vibrant from t=0.0, zero hockey pucks!)
_m1 = clamp(t / 0.14, 0.50, 1.0)
_m2 = clamp((t - 0.35) / 0.25, 0.02, 1.0)
_m3 = clamp((t - 0.72) / 0.28, 0.02, 1.0)
def hb_bun_s(sx, sy, sz, sc) = join([cyl(0.135, 0.042, z0=0.0, segs=18), sphere(0.135) | scale(1.0, 1.0, 0.56) | move(0, 0, 0.115)]) | scale(sc * _fs_h) | move(sx, sy, sz + _fz_h)
def hb_pat_s(sx, sy, sz, sc) = cyl(0.142, 0.044, z0=0.040, segs=18) | scale(sc * _fs_h) | move(sx, sy, sz + _fz_h)
def hb_chs_s(sx, sy, sz, sc) = box(0.24, 0.24, 0.018, z0=0.082) | rot(0, 0, 22) | scale(sc * _fs_h) | move(sx, sy, sz + _fz_h)
def hb_let_s(sx, sy, sz, sc) = cyl(0.146, 0.022, z0=0.096, segs=16) | scale(sc * _fs_h) | move(sx, sy, sz + _fz_h)

_pts_f = [
    (0.0, _ty, 0.84 + 0.02 * sin(t * 4.0), 1.02 * _m1),
    (-0.26 * _fs_h, _ty - 0.03, 0.84 + 0.02 * cos(t * 3.6), 0.92 * _m2),
    (0.26 * _fs_h, _ty - 0.03, 0.84 + 0.02 * sin(t * 3.8 + 1.0), 0.92 * _m2),
    (-0.14 * _fs_h, _ty + 0.05, 1.06 + 0.02 * sin(t * 4.2), 0.86 * _m3),
    (0.14 * _fs_h, _ty + 0.05, 1.06 + 0.02 * cos(t * 4.0), 0.86 * _m3),
    (0.0, _ty + 0.02, 1.26 + 0.02 * sin(t * 4.5), 0.84 * _m3),
]
hf_buns = join([hb_bun_s(p[0], p[1], p[2], p[3]) for p in _pts_f]) | mat("hf_bun", color="#df8d36", emissive="#be6c1c", emission=1.18)
hf_pats = join([hb_pat_s(p[0], p[1], p[2], p[3]) for p in _pts_f]) | mat("hf_pat", color="#562816", emissive="#3c1a0e", emission=0.85)
hf_chss = join([hb_chs_s(p[0], p[1], p[2], p[3]) for p in _pts_f]) | mat("hf_chs", color="#ffbe26", emissive="#e89a12", emission=1.50)
hf_lets = join([hb_let_s(p[0], p[1], p[2], p[3]) for p in _pts_f]) | mat("hf_let", color="#40d452", emissive="#2ab83e", emission=1.35)
"""
    else:
        src += """
holo_ring = torus(0.32, 0.014, segs=36) | rot(18, t * 22, 0) | move(0, _ty, 0.78 + 0.02 * sin(t * 2.5)) | mat("hr_m", color="#b884ff", emissive="#8c48ff", emission=2.6, alpha=0.82)
"""
    return src


def _build_sanctuary_bridge(shot: dict, fg_only: bool = False) -> str:
    opts = shot.get("setOpts", {})
    lighting = shot.get("lighting", "bridge_haze_purple")
    rage = lighting == "bridge_rage_amber"
    holo_mode = opts.get("holoMode", "idle")
    show_table = bool(opts.get("showTable", False))
    table_y = float(opts.get("tableY", -1.15))
    food_scale = float(opts.get("foodScale", 1.0))
    food_z_offset = float(opts.get("foodZOffset", 0.0))

    if fg_only:
        return (
            _sanctuary_holo_table(holo_mode, table_y, food_scale, food_z_offset)
            + f"""
world(top="#100a24", horizon="#2a1448", bottom="#0b0816", strength=0.75)
light("area", at=(0.0, -3.5, 2.8), look=(0.0, {table_y:.2f}, 0.8), color="#d8b8ff", power=580, size=(2.4, 1.8))
light("area", at=(2.6, -1.8, 2.2), look=(0.0, {table_y:.2f}, 0.8), color="#ffc078", power=420, size=(1.8, 1.6))
"""
        )

    accent_hex = "#ff4e2a" if rage else "#9a4cff"
    key_col = "#ff8442" if rage else "#d2a8ff"
    rim_col = "#ff4022" if rage else "#5ce4ff"

    src = f"""
# --- Sanctuary II Bridge Deck (Strict Z separation: sub -0.14..-0.02, slabs -0.02..0, strips 0..+0.014) ---
deck_sub = box(16.0, 16.0, 0.12, z0=-0.14) | mat("s_sub", color="#0c0e16", roughness=0.88)
_deck_tiles = [
    box(1.42, 1.42, 0.020, at=(-4.5 + ci * 1.5, -3.0 + ri * 1.5, -0.010))
    for ri in range(8) for ci in range(7)
]
deck_slabs = join(_deck_tiles) | flat() | mat("s_deck", color="#1b202e", color2="#141824", shader="noise", scale=1.4, roughness=0.46, metallic=0.35, wear=0.30)
deck_strips = join([
    box(0.06, 11.0, 0.014, z0=0.0, at=(-2.25, 2.0, 0)),
    box(0.06, 11.0, 0.014, z0=0.0, at=(2.25, 2.0, 0)),
    box(4.60, 0.06, 0.014, z0=0.0, at=(0.0, 1.25, 0)),
]) | mat("s_strip", color="{accent_hex}", emissive="{accent_hex}", emission=3.6)

# --- Raised Obsidian Titan Throne Dais & Carved Monolith Backrest ---
dais_1 = box(3.6, 2.2, 0.20, z0=0.0) | bevel(all, 0.03, segs=2) | move(0, 1.85, 0) | mat("s_dais", color="#1e2334", roughness=0.52, wear=0.3)
dais_gold = box(3.66, 2.26, 0.024, z0=0.17) | move(0, 1.85, 0) | mat("s_dgold", color="#cfa038", roughness=0.28, aniso=0.5)
throne_seat = box(1.85, 1.10, 0.56, z0=0.20) | bevel(all, 0.04, segs=2) | move(0, 2.15, 0) | mat("s_thr", color="#22273a", roughness=0.45, wear=0.35)
throne_arms = join([
    box(0.28, 1.05, 0.42, z0=0.74) | bevel(all, 0.03, segs=2) | move(-0.84, 2.12, 0),
    box(0.28, 1.05, 0.42, z0=0.74) | bevel(all, 0.03, segs=2) | move(0.84, 2.12, 0),
]) | mat("s_tarms", color="#293046", roughness=0.42)
throne_back = box(1.92, 0.28, 2.75, z0=0.20) | bevel(all, 0.05, segs=2) | move(0, 2.66, 0) | mat("s_tback", color="#1a1f2e", roughness=0.46, wear=0.35)
throne_trim = join([
    box(0.14, 0.34, 2.65, z0=0.25) | move(-0.88, 2.64, 0),
    box(0.14, 0.34, 2.65, z0=0.25) | move(0.88, 2.64, 0),
    box(1.96, 0.34, 0.16, z0=2.84) | move(0, 2.64, 0),
]) | mat("s_tgold", color="#d8a83c", roughness=0.26, aniso=0.5)

# --- Vaulted Ribbed Obsidian Warship Arches Framing Panoramic Nebula Viewport ---
ribs = join([
    box(0.46, 0.56, 5.8, z0=0.0) | bevel(vertical, 0.08, segs=2) | rot(0, -10, 0) | move(-3.2, 1.8 + i * 2.2, 0)
    for i in range(3)
] + [
    box(0.46, 0.56, 5.8, z0=0.0) | bevel(vertical, 0.08, segs=2) | rot(0, 10, 0) | move(3.2, 1.8 + i * 2.2, 0)
    for i in range(3)
]) | mat("s_ribs", color="#171b28", roughness=0.44, metallic=0.45, wear=0.3)

rib_glows = join([
    box(0.10, 0.10, 4.4, z0=0.5) | rot(0, -10, 0) | move(-2.96, 1.8 + i * 2.2, 0)
    for i in range(3)
] + [
    box(0.10, 0.10, 4.4, z0=0.5) | rot(0, 10, 0) | move(2.96, 1.8 + i * 2.2, 0)
    for i in range(3)
]) | mat("s_rglow", color="{accent_hex}", emissive="{accent_hex}", emission=3.8)

# Drifting cosmic asteroids & glowing space stars outside panoramic viewport (clear of throne corners!)
asteroids = join([
    icosphere(1.0, 1) | scale(0.85, 0.65, 0.55) | rot(t * 8, t * 12, 20) | flat() | move(-4.6 + t * 0.16, 12.5, 4.5),
    icosphere(1.0, 1) | scale(0.60, 0.48, 0.45) | rot(-t * 10, t * 6, -35) | flat() | move(4.5 - t * 0.14, 14.0, 5.0),
    icosphere(1.0, 1) | scale(1.15, 0.80, 0.70) | rot(t * 5, -t * 7, 12) | flat() | move(1.6 + t * 0.10, 16.5, 4.2),
]) | mat("s_ast", color="#3a334a", color2="#241e30", shader="noise", scale=1.0, roughness=0.88)

nebula_stars = sphere(0.032, at=[(-4.2, 15.0, 4.6), (-1.8, 16.0, 5.2), (1.4, 15.5, 4.8), (3.8, 14.8, 3.8), (-2.6, 15.8, 2.6), (2.4, 16.2, 2.2)]) | mat("s_star", color="#f8e6ff", emissive="#d296ff", emission=9.0)
"""
    if show_table and not shot.get("fgOcclusion"):
        src += _sanctuary_holo_table(holo_mode, table_y, food_scale, food_z_offset)

    src += f"""
world(
    top="#070516",
    horizon="{"#4e1818" if rage else "#2e124e"}",
    bottom="#090714",
    strength=1.12,
    glow="{"#ff4e22" if rage else "#923eff"}",
    glow_height=0.22,
)
light("area", at=(3.4, -2.0, 3.8), look=(0.0, 1.2, 1.2), color="{key_col}", power=1280, size=(2.6, 2.0))
light("area", at=(-3.6, -1.2, 2.8), look=(0.0, 1.2, 1.2), color="{rim_col}", power=860, size=(2.0, 1.8))
light("area", at=(0.0, -4.4, 3.0), look=(0.0, 0.8, 1.0), color="#e8dcff", power=340, size=(2.6, 1.6))
"""
    return src


# =========================================================================
# SET 2: TITAN RUINS (`titan_ruins`) — Incl. Animated 3D Moon Drop (`S14`)!
# =========================================================================
def _build_titan_ruins(shot: dict, fg_only: bool = False) -> str:
    opts = shot.get("setOpts", {})
    lighting = shot.get("lighting", "titan_twilight")
    warm = lighting == "titan_confession_warm"
    moon_drop = bool(opts.get("moonDrop", False))
    show_boulder = bool(opts.get("showBoulder", True))

    if fg_only and moon_drop:
        # Colossal concave-cratered 3D Moon plunging from z=4.8 -> 0.58 onto minion at t=0.68s!
        return """
# --- Animated Falling Concave-Cratered 3D Moon (S14 Flashback Cutaway!) ---
_mz = keys(t, [(0.0, 4.8, "in"), (0.68, 0.58, "in"), (0.82, 0.72, "out"), (0.98, 0.58, "in")], ease="in")
_m_core = icosphere(0.80, 3) | scale(1.06, 0.96, 0.90) | smooth()
_m_carve = join([
    sphere(0.24) | move(-0.28, -0.84, 0.18),
    sphere(0.18) | move(0.30, -0.80, -0.14),
    sphere(0.16) | move(0.08, -0.84, 0.30),
    sphere(0.20) | move(-0.14, -0.86, -0.24),
])
falling_moon = (_m_core - _m_carve) | rot(t * 22, t * 14, 10) | move(-0.18, 0.18, _mz) | mat("t_moon", color="#826c62", color2="#3d2e2a", shader="noise", scale=1.5, roughness=0.95, dirt=0.60)
_dust_p = clamp((t - 0.64) / 0.42, 0.0, 1.0)
_dr = max(0.02, 0.18 + _dust_p * 1.50)
dust_ring = torus(_dr, 0.14 * max(0.08, 1.0 - _dust_p * 0.60), segs=24) | scale(1.0, 1.0, 0.45) | smooth() | move(-0.18, 0.18, 0.12) | mat("t_dust", color="#d89e6e", roughness=0.95, alpha=0.84 * (1.0 - _dust_p * 0.50) if t >= 0.62 else 0.0)

world(top="#241226", horizon="#b85832", bottom="#381d18", strength=1.12)
light("area", at=(3.5, -2.5, 4.2), look=(0.0, 0.15, 1.0), color="#ffbe78", power=1400, size=(2.6, 2.0))
light("area", at=(-3.2, -2.0, 2.6), look=(0.0, 0.15, 1.0), color="#a870ff", power=580, size=(2.0, 1.6))
"""

    src = """
# --- Shattered Ochre Titan Surface (Strict Z separation) ---
titan_sub = box(40.0, 44.0, 0.24, z0=-0.26) | mat("ti_sub", color="#582c1e", roughness=0.95)
titan_ground = cyl(7.5, 0.02, z0=-0.02, segs=40, at=(0, 1.0, 0)) | mat("ti_gnd", color="#9c5634", color2="#6e3822", shader="noise", scale=1.8, roughness=0.90, dirt=0.40)

# Distant rocky ochre mesas breaking horizon cleanly
def mesa(sx, sy, sz, px, py, pz) = icosphere(1.0, 1) | scale(sx, sy, sz) | flat() | move(px, py, pz)
mesas = join([
    mesa(4.5, 2.8, 2.2, -6.5, 11.5, 0.4),
    mesa(5.2, 2.6, 2.8, -1.2, 13.5, 0.6),
    mesa(4.8, 2.8, 2.4, 4.5, 12.2, 0.5),
    mesa(5.5, 3.0, 3.0, 8.8, 11.0, 0.7),
    mesa(2.4, 1.8, 0.9, -4.2, 4.2, 0.1),
    mesa(2.6, 1.9, 1.0, 4.4, 4.6, 0.15),
]) | mat("ti_mesa", color="#783d26", color2="#4c231c", shader="noise", scale=2.0, roughness=0.92)

# Iconic tilted gravity-warped Titan monolith pillars (outer thirds — ZERO head tangents!)
tilted_pillars = join([
    box(0.85, 0.85, 5.2, z0=0.0) | bevel(vertical, 0.12, segs=2) | rot(8, -22, 16) | move(-2.85, 3.8, -0.2),
    box(0.92, 0.92, 5.8, z0=0.0) | bevel(vertical, 0.12, segs=2) | rot(-6, 19, -14) | move(3.05, 4.2, -0.2),
    box(1.10, 0.72, 4.6, z0=0.0) | bevel(vertical, 0.10, segs=2) | rot(10, 24, 18) | move(-3.95, 8.8, -0.2),
]) | mat("ti_pil", color="#4e302c", color2="#321e20", shader="noise", scale=1.5, roughness=0.84, wear=0.35, dirt=0.40)

# Crashed Q-Ship ring hulk silhouetted on the distant Titan horizon
qship_ring = torus(3.2, 0.36, segs=36) | rot(62, -18, 24) | move(2.2, 11.2, 1.35) | mat("ti_qship", color="#2d2430", metallic=0.55, roughness=0.48)

# Gravity-floating tiny dust pebbles bobbing slowly!
float_rocks = join([
    icosphere(0.08, 1) | flat() | move(-1.8, 1.6, 1.6 + 0.14 * sin(t * 2.2)),
    icosphere(0.06, 1) | flat() | move(1.9, 2.0, 2.2 + 0.12 * cos(t * 2.6)),
    icosphere(0.07, 1) | flat() | move(0.3, 3.2, 2.6 + 0.16 * sin(t * 1.9 + 1.0)),
]) | mat("ti_frock", color="#6a3a2a", roughness=0.88)
"""
    if show_boulder:
        src += """
# Substantial sculpted Titan therapy-couch boulder where Thanos sits hunched
therapy_boulder = icosphere(1.0, 1) | scale(1.42, 0.88, 0.62) | flat() | move(0.16, 0.52, 0.32) | mat("ti_bld", color="#683b2a", color2="#4a281e", shader="noise", scale=1.0, roughness=0.88)
"""

    src += f"""
world(
    top="{"#24142e" if warm else "#1c122a"}",
    horizon="{"#d46e38" if warm else "#b85630"}",
    bottom="#402018",
    strength=1.18,
    sun=(0.72, 0.65, 0.24),
    sun_strength=1.4,
    sun_color="#ffab58",
    sun_size=1.2,
    glow="#e67038",
    glow_height=0.18,
)
light("area", at=(4.2, 1.8, 3.8), look=(0.0, 0.4, 1.0), color="#ffb868", power=1580, size=(2.6, 2.0))
light("area", at=(-3.8, -1.6, 2.6), look=(0.0, 0.4, 1.0), color="#68d8ff", power=680, size=(1.8, 1.8))
light("area", at=(0.0, -4.6, 3.0), look=(0.0, 0.4, 0.9), color="#ffdfc0", power=340, size=(2.6, 1.6))
"""
    return src


# =========================================================================
# SET 3: SANCTUARY TRAINING PIT (`sanctuary_training_pit` — S22 & S23)
# =========================================================================
def _build_training_pit(shot: dict, fg_only: bool = False) -> str:
    lighting = shot.get("lighting", "pit_sparks")
    cold = lighting == "pit_surgery_cold"

    src = f"""
# --- Grimy Industrial Sanctuary II Steel Gladiator Ring ---
pit_sub = box(14.0, 14.0, 0.14, z0=-0.16) | mat("p_sub", color="#101318", roughness=0.90)
pit_floor = cyl(4.8, 0.02, z0=-0.02, segs=32, at=(0, 0.4, 0)) | mat("p_flr", color="#2c323c", color2="#1c2128", shader="noise", scale=1.2, metallic=0.62, roughness=0.52, wear=0.45, dirt=0.38)
pit_ring = pipe(3.6, 3.2, 0.016, z0=0.0, segs=32, at=(0, 0.4, 0)) | mat("p_haz", color="#d49c28", roughness=0.45, wear=0.40)

# Riveted dark bulkhead back wall + industrial steel columns
pit_wall = box(11.0, 0.4, 6.5, z0=0.0) | move(0, 4.4, 0) | mat("p_wall", color="#1c222c", color2="#141820", shader="noise", scale=1.6, metallic=0.50, roughness=0.58, dirt=0.42)
pit_cols = join([
    box(0.55, 0.55, 6.2, z0=0.0) | bevel(vertical, 0.06, segs=2) | move(-2.8 + i * 2.8, 4.1, 0)
    for i in range(3)
]) | mat("p_col", color="#262e3c", metallic=0.65, roughness=0.44, wear=0.35)

# Upper steel catwalk railing (where Thanos watches in S22!)
catwalk_deck = box(8.0, 1.1, 0.14, z0=2.35) | move(0, 3.55, 0) | mat("p_cat", color="#242a34", metallic=0.72, roughness=0.40)
catwalk_rail = join([
    box(8.0, 0.06, 0.06, z0=3.15) | move(0, 3.04, 0),
    box(8.0, 0.05, 0.05, z0=2.76) | move(0, 3.04, 0),
] + [
    cyl(0.03, 0.80, z0=2.36, segs=8) | move(-3.2 + i * 1.6, 3.04, 0) for i in range(5)
]) | mat("p_rail", color="#505c6e", metallic=0.78, roughness=0.35)
"""
    if cold:
        # Swinging surgical cone lamp + giant animated 3D chrome wrench ratcheting Nebula's arm!
        src += """
_sw = sin(t * 2.8) * 8.0
surg_lamp = cone(0.42, 0.12, 0.34, z0=0.0, segs=24) | rot(_sw, 0, 0) | move(0, 0.2, 2.75) | mat("p_lamp", color="#5c6878", metallic=0.80, roughness=0.28)
surg_bulb = sphere(0.14) | move(0, 0.2, 2.72) | mat("p_bulb", color="#e8fcff", emissive="#7ef0ff", emission=7.5)
# Giant animated ratcheting chrome wrench gripping Nebula's robot shoulder (crisp metallic, zero blowout!)
_wr_ang = sin(t * 14.0) * 26.0
_wr_bar = box(0.68, 0.08, 0.11) | bevel(all, 0.015, segs=2)
_wr_head = pipe(0.18, 0.09, 0.11, segs=18) | move(-0.34, 0, 0)
wrench_3d = join([_wr_bar, _wr_head]) | rot(0, _wr_ang, 14) | move(0.42, -0.16, 0.96) | mat("brushed_steel", color="#c6d4e4", roughness=0.34, metallic=0.88)
"""
    else:
        src += """
# Combat sparks showering across gladiator ring!
spark_pts = [(-0.4 + sin(t * 12 + i) * 0.6, 0.0, 1.1 + cos(t * 10 + i * 1.7) * 0.5) for i in range(8)]
combat_sparks = sphere(0.025, at=spark_pts) | mat("p_spk", color="#fff0a8", emissive="#ff9428", emission=9.5)
"""

    src += f"""
world(top="#0c1018", horizon="#1c2230", bottom="#0a0c12", strength=0.85)
light("area", at=(0.0, -1.8, 3.2), look=(0.0, 0.3, 1.0), color="{"#92ecff" if cold else "#ffc074"}", power={"920" if cold else "1250"}, size=(2.0, 1.8))
light("area", at=(-3.0, -1.2, 2.2), look=(0.0, 0.3, 1.0), color="{"#52c8ff" if cold else "#ff7028"}", power=680, size=(1.6, 1.6))
light("area", at=(2.8, -1.5, 2.0), look=(0.0, 0.3, 1.0), color="#d4e6ff", power=420, size=(1.6, 1.6))
"""
    return src


# =========================================================================
# SET 4: VORMIR CLIFF ALTAR (`vormir_cliff` — S24 Triptych!)
# =========================================================================
def _build_vormir_cliff(shot: dict, fg_only: bool = False) -> str:
    return """
# --- Jagged Obsidian Vormir Cliff Ledge Overlooking Glowing Violet Eclipse Chasm ---
cliff_ledge = box(3.6, 3.2, 1.6, z0=-1.6) | bevel(all, 0.14, segs=2) | move(-1.1, 0.6, 0.0) | mat("v_cliff", color="#222530", color2="#151722", shader="noise", scale=1.4, roughness=0.82, dirt=0.45)
cliff_jags = join([
    icosphere(1.0, 1) | scale(0.95, 0.72, 0.55) | flat() | move(-1.9, -0.5, -0.15),
    icosphere(1.0, 1) | scale(0.82, 0.65, 0.45) | flat() | move(0.35, 1.2, -0.20),
    icosphere(1.0, 1) | scale(0.65, 0.55, 0.35) | flat() | move(-0.2, -0.4, -0.18),
]) | mat("v_jag", color="#2a2d3a", roughness=0.88)

# Twin iconic weathered Vormir stone altar monolith pillars
vormir_pillars = join([
    box(0.62, 0.62, 4.8, z0=0.0) | bevel(vertical, 0.10, segs=2) | rot(0, -10, 12) | move(-2.05, 1.85, -0.1),
    box(0.58, 0.58, 4.4, z0=0.0) | bevel(vertical, 0.10, segs=2) | rot(0, 8, -14) | move(0.35, 2.35, -0.1),
]) | mat("v_pil", color="#252836", color2="#191b26", shader="noise", scale=1.3, roughness=0.78, wear=0.35)

# Glowing violet chasm mist floor far below + cosmic ringed eclipse overhead!
chasm_glow = box(28.0, 26.0, 0.2, z0=-4.6) | move(0, 6.0, 0) | mat("v_mist", color="#682eb0", emissive="#5822a4", emission=2.2)
eclipse_core = sphere(1.45, segs=32) | move(0.8, 16.5, 4.4) | mat("v_ec", color="#0c0814", roughness=0.95)
eclipse_ring = torus(1.56, 0.08, segs=48) | rot(86, 8, 0) | move(0.8, 16.2, 4.4) | mat("v_er", color="#f2c4ff", emissive="#d068ff", emission=5.8)

# Falling pale cosmic ash flakes
ash_pts = [(-1.2 + sin(t * 2 + i) * 0.4, 1.2 + i * 0.4, 3.2 - ((t * 0.6 + i * 0.45) % 3.4)) for i in range(7)]
ash_flakes = sphere(0.022, at=ash_pts) | mat("v_ash", color="#e8dcff", emissive="#c4a6ff", emission=4.2)

world(top="#0d0820", horizon="#3c1b5c", bottom="#220e3c", strength=1.12, glow="#8638d8", glow_height=0.22)
light("area", at=(-3.2, -1.8, 3.8), look=(-0.6, 0.4, 1.0), color="#c89eff", power=1200, size=(2.2, 2.0))
light("area", at=(3.0, 0.6, 2.4), look=(0.4, 0.4, 0.6), color="#ff9e68", power=720, size=(2.0, 1.8))
light("area", at=(0.0, -4.2, 2.8), look=(-0.2, 0.4, 1.0), color="#e8dcff", power=340, size=(2.4, 1.6))
"""


# =========================================================================
# SET 5: WAKANDA SNAP CLEARING (`wakanda_snap_clearing` — Matches 9.4/10 Thumbnail!)
# =========================================================================
def _wakanda_feast_props(fx: float = 0.0, fy: float = -1.65, fz: float = 0.42, fs: float = 0.52, pop_anim: bool = False) -> str:
    sc_expr = (
        f"({fs:.3f} * clamp(t / 0.35, 0.02, 1.0))" if pop_anim else f"{fs:.3f}"
    )
    return f"""
# --- Mouthwatering 3D Path-Traced Wakanda Feast Mound (Matches 9.4/10 Thumbnail!) ---
_fx = {fx:.3f}
_fy = {fy:.3f}
_fz = {fz:.3f}
_fs = {sc_expr}
_spr = 0.88

plinth_top = box(5.40 * _fs, 0.90 * _fs, 0.14 * _fs, z0=0.0) | bevel(all, 0.020 * _fs, segs=2) | move(_fx, _fy, _fz - 0.14 * _fs) | mat("w_ptop", color="#1e242c", color2="#141820", shader="noise", scale=1.1, roughness=0.60, wear=0.35, dirt=0.35)
plinth_gold = box(5.44 * _fs, 0.92 * _fs, 0.024 * _fs, z0=0.0) | bevel(vertical, 0.010 * _fs, segs=2) | move(_fx, _fy, _fz - 0.04 * _fs) | mat("gold", color="#d8a838", roughness=0.26, aniso=0.5)
plinth_body = box(5.30 * _fs, 0.84 * _fs, 1.10 * _fs, z0=0.0) | move(_fx, _fy, _fz - 1.20 * _fs) | mat("w_pbod", color="#141820", roughness=0.80, dirt=0.45)

# Triple Sesame Cheeseburger
_bx = _fx - 0.62 * _fs * _spr
_by = _fy - 0.03 * _fs
_bz = _fz
bun_bot = cyl(0.245 * _fs, 0.068 * _fs, z0=0.0, segs=28) | bevel(all, 0.020 * _fs, segs=2) | smooth() | move(_bx, _by, _bz) | mat("clay", color="#ba6c26", roughness=0.44, subsurface=0.18)
patty_1 = cyl(0.252 * _fs, 0.058 * _fs, z0=0.0, segs=24) | smooth() | move(_bx, _by, _bz + 0.066 * _fs) | mat("leather", color="#3f1e10", roughness=0.58)
cheese_1 = box(0.44 * _fs, 0.44 * _fs, 0.018 * _fs, z0=0.0) | rot(3, -3, 24) | move(_bx, _by, _bz + 0.122 * _fs) | mat("plastic", color="#f2a214", roughness=0.22, clearcoat=0.48)
patty_2 = cyl(0.248 * _fs, 0.056 * _fs, z0=0.0, segs=24) | smooth() | move(_bx, _by, _bz + 0.138 * _fs) | mat("leather", color="#442112", roughness=0.55)
cheese_2 = box(0.43 * _fs, 0.43 * _fs, 0.018 * _fs, z0=0.0) | rot(-3, 3, -18) | move(_bx, _by, _bz + 0.192 * _fs) | mat("plastic", color="#f8b21c", roughness=0.20, clearcoat=0.48)
lettuce = join([
    icosphere(1.0, 1) | scale(0.145 * _fs, 0.105 * _fs, 0.022 * _fs) | rot(10 * sin(i * 1.7), 12 * cos(i * 1.3), i * 51) | smooth() | move(_bx + cos(radians(i * 51)) * 0.155 * _fs, _by + sin(radians(i * 51)) * 0.145 * _fs, _bz + (0.214 + (i % 2) * 0.010) * _fs)
    for i in range(7)
]) | mat("leaf", color="#348e28", color2="#60b83a", shader="noise", scale=0.14, roughness=0.42)
tomato = cyl(0.215 * _fs, 0.032 * _fs, z0=0.0, segs=24) | smooth() | move(_bx, _by, _bz + 0.228 * _fs) | mat("plastic", color="#c61c1c", roughness=0.16, clearcoat=0.68)
bun_top = revolve([(0.0, 0.140 * _fs), (0.095 * _fs, 0.134 * _fs), (0.180 * _fs, 0.106 * _fs), (0.236 * _fs, 0.058 * _fs), (0.250 * _fs, 0.016 * _fs), (0.235 * _fs, 0.0), (0.0, 0.0)], segs=32) | smooth() | move(_bx, _by, _bz + 0.256 * _fs) | mat("clay", color="#c87022", roughness=0.30, clearcoat=0.46)

# Forward-Tilted Pepperoni Pizza (+36 deg toward camera!)
_px = _fx + 0.00 * _fs * _spr
_py = _fy + 0.02 * _fs
_pz = _fz
pbox_base = box(0.56 * _fs, 0.52 * _fs, 0.056 * _fs, z0=0.0) | rot(0, 0, -3) | move(_px, _py, _pz) | mat("clay", color="#c6a374", roughness=0.82)
pbox_stripe = box(0.566 * _fs, 0.526 * _fs, 0.018 * _fs, z0=0.0) | rot(0, 0, -3) | move(_px, _py, _pz + 0.019 * _fs) | mat("clay", color="#b82020", roughness=0.64)
pizza_tray = box(0.49 * _fs, 0.49 * _fs, 0.018 * _fs, z0=0.0) | move(0, 0, -0.024 * _fs) | rot(36, 0, 0) | move(_px, _py + 0.01 * _fs, _pz + 0.185 * _fs) | mat("clay", color="#b89262", roughness=0.84)
pizza_crust = torus(0.228 * _fs, 0.032 * _fs, segs=28) | scale(1.0, 1.0, 0.72) | smooth() | move(0, 0, 0.012 * _fs) | rot(36, 0, 0) | move(_px, _py + 0.01 * _fs, _pz + 0.185 * _fs) | mat("clay", color="#b8641c", roughness=0.44, clearcoat=0.22)
pizza_cheese = cyl(0.222 * _fs, 0.022 * _fs, z0=0.0, segs=28) | smooth() | rot(36, 0, 0) | move(_px, _py + 0.01 * _fs, _pz + 0.185 * _fs) | mat("plastic", color="#f8b622", color2="#dc7210", shader="noise", scale=0.08, roughness=0.20, clearcoat=0.56)
_pep_pts = [(0.0, 0.0), (-0.095, -0.055), (0.095, -0.065), (-0.078, 0.088), (0.088, 0.078), (0.0, -0.132), (-0.138, 0.020), (0.138, 0.012), (-0.018, 0.138)]
pizza_peps = join([
    cyl(0.036 * _fs, 0.013 * _fs, z0=0.0, segs=14) | move(_pep_pts[i][0] * _fs, _pep_pts[i][1] * _fs, 0.022 * _fs) | rot(36, 0, 0) | move(_px, _py + 0.01 * _fs, _pz + 0.185 * _fs)
    for i in range(len(_pep_pts))
]) | mat("plastic", color="#a61412", roughness=0.20, clearcoat=0.62)

# Translucent 3D Gold-Embossed "GARLIC" Squeeze Bottle
_gx = _fx + 0.64 * _fs * _spr
_gy = _fy - 0.05 * _fs
_gz = _fz
garlic_bottle = revolve([(0.0, 0.0), (0.112 * _fs, 0.0), (0.120 * _fs, 0.275 * _fs), (0.072 * _fs, 0.338 * _fs), (0.068 * _fs, 0.362 * _fs), (0.0, 0.362 * _fs)], segs=32) | smooth() | move(_gx, _gy, _gz) | mat("plastic", color="#fff3cc", roughness=0.14, clearcoat=0.72, subsurface=0.60, emissive="#ffdf94", emission=0.22)
garlic_band = pipe(0.124 * _fs, 0.117 * _fs, 0.142 * _fs, z0=0.0, segs=32) | move(_gx, _gy, _gz + 0.095 * _fs) | mat("plastic", color="#b81818", roughness=0.28, clearcoat=0.42)
garlic_label = text3d("GARLIC", size=0.026 * _fs, depth=0.015 * _fs) | rot(90, 0, 0) | move(_gx - 0.008 * _fs, _gy - 0.124 * _fs, _gz + 0.165 * _fs) | mat("gold", color="#ffe890", roughness=0.16, emissive="#ffd458", emission=0.68)
garlic_cap = revolve([(0.0, 0.0), (0.078 * _fs, 0.0), (0.078 * _fs, 0.036 * _fs), (0.019 * _fs, 0.125 * _fs), (0.010 * _fs, 0.140 * _fs), (0.0, 0.140 * _fs)], segs=28) | smooth() | move(_gx, _gy, _gz + 0.354 * _fs) | mat("plastic", color="#f4cd56", roughness=0.18, clearcoat=0.62)

# Conical Crinkled-Foil Open-Top Shawarma Wraps
_sh_cfg = [(_fx - 1.18 * _fs * _spr, _fy + 0.01 * _fs, _fz + 0.005 * _fs, 12, 18, -14), (_fx + 1.08 * _fs * _spr, _fy + 0.01 * _fs, _fz + 0.005 * _fs, 12, -16, 12)]
shawarma_foils = join([cone(0.056 * _fs, 0.090 * _fs, 0.20 * _fs, z0=0.0, segs=9) | flat() | rot(s[3], s[4], s[5]) | move(s[0], s[1], s[2]) for s in _sh_cfg]) | mat("aluminum", color="#cdd6e0", roughness=0.28, metallic=0.90)
shawarma_pitas = join([cone(0.080 * _fs, 0.098 * _fs, 0.12 * _fs, z0=0.0, segs=16) | smooth() | move(0, 0, 0.16 * _fs) | rot(s[3], s[4], s[5]) | move(s[0], s[1], s[2]) for s in _sh_cfg]) | mat("clay", color="#d0944a", roughness=0.58)
shawarma_sauce = join([sphere(0.042 * _fs) | scale(1.1, 1.0, 0.55) | move(0, 0, 0.29 * _fs) | rot(s[3], s[4], s[5]) | move(s[0], s[1], s[2]) for s in _sh_cfg]) | mat("plastic", color="#fff6d8", roughness=0.12, clearcoat=0.72)
"""


def _build_wakanda_clearing(shot: dict, fg_only: bool = False) -> str:
    opts = shot.get("setOpts", {})
    lighting = shot.get("lighting", "wakanda_storm_tension")
    feast = lighting == "wakanda_garlic_feast"
    snap_flash = lighting == "snap_whiteout_flash"
    show_feast = bool(opts.get("showFeast", False))
    pop_anim = bool(opts.get("popFeast", False))
    show_log = bool(opts.get("showLog", False))

    if fg_only:
        fy = float(opts.get("feastY", -2.15))
        fz = float(opts.get("feastZ", 0.44))
        fs = float(opts.get("feastScale", 0.48))
        return (
            _wakanda_feast_props(0.0, fy, fz, fs, pop_anim)
            + f"""
world(top="#0d1428", horizon="#4c2844", bottom="#141020", strength=0.95)
light("area", at=(3.6, -0.4, 3.0), look=(0.0, {fy:.2f}, {fz + 0.18:.2f}), color="#ffc26e", power=920, size=(2.0, 1.8))
light("area", at=(-3.4, -1.6, 2.4), look=(0.0, {fy:.2f}, {fz + 0.18:.2f}), color="#6ae6ff", power=620, size=(1.6, 1.6))
light("area", at=(0.2, -4.0, 2.2), look=(0.0, {fy:.2f}, {fz + 0.18:.2f}), color="#ffe8d0", power=210, size=(2.0, 1.4))
"""
        )

    src = """
# --- Wakanda Clearing Ground (Exact 9.4/10 Thumbnail Craft, Physical Z Separation) ---
earth_base = box(40.0, 44.0, 0.26, at=(0, 8.0, -0.17)) | mat("concrete", color="#141e18", color2="#1d2b20", shader="noise", scale=2.2, roughness=0.96, dirt=0.45)
clearing_slab = cyl(5.6, 0.04, z0=-0.04, segs=48, at=(0, 0.6, 0)) | bevel(top_rim, 0.015, segs=2) | mat("concrete", color="#222830", color2="#161b22", shader="noise", scale=1.5, roughness=0.70, wear=0.35, dirt=0.30)
outer_ring = pipe(4.65, 4.30, 0.016, z0=0.0, segs=48, at=(0, 0.6, 0)) | mat("concrete", color="#2b323b", roughness=0.64, wear=0.28)
inner_ring = pipe(2.45, 2.22, 0.014, z0=0.0, segs=48, at=(0, 0.6, 0)) | mat("concrete", color="#28303a", roughness=0.62, wear=0.25)
vib_ring_cyan = pipe(4.52, 4.45, 0.012, z0=0.016, segs=48, at=(0, 0.6, 0)) | mat("neon", color="#6cf4ff", emissive="#40e0ff", emission=3.2)
vib_ring_gold = pipe(2.36, 2.31, 0.012, z0=0.014, segs=48, at=(0, 0.6, 0)) | mat("neon", color="#ffe27a", emissive="#ffba3c", emission=2.6)

def hill(sx, sy, sz, px, py, pz) = icosphere(1.0, 2) | scale(sx, sy, sz) | smooth() | move(px, py, pz)
forest_ridge_near = join([
    hill(3.2, 2.6, 0.95, -5.0, 2.2, 0.05), hill(3.4, 2.8, 1.05, 5.2, 2.4, 0.08),
    hill(4.2, 2.5, 1.85, -5.8, 8.2, 0.45), hill(3.8, 2.4, 1.65, -2.6, 9.2, 0.38),
    hill(4.4, 2.6, 1.55, 0.8, 9.6, 0.30), hill(4.0, 2.5, 1.78, 3.8, 9.0, 0.42),
    hill(4.5, 2.8, 2.05, 6.8, 8.4, 0.55),
]) | mat("leaf", color="#173424", color2="#0f221a", shader="noise", scale=1.8, roughness=0.94)

forest_ridge_far = join([
    hill(5.5, 2.4, 2.60, -8.5, 13.0, 0.65), hill(4.8, 2.2, 2.25, -4.4, 13.5, 0.55),
    hill(5.2, 2.2, 2.10, -0.4, 13.8, 0.45), hill(4.8, 2.2, 2.35, 3.6, 13.4, 0.55),
    hill(5.8, 2.4, 2.75, 8.2, 12.8, 0.70),
]) | mat("leaf", color="#13252a", color2="#1a2436", shader="noise", scale=2.2, roughness=0.95)

pillars_cfg = [(-3.05, 3.20, 0.0, 3.95, 18), (3.15, 3.25, 0.0, 4.10, -20)]
pillar_shafts = join([box(0.72, 0.72, p[3], z0=0) | bevel(vertical, 0.10, segs=2) | rot(0, 0, p[4]) | move(p[0], p[1], p[2]) for p in pillars_cfg]) | mat("concrete", color="#1e242e", roughness=0.50, wear=0.35)
pillar_gold = join(
    [box(0.92, 0.92, 0.22, z0=p[3]) | bevel(all, 0.04, segs=2) | rot(0, 0, p[4]) | move(p[0], p[1], p[2]) for p in pillars_cfg] +
    [box(0.79, 0.79, 0.13, z0=p[3] * 0.32) | bevel(vertical, 0.08, segs=2) | rot(0, 0, p[4]) | move(p[0], p[1], p[2]) for p in pillars_cfg]
) | mat("gold", color="#deb042", roughness=0.24, aniso=0.5)
pillar_runes = join([box(0.76, 0.76, 0.08, z0=p[3] * 0.52) | bevel(vertical, 0.07, segs=2) | rot(0, 0, p[4]) | move(p[0], p[1], p[2]) for p in pillars_cfg]) | mat("neon", color="#68f0ff", emissive="#42e4ff", emission=4.0)

# Chamfered Wakandan Monolith Skyline Towers
pylons_cfg = [(-3.35, 19.2, 0.0, 0.88, 5.2, 14), (-1.65, 21.0, 0.0, 1.02, 6.4, -8), (4.15, 19.8, 0.0, 0.90, 4.9, -14)]
pylon_bodies = join(
    [box(p[3] * 1.45, p[3] * 1.10, p[4] * 0.56, z0=0) | bevel(vertical, p[3] * 0.24, segs=2) | rot(0, 0, p[5]) | move(p[0], p[1], p[2]) for p in pylons_cfg] +
    [box(p[3] * 1.08, p[3] * 0.86, p[4] * 0.34, z0=p[4] * 0.54) | bevel(all, p[3] * 0.14, segs=2) | rot(0, 0, p[5]) | move(p[0], p[1], p[2]) for p in pylons_cfg]
) | mat("brushed_steel", color="#222a40", roughness=0.40, aniso=0.45)
pylon_bronze = join([box(p[3] * 1.52, p[3] * 1.16, p[4] * 0.032, z0=p[4] * 0.53) | rot(0, 0, p[5]) | move(p[0], p[1], p[2]) for p in pylons_cfg]) | mat("gold", color="#c69838", roughness=0.28)
pylon_slits = join([box(p[3] * 0.045, p[3] * 1.18, p[4] * 0.24, z0=p[4] * 0.58) | rot(0, 0, p[5]) | move(p[0], p[1], p[2]) for p in pylons_cfg]) | mat("neon", color="#ffcf6e", emissive="#e89428", emission=1.7)
"""
    if show_log:
        src += """
# Cozy mossy fallen log bench for Thanos & Thor's shawarma hangout (S38)!
mossy_log = cyl(0.32, 2.35, axis=x, segs=20) | smooth() | move(0.0, 0.45, 0.28) | mat("wood", color="#4e3524", color2="#2f1e14", shader="noise", scale=1.2, roughness=0.88)
"""
    if show_feast and not shot.get("fgOcclusion"):
        src += _wakanda_feast_props(0.0, -1.25, 0.16, 0.54, pop_anim)

    if snap_flash:
        src += """
# Animated floating golden cosmic sparkle motes raining gently after the Snap!
_mp = [(-1.2 + i * 0.48, 0.4 + (i % 3) * 0.6, 2.8 - ((t * 0.55 + i * 0.35) % 2.6)) for i in range(7)]
snap_motes = sphere(0.032, at=_mp) | mat("neon", color="#fff4b8", emissive="#ffd04c", emission=9.0)
"""

    top_c = "#162044" if feast else "#090e24"
    hor_c = "#8a4256" if feast else "#3c1c42"
    glow_c = "#ff9a44" if feast else "#c65838"
    key_c = "#ffd082" if feast else "#ffb868"
    src += f"""
world(
    top="{top_c}",
    horizon="{hor_c}",
    bottom="#121422",
    strength={"1.32" if feast else "1.14"},
    sun=(0.28, 0.96, 0.04),
    sun_strength={"3.2" if feast else "2.2"},
    sun_color="#ffa852",
    sun_size=2.0,
    glow="{glow_c}",
    glow_height=0.16,
)
light("area", at=(4.2, 2.4, 4.2), look=(0.0, 0.4, 1.0), color="{key_c}", power={"1750" if feast else "1480"}, size=(2.6, 2.0))
light("area", at=(-4.2, -1.0, 2.8), look=(-0.6, 0.6, 1.0), color="#68e2ff", power=860, size=(1.8, 1.8))
light("area", at=(0.0, -5.0, 3.4), look=(0.0, 0.5, 0.4), color="#ffe4c4", power=320, size=(3.0, 1.6))
"""
    return src


def build_shot_pipe(
    shot: dict,
    size: tuple[int, int] = (720, 1280),
    spp: int = 12,
    bounces: int = 3,
    fps: int = 24,
    fg_only: bool = False,
) -> str:
    sid = shot["id"]
    set_id = shot["set"]
    n_frames = max(1, int(shot["endFrame"]) - int(shot["startFrame"]))
    shutter = 0.0 if fg_only else float(shot.get("shutter", 0.22))

    if set_id == "sanctuary_ii_bridge":
        body = _build_sanctuary_bridge(shot, fg_only=fg_only)
    elif set_id == "titan_ruins":
        body = _build_titan_ruins(shot, fg_only=fg_only)
    elif set_id == "sanctuary_training_pit":
        body = _build_training_pit(shot, fg_only=fg_only)
    elif set_id == "vormir_cliff":
        body = _build_vormir_cliff(shot, fg_only=fg_only)
    elif set_id == "wakanda_snap_clearing":
        body = _build_wakanda_clearing(shot, fg_only=fg_only)
    else:
        raise ValueError(f"Unknown set '{set_id}' on shot {sid}")

    cam_block = build_camera_block(shot)
    extra_r = ", transparent=true, ground=false" if fg_only else ""
    header = f"# Auto-generated Pure Bob v1.3.3 script for {sid} ({'FG' if fg_only else 'BG'}) — set={set_id}\n"
    footer = (
        f"\n{cam_block}"
        f'render(size=({size[0]}, {size[1]}), spp={spp}, bounces={bounces}, frames={n_frames}, fps={fps}, '
        f'denoise=true, tonemap="agx", bloom=0.26, shutter={shutter:.2f}{extra_r})\n'
    )
    return header + body + footer
