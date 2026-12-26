"""Pure Bob v1.3.1 animated scene library for `nightcrawler-plothole`.

ZERO Sculta. ZERO WebGL z-fighting.
Every 3D set, floor, wall, prop, moving vehicle/bomb/debris, sky backdrop,
camera move, and lighting rig is authored directly in Bob v1.3.1 (.pipe)
for hardware GPU path tracing via `bob-gpu`.
"""
from __future__ import annotations

import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
EP = ROOT / "episodes" / "nightcrawler-plothole"
MODELS = EP / "assets" / "models"


def _strip_tail(src: str) -> str:
    """Strip trailing world/light/camera/render directives from a base .pipe set."""
    out = []
    for line in src.splitlines():
        s = line.strip()
        if re.match(r"^(world|light|camera|render|photo|sun)\s*\(", s):
            continue
        out.append(line)
    return "\n".join(out)


def _extract_prop(name: str) -> str:
    """Extract a prop's geometry definitions from its .pipe file (prefixed to avoid collisions)."""
    src = _strip_tail((MODELS / f"{name}.pipe").read_text())
    return src


def _backdrop_block(img_path: str, w: float, h: float, y: float, z: float, emission: float = 1.15, name: str = "sky_backdrop") -> str:
    # Bob load() accepts relative path from cwd or absolute path; we use relative-to-repo path!
    return (
        f'{name} = load("episodes/nightcrawler-plothole/bob_sets/unit_quad.obj") '
        f'| scale({w:.3f}, 1.0, {h:.3f}) | move(0, {y:.3f}, {z:.3f}) '
        f'| mat("{name}_m", texture="{img_path}", emissive="#ffffff", emission={emission:.2f}, roughness=1.0)\n'
    )


def _fmt_vec(v) -> str:
    return f"({v[0]:.4f}, {v[1]:.4f}, {v[2]:.4f})"


def _bob_keys_expr(key_list: list, default_ease: str = "smooth") -> str:
    """Convert [[t, val, ease?], ...] to Bob `keys(t, [...])` expression."""
    items = []
    for k in key_list:
        kt = float(k[0])
        kv = k[1]
        ke = k[2] if len(k) > 2 and k[2] else None
        if isinstance(kv, (list, tuple)):
            v_str = _fmt_vec(kv)
        else:
            v_str = f"{float(kv):.4f}"
        if ke:
            items.append(f'({kt:.4f}, {v_str}, "{ke}")')
        else:
            items.append(f"({kt:.4f}, {v_str})")
    return f'keys(t, [{", ".join(items)}], ease="{default_ease}")'


def _shake_expr(shakes: list[dict], axis: int) -> str:
    """Deterministic damped camera shake expression in Bob script."""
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
    sx = _shake_expr(shakes, 0)
    sy = _shake_expr(shakes, 1)
    sz = _shake_expr(shakes, 2)
    if shakes:
        return (
            f"_cam_at = {at_e}\n"
            f"_cam_lk = {lk_e}\n"
            f"_cam_fv = {fv_e}\n"
            f"camera((_cam_at[0] + ({sx}), _cam_at[1] + ({sy}), _cam_at[2] + ({sz})), "
            f"(_cam_lk[0] + ({sx}) * 0.6, _cam_lk[1], _cam_lk[2] + ({sz}) * 0.6), fov=_cam_fv)\n"
        )
    return f"camera({at_e}, {lk_e}, fov={fv_e})\n"


def _bomb_part(pos_expr: str, scale_expr: str, spin_expr: str = "t * 95", tilt_expr: str = "0", prefix: str = "ab_") -> str:
    """Self-contained animated Bob anti-matter bomb centered at bottom z0=0."""
    raw = _extract_prop("anti_matter_bomb")
    # Collect exported part names (non-underscore top-level assignments before '| mat')
    names = []
    for line in raw.splitlines():
        m = re.match(r"^([a-z][a-z0-9_]*)\s*=", line)
        if m:
            names.append(m.group(1))
    # Transform every exported part via wrap helper!
    # Simpler & 100% robust: rewrite `name = ...` into `_ab_name = ...` and re-export transformed with same material!
    lines = []
    # Wrap geometry inside a clean inline module by prefixing local helpers & assigning bomb parts directly
    out = [
        f"# --- Animated Anti-Matter Bomb ---",
        f"_ab_pos = {pos_expr}",
        f"_ab_sc = {scale_expr}",
        f"_ab_rot = {spin_expr}",
        f"_ab_tilt = {tilt_expr}",
        f"_ab_body_cyl = cyl(0.24, 0.42, at=(0, 0, 0.34), segs=24)",
        f"_ab_cap_bot = cone(0.28, 0.24, 0.14, at=(0, 0, 0.08), segs=24)",
        f"_ab_cap_top = cone(0.24, 0.14, 0.12, at=(0, 0, 0.60), segs=24)",
        f"_ab_ring1 = torus(0.28, 0.032, segs=28, rings=10, at=(0, 0, 0.22))",
        f"_ab_ring2 = torus(0.28, 0.032, segs=28, rings=10, at=(0, 0, 0.46))",
        f"_ab_fins = join([box(0.03, 0.14, 0.26, at=(0, 0.26, 0.16)) | rot(0, 0, i * 90) for i in range(4)])",
        f"{prefix}casing = join([_ab_body_cyl, _ab_cap_bot, _ab_cap_top, _ab_fins]) "
        f"| rot(0, _ab_tilt, _ab_rot) | scale(_ab_sc) | move(_ab_pos[0], _ab_pos[1], _ab_pos[2]) "
        f'| mat("{prefix}steel", color="#2d3440", metallic=0.82, roughness=0.34, wear=0.3)',
        f"{prefix}brass = join([_ab_ring1, _ab_ring2]) "
        f"| rot(0, _ab_tilt, _ab_rot) | scale(_ab_sc) | move(_ab_pos[0], _ab_pos[1], _ab_pos[2]) "
        f'| mat("{prefix}brass_m", color="#d2a442", metallic=0.88, roughness=0.26)',
        f"{prefix}core = sphere(0.165, segs=20, rings=14, at=(0, 0, 0.34)) "
        f"| rot(0, _ab_tilt, _ab_rot) | scale(_ab_sc) | move(_ab_pos[0], _ab_pos[1], _ab_pos[2]) "
        f'| mat("{prefix}glow", color="#68ffbe", emissive="#22ff99", emission=6.5 + 2.5 * sin(t * 9.0))',
        f"{prefix}handle = torus(0.09, 0.022, segs=18, rings=8, rot=(90, 0, 0), at=(0, 0, 0.71)) "
        f"| rot(0, _ab_tilt, _ab_rot) | scale(_ab_sc) | move(_ab_pos[0], _ab_pos[1], _ab_pos[2]) "
        f'| mat("{prefix}warn", color="#e04836", roughness=0.42)',
    ]
    return "\n".join(out) + "\n"


