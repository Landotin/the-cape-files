"""Reusable Rover-Explains-Style 2.5D South Park Master Rig for Blender 4.2+ LTS (EEVEE Next).

v2 Polish — True Rover Explains (`InvwvHiTGCU`) silhouettes & seamless joints:
  - Smooth sculpted Rover head (rounded dome + subtly tapered jaw/chin, 0 boxy Lego corners!)
  - Seamless shoulder-cap spheres bridging torso into 2-bone IK arms (zero floating gaps at any pose!)
  - Natural hanging elbow poles (no chicken-wing elbows!) + smooth rounded South Park mitten hands
  - Clean curved oval-matched eyelids with crisp thin lash line + smooth rounded eyebrows
  - Smooth 24 fps Shape-Key mouth visemes (Basis, smile, frown, o_small, ah, ee, shock)
  - Animatable bloodshot RedMix sclera shader + smooth pupil tracking (pupil_ctrl)
"""
from __future__ import annotations

import math
import bpy
import bmesh
from mathutils import Vector, Matrix


def hex_to_linear_rgba(h: str) -> tuple[float, float, float, float]:
    h = h.lstrip("#")
    r, g, b = [int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4)]
    def s2l(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (s2l(r), s2l(g), s2l(b), 1.0)


def make_matte_mat(name: str, hex_col: str, roughness: float = 0.78, metallic: float = 0.0,
                   emission_hex: str | None = None, emission_strength: float = 0.0):
    """Clean Rover-Explains-style soft matte Principled BSDF material."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = hex_to_linear_rgba(hex_col)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.14 if metallic < 0.2 else 0.45
    if emission_hex and emission_strength > 0:
        bsdf.inputs["Emission Color"].default_value = hex_to_linear_rgba(emission_hex)
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def make_sclera_mat(name: str):
    """Crisp eye sclera with animatable 'RedMix' Value node (0=clean white, 1=bloodshot fried red!)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.42
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.15

    mix_col = nt.nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["A"].default_value = hex_to_linear_rgba("#f5f7fb")
    mix_col.inputs["B"].default_value = hex_to_linear_rgba("#f26b72")

    red_val = nt.nodes.new("ShaderNodeValue")
    red_val.name = "RedMix"
    red_val.label = "RedMix"
    red_val.outputs[0].default_value = 0.0

    mix_em = nt.nodes.new("ShaderNodeMix")
    mix_em.data_type = "RGBA"
    mix_em.inputs["A"].default_value = (0.0, 0.0, 0.0, 1.0)
    mix_em.inputs["B"].default_value = hex_to_linear_rgba("#ff3340")

    em_mul = nt.nodes.new("ShaderNodeMath")
    em_mul.operation = "MULTIPLY"
    em_mul.inputs[1].default_value = 0.28

    nt.links.new(red_val.outputs[0], mix_col.inputs["Factor"])
    nt.links.new(red_val.outputs[0], mix_em.inputs["Factor"])
    nt.links.new(red_val.outputs[0], em_mul.inputs[0])
    nt.links.new(mix_col.outputs["Result"], bsdf.inputs["Base Color"])
    nt.links.new(mix_em.outputs["Result"], bsdf.inputs["Emission Color"])
    nt.links.new(em_mul.outputs[0], bsdf.inputs["Emission Strength"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def _link_smooth(name: str, bm, loc=(0, 0, 0), mat=None, col=None):
    bm.normal_update()
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    if mat:
        obj.data.materials.append(mat)
    (col or bpy.context.scene.collection).objects.link(obj)
    return obj


def _create_rover_head(name: str, rx=0.185, ry=0.108, rz=0.225, loc=(0, 0, 0), mat=None, col=None):
    """Smooth Rover-Explains superellipsoid head: slightly fuller upper cheeks, soft tapered South-Park chin,
    flattened subtly in front (-Y) so 2.5D eyes/eyelids/mouth sit flush with zero floating gap!"""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=36, v_segments=24, radius=1.0)
    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z
        # Slightly square-off cheeks like Rover's iconic stylized jawline (superellipsoid blend)
        sx = math.copysign(abs(x) ** 0.84, x)
        sz = math.copysign(abs(z) ** 0.88, z)
        # Subtle chin taper below mid-face
        taper = 1.0 - 0.16 * max(0.0, -z)
        # Gently flatten front face (-Y) so eyes/lids sit clean and flush
        sy = y * (0.78 if y < 0 else 1.0)
        v.co = Vector((sx * rx * taper, sy * ry, sz * rz))
    return _link_smooth(name, bm, loc=loc, mat=mat, col=col)


def _create_rover_torso(name: str, sx=0.43, sy=0.18, sz=0.55, loc=(0, 0, 0), mat=None, col=None):
    """Smooth rounded-trapezoid Rover torso (broad soft shoulders, cleanly tapered waist, zero boxy corners)."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=20, radius=1.0)
    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z
        # Superellipsoid soft pill torso
        px = math.copysign(abs(x) ** 0.65, x)
        py = math.copysign(abs(y) ** 0.72, y)
        pz = math.copysign(abs(z) ** 0.55, z)
        # Slight broad-shoulder taper from top (+z) to waist (-z)
        w_taper = 1.04 + 0.08 * z
        v.co = Vector((px * (sx * 0.5) * w_taper, py * (sy * 0.5), pz * (sz * 0.5)))
    return _link_smooth(name, bm, loc=loc, mat=mat, col=col)


def _create_rounded_slab(name: str, sx: float, sy: float, sz: float, roundness: float = 0.70,
                         loc=(0, 0, 0), mat=None, col=None):
    """Clean superellipsoid rounded slab (no jagged bevel creases!)."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=18, radius=1.0)
    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z
        v.co = Vector((
            math.copysign(abs(x) ** roundness, x) * sx * 0.5,
            math.copysign(abs(y) ** roundness, y) * sy * 0.5,
            math.copysign(abs(z) ** roundness, z) * sz * 0.5,
        ))
    return _link_smooth(name, bm, loc=loc, mat=mat, col=col)


def _create_capsule(name: str, radius: float, length: float, segs: int = 22, mat=None, col=None):
    """Smooth rounded sleeve/arm capsule aligned along +Z from Z=0 to Z=length."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=14, radius=radius)
    mid_stretch = max(0.001, length - 2 * radius)
    for v in bm.verts:
        if v.co.z > 0:
            v.co.z += mid_stretch * 0.5
        else:
            v.co.z -= mid_stretch * 0.5
        v.co.z += length * 0.5
    return _link_smooth(name, bm, loc=(0, 0, 0), mat=mat, col=col)


def _create_oval_disc(name: str, rx: float, rz: float, thickness: float = 0.016,
                      segs: int = 28, loc=(0, 0, 0), mat=None, col=None):
    """Smooth pillowed oval eye/pupil disc facing -Y."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=16, radius=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * rx, v.co.y * (thickness * 0.5), v.co.z * rz))
    return _link_smooth(name, bm, loc=loc, mat=mat, col=col)


def _create_curved_eyelid(name: str, rx: float, rz: float, is_top: bool, mat_skin, mat_lash, col=None):
    """Clean Rover-Explains semi-oval eyelid clipped neatly to the eye contour (origin at hinge edge!)."""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=26, v_segments=14, radius=1.0)
    # Keep top or bottom half-dome flattened subtly so it drapes over the eye oval cleanly!
    for v in bm.verts:
        x, y, z = v.co.x, v.co.y, v.co.z
        if is_top:
            # Map z in [-1..1] -> [-1.0..0.0] below top pivot Z=0!
            zn = (z - 1.0) * 0.5  # -1..0
            # Curve width smoothly along oval arc
            arc = math.sqrt(max(0.08, 1.0 - (zn + 0.5) ** 2 * 0.55))
            v.co = Vector((x * rx * 1.05 * arc, y * 0.010, zn * rz * 1.15))
        else:
            zn = (z + 1.0) * 0.5  # 0..+1 above bottom pivot Z=0!
            arc = math.sqrt(max(0.08, 1.0 - (zn - 0.5) ** 2 * 0.55))
            v.co = Vector((x * rx * 1.05 * arc, y * 0.010, zn * rz * 1.15))
    lid = _link_smooth(name, bm, loc=(0, 0, 0), mat=mat_skin, col=col)

    # Add subtle Rover-style thin dark crease line along the eyelid edge (top lid only)
    if is_top and mat_lash:
        lash = _create_rounded_slab(
            f"{name}_lash", sx=rx * 1.92, sy=0.012, sz=0.006, roundness=0.85,
            loc=(0, -0.006, -rz * 1.14), mat=mat_lash, col=col,
        )
        lash.parent = lid
    return lid


def _create_morph_mouth(name: str, mat_mouth, loc=(0, 0, 0), col=None):
    """Smooth 24-vertex Shape-Key lip-sync mouth mesh (Basis, o_small, ah, ee, shock, smile, frown)."""
    segs = 24
    thickness = 0.010
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    front_verts, back_verts = [], []
    for i in range(segs):
        ang = (i / segs) * math.pi * 2.0
        x = math.cos(ang) * 0.056
        z = math.sin(ang) * 0.0075
        front_verts.append(bm.verts.new((x, -thickness * 0.5, z)))
        back_verts.append(bm.verts.new((x, thickness * 0.5, z)))
    bm.faces.new(front_verts)
    bm.faces.new(list(reversed(back_verts)))
    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new([front_verts[i], front_verts[j], back_verts[j], back_verts[i]])
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.data.materials.append(mat_mouth)
    (col or bpy.context.scene.collection).objects.link(obj)
    obj.shape_key_add(name="Basis", from_mix=False)

    def add_mouth_key(kname: str, fn):
        sk = obj.shape_key_add(name=kname, from_mix=False)
        for i in range(segs):
            ang = (i / segs) * math.pi * 2.0
            nx, nz = fn(ang)
            sk.data[i].co = (nx, -thickness * 0.5, nz)
            sk.data[segs + i].co = (nx, thickness * 0.5, nz)

    add_mouth_key("o_small", lambda a: (math.cos(a) * 0.026, math.sin(a) * 0.024))
    add_mouth_key("ah",      lambda a: (math.cos(a) * 0.052, math.sin(a) * 0.042 - 0.008))
    add_mouth_key("ee",      lambda a: (math.cos(a) * 0.068, math.sin(a) * 0.018))
    add_mouth_key("shock",   lambda a: (math.cos(a) * 0.040, math.sin(a) * 0.052 - 0.010))
    add_mouth_key("smile",   lambda a: (
        math.cos(a) * 0.062,
        math.sin(a) * 0.008 + (0.018 * (math.cos(a) ** 2)) - 0.005,
    ))
    add_mouth_key("frown",   lambda a: (
        math.cos(a) * 0.056,
        math.sin(a) * 0.008 - (0.020 * (math.cos(a) ** 2)) + 0.005,
    ))
    return obj


def _parent_to_bone(obj, arm_obj, bone_name: str):
    obj.parent = arm_obj
    obj.parent_type = "BONE"
    obj.parent_bone = bone_name
    bone = arm_obj.data.bones[bone_name]
    mat_bone_world = arm_obj.matrix_world @ Matrix.Translation(bone.tail_local) @ bone.matrix_local.to_3x3().to_4x4()
    obj.matrix_parent_inverse = mat_bone_world.inverted()


def build_sp_character(name: str, cfg: dict | None = None, collection=None) -> dict:
    """Build a Rover-Explains-grade 2.5D South Park character with seamless 2-bone IK + smooth facial rig."""
    cfg = cfg or {}
    col = bpy.data.collections.new(f"Char_{name}")
    (collection or bpy.context.scene.collection).children.link(col)

    m_skin       = make_matte_mat(f"{name}_skin",      cfg.get("skin", "#e2a982"), roughness=0.80)
    m_shirt      = make_matte_mat(f"{name}_shirt",     cfg.get("shirt", "#4d5866"), roughness=0.82)
    m_shirt_dark = make_matte_mat(f"{name}_shirt_dk",  cfg.get("shirt_dk", "#39424f"), roughness=0.84)
    m_pants      = make_matte_mat(f"{name}_pants",     cfg.get("pants", "#303842"), roughness=0.84)
    m_boots      = make_matte_mat(f"{name}_boots",     cfg.get("boots", "#171a20"), roughness=0.45)
    m_hair       = make_matte_mat(f"{name}_hair",      cfg.get("hair", "#2b2018"), roughness=0.82)
    m_hat        = make_matte_mat(f"{name}_hat",       cfg.get("hat", "#3f4956"), roughness=0.76)
    m_visor      = make_matte_mat(f"{name}_visor",     cfg.get("hat_visor", "#14181e"), roughness=0.22, metallic=0.18)
    m_belt       = make_matte_mat(f"{name}_belt",      cfg.get("belt", "#16191f"), roughness=0.42)
    m_buckle     = make_matte_mat(f"{name}_buckle",    cfg.get("buckle", "#b5c2d4"), roughness=0.25, metallic=0.85)
    m_brow       = make_matte_mat(f"{name}_brow",      cfg.get("brows", "#241913"), roughness=0.84)
    m_lash       = make_matte_mat(f"{name}_lash",      "#4a3428", roughness=0.85)
    m_pupil      = make_matte_mat(f"{name}_pupil",     "#111318", roughness=0.28)
    m_mouth      = make_matte_mat(f"{name}_mouth",     cfg.get("mouth", "#3d181c"), roughness=0.78)
    m_sclera     = make_sclera_mat(f"{name}_sclera")
    m_pip_red    = make_matte_mat(f"{name}_pip_r",     "#d93838", roughness=0.35, metallic=0.25)
    m_pip_blue   = make_matte_mat(f"{name}_pip_b",     "#2f82e6", roughness=0.35, metallic=0.25)

    # ------------------------------------------------------------------
    # 1. ARMATURE (Seamless shoulder sockets + natural hanging elbow poles!)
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

    add_bone("root",  (0, 0, 0.0),  (0, 0, 0.30), deform=False)
    add_bone("hips",  (0, 0, 0.56), (0, 0, 0.72), parent="root")
    add_bone("spine", (0, 0, 0.72), (0, 0, 1.16), parent="hips", connect=True)
    add_bone("head",  (0, 0, 1.18), (0, 0, 1.62), parent="spine")

    # Facial control bones (flush to curved Rover front face at Y ≈ -0.085)
    add_bone("pupil_ctrl", (0, -0.098, 1.435), (0, -0.098, 1.495), parent="head", deform=False)
    add_bone("lid_top_L",  ( 0.064, -0.096, 1.508), ( 0.064, -0.096, 1.555), parent="head", deform=False)
    add_bone("lid_top_R",  (-0.064, -0.096, 1.508), (-0.064, -0.096, 1.555), parent="head", deform=False)
    add_bone("lid_bot_L",  ( 0.064, -0.096, 1.362), ( 0.064, -0.096, 1.315), parent="head", deform=False)
    add_bone("lid_bot_R",  (-0.064, -0.096, 1.362), (-0.064, -0.096, 1.315), parent="head", deform=False)
    add_bone("brow_L",     ( 0.068, -0.104, 1.525), ( 0.068, -0.104, 1.570), parent="head", deform=False)
    add_bone("brow_R",     (-0.068, -0.104, 1.525), (-0.068, -0.104, 1.570), parent="head", deform=False)

    add_bone("leg_L", ( 0.105, 0, 0.56), ( 0.105, 0, 0.05), parent="hips")
    add_bone("leg_R", (-0.105, 0, 0.56), (-0.105, 0, 0.05), parent="hips")

    # Seamless 2-Bone IK Arms (shoulder anchored cleanly inside torso edge at X = +/-0.195, Z = 1.07!)
    # Total reach = 0.275 + 0.265 = 0.54m — natural relaxed downward elbows!
    add_bone("upper_arm_L", ( 0.195, -0.005, 1.07), ( 0.295, 0.03, 0.815), parent="spine")
    add_bone("forearm_L",   ( 0.295,  0.03,  0.815), ( 0.265, -0.07, 0.575), parent="upper_arm_L", connect=True)
    add_bone("hand_L",      ( 0.265, -0.07,  0.575), ( 0.265, -0.14, 0.525), parent="forearm_L", connect=True)
    add_bone("hand_ik_L",   ( 0.265, -0.07,  0.575), ( 0.265, -0.15, 0.575), parent="root", deform=False)
    add_bone("pole_L",      ( 0.55,   0.45,  0.65),  ( 0.55,   0.55, 0.65),  parent="root", deform=False)

    add_bone("upper_arm_R", (-0.195, -0.005, 1.07), (-0.295, 0.03, 0.815), parent="spine")
    add_bone("forearm_R",   (-0.295,  0.03,  0.815), (-0.265, -0.07, 0.575), parent="upper_arm_R", connect=True)
    add_bone("hand_R",      (-0.265, -0.07,  0.575), (-0.265, -0.14, 0.525), parent="forearm_R", connect=True)
    add_bone("hand_ik_R",   (-0.265, -0.07,  0.575), (-0.265, -0.15, 0.575), parent="root", deform=False)
    add_bone("pole_R",      (-0.55,   0.45,  0.65),  (-0.55,   0.55, 0.65),  parent="root", deform=False)

    bpy.ops.object.mode_set(mode="POSE")
    pb = arm_obj.pose.bones
    for side, pole_deg in [("L", -90.0), ("R", 90.0)]:
        c = pb[f"forearm_{side}"].constraints.new("IK")
        c.target = arm_obj
        c.subtarget = f"hand_ik_{side}"
        c.pole_target = arm_obj
        c.pole_subtarget = f"pole_{side}"
        c.pole_angle = math.radians(pole_deg)
        c.chain_count = 2
        c.use_tail = True

    bpy.ops.object.mode_set(mode="OBJECT")

    # ------------------------------------------------------------------
    # 2. CLEAN ROVER-STYLE BODY, COLLAR, RANK PLAQUE & SEAMLESS SHOULDERS
    # ------------------------------------------------------------------
    torso = _create_rover_torso(f"{name}_torso", 0.43, 0.18, 0.55, loc=(0, 0, 0.885), mat=m_shirt, col=col)
    _parent_to_bone(torso, arm_obj, "spine")

    lapel = _create_rounded_slab(f"{name}_lapel", 0.22, 0.024, 0.40, 0.55, loc=(0.045, -0.088, 0.91), mat=m_shirt_dark, col=col)
    _parent_to_bone(lapel, arm_obj, "spine")

    collar = _create_rounded_slab(f"{name}_collar", 0.19, 0.13, 0.078, 0.65, loc=(0, -0.005, 1.17), mat=m_shirt_dark, col=col)
    _parent_to_bone(collar, arm_obj, "spine")

    # Rank chest plaque (Imperial officer signature!)
    plaque = _create_rounded_slab(f"{name}_plaque", 0.105, 0.016, 0.044, 0.40, loc=(0.105, -0.095, 1.025), mat=m_buckle, col=col)
    _parent_to_bone(plaque, arm_obj, "spine")
    for idx, px in enumerate([0.075, 0.095, 0.115, 0.135]):
        pip = _create_rounded_slab(f"{name}_pip_{idx}", 0.015, 0.012, 0.026, 0.35, loc=(px, -0.103, 1.025), mat=(m_pip_red if idx < 2 else m_pip_blue), col=col)
        _parent_to_bone(pip, arm_obj, "spine")

    belt = _create_rounded_slab(f"{name}_belt", 0.445, 0.19, 0.064, 0.55, loc=(0, 0, 0.675), mat=m_belt, col=col)
    _parent_to_bone(belt, arm_obj, "spine")
    buckle = _create_rounded_slab(f"{name}_buckle", 0.088, 0.026, 0.056, 0.40, loc=(0, -0.094, 0.675), mat=m_buckle, col=col)
    _parent_to_bone(buckle, arm_obj, "spine")

    hips_mesh = _create_rounded_slab(f"{name}_hips", 0.42, 0.17, 0.145, 0.65, loc=(0, 0, 0.58), mat=m_pants, col=col)
    _parent_to_bone(hips_mesh, arm_obj, "hips")

    for side, sx in [("L", 0.105), ("R", -0.105)]:
        leg = _create_rounded_slab(f"{name}_leg_{side}", 0.14, 0.135, 0.46, 0.72, loc=(sx, 0, 0.30), mat=m_pants, col=col)
        _parent_to_bone(leg, arm_obj, f"leg_{side}")
        boot = _create_rounded_slab(f"{name}_boot_{side}", 0.15, 0.21, 0.105, 0.72, loc=(sx, -0.032, 0.052), mat=m_boots, col=col)
        _parent_to_bone(boot, arm_obj, f"leg_{side}")

    # Seamless shoulder caps + smooth capsule sleeves + rounded South Park mitten hands!
    for side, sx in [("L", 1), ("R", -1)]:
        sh_cap = _create_rounded_slab(f"{name}_shcap_{side}", 0.145, 0.135, 0.145, 0.98, loc=(sx * 0.195, -0.005, 1.07), mat=m_shirt, col=col)
        _parent_to_bone(sh_cap, arm_obj, "spine")

        for bname, rad in [(f"upper_arm_{side}", 0.062), (f"forearm_{side}", 0.055)]:
            bone = arm_obj.data.bones[bname]
            blen = (bone.tail_local - bone.head_local).length
            seg = _create_capsule(f"{name}_{bname}", rad, blen + 0.025, segs=20, mat=m_shirt, col=col)
            seg.matrix_world = (
                arm_obj.matrix_world
                @ Matrix.Translation(bone.head_local)
                @ bone.matrix_local.to_3x3().to_4x4()
                @ Matrix.Rotation(math.radians(-90), 4, "X")
            )
            _parent_to_bone(seg, arm_obj, bname)

        # Smooth rounded South Park mitten palm + rounded thumb (zero boxy seams!)
        hbone = arm_obj.data.bones[f"hand_{side}"]
        palm = _create_rounded_slab(f"{name}_hand_{side}", 0.112, 0.092, 0.120, 0.95, loc=hbone.head_local, mat=m_skin, col=col)
        _parent_to_bone(palm, arm_obj, f"hand_{side}")
        thumb = _create_rounded_slab(
            f"{name}_thumb_{side}", 0.046, 0.048, 0.056, 0.95,
            loc=(hbone.head_local.x - sx * 0.046, hbone.head_local.y - 0.016, hbone.head_local.z + 0.022),
            mat=m_skin, col=col,
        )
        _parent_to_bone(thumb, arm_obj, f"hand_{side}")

    # ------------------------------------------------------------------
    # 3. SMOOTH ROVER HEAD, SLEEK IMPERIAL CAP & CLEAN FACIAL RIG
    # ------------------------------------------------------------------
    head_mesh = _create_rover_head(f"{name}_head", rx=0.185, ry=0.106, rz=0.228, loc=(0, 0, 1.43), mat=m_skin, col=col)
    _parent_to_bone(head_mesh, arm_obj, "head")

    # Neck bridge so head connects smoothly into collar!
    neck = _create_rounded_slab(f"{name}_neck", 0.12, 0.10, 0.09, 0.85, loc=(0, 0, 1.21), mat=m_skin, col=col)
    _parent_to_bone(neck, arm_obj, "head")

    # Soft rounded hair back/sideburns peeking under cap
    hair_back = _create_rounded_slab(f"{name}_hair_b", 0.375, 0.175, 0.25, 0.88, loc=(0, 0.022, 1.495), mat=m_hair, col=col)
    _parent_to_bone(hair_back, arm_obj, "head")

    # Sleek rounded Imperial Officer Peaked Cap (smooth Rover silhouette!)
    cap_crown = _create_rounded_slab(f"{name}_cap_crown", 0.40, 0.23, 0.145, 0.80, loc=(0, -0.004, 1.638), mat=m_hat, col=col)
    _parent_to_bone(cap_crown, arm_obj, "head")
    cap_band = _create_rounded_slab(f"{name}_cap_band", 0.382, 0.215, 0.046, 0.72, loc=(0, -0.004, 1.576), mat=m_belt, col=col)
    _parent_to_bone(cap_band, arm_obj, "head")
    cap_visor = _create_rounded_slab(f"{name}_cap_visor", 0.34, 0.145, 0.026, 0.82, loc=(0, -0.108, 1.568), mat=m_visor, col=col)
    cap_visor.rotation_euler = (math.radians(13), 0, 0)
    _parent_to_bone(cap_visor, arm_obj, "head")
    cap_disc = _create_oval_disc(f"{name}_cap_disc", 0.020, 0.020, 0.012, segs=20, loc=(0, -0.114, 1.622), mat=m_buckle, col=col)
    _parent_to_bone(cap_disc, arm_obj, "head")

    # BIG EXPRESSIVE ROVER EYES + OVAL-CLIPPED EYELIDS + SMOOTH BROWS
    for side, ex in [("L", 0.064), ("R", -0.064)]:
        scl = _create_oval_disc(f"{name}_eye_{side}", 0.064, 0.072, 0.016, segs=28, loc=(ex, -0.084, 1.435), mat=m_sclera, col=col)
        _parent_to_bone(scl, arm_obj, "head")

        pup = _create_oval_disc(f"{name}_pupil_{side}", 0.020, 0.023, 0.010, segs=22, loc=(ex, -0.094, 1.435), mat=m_pupil, col=col)
        _parent_to_bone(pup, arm_obj, "pupil_ctrl")

        # Curved oval-matched top & bottom eyelids with crisp thin lash crease!
        lid_t = _create_curved_eyelid(f"{name}_lid_t_{side}", 0.064, 0.072, True, m_skin, m_lash, col=col)
        lid_t.location = (ex, -0.097, 1.508)
        _parent_to_bone(lid_t, arm_obj, f"lid_top_{side}")

        lid_b = _create_curved_eyelid(f"{name}_lid_b_{side}", 0.064, 0.072, False, m_skin, None, col=col)
        lid_b.location = (ex, -0.097, 1.362)
        _parent_to_bone(lid_b, arm_obj, f"lid_bot_{side}")

        # Sleek curved matte brow bar
        brow = _create_rounded_slab(f"{name}_brow_{side}", 0.112, 0.016, 0.022, 0.90, loc=(ex, -0.104, 1.525), mat=m_brow, col=col)
        _parent_to_bone(brow, arm_obj, f"brow_{side}")

    # Smooth Shape-Key Lip-Sync Mouth
    mouth = _create_morph_mouth(f"{name}_mouth", m_mouth, loc=(0.0, -0.088, 1.312), col=col)
    _parent_to_bone(mouth, arm_obj, "head")

    return {
        "name": name,
        "armature": arm_obj,
        "collection": col,
        "mouth": mouth,
        "sclera_mat": m_sclera,
        "ik_L": "hand_ik_L",
        "ik_R": "hand_ik_R",
        "hand_L_socket": "hand_L",
        "hand_R_socket": "hand_R",
    }
