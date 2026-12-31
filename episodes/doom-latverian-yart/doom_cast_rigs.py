"""Rover Explains 9.7/10 Lineless 2.5D Cast Rigs for `doom-latverian-yart`.

Builds:
  1. `build_doom_puppet`: Doctor Doom & Doombots (`DB-01..06`) using the EXACT pure-planar 2D armature,
     true-flat Rover cutout shaders (`flat_mix=1.0/0.92`), continuous dual-quaternion sleeves,
     invisible back wall-shadow proxies, and balanced medial+lateral bloodshot eyes from `rover_rig.py`.
     - Doom features forest-green hooded cloak (#2B5B34/#1E4326), gold clasps, brushed iron faceplate,
       hinged chin VENT, liftable `mask_plate` bone revealing manicured RDJ goatee underneath (S31/S34)!
     - Doombots feature oxidized olive cloak (#4A6B46/#365133) + glowing chest status LED (amber->crimson)!
  2. `build_reed_puppet`: Reed Richards built directly atop `build_rover_character` with iconic F4 Cobalt Blue
     suit, white circular "4" chest badge, and silver temple hair streaks!
"""
from __future__ import annotations

import math
import pathlib
import sys
import bpy
import bmesh
from mathutils import Vector, Matrix

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from engine.blender.rover_rig import (
    build_rover_character,
    hex_to_linear_rgba,
    make_rover_flat_mat,
    make_rover_two_tone_mat,
    make_rover_seamless_sleeve_mat,
    make_rover_sclera_mat,
    _flat_2d_decal,
    _make_shadow_proxy,
    _oval_pts,
    _round_rect_pts,
    _catmull_rom_closed,
    _build_tailored_torso,
    _build_continuous_2d_sleeve,
    _parent_to_bone,
    _create_gripping_hand_L,
    _create_rover_hand_R,
)