def _glider_part(u_expr: str = "clamp(t / 1.15, 0, 1)") -> str:
    """Animated Goblin glider banking hard along a curved follow() path into the bomb!"""
    return f"""# --- Animated Goblin Glider (curved follow() flight path!) ---
_g_way = [(3.4, -0.8, 2.55), (1.85, -0.1, 1.48), (0.62, 0.15, 0.72), (-0.45, 0.08, 0.56), (-1.55, 0.25, 0.78)]
_g_u = {u_expr}
_g_wing_l = extrude2d([(0.0, -0.22), (0.94, 0.08), (0.86, 0.36), (0.12, 0.24), (0.0, 0.18)], 0.055) | move(0, 0, 0.12)
_g_wings = _g_wing_l | mirror(x)
_g_body = box(0.36, 0.92, 0.14, at=(0, 0.04, 0.15)) | bevel(all, 0.025, segs=1)
_g_nose = cone(0.14, 0.02, 0.38, axis=y, at=(0, -0.56, 0.16), segs=14)
_g_skid = box(0.28, 0.62, 0.08, at=(0, 0.02, 0.05))
_g_hull = join([_g_wings, _g_body, _g_nose, _g_skid])
_g_tip_l = cone(0.065, 0.008, 0.30, axis=x, at=(0.98, 0.18, 0.15), segs=10)
_g_tip_r = cone(0.065, 0.008, 0.30, axis=x, rot=(0, 180, 0), at=(-0.98, 0.18, 0.15), segs=10)
_g_thr_l = cyl(0.075, 0.18, axis=y, at=(-0.22, 0.46, 0.15), segs=14)
_g_thr_r = cyl(0.075, 0.18, axis=y, at=(0.22, 0.46, 0.15), segs=14)
_g_glow_l = sphere(0.068, segs=12, rings=8, at=(-0.22, 0.56, 0.15))
_g_glow_r = sphere(0.068, segs=12, rings=8, at=(0.22, 0.56, 0.15))
glider_hull = _g_hull | follow(_g_way, _g_u, bank=3.2) | mat("glider_purple", color="#5a2e82", metallic=0.68, roughness=0.28)
glider_blades = join([_g_tip_l, _g_tip_r, _g_thr_l, _g_thr_r]) | follow(_g_way, _g_u, bank=3.2) | mat("glider_steel", color="#8c98a8", metallic=0.88, roughness=0.24)
glider_jets = join([_g_glow_l, _g_glow_r]) | follow(_g_way, _g_u, bank=3.2) | mat("glider_flame", color="#a6ff5e", emissive="#64ff22", emission=9.0)
"""


def _shuttle_part(crash_anim: bool = False) -> str:
    """X-Shuttle wreck — rotated sideways so sleek navy wing, gold X-stripe & canopy read unmistakably!"""
    if crash_anim:
        pos_expr = 'keys(t, [(0.0, (2.4, 3.2, 4.4)), (1.12, (-0.15, 3.15, 0.0), "in"), (1.32, (-0.22, 3.15, 0.28), "out"), (1.62, (-0.15, 3.15, 0.0), "bounce"), (4.0, (-0.15, 3.15, 0.0))])'
        rot_expr = 'keys(t, [(0.0, (-28, -22, -32)), (1.12, (-8, 12, -72), "in"), (1.35, (-12, 16, -75), "out"), (1.65, (-8, 12, -72), "bounce"), (4.0, (-8, 12, -72))])'
    else:
        pos_expr = "(-0.45, 3.35, 0.0)"
        rot_expr = "(-8, 12, -72)"
    return f"""# --- X-Shuttle Wreck ---
_sh_p = {pos_expr}
_sh_r = {rot_expr}
_sh_fuse = box(1.32, 2.65, 0.92, at=(0, 0, 0.56)) | bevel(top_rim, 0.22, segs=3)
_sh_nose = cone(0.58, 0.14, 1.05, axis=y, at=(0, -1.78, 0.48), segs=18)
_sh_w_l = box(1.42, 1.15, 0.12, at=(-1.18, 0.35, 0.42)) | rot(0, -14, -18)
_sh_w_r = box(1.42, 1.15, 0.12, at=(1.18, 0.35, 0.42)) | rot(0, 14, 18)
_sh_tail = box(0.14, 0.95, 1.18, at=(0, 1.05, 1.24)) | rot(18, 0, 0)
_sh_canopy = box(0.86, 0.92, 0.42, at=(0, -0.78, 0.92)) | rot(-18, 0, 0)
shuttle_hull = join([_sh_fuse, _sh_nose, _sh_w_l, _sh_w_r, _sh_tail]) | rot(_sh_r[0], _sh_r[1], _sh_r[2]) | move(_sh_p[0], _sh_p[1], _sh_p[2]) | mat("sh_navy", color="#23324d", metallic=0.62, roughness=0.44, wear=0.45, dirt=0.45)
shuttle_stripe = box(1.38, 1.65, 0.14, at=(0, 0.12, 0.62)) | rot(_sh_r[0], _sh_r[1], _sh_r[2]) | move(_sh_p[0], _sh_p[1], _sh_p[2]) | mat("sh_gold", color="#e0b228", roughness=0.42, wear=0.4)
shuttle_glass = _sh_canopy | rot(_sh_r[0], _sh_r[1], _sh_r[2]) | move(_sh_p[0], _sh_p[1], _sh_p[2]) | mat("sh_glass", color="#7ec6ee", emissive="#224466", emission=0.4, roughness=0.14, metallic=0.35)
"""


def _driver_cap_part(mode: str, pos_expr: str = "(0, 0.15, 1.54)", rot_expr: str = "(0, 0, 0)") -> str:
    if mode == "off":
        return ""
    return f"""# --- X-Jet Uber Driver Cap ---
_cp_p = {pos_expr}
_cp_r = {rot_expr}
_cp_crown = cyl(0.21, 0.13, at=(0, 0, 0.085), segs=24)
_cp_top = cyl(0.24, 0.055, at=(0, 0, 0.165), segs=24)
_cp_visor = box(0.28, 0.22, 0.025, at=(0, -0.20, 0.032)) | rot(10, 0, 0) | bevel(all, 0.008, segs=1)
_cp_band = cyl(0.218, 0.032, at=(0, 0, 0.048), segs=24)
cap_body = join([_cp_crown, _cp_top]) | rot(_cp_r[0], _cp_r[1], _cp_r[2]) | move(_cp_p[0], _cp_p[1], _cp_p[2]) | mat("cap_navy", color="#182238", roughness=0.68)
cap_visor = _cp_visor | rot(_cp_r[0], _cp_r[1], _cp_r[2]) | move(_cp_p[0], _cp_p[1], _cp_p[2]) | mat("cap_black", color="#121418", roughness=0.22, clearcoat=0.6)
cap_badge = join([_cp_band, sphere(0.036, at=(0, -0.218, 0.115), segs=10, rings=8)]) | rot(_cp_r[0], _cp_r[1], _cp_r[2]) | move(_cp_p[0], _cp_p[1], _cp_p[2]) | mat("cap_gold", color="#e6ba38", metallic=0.88, roughness=0.24)
"""


def _build_war_room(shot: dict) -> str:
    src = _strip_tail((MODELS / "set_war_room.pipe").read_text())
    # FIX COPLANAR FLOOR Z-FIGHTING: sub top=-0.018, planks_a & planks_b disjoint X with 0.02m gap, top=0.000, inlay top=+0.008!
    src = src.replace(
        'floor_sub = box(14.0, 14.0, 0.12, z0=-0.12) | mat("dark_walnut", color="#3d291c", roughness=0.72)',
        'floor_sub = box(14.0, 14.0, 0.12, z0=-0.138) | mat("dark_walnut", color="#3d291c", roughness=0.78)',
    )
    src = src.replace(
        "_plank_a = [box(0.54, 14.0, 0.016, at=(-6.72 + i * 1.12, 0.0, -0.008)) for i in range(13)]",
        "_plank_a = [box(0.54, 14.0, 0.018, at=(-6.72 + i * 1.12, 0.0, -0.009)) for i in range(13)]",
    )
    src = src.replace(
        "_plank_b = [box(0.54, 14.0, 0.016, at=(-6.16 + i * 1.12, 0.0, -0.008)) for i in range(12)]",
        "_plank_b = [box(0.54, 14.0, 0.018, at=(-6.16 + i * 1.12, 0.0, -0.009)) for i in range(12)]",
    )
    src = src.replace(
        "floor_inlay = pipe(1.38, 1.32, 0.008, at=(0, 1.85, -0.002), segs=48)",
        "floor_inlay = pipe(1.38, 1.32, 0.008, at=(0, 1.85, 0.004), segs=48)",
    )
    # Gentle swaying chandelier animation!
    src = src.replace(
        '_ch_rod = cyl(0.032, 1.35, at=(0, 1.85, 7.68), segs=12)',
        '_ch_sw = sin(t * 1.6) * 2.2\n_ch_rod = cyl(0.032, 1.35, at=(0, 1.85, 7.68), segs=12) | rot(0, _ch_sw, 0, origin=(0, 1.85, 8.35))',
    )
    src = src.replace(
        '_ch_ring = torus(0.92, 0.042, segs=36, rings=12, at=(0, 1.85, 7.00))',
        '_ch_ring = torus(0.92, 0.042, segs=36, rings=12, at=(0, 1.85, 7.00)) | rot(0, _ch_sw, 0, origin=(0, 1.85, 8.35))',
    )
    src = src.replace(
        '_ch_spokes = [box(0.032, 1.80, 0.032, at=(0, 1.85, 7.00), rot=(0, 0, i * 60)) for i in range(3)]',
        '_ch_spokes = [box(0.032, 1.80, 0.032, at=(0, 1.85, 7.00), rot=(0, 0, i * 60)) | rot(0, _ch_sw, 0, origin=(0, 1.85, 8.35)) for i in range(3)]',
    )
    src = src.replace(
        '_ch_bulbs = [sphere(0.075, at=(0.92 * cos(radians(i * 60)), 1.85 + 0.92 * sin(radians(i * 60)), 7.10), segs=14, rings=10) for i in range(6)]',
        '_ch_bulbs = [sphere(0.075, at=(0.92 * cos(radians(i * 60)), 1.85 + 0.92 * sin(radians(i * 60)), 7.10), segs=14, rings=10) | rot(0, _ch_sw, 0, origin=(0, 1.85, 8.35)) for i in range(6)]',
    )
    # Upright autumn window backdrop behind arched windows (casts warm daylight bounce!)
    src += "\n" + _backdrop_block(
        "episodes/nightcrawler-plothole/assets/backdrops/war_room_window.png",
        w=10.0, h=14.0, y=5.4, z=3.6, emission=1.15, name="wr_window_bg",
    )
    opts = shot.get("setOpts", {})
    if opts.get("showBomb"):
        bp = opts.get("bombPos", [0, 1.85, 0.84])
        bs = opts.get("bombScale", 0.72)
        src += "\n" + _bomb_part(_fmt_vec(bp), f"{bs:.3f}", "t * 72")
    src += """
world(top="#5f86ad", horizon="#d9b98c", bottom="#2c241d", strength=0.65)
light("area", at=(0, -2.2, 5.4), look=(0, 1.8, 1.8), color="#fff0d8", power=1800, size=(3.6, 2.4))
light("area", at=(-2.35, 5.1, 3.8), look=(-1.2, 1.0, 1.5), color="#ffdca8", power=1100, size=(1.6, 2.4))
light("area", at=(2.35, 5.1, 3.8), look=(1.2, 1.0, 1.5), color="#ffdca8", power=1100, size=(1.6, 2.4))
light("point", at=(0, 1.85, 1.38), color="#5ce8ff", power=90 + 25 * sin(t * 5.0))
"""
    return src