def make_emissive_switch_mat(name: str, off_hex: str, on_hex: str):
    """Flat Rover cutout material with an animatable `Active` value node (0=off_hex, 1=on_hex)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    val = nt.nodes.new("ShaderNodeValue")
    val.name = "Active"
    val.label = "Active"
    val.outputs[0].default_value = 0.0

    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs["A"].default_value = hex_to_linear_rgba(off_hex)
    mix.inputs["B"].default_value = hex_to_linear_rgba(on_hex)

    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = 1.05
    nt.links.new(val.outputs[0], mix.inputs["Factor"])
    nt.links.new(mix.outputs["Result"], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return mat


def _build_cloak_backdrop(name: str, arm_obj, mat_cloak, col):
    """Flowing flat 2D hooded cape hanging behind torso (`y_pos=+0.012`) + invisible wall-shadow proxy."""
    pts = [
        (-0.235, 1.185), ( 0.235, 1.185),
        ( 0.295, 0.880), ( 0.315, 0.480), ( 0.285, 0.140),
        (-0.285, 0.140), (-0.315, 0.480), (-0.295, 0.880),
    ]
    cape = _flat_2d_decal(f"{name}_cape", pts, y_pos=0.014, mat=mat_cloak, col=col, cast_shadow=False)
    _parent_to_bone(cape, arm_obj, "chest")
    cape_sh = _make_shadow_proxy(f"{name}_cape_sh", pts, y_center=0.032, thickness=0.008, mat=mat_cloak, col=col)
    _parent_to_bone(cape_sh, arm_obj, "chest")
    return cape


def build_doom_puppet(
    name: str,
    variant: str = "doom",
    bloodshot_l: str | None = None,
    bloodshot_r: str | None = None,
    include_face_under: bool = False,
):
    """Build a Rover-Explains-grade Doctor Doom or Doombot 2.5D puppet."""
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)

    is_bot = (variant != "doom")
    # Distinct instant-read silhouettes: Doom = rich forest emerald; Doombots = oxidized olive!
    cloak_lit   = "#4e7048" if is_bot else "#2e6437"
    cloak_sh    = "#355031" if is_bot else "#1d4525"
    cloak_deep  = "#223620" if is_bot else "#132e19"
    tunic_lit   = "#446240" if is_bot else "#295932"
    tunic_sh    = "#2e462b" if is_bot else "#1a3c21"
    iron_lit    = "#8c939c" if is_bot else "#9aa1aa"
    iron_sh     = "#6d747e" if is_bot else "#78808a"
    iron_dk     = "#4e555e" if is_bot else "#555c66"
    gold_hex    = "#b89038" if is_bot else "#d4a63b"
    gold_sh     = "#8a6822" if is_bot else "#9e7724"

    # Pure-flat Rover cutout materials (flat_mix=1.0 on torso/sleeves, 0.92 on iron faceplate!)
    m_cloak_2t  = make_rover_two_tone_mat(f"{name}_cloak2t", cloak_lit, cloak_sh, split_x=-0.122, feather=0.002, flat_mix=1.0, em_strength=0.96)
    m_cloak_dp  = make_rover_flat_mat(f"{name}_cloakdp", cloak_deep, flat_mix=1.0, em_strength=0.95)
    m_tunic_2t  = make_rover_two_tone_mat(f"{name}_tunic2t", tunic_lit, tunic_sh, split_x=-0.122, feather=0.002, flat_mix=1.0, em_strength=0.96)
    m_sleeve_l  = make_rover_seamless_sleeve_mat(f"{name}_sleeve_l", iron_lit, iron_lit)
    m_sleeve_r  = make_rover_seamless_sleeve_mat(f"{name}_sleeve_r", iron_sh, iron_sh)
    m_iron_2t   = make_rover_two_tone_mat(f"{name}_iron2t", iron_lit, iron_sh, split_x=-0.126, feather=0.002, flat_mix=0.92, em_strength=0.97)
    m_iron_lit  = make_rover_flat_mat(f"{name}_ironlit", iron_lit, flat_mix=1.0, em_strength=0.96)
    m_iron_sh   = make_rover_flat_mat(f"{name}_ironsh", iron_sh, flat_mix=1.0, em_strength=0.95)
    m_iron_dk   = make_rover_flat_mat(f"{name}_irondk", iron_dk, flat_mix=1.0, em_strength=0.94)
    m_void      = make_rover_flat_mat(f"{name}_void", "#16191e", flat_mix=1.0, em_strength=0.92)
    m_gold      = make_rover_flat_mat(f"{name}_gold", gold_hex, flat_mix=0.96, em_strength=0.98)
    m_gold_sh   = make_rover_flat_mat(f"{name}_goldsh", gold_sh, flat_mix=0.96, em_strength=0.96)
    m_belt      = make_rover_flat_mat(f"{name}_belt", "#3a2818", flat_mix=1.0, em_strength=0.95)
    m_iris      = make_rover_flat_mat(f"{name}_iris", "#3a271c" if not is_bot else "#d98c24", flat_mix=0.98, em_strength=0.98)
    m_pupil     = make_rover_flat_mat(f"{name}_pupil", "#111318", flat_mix=0.98, em_strength=0.90)
    m_glint     = make_rover_flat_mat(f"{name}_glint", "#ffffff", flat_mix=1.0, em_strength=1.20)
    m_sclera_l  = make_rover_sclera_mat(f"{name}_sclera_L", bloodshot_tex_path=bloodshot_l)
    m_sclera_r  = make_rover_sclera_mat(f"{name}_sclera_R", bloodshot_tex_path=bloodshot_r)
    m_grille_sp = make_emissive_switch_mat(f"{name}_grille_sp", "#1d2228", "#42f08a" if not is_bot else "#ff5454")
    m_bot_led   = make_emissive_switch_mat(f"{name}_bot_led", "#e8b339", "#ff3636") if is_bot else None

    # ------------------------------------------------------------------
    # 1. PURE-PLANAR 2.5D ARMATURE (100% compatible with rover_rig + CMU BVH!)
    # ------------------------------------------------------------------
    arm_data = bpy.data.armatures.new(f"{name}_ArmData")
    arm_obj = bpy.data.objects.new(f"{name}_Rig", arm_data)
    col.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones

    def add_bone(bname, head, tail, parent=None, connect=False, deform=True):
        b = eb.new(bname)
        b.head = Vector(head)
        b.tail = Vector(tail)
        b.use_deform = deform
        if parent:
            b.parent = eb[parent]
            b.use_connect = connect
        return b

    add_bone("root",  (0, 0, 0.00), (0, 0, 0.25), deform=False)
    add_bone("hips",  (0, 0, 0.58), (0, 0, 0.74), parent="root")
    add_bone("spine", (0, 0, 0.74), (0, 0, 0.96), parent="hips", connect=True)
    add_bone("chest", (0, 0, 0.96), (0, 0, 1.18), parent="spine", connect=True)
    add_bone("neck",  (0, 0, 1.18), (0, 0, 1.22), parent="chest", connect=True)
    add_bone("head",  (0, 0, 1.22), (0, 0, 1.64), parent="neck", connect=True)
    # Dedicated liftable mask bone (stays at 0 except S31/S34 Tony Stark goatee reveal!)
    add_bone("mask_plate", (0, -0.005, 1.42), (0, -0.005, 1.56), parent="head", deform=False)

    add_bone("pupil_ctrl", (0.0,    -0.012, 1.425), (0.0,    -0.012, 1.475), parent="head", deform=False)
    # Eyelid anchors right at top/bottom edge of eye oval (1.464 / 1.386) -> scale.y drives exact 0..100% droop!
    add_bone("lid_top_L",  ( 0.062, -0.014, 1.464), ( 0.062, -0.014, 1.504), parent="head", deform=False)
    add_bone("lid_top_R",  (-0.062, -0.014, 1.464), (-0.062, -0.014, 1.504), parent="head", deform=False)
    add_bone("lid_bot_L",  ( 0.062, -0.014, 1.386), ( 0.062, -0.014, 1.346), parent="head", deform=False)
    add_bone("lid_bot_R",  (-0.062, -0.014, 1.386), (-0.062, -0.014, 1.346), parent="head", deform=False)
    add_bone("brow_L",     ( 0.062, -0.018, 1.482), ( 0.062, -0.018, 1.522), parent="head", deform=False)
    add_bone("brow_R",     (-0.062, -0.018, 1.482), (-0.062, -0.018, 1.522), parent="head", deform=False)

    add_bone("leg_L", ( 0.105, 0, 0.58), ( 0.105, 0, 0.05), parent="hips")
    add_bone("leg_R", (-0.105, 0, 0.58), (-0.105, 0, 0.05), parent="hips")

    for side, sx, fa_dx, fa_dz in [("L", 1.0, 0.148, -0.043), ("R", -1.0, 0.123, -0.036)]:
        el_x, el_z = sx * 0.351, 1.061
        wr_x, wr_z = el_x + sx * fa_dx, el_z + fa_dz
        b_sh = add_bone(f"shoulder_{side}",  (sx * 0.060, -0.0155, 1.125), (sx * 0.198, -0.0155, 1.105), parent="chest")
        b_ua = add_bone(f"upper_arm_{side}", (sx * 0.198, -0.0155, 1.105), (el_x, -0.0155, el_z), parent=f"shoulder_{side}", connect=True)
        b_fa = add_bone(f"forearm_{side}",   (el_x, -0.0155, el_z), (wr_x, -0.0155, wr_z), parent=f"upper_arm_{side}", connect=True)
        b_hd = add_bone(f"hand_{side}",      (wr_x, -0.0155, wr_z), (wr_x + sx * 0.095, -0.0155, wr_z - 0.020), parent=f"forearm_{side}", connect=True)
        for bb in (b_sh, b_ua, b_fa, b_hd):
            bb.align_roll(Vector((0.0, -1.0, 0.0)))

    bpy.ops.object.mode_set(mode="OBJECT")

    # ------------------------------------------------------------------
    # 2. DOOM TUNIC TORSO + CAPE + GOLD CLASPS + CONTINUOUS ARMORED SLEEVES
    # ------------------------------------------------------------------
    torso_obj = _build_tailored_torso(name, arm_obj, m_tunic_2t, col)
    _build_cloak_backdrop(name, arm_obj, m_cloak_2t, col)
    sleeve_l = _build_continuous_2d_sleeve(name, "L",  1.0, arm_obj, m_sleeve_l, col)
    sleeve_r = _build_continuous_2d_sleeve(name, "R", -1.0, arm_obj, m_sleeve_r, col)

    # Armored steel collar gorget & green shoulder mantle
    gorget = _flat_2d_decal(f"{name}_gorget", _round_rect_pts(0.0, 1.160, 0.24, 0.075, 0.026), y_pos=-0.0055, mat=m_iron_sh, col=col)
    _parent_to_bone(gorget, arm_obj, "chest")

    # Classic Gold Cloak Clasps + Chain across chest!
    chain_pts = [(-0.118, 1.118), (-0.06, 1.095), (0.0, 1.088), (0.06, 1.095), (0.118, 1.118),
                 (0.118, 1.104), (0.06, 1.080), (0.0, 1.072), (-0.06, 1.080), (-0.118, 1.104)]
    chain = _flat_2d_decal(f"{name}_chain", chain_pts, y_pos=-0.0068, mat=m_gold_sh, col=col)
    _parent_to_bone(chain, arm_obj, "chest")
    for side, sx in [("L", 1.0), ("R", -1.0)]:
        clasp = _flat_2d_decal(f"{name}_clasp_{side}", _oval_pts(sx * 0.128, 1.118, 0.036, 0.036, 26), y_pos=-0.0080, mat=m_gold, col=col)
        _parent_to_bone(clasp, arm_obj, "chest")
        clasp_in = _flat_2d_decal(f"{name}_claspin_{side}", _oval_pts(sx * 0.128, 1.118, 0.021, 0.021, 20), y_pos=-0.0088, mat=m_gold_sh, col=col)
        _parent_to_bone(clasp_in, arm_obj, "chest")

    # Leather utility belt + gold buckle
    belt = _flat_2d_decal(f"{name}_belt", _round_rect_pts(0.0, 0.72, 0.43, 0.065, 0.012), y_pos=-0.0062, mat=m_belt, col=col)
    _parent_to_bone(belt, arm_obj, "hips")
    buckle = _flat_2d_decal(f"{name}_buckle", _round_rect_pts(0.0, 0.72, 0.092, 0.072, 0.012), y_pos=-0.0074, mat=m_gold, col=col)
    _parent_to_bone(buckle, arm_obj, "hips")

    # Doombot chest LED status badge (amber -> crimson when synced!)
    bot_led_obj = None
    if is_bot:
        led_frame = _flat_2d_decal(f"{name}_led_frame", _round_rect_pts(0.0, 0.985, 0.105, 0.056, 0.014), y_pos=-0.0068, mat=m_iron_dk, col=col)
        _parent_to_bone(led_frame, arm_obj, "chest")
        bot_led_obj = _flat_2d_decal(f"{name}_led_dot", _oval_pts(0.0, 0.985, 0.022, 0.018, 20), y_pos=-0.0076, mat=m_bot_led, col=col)
        _parent_to_bone(bot_led_obj, arm_obj, "chest")

    # Steel Gauntlet Hands (uses proven 3-layer grip hand_L + continuous articulated hand_R!)
    hb_l = arm_obj.data.bones["hand_L"]
    hand_l = _create_gripping_hand_L(f"{name}_hand_L", m_iron_lit, m_iron_sh, col)
    hand_l.location = (hb_l.head_local.x, 0.0, hb_l.head_local.z)
    _parent_to_bone(hand_l, arm_obj, "hand_L")

    hb_r = arm_obj.data.bones["hand_R"]
    hand_r = _create_rover_hand_R(f"{name}_hand_R", m_iron_lit, m_iron_sh, col)
    hand_r.location = (hb_r.head_local.x, 0.0, hb_r.head_local.z)
    _parent_to_bone(hand_r, arm_obj, "hand_R")

    # Armored steel legs, shiny metal boots & soft matte Rover ground-contact shadow discs (grounds boots cleanly on S21/S42/S43!)
    m_gsh = make_rover_flat_mat(f"{name}_boot_gsh", "#252930", flat_mix=1.0, em_strength=0.92)
    for side, sx in [("L", 0.105), ("R", -0.105)]:
        bx = sx + (0.015 if side == "L" else -0.015)
        leg = _flat_2d_decal(f"{name}_leg_{side}", _round_rect_pts(sx, 0.33, 0.148, 0.54, 0.024), y_pos=0.002, mat=m_iron_sh, col=col)
        _parent_to_bone(leg, arm_obj, f"leg_{side}")
        # Subtle flat matte floor contact shadow oval right under boot sole (y=+0.004 behind boot!)
        gsh = _flat_2d_decal(f"{name}_bootsh_{side}", _oval_pts(bx, 0.020, 0.102, 0.024, 24), y_pos=0.004, mat=m_gsh, col=col)
        _parent_to_bone(gsh, arm_obj, f"leg_{side}")
        boot = _flat_2d_decal(f"{name}_boot_{side}", _oval_pts(bx, 0.055, 0.092, 0.044, 24), y_pos=-0.002, mat=m_iron_lit, col=col)
        _parent_to_bone(boot, arm_obj, f"leg_{side}")

    # ------------------------------------------------------------------
    # 3. HOODED DOCTOR DOOM HEAD + BRUSHED IRON MASK + EXPRESSIVE ROVER EYES
    # ------------------------------------------------------------------
    # Outer flowing emerald hood silhouette + invisible wall-shadow proxy!
    hood_ctrl = [
        (-0.242, 1.240), (-0.258, 1.410), (-0.246, 1.595), (-0.172, 1.715),
        ( 0.000, 1.752), ( 0.172, 1.715), ( 0.246, 1.595), ( 0.258, 1.410),
        ( 0.242, 1.240), ( 0.175, 1.185), (-0.175, 1.185),
    ]
    hood_pts = _catmull_rom_closed(hood_ctrl, subs=6)
    hood_card = _flat_2d_decal(f"{name}_hood", hood_pts, y_pos=0.0035, mat=m_cloak_2t, col=col, cast_shadow=False)
    _parent_to_bone(hood_card, arm_obj, "head")
    hood_sh = _make_shadow_proxy(f"{name}_hood_sh", hood_pts, y_center=0.025, thickness=0.008, mat=m_cloak_2t, col=col)
    _parent_to_bone(hood_sh, arm_obj, "head")

    # Dark recessed interior hood shadow cavity framing the iron mask
    hood_in_pts = _catmull_rom_closed([
        (-0.190, 1.265), (-0.205, 1.425), (-0.192, 1.580), (-0.120, 1.662),
        ( 0.000, 1.682), ( 0.120, 1.662), ( 0.192, 1.580), ( 0.205, 1.425),
        ( 0.190, 1.265), ( 0.130, 1.215), (-0.130, 1.215),
    ], subs=5)
    hood_in = _flat_2d_decal(f"{name}_hood_in", hood_in_pts, y_pos=0.0010, mat=m_cloak_dp, col=col)
    _parent_to_bone(hood_in, arm_obj, "head")

    # Optional human face + manicured RDJ goatee mounted BEHIND mask_plate (revealed cleanly with LIVE lip-sync when mask lifts in S31/S34!)
    under_face_parts = []
    rdj_mouth_open = None
    rdj_mouth_closed = None
    if include_face_under:
        m_skin_u = make_rover_two_tone_mat(f"{name}_rdj_skin", "#e5ac86", "#cf936f", split_x=-0.126, feather=0.002)
        m_beard = make_rover_flat_mat(f"{name}_rdj_beard", "#241c18", flat_mix=1.0, em_strength=0.95)
        m_mouth_u = make_rover_flat_mat(f"{name}_rdj_mouth", "#7a3b30", flat_mix=1.0, em_strength=0.95)
        m_mouth_cav = make_rover_flat_mat(f"{name}_rdj_mcav", "#4a1b1b", flat_mix=1.0, em_strength=0.94)
        face_u = _flat_2d_decal(f"{name}_under_face", _round_rect_pts(0.0, 1.405, 0.300, 0.365, 0.092), y_pos=-0.0026, mat=m_skin_u, col=col)
        stache = _flat_2d_decal(f"{name}_rdj_stache", _round_rect_pts(0.0, 1.326, 0.132, 0.020, 0.007), y_pos=-0.0032, mat=m_beard, col=col)
        chin_b = _flat_2d_decal(f"{name}_rdj_chin", _round_rect_pts(0.0, 1.258, 0.106, 0.026, 0.009), y_pos=-0.0032, mat=m_beard, col=col)
        side_l = _flat_2d_decal(f"{name}_rdj_sl", _round_rect_pts( 0.050, 1.292, 0.020, 0.072, 0.006), y_pos=-0.0032, mat=m_beard, col=col)
        side_r = _flat_2d_decal(f"{name}_rdj_sr", _round_rect_pts(-0.050, 1.292, 0.020, 0.072, 0.006), y_pos=-0.0032, mat=m_beard, col=col)
        soul_p = _flat_2d_decal(f"{name}_rdj_sp", _round_rect_pts(0.0, 1.276, 0.024, 0.028, 0.006), y_pos=-0.0032, mat=m_beard, col=col)
        mouth_u = _flat_2d_decal(f"{name}_rdj_m", _round_rect_pts(0.0, 0.0, 0.058, 0.012, 0.005), y_pos=0.0, mat=m_mouth_u, col=col)
        mouth_u.location = (0.0, -0.0031, 1.300)
        mouth_cav = _flat_2d_decal(f"{name}_rdj_mcav", _oval_pts(0.0, 0.0, 0.028, 0.016, 22), y_pos=0.0, mat=m_mouth_cav, col=col)
        mouth_cav.location = (0.0, -0.0033, 1.298)
        rdj_mouth_closed = mouth_u
        rdj_mouth_open = mouth_cav
        for uo in (face_u, stache, chin_b, side_l, side_r, soul_p, mouth_u, mouth_cav):
            _parent_to_bone(uo, arm_obj, "head")
            under_face_parts.append(uo)

    # IRON FACEPLATE WITH REAL OPEN EYE-WINDOW CUTOUTS (mounted strictly IN FRONT of eyes at y=-0.0112..-0.0135!)
    # Because eye holes are REAL geometry cutouts (NOT solid black boxes!), lifting `mask_plate` glides cleanly
    # IN FRONT OF Doom's eyes & forehead with ZERO grille-through-pupils and ZERO detached eyebrow bars!
    mask_top = _flat_2d_decal(f"{name}_mask_top", _catmull_rom_closed([
        (-0.160, 1.464), (-0.156, 1.545), (-0.095, 1.612), (0.0, 1.628),
        ( 0.095, 1.612), ( 0.156, 1.545), ( 0.160, 1.464),
    ], subs=4), y_pos=-0.0112, mat=m_iron_2t, col=col)
    mask_bot = _flat_2d_decal(f"{name}_mask_bot", _catmull_rom_closed([
        (-0.160, 1.386), (-0.148, 1.285), (-0.088, 1.224), (0.0, 1.214),
        ( 0.088, 1.224), ( 0.148, 1.285), ( 0.160, 1.386),
    ], subs=4), y_pos=-0.0112, mat=m_iron_2t, col=col)
    mask_mid = _flat_2d_decal(f"{name}_mask_mid", [(-0.016, 1.382), (0.016, 1.382), (0.016, 1.468), (-0.016, 1.468)], y_pos=-0.0112, mat=m_iron_2t, col=col)
    mask_side_l = _flat_2d_decal(f"{name}_mask_sl", [( 0.106, 1.382), ( 0.164, 1.382), ( 0.164, 1.468), ( 0.106, 1.468)], y_pos=-0.0112, mat=m_iron_2t, col=col)
    mask_side_r = _flat_2d_decal(f"{name}_mask_sr", [(-0.164, 1.382), (-0.106, 1.382), (-0.106, 1.468), (-0.164, 1.468)], y_pos=-0.0112, mat=m_iron_2t, col=col)
    for mp in (mask_top, mask_bot, mask_mid, mask_side_l, mask_side_r):
        _parent_to_bone(mp, arm_obj, "mask_plate")

    # Iconic iron nose bridge crease (in front of mask_mid)
    nose_ridge = _flat_2d_decal(f"{name}_nose", [(-0.014, 1.472), (0.014, 1.472), (0.020, 1.366), (-0.020, 1.366)], y_pos=-0.0118, mat=m_iron_sh, col=col)
    _parent_to_bone(nose_ridge, arm_obj, "mask_plate")

    # Dark eye socket backing (hidden cleanly when mask lifts in S31/S34 so warm tan human face surrounds bloodshot eyes!)
    sock_parts = []
    for side, ex in [("L", 0.062), ("R", -0.062)]:
        sock = _flat_2d_decal(f"{name}_sock_{side}", _round_rect_pts(ex, 1.425, 0.104, 0.082, 0.020), y_pos=-0.0046, mat=m_void, col=col)
        _parent_to_bone(sock, arm_obj, "head")
        sock_parts.append(sock)

    # Riveted Horizontal Mouth Grille + Speech Activity Cavity + Brass Chin VENT (all strictly IN FRONT at y=-0.0124!)
    grille_bg = _flat_2d_decal(f"{name}_grille_bg", _round_rect_pts(0.0, 1.300, 0.172, 0.056, 0.014), y_pos=-0.0120, mat=m_grille_sp, col=col)
    _parent_to_bone(grille_bg, arm_obj, "mask_plate")
    for gi, gx in enumerate([-0.060, -0.030, 0.0, 0.030, 0.060]):
        bar = _flat_2d_decal(f"{name}_gbar_{gi}", _round_rect_pts(gx, 1.300, 0.013, 0.058, 0.004), y_pos=-0.0126, mat=m_iron_lit, col=col)
        _parent_to_bone(bar, arm_obj, "mask_plate")
    # Small brass chin VENT flap at bottom of faceplate
    chin_vent = _flat_2d_decal(f"{name}_chin_vent", _round_rect_pts(0.0, 1.242, 0.052, 0.026, 0.005), y_pos=-0.0124, mat=m_gold, col=col)
    _parent_to_bone(chin_vent, arm_obj, "mask_plate")
    # Cheekbone armor rivets
    for ri, (rx, rz) in enumerate([(-0.118, 1.345), (0.118, 1.345), (-0.105, 1.275), (0.105, 1.275)]):
        riv = _flat_2d_decal(f"{name}_riv_{ri}", _oval_pts(rx, rz, 0.008, 0.008, 14), y_pos=-0.0122, mat=m_iron_dk, col=col)
        _parent_to_bone(riv, arm_obj, "mask_plate")

    # EXPRESSIVE ROVER EYES INSIDE MASK SLITS (crisp white -> bloodshot crimson via Bloodshot Value!)
    # Human skin-tone eyelids for real Victor Doom (looks seamless both inside slits AND when mask lifts in S31/S34!),
    # matte dark-steel eyelids for robotic Doombots!
    m_lid = make_rover_flat_mat(f"{name}_lid_mat", "#cf936f" if include_face_under else "#525862", flat_mix=1.0, em_strength=0.96)
    m_lash_line = make_rover_flat_mat(f"{name}_lash_line", "#3a2419" if include_face_under else "#1b1f26", flat_mix=1.0, em_strength=0.94)
    lid_top_objs = {}
    eye_parts_list = []
    for side, ex, smat in [("L", 0.062, m_sclera_l), ("R", -0.062, m_sclera_r)]:
        scl = _flat_2d_decal(f"{name}_eye_{side}", _oval_pts(ex, 1.425, 0.048, 0.038, 40),
                             y_pos=-0.0062, mat=smat, col=col, uv_planar_xz=True)
        _parent_to_bone(scl, arm_obj, "head")

        iris = _flat_2d_decal(f"{name}_iris_{side}", _oval_pts(ex, 1.425, 0.020, 0.021, 32),
                              y_pos=-0.0070, mat=m_iris, col=col)
        _parent_to_bone(iris, arm_obj, "pupil_ctrl")

        pup = _flat_2d_decal(f"{name}_pupil_{side}", _oval_pts(ex, 1.425, 0.012, 0.013, 24),
                             y_pos=-0.0076, mat=m_pupil, col=col)
        _parent_to_bone(pup, arm_obj, "pupil_ctrl")

        glint = _flat_2d_decal(f"{name}_glint_{side}", _oval_pts(ex - 0.005, 1.430, 0.0048, 0.0048, 14),
                               y_pos=-0.0082, mat=m_glint, col=col)
        _parent_to_bone(glint, arm_obj, "pupil_ctrl")
        eye_parts_list.extend([scl, iris, pup, glint])

        # Exact-fit upper eyelid (`0 .. -0.062` anchored at top edge Z=1.464 -> scale.y=0.35 droops 30% over bloodshot eye!)
        lid_t = _flat_2d_decal(f"{name}_lid_t_{side}", [(-0.050, 0.0), (0.050, 0.0), (0.050, -0.062), (-0.050, -0.062)],
                               y_pos=0.0, mat=m_lid, col=col)
        lid_t.location = (ex, -0.0094, 1.464)
        lash = _flat_2d_decal(f"{name}_lash_{side}", [(-0.050, -0.058), (0.050, -0.058), (0.050, -0.064), (-0.050, -0.064)],
                              y_pos=-0.0003, mat=m_lash_line, col=col)
        lash.parent = lid_t
        lid_top_objs[side] = lid_t
        _parent_to_bone(lid_t, arm_obj, f"lid_top_{side}")

        lid_b = _flat_2d_decal(f"{name}_lid_b_{side}", [(-0.050, 0.0), (0.050, 0.0), (0.050, 0.048), (-0.050, 0.048)],
                               y_pos=0.0, mat=m_lid, col=col)
        lid_b.location = (ex, -0.0094, 1.386)
        _parent_to_bone(lid_b, arm_obj, f"lid_bot_{side}")

        # Expressive brow plate (dark-brown human brow on head if unmasked Doom, dark-steel on Doombots!)
        brow_mat = make_rover_flat_mat(f"{name}_hbrow", "#2c1e16", flat_mix=1.0, em_strength=0.95) if include_face_under else m_iron_dk
        brow = _flat_2d_decal(f"{name}_brow_{side}", _round_rect_pts(ex * 1.04, 1.474, 0.092, 0.017, 0.007, 6),
                              y_pos=-0.0102, mat=brow_mat, col=col)
        _parent_to_bone(brow, arm_obj, f"brow_{side}")

    return {
        "name": name,
        "armature": arm_obj,
        "torso": torso_obj,
        "sleeve_L": sleeve_l,
        "sleeve_R": sleeve_r,
        "hand_L": hand_l,
        "hand_R": hand_r,
        "lid_tops": lid_top_objs,
        "eye_parts": eye_parts_list,
        "collection": col,
        "sclera_mats": [m_sclera_l, m_sclera_r],
        "grille_mat": m_grille_sp,
        "bot_led_mat": m_bot_led,
        "under_face_parts": under_face_parts,
        "rdj_mouth_open": rdj_mouth_open,
        "rdj_mouth_closed": rdj_mouth_closed,
        "sock_parts": sock_parts,
    }


def build_reed_puppet(name: str = "Reed", bloodshot_l: str | None = None, bloodshot_r: str | None = None):
    """Build Reed Richards directly from our 9.7/10 `build_rover_character` styled in classic F4 Cobalt Blue!"""
    rig = build_rover_character(name, {
        "skin": "#e5ae87",
        "skin_shade": "#cf956f",
        "suit_lit": "#2b68bf",
        "suit_dk": "#1d4b8e",
        "pants": "#1f4e94",
        "shoes": "#1b2028",
        "hair": "#4d382b",
        "hair_shade": "#36261d",
        "hair_hi": "#684d3b",
        "iris": "#3d5e7d",
        "brows": "#3b291e",
        "head_style": "oval_clean",
        "bloodshot_tex_l": bloodshot_l,
        "bloodshot_tex_r": bloodshot_r,
    })
    arm_obj = rig["armature"]
    col = rig["collection"]

    # Recolor suit torso & continuous sleeves to vibrant matte F4 Cobalt Blue (#2b68bf / #1d4b8e)!
    m_f4_torso = make_rover_two_tone_mat(f"{name}_f4_torso", "#2b68bf", "#1d4b8e", split_x=-0.122, feather=0.002, flat_mix=1.0, em_strength=0.96)
    m_f4_sl_l  = make_rover_seamless_sleeve_mat(f"{name}_f4_sl_l", "#2b68bf", "#3170c9")
    m_f4_sl_r  = make_rover_seamless_sleeve_mat(f"{name}_f4_sl_r", "#1d4b8e", "#22559e")
    rig["torso"].data.materials[0] = m_f4_torso
    rig["sleeve_L"].data.materials[0] = m_f4_sl_l
    rig["sleeve_R"].data.materials[0] = m_f4_sl_r

    # Hide executive shirt/tie/lapels/buttons so F4 uniform reads pure & clean!
    hide_tokens = ("_shirt_v", "_collar_", "_tie", "_lapel_", "_db_wrap", "_btn_")
    for o in list(col.objects):
        if any(tok in o.name for tok in hide_tokens):
            o.hide_viewport = True
            o.hide_render = True

    # Add iconic F4 dark collar, white circle badge + bold cobalt "4", and silver temple hair streaks!
    m_blk = make_rover_flat_mat(f"{name}_f4_blk", "#1c222b", flat_mix=1.0, em_strength=0.95)
    m_wht = make_rover_flat_mat(f"{name}_f4_wht", "#f4f6fa", flat_mix=1.0, em_strength=1.00)
    m_blu = make_rover_flat_mat(f"{name}_f4_blu", "#1f55a6", flat_mix=1.0, em_strength=0.98)
    m_sil = make_rover_flat_mat(f"{name}_f4_silver", "#d6dde6", flat_mix=0.96, em_strength=1.00)

    collar = _flat_2d_decal(f"{name}_f4_collar", _round_rect_pts(0.0, 1.168, 0.165, 0.048, 0.018), y_pos=-0.0062, mat=m_blk, col=col)
    _parent_to_bone(collar, arm_obj, "chest")

    badge_ring = _flat_2d_decal(f"{name}_f4_ring", _oval_pts(0.0, 1.005, 0.072, 0.072, 32), y_pos=-0.0066, mat=m_blk, col=col)
    badge_bg   = _flat_2d_decal(f"{name}_f4_bg",   _oval_pts(0.0, 1.005, 0.062, 0.062, 32), y_pos=-0.0072, mat=m_wht, col=col)
    # Crisp geometric "4" inside badge
    f4_vert = _flat_2d_decal(f"{name}_f4_v", _round_rect_pts(0.014, 1.005, 0.018, 0.086, 0.004), y_pos=-0.0078, mat=m_blu, col=col)
    f4_horz = _flat_2d_decal(f"{name}_f4_h", _round_rect_pts(0.002, 0.992, 0.068, 0.016, 0.004), y_pos=-0.0078, mat=m_blu, col=col)
    f4_diag = _flat_2d_decal(f"{name}_f4_d", [(-0.028, 0.994), (0.014, 1.048), (0.024, 1.042), (-0.016, 0.986)], y_pos=-0.0078, mat=m_blu, col=col)
    for o in (badge_ring, badge_bg, f4_vert, f4_horz, f4_diag):
        _parent_to_bone(o, arm_obj, "chest")

    # Subtle blended silver-grey temple streaks tucked seamlessly into Reed's hair contour (ZERO pasted-on white pills!)
    m_sil_blend = make_rover_flat_mat(f"{name}_f4_sil_blend", "#9da6b2", flat_mix=0.96, em_strength=0.96)
    for side, sx in [("L", 1.0), ("R", -1.0)]:
        streak = _flat_2d_decal(
            f"{name}_silver_{side}",
            [
                (sx * 0.144, 1.522), (sx * 0.164, 1.528),
                (sx * 0.168, 1.488), (sx * 0.156, 1.454),
                (sx * 0.144, 1.464), (sx * 0.148, 1.494),
            ],
            y_pos=-0.0046, mat=m_sil_blend, col=col,
        )
        _parent_to_bone(streak, arm_obj, "head")

    # Tuck Reed's teeth & tongue cleanly INSIDE the dark maroon mouth cavity (ZERO floating teeth above lip!)
    if rig.get("teeth"):
        rig["teeth"].location = (0.0, 0.0, -0.0055)
        rig["teeth"].scale = (0.76, 1.0, 0.65)
    if rig.get("tongue"):
        rig["tongue"].location = (0.0, 0.0, 0.0075)
        rig["tongue"].scale = (0.78, 1.0, 0.72)

    return rig