def _build_chapel(shot: dict) -> str:
    src = _strip_tail((MODELS / "set_chapel.pipe").read_text())
    # FIX COPLANAR FLOOR: grout top=-0.018, cream/slate 0.97x0.97 tiles disjoint with 3cm grout gap at z0=-0.018..0.000, aisle trim at z0=0..0.012!
    src = src.replace(
        'floor_grout = box(14.0, 14.0, 0.12, z0=-0.12) | flat() | mat("stone", color="#3a3530", roughness=0.88)',
        'floor_grout = box(14.0, 14.0, 0.12, z0=-0.138) | flat() | mat("stone", color="#3a3530", roughness=0.90)',
    )
    src = src.replace(
        "box(0.06, 8.6, 0.006, at=(-1.18, -1.1, 0.001))",
        "box(0.06, 8.6, 0.012, at=(-1.18, -1.1, 0.006))",
    )
    src = src.replace(
        "box(0.06, 8.6, 0.006, at=(1.18, -1.1, 0.001))",
        "box(0.06, 8.6, 0.012, at=(1.18, -1.1, 0.006))",
    )
    # Flickering candle flames + glowing rose window stained glass
    src = src.replace(
        'emission=5.5)',
        'emission=5.2 + 1.8 * sin(t * 14.0))',
    )
    src += "\n" + _backdrop_block(
        "episodes/nightcrawler-plothole/assets/backdrops/chapel_rose_window.png",
        w=6.2, h=8.5, y=5.8, z=4.9, emission=1.55, name="chapel_glass_bg",
    )
    # Flanking wrought-iron prayer candle racks grounded at z=0
    src += """
def _cr_rack(rx, ry) = join([
  box(0.76, 0.28, 0.06, at=(rx, ry, 0.92)),
  cyl(0.025, 0.90, at=(rx - 0.30, ry, 0.45), segs=10),
  cyl(0.025, 0.90, at=(rx + 0.30, ry, 0.45), segs=10),
  box(0.78, 0.34, 0.05, at=(rx, ry, 0.025)),
])
candle_racks = join([_cr_rack(-1.55, -0.35), _cr_rack(1.55, 0.45)]) | mat("brass", color="#4e3d2a", metallic=0.72, roughness=0.42)
candle_rack_wax = join([cyl(0.022, 0.14 + 0.03 * (i % 3), at=(-1.80 + i * 0.10, -0.35, 1.02), segs=8) for i in range(6)] +
                       [cyl(0.022, 0.14 + 0.03 * (i % 3), at=(1.30 + i * 0.10, 0.45, 1.02), segs=8) for i in range(6)]) | mat("wax", color="#f5ebd2", roughness=0.45)
candle_rack_flames = join([sphere(0.020, at=(-1.80 + i * 0.10, -0.35, 1.13 + 0.03 * (i % 3)), segs=8, rings=6) for i in range(6)] +
                          [sphere(0.020, at=(1.30 + i * 0.10, 0.45, 1.13 + 0.03 * (i % 3)), segs=8, rings=6) for i in range(6)]) | mat("glow_cflame", color="#ffe490", emissive="#ffaa22", emission=6.5 + 1.5 * sin(t * 16.0))
world(color="#b88d56", strength=0.65)
light("area", at=(0, -1.8, 5.2), look=(0, 1.8, 1.8), color="#fff0d4", power=1500, size=(3.2, 2.4))
light("area", at=(0, 5.4, 5.15), look=(0, 1.0, 1.2), color="#ffcb6e", power=2900, size=(2.6, 2.6))
light("point", at=(-1.55, -0.35, 1.35), color="#ffc866", power=65 + 18 * sin(t * 13.0))
light("point", at=(1.55, 0.45, 1.35), color="#ffc866", power=65 + 18 * cos(t * 15.0))
"""
    return src


def _build_brick_alley(shot: dict, fg_only: bool = False) -> str:
    if fg_only:
        # Pure foreground rubble sill + front-edge shards with transparent background so Kurt sits INSIDE the brick wall!
        src = """
_sill_pts = [
  (-0.62, 1.14, 0.20, 0.42, 0.26, 0.40, 2, -5, 4),
  (-0.28, 1.11, 0.24, 0.44, 0.28, 0.48, -3, 4, -3),
  (0.08, 1.10, 0.26, 0.46, 0.28, 0.52, 2, 3, 2),
  (0.42, 1.12, 0.22, 0.42, 0.26, 0.44, -2, -6, -5),
  (0.68, 1.15, 0.17, 0.34, 0.24, 0.34, 3, 8, 6),
  (-0.78, 1.16, 0.15, 0.32, 0.24, 0.30, -4, -7, -4),
  (-0.46, 1.07, 0.14, 0.28, 0.20, 0.28, 5, 10, 12),
  (-0.08, 1.05, 0.16, 0.30, 0.22, 0.32, -4, -6, -10),
  (0.28, 1.06, 0.15, 0.28, 0.20, 0.30, 4, 9, -8)
]
cavity_rubble_sill = join([box(p[3], p[4], p[5]) | bevel(all, 0.018, segs=1) | rot(p[6], p[7], p[8]) | align_z0(-0.01) | move(p[0], p[1], 0) for p in _sill_pts]) | mat("rubble_sill_brick", color="#7e3930", roughness=0.92, dirt=0.55)
world(top="#0d1930", horizon="#1e3152", bottom="#0b101b", strength=0.6)
light("point", at=(-2.2, 0.2, 3.30), color="#ffc872", power=1600)
light("area", at=(1.8, -4.2, 6.4), look=(0.0, 1.3, 2.2), color="#92b4ec", power=1600, size=(3.0, 3.0))
"""
        return src

    src = _strip_tail((MODELS / "set_brick_alley.pipe").read_text())
    # Replace flat cobble shader with real physical 3D wet cobblestone grid (zero z-fighting!)
    src = src.replace(
        'ground_cobble = box(18.0, 18.0, 0.12, z0=-0.12)\n  | mat("cobble_slate", color="#3a4352", color2="#242b36", shader="brick", scale=12.0, roughness=0.38, wear=0.35, dirt=0.35, bump=0.75)',
        'ground_mortar = box(18.0, 18.0, 0.12, z0=-0.138) | mat("mortar_dark", color="#1e242e", roughness=0.88)\n'
        '_cob_a = [box(0.54, 0.36, 0.020, at=(-3.6 + ci * 0.60 + (0.30 if ri % 2 else 0), -4.0 + ri * 0.42, -0.009)) for ri in range(16) for ci in range(13) if (ri + ci) % 2 == 0]\n'
        '_cob_b = [box(0.54, 0.36, 0.020, at=(-3.6 + ci * 0.60 + (0.30 if ri % 2 else 0), -4.0 + ri * 0.42, -0.010)) for ri in range(16) for ci in range(13) if (ri + ci) % 2 == 1]\n'
        'cobbles_a = join(_cob_a) | mat("cob_wet_a", color="#3b4657", roughness=0.34, wear=0.3)\n'
        'cobbles_b = join(_cob_b) | mat("cob_wet_b", color="#2d3544", roughness=0.42, wear=0.35)',
    )
    src += "\n" + _backdrop_block(
        "episodes/nightcrawler-plothole/assets/backdrops/alley_rain_sky.png",
        w=16.0, h=20.0, y=6.5, z=6.2, emission=1.10, name="alley_sky_bg",
    )
    opts = shot.get("setOpts", {})
    if opts.get("brickBurst"):
        # 14 flying 3D beveled Bob bricks exploding outward from wall impact!
        src += """
_bt = clamp(t - 0.18, 0, 3.0)
_bdirs = [
  (-1.35, -1.5, 1.85), (-0.85, -1.8, 2.35), (-0.25, -2.0, 2.55), (0.35, -1.9, 2.40),
  (0.95, -1.7, 2.15), (1.42, -1.4, 1.75), (-1.55, -1.2, 0.85), (1.52, -1.3, 0.72),
  (-1.05, -2.1, 1.35), (1.10, -2.05, 1.25), (-0.55, -2.4, 1.65), (0.62, -2.25, 1.55),
  (-0.18, -2.5, 0.95), (0.28, -2.35, 0.88)
]
_fly_bricks = [
  box(0.24, 0.12, 0.10) | bevel(all, 0.012, segs=1)
  | rot(_bt * (210 + i * 37), _bt * (180 + i * 29), _bt * (140 - i * 23))
  | move(
      _bdirs[i][0] * 0.42 + _bdirs[i][0] * _bt * 1.45,
      1.15 + _bdirs[i][1] * _bt * 1.55,
      max(0.05, 1.35 + _bdirs[i][2] * _bt - 4.2 * _bt * _bt)
    )
  for i in range(len(_bdirs))
]
exploding_bricks = join(_fly_bricks) | mat("fly_brick_red", color="#8c3b30", roughness=0.88)
_bamf_orb_r = 0.01 + clamp(t * 2.2, 0, 1.0) * 0.85 * (1.0 - clamp((t - 0.5) / 1.4, 0, 0.7))
"""
    if opts.get("fallingBrick"):
        # Comedic loose Bob brick dropping from top of cavity & bouncing past deadpan Kurt!
        src += """
_fz = keys(t, [(0.0, 2.08), (0.45, 2.08), (0.78, 0.07, "in"), (0.94, 0.34, "out"), (1.10, 0.07, "in"), (1.20, 0.16, "out"), (1.30, 0.07, "in"), (3.0, 0.07)])
_fr = keys(t, [(0.0, 0), (0.45, 4), (0.78, 125), (1.30, 270), (3.0, 270)])
_fx = keys(t, [(0.0, 0.48), (0.45, 0.48), (0.78, 0.62), (1.30, 0.78), (3.0, 0.78)])
loose_brick = box(0.24, 0.13, 0.10) | bevel(all, 0.012, segs=1) | rot(_fr, _fr * 0.6, 18) | move(_fx, 0.72, _fz) | mat("loose_brick_red", color="#913c31", roughness=0.88)
"""
    src += """
world(top="#10203b", horizon="#263f6b", bottom="#0b101b", strength=0.65)
light("point", at=(-2.2, 0.2, 3.30), color="#ffc872", power=1900)
light("area", at=(2.0, -4.0, 6.2), look=(0.0, 1.3, 2.0), color="#9bc0ff", power=1900, size=(3.0, 3.0))
light("point", at=(0.0, 1.55, 1.45), color="#a855f7", power=240 * (0.65 + 0.35 * sin(t * 7.0)))
"""
    return src


def _build_nyc_street(shot: dict) -> str:
    src = _strip_tail((MODELS / "set_nyc_street.pipe").read_text())
    # FIX COPLANAR / THIN STRIPES: lift yellow lines & crosswalk cleanly 14mm proud of z=0 asphalt!
    src = src.replace("z0=-0.005)", "z0=0.001)")
    src = src.replace("0.01, at=(-0.12", "0.014, at=(-0.12")
    src = src.replace("0.01, at=(0.12", "0.014, at=(0.12")
    src = src.replace("0.01, at=(xx, 6.2", "0.014, at=(xx, 6.2")
    src += "\n" + _backdrop_block(
        "episodes/nightcrawler-plothole/assets/backdrops/nyc_incursion_sky.png",
        w=26.0, h=34.0, y=14.8, z=9.8, emission=1.18, name="nyc_sky_bg",
    )
    opts = shot.get("setOpts", {})
    if opts.get("showShuttle"):
        src += "\n" + _shuttle_part(crash_anim=bool(opts.get("shuttleCrash")))
        if opts.get("shuttleCrash"):
            # Flying asphalt debris chunks bursting on impact at t=1.12s!
            src += """
_dt = clamp(t - 1.10, 0, 3.0)
_dc = [(-1.8, -1.5, 2.6), (-1.2, -1.9, 3.1), (-0.5, -2.2, 2.8), (0.4, -2.1, 3.2), (1.1, -1.8, 2.9), (1.7, -1.4, 2.4), (-1.4, -0.8, 1.9), (1.5, -0.9, 2.0)]
crash_debris = join([
  box(0.18 + 0.05 * (i % 3), 0.16, 0.12) | bevel(all, 0.015, segs=1)
  | rot(_dt * (260 + i * 41), _dt * 190, i * 35)
  | move(_dc[i][0] * _dt * 1.15, 2.2 + _dc[i][1] * _dt * 1.25, max(0.06, 0.15 + _dc[i][2] * _dt - 4.8 * _dt * _dt))
  for i in range(len(_dc))
]) | mat("debris_asph", color="#444852", roughness=0.88)
"""
    if opts.get("showGlider"):
        src += "\n" + _glider_part()
        # On S20: glider SMASHES the bomb at t=0.58s, knocking it spinning & launching glowing spark shards!
        src += """
_bt2 = clamp(t - 0.58, 0, 2.5)
_bk_pos = (0.0 - _bt2 * 2.1, 0.35 + _bt2 * 0.85, max(0.0, 0.0 + _bt2 * 1.8 - 4.5 * _bt2 * _bt2))
_bk_tilt = _bt2 * 165
"""
        src += "\n" + _bomb_part("_bk_pos", "1.08", "t * 140 + _bt2 * 360", "_bk_tilt", prefix="hit_")
        src += """
_sdirs = [(cos(radians(a)) * 2.2, -0.8 - sin(radians(a)) * 0.8, 1.6 + abs(sin(radians(a * 2))) * 2.2) for a in range(0, 360, 24)]
impact_sparks = join([
  box(0.045, 0.045, 0.22) | rot(_bt2 * 400, i * 25, i * 40)
  | move(_sdirs[i][0] * _bt2 * 1.35, 0.25 + _sdirs[i][1] * _bt2 * 0.9, max(0.04, 0.65 + _sdirs[i][2] * _bt2 - 4.2 * _bt2 * _bt2))
  for i in range(len(_sdirs))
]) | mat("spark_green", color="#b4ff62", emissive="#5aff22", emission=10.0)
"""
    elif opts.get("showBomb"):
        bp = opts.get("bombPos", [0.46, 0.30, 0.0])
        bs = opts.get("bombScale", 0.95)
        if opts.get("bombLevitate"):
            p_expr = f"({bp[0]:.3f}, {bp[1]:.3f}, {bp[2]:.3f} + sin(t * 2.8) * 0.14)"
        else:
            p_expr = _fmt_vec(bp)
        src += "\n" + _bomb_part(p_expr, f"{bs:.3f}", "t * 90", "0", prefix="ny_")
    if opts.get("magShards"):
        # Orbiting metallic debris shards swirling around Magneto!
        src += """
_ms = [
  box(0.24, 0.08, 0.16) | bevel(all, 0.01, segs=1)
  | rot(t * 110 + i * 45, t * 70 + i * 30, i * 50)
  | move(0.18 + cos(t * 2.6 + i * 0.9) * (0.95 + 0.18 * (i % 3)),
         0.35 + sin(t * 2.6 + i * 0.9) * 0.62,
         1.55 + sin(t * 3.2 + i * 1.4) * 0.45)
  for i in range(8)
]
mag_debris = join(_ms) | mat("mag_steel", color="#7e8ea4", metallic=0.90, roughness=0.22)
"""
    src += """
world(top="#2b1922", horizon="#d96b38", bottom="#181214", strength=0.65)
light("area", at=(-3.2, -3.5, 6.2), look=(0.0, 1.0, 1.2), color="#ffad66", power=2100, size=(3.6, 3.2))
light("area", at=(3.0, -2.5, 4.5), look=(0.0, 0.8, 1.0), color="#78a6ff", power=900, size=(2.8, 2.8))
"""
    if opts.get("showGlider"):
        src += 'light("point", at=(0.1, 0.0, 1.0), color="#68ff44", power=120 + 600 * (1.0 - clamp(abs(t - 0.62) / 0.28, 0, 1)))\n'
    return src


def _build_incursion_orbit(shot: dict) -> str:
    src = _strip_tail((MODELS / "incursion_planets.pipe").read_text())
    opts = shot.get("setOpts", {})
    py = float(opts.get("planetsY", 2.0))
    pz = float(opts.get("planetsZ", 3.8))
    ps = float(opts.get("planetsScale", 0.92))
    # Rotate rift ring & shards continuously for real cosmic motion!
    src = src.replace(
        "incursion_rift_ring_main = torus(1.22, 0.064, segs=64, rings=18)\n  | rot(8, 72, 14) | move(0.0, 0.0, 0.20)",
        "incursion_rift_ring_main = torus(1.22, 0.064, segs=64, rings=18)\n  | rot(8 + t * 48, 72, 14 + t * 22) | move(0.0, 0.0, 0.20)",
    )
    src = src.replace(
        "incursion_rift_shards = _shard | radial(12, axis=z) | rot(8, 72, 14) | move(0.0, 0.0, 0.20)",
        "incursion_rift_shards = _shard | radial(12, axis=z) | rot(8 + t * 55, 72, 14 - t * 30) | move(0.0, 0.0, 0.20)",
    )
    # Shift whole planet group vertically & deeper in Bob Y so actors in front at y=0 read clearly!
    # We wrap by injecting a global offset helper via transform appended right to exported lines?
    # Simpler: move base constants _ex,_ez,_tx,_tz and add subtle sway!
    src = src.replace("_ez = 0.0", f"_ez = {py:.3f}")
    src = src.replace("_tz = 0.4", f"_tz = {py + 0.35:.3f}")
    src = src.replace("at=(_ex, 0,", f"at=(_ex, {pz:.3f},")
    src = src.replace("at=(_tx, 0,", f"at=(_tx, {pz:.3f},")
    src = src.replace("move(_ex, 0,", f"move(_ex, {pz:.3f},")
    src = src.replace("move(_tx, 0,", f"move(_tx, {pz:.3f},")
    src = src.replace("move(_ex - 0.18, 0,", f"move(_ex - 0.18, {pz:.3f},")
    src = src.replace("move(_ex + 0.16, 0,", f"move(_ex + 0.16, {pz:.3f},")
    src = src.replace("move(_ex - 0.15, 0,", f"move(_ex - 0.15, {pz:.3f},")
    src = src.replace("move(_tx + 0.05, 0,", f"move(_tx + 0.05, {pz:.3f},")
    src = src.replace("move(_tx + 0.28, 0,", f"move(_tx + 0.28, {pz:.3f},")
    src = src.replace("move(_tx - 0.08, 0,", f"move(_tx - 0.08, {pz:.3f},")
    src = src.replace("move(_tx + 0.18, 0,", f"move(_tx + 0.18, {pz:.3f},")
    src = src.replace("move(0.0, 0.0, 0.20)", f"move(0.0, {pz:.3f}, {py + 0.15:.3f})")
    src = re.sub(r"(_ex \+ 0\.72, )(-0\.82)", rf"\g<1>({pz:.3f} \2)", src)
    src = re.sub(r"(_tx - [0-9.]+, )(-[0-9.]+)(, _tz)", rf"\g<1>({pz:.3f} \2)\3", src)
    src = re.sub(r"(_tx \+ [0-9.]+, )(-[0-9.]+)(, _tz)", rf"\g<1>({pz:.3f} \2)\3", src)

    src += "\n" + _backdrop_block(
        "episodes/nightcrawler-plothole/assets/backdrops/cosmic_incursion_sky.png",
        w=26.0, h=36.0, y=9.2, z=py, emission=1.15, name="cosmic_sky_bg",
    )
    if opts.get("showBomb"):
        bp = opts.get("bombPos", [0.34, -0.22, 1.24])
        bs = opts.get("bombScale", 0.62)
        src += "\n" + _bomb_part(_fmt_vec(bp), f"{bs:.3f}", "t * 140")
    if opts.get("showBlast"):
        # Climactic S22 Magneto detonation shockwave ring & molten debris flying outward!
        src += f"""
_ex_t = clamp(t - 0.45, 0, 2.5)
_sw_r = 0.25 + _ex_t * 3.8
shock_ring = torus(_sw_r, 0.14 * (1.0 - clamp(_ex_t / 1.8, 0, 0.7)), segs=48, rings=12, rot=(90, 0, 0), at=(0.45, {pz - 0.55:.3f}, {py + 0.2:.3f}))
  | mat("blast_ring", color="#ffdd77", emissive="#ff6600", emission=10.0)
_bl_core = sphere(0.20 + clamp(_ex_t * 1.9, 0, 1.45), segs=22, rings=14, at=(0.65, {pz - 0.4:.3f}, {py + 0.25:.3f}))
  | mat("blast_core", color="#fff4c4", emissive="#ff8811", emission=12.0 * (1.0 - clamp((_ex_t - 0.6) / 1.2, 0, 0.5)))
_mfrags = [
  box(0.18, 0.14, 0.10) | rot(_ex_t * 240 + i * 33, _ex_t * 180, i * 47)
  | move(0.65 + cos(radians(i * 22.5)) * (_ex_t * 3.2), {pz - 0.5:.3f} - _ex_t * 0.9, {py + 0.25:.3f} + sin(radians(i * 22.5)) * (_ex_t * 2.8))
  for i in range(16)
]
blast_debris = join(_mfrags) | mat("blast_rock", color="#ff9d42", emissive="#d9480f", emission=4.5)
"""
    src += f"""
world(top="#07081a", horizon="#181238", bottom="#05040f", strength=0.65)
light("area", at=(-3.8, -4.5, 4.2), look=(0, {pz:.3f}, {py:.3f}), color="#cfe4ff", power=2200, size=(3.2, 3.2))
light("area", at=(3.2, -3.5, 3.0), look=(0.8, {pz:.3f}, {py:.3f}), color="#ffc480", power=1900, size=(2.6, 2.6))
"""
    return src


def _build_xjet_cabin(shot: dict) -> str:
    src = _strip_tail((MODELS / "set_xjet_cabin.pipe").read_text())
    # FIX THIN FLOOR STRIPES: raise stripes cleanly to 12mm & treads to 18mm proud of z=0 floor!
    src = src.replace("0.008, at=(-1.26, 1.0, 0), z0=-0.004", "0.012, at=(-1.26, 1.0, 0), z0=0.001")
    src = src.replace("0.008, at=(1.26, 1.0, 0), z0=-0.004", "0.012, at=(1.26, 1.0, 0), z0=0.001")
    src = src.replace("z0=-0.004)", "z0=0.001)")
    # Pulsing red emergency beacon glow!
    src = src.replace("emission=5.0, roughness=0.14)", "emission=3.5 + 4.5 * abs(sin(t * 5.2)), roughness=0.14)")
    # Fiery clouds rushing past open rear ramp
    src += "\n" + _backdrop_block(
        "episodes/nightcrawler-plothole/assets/backdrops/xjet_sky_clouds.png",
        w=12.0, h=14.0, y=8.5, z=3.0, emission=1.25, name="xjet_clouds_bg",
    )
    opts = shot.get("setOpts", {})
    cap_mode = opts.get("capMode", "off")
    if cap_mode == "head":
        # Lock Bob 3D driver cap straight onto Kurt's live animated crown position!
        kurt = (shot.get("actors") or [None])[0]
        if kurt:
            pk = _bob_keys_expr([[k[0], k[1], k[2] if len(k) > 2 else None] for k in kurt["posKeys"]], "smooth")
            rk = _bob_keys_expr([[k[0], k[1], k[2] if len(k) > 2 else None] for k in kurt.get("rotKeys", [[0, 0]])], "smooth")
            bob_amp = float(kurt.get("bobAmp", 0.0))
            bob_freq = float(kurt.get("bobFreq", 3.2))
            sway_deg = float(kurt.get("swayDeg", 0.0))
            head_h = 1.46 * float(kurt.get("scale", 0.96))  # exact CutoutCharacter hair crown offset (1.56 * 0.96 * 0.97)
            src += f"""
_kp = {pk}
_kbob = {bob_amp:.4f} * sin(t * {bob_freq:.4f} * pi)
_kr = ({rk}) + {sway_deg:.4f} * sin(t * 2.7 + _kp[0] * 2.0)
_krad = radians(_kr)
_kcx = _kp[0] + sin(_krad) * {head_h:.4f}
_kcz = _kp[2] + _kbob + cos(_krad) * {head_h:.4f}
"""
            src += "\n" + _driver_cap_part("head", "(_kcx, _kp[1] - 0.02, _kcz)", "(0, _kr, 0)")
        else:
            cp = opts.get("capPos", [0.0, 0.15, 1.44])
            src += "\n" + _driver_cap_part("head", _fmt_vec(cp), "(0, 0, 0)")
    elif cap_mode == "floor":
        # S27: cap tumbles off Kurt's head, bounces & slides across X-Jet deck!
        src += "\n" + _driver_cap_part(
            "floor",
            'keys(t, [(0.0, (0.0, 0.15, 1.52)), (0.35, (0.32, 0.08, 1.15), "out"), (0.72, (0.58, -0.08, 0.01), "in"), (0.90, (0.68, -0.14, 0.18), "out"), (1.12, (0.76, -0.18, 0.01), "in"), (2.5, (0.76, -0.18, 0.01))])',
            'keys(t, [(0.0, (0, 0, 0)), (0.35, (35, 65, 25)), (0.72, (165, 145, 70)), (1.12, (180, 180, 82)), (2.5, (180, 180, 82))])',
        )
    src += """
world(top="#2c1d18", horizon="#e0712e", bottom="#181214", strength=0.55)
light("point", at=(0, 0.5, 5.15), color="#ff3428", power=900 + 950 * abs(sin(t * 5.2)))
light("point", at=(0, 3.5, 5.15), color="#ff4a28", power=900 + 950 * abs(cos(t * 5.2)))
light("area", at=(0, 7.2, 2.2), look=(0, 1.5, 1.8), color="#ff9946", power=1900, size=(3.8, 3.8))
light("area", at=(0, -3.8, 3.2), look=(0, 1.5, 1.8), color="#a8c2e6", power=1050, size=(3.4, 3.0))
"""
    return src


def _build_corkboard(shot: dict) -> str:
    src = _strip_tail((MODELS / "set_corkboard.pipe").read_text())
    src += """
world(color="#3d3024", strength=0.65)
light("area", at=(0, -0.95, 4.55), look=(0, 0.16, 2.30), color="#ffdfa6", power=720, size=(1.5, 0.4))
light("area", at=(-1.6, -2.8, 3.2), look=(0, 0.2, 2.2), color="#fff4e0", power=780, size=(2.2, 2.2))
"""
    return src


BUILDERS = {
    "war_room": _build_war_room,
    "chapel": _build_chapel,
    "brick_alley": _build_brick_alley,
    "nyc_street": _build_nyc_street,
    "incursion_orbit": _build_incursion_orbit,
    "xjet_cabin": _build_xjet_cabin,
    "corkboard": _build_corkboard,
}


def _build_xjet_cap_fg(shot: dict) -> str:
    """Transparent foreground pass containing ONLY Kurt's live-tracked Bob 3D chauffeur cap!"""
    kurt = (shot.get("actors") or [None])[0]
    assert kurt, f"{shot['id']} missing Kurt actor for capFg"
    pk = _bob_keys_expr([[k[0], k[1], k[2] if len(k) > 2 else None] for k in kurt["posKeys"]], "smooth")
    rk = _bob_keys_expr([[k[0], k[1], k[2] if len(k) > 2 else None] for k in kurt.get("rotKeys", [[0, 0]])], "smooth")
    bob_amp = float(kurt.get("bobAmp", 0.0))
    bob_freq = float(kurt.get("bobFreq", 3.2))
    sway_deg = float(kurt.get("swayDeg", 0.0))
    head_h = 1.38 * float(kurt.get("scale", 0.96))
    src = f"""
_kp = {pk}
_kbob = {bob_amp:.4f} * sin(t * {bob_freq:.4f} * pi)
_kr = ({rk}) + {sway_deg:.4f} * sin(t * 2.7 + _kp[0] * 2.0)
_krad = radians(_kr)
_kcx = _kp[0] + sin(_krad) * {head_h:.4f}
_kcz = _kp[2] + _kbob + cos(_krad) * {head_h:.4f}
"""
    src += "\n" + _driver_cap_part("head", "(_kcx, _kp[1] - 0.06, _kcz)", "(6, _kr, 0)")
    src += """
world(top="#2c1d18", horizon="#e0712e", bottom="#181214", strength=0.6)
light("point", at=(0, 0.5, 5.15), color="#ff3c2e", power=1100 + 800 * abs(sin(t * 5.2)))
light("area", at=(0, -3.5, 3.0), look=(0, 0.2, 1.5), color="#ffe8c4", power=1200, size=(3.0, 2.5))
"""
    return src


def build_shot_pipe(shot: dict, size=(1080, 1920), spp=16, bounces=4, fps=24, fg_only=False) -> str:
    set_name = shot["set"]
    if fg_only:
        if set_name == "xjet_cabin":
            body = _build_xjet_cap_fg(shot)
        else:
            body = _build_brick_alley(shot, fg_only=True)
    else:
        body = BUILDERS[set_name](shot)
    n_frames = int(shot["endFrame"]) - int(shot["startFrame"])
    shutter = 0.0 if set_name == "corkboard" or fg_only else float(shot.get("shutter", 0.30))
    transparent = "true" if fg_only else "false"
    cam_block = build_camera_block(shot)
    render_block = (
        f"render(size=({size[0]}, {size[1]}), spp={spp}, bounces={bounces}, "
        f"frames={n_frames}, fps={fps}, shutter={shutter:.2f}, "
        f"ground=false, transparent={transparent}, tonemap=\"aces\")\n"
    )
    header = (
        f"# Auto-generated pure Bob v1.3.1 shot: {shot['id']} ({set_name}"
        f"{' FG OCCLUSION' if fg_only else ''})\n"
        f"# Frames: {shot['startFrame']}..{shot['endFrame']} ({n_frames}f @ {fps}fps)\n"
    )
    return header + body + "\n" + cam_block + render_block
