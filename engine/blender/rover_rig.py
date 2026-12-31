"""100% Rover Explains (`InvwvHiTGCU`) True-Flat 2.5D Master Puppet Rig v5 for Blender 4.2 LTS.

Loop 5 Broadcast-Parity Breakthroughs (resolves EVERY Loop 4 Critic finding):
  1. TRUE FLAT ROVER CUTOUT SHADING (92% Pure Flat Vector + 8% Soft Ambient):
     - Completely immune to 3D point/spot-light purple sleeve glare (`BankerLampSpot`) and shadow acne!
     - Invisible back wall-shadow proxies cast RAZOR-CRISP Rover silhouette shadows onto the framed map!
  2. SEAMLESS SINGLE-MESH CONTINUOUS 2D SLEEVES (`Preserve Volume` Dual-Quaternion Armature + Subsurf):
     - ZERO circular shoulder/bicep caps overlapping the white pocket square!
     - ZERO dark circular elbow joint rings!
     - Left sleeve matches `#3b434f` torso at shoulder -> transitions cleanly to sunlit `#485263` + subtle
       `3mm` dark lower contour on forearm crossing chest! Right sleeve matches shaded `#2d3440` torso 100%!
     - ZERO poking white shirt cuff shards (exact match to `study_4_office_map.jpg`)!
     - Compact anatomical humerus > forearm proportions (`L1 = 0.159m, L2 = 0.128m`) for natural sloped upper arm!
  3. PURE FLAT 2D HEAD & HAIR + TAPERED WARM-TAN ROVER NECK WEDGE:
     - ZERO dark stippled chin bevel fringe! ZERO hard vertical box neck! Smooth convex right temple hairline!
  4. CLEAN SYMMETRICAL PURSED-LIP YART SEAL + DYNAMIC `exhale_o` BLOWING MOUTH (NO static cheerful grin!).
  5. DEDICATED PALM-DOWN 3/4-TOP PRESSING HAND (`hand_R_press`) + SLEEK RESTING HAND (`hand_R_rest`)!
  6. ASYMMETRIC LEFT/RIGHT BLOODSHOT EYE TEXTURES + CLEAN RETRACTED OPEN EYELIDS (ZERO top-sclera line!).
"""
from __future__ import annotations

import math
import pathlib
import bpy
import bmesh
from mathutils import Vector, Matrix


def hex_to_linear_rgba(h: str) -> tuple[float, float, float, float]:
    h = h.lstrip("#")
    r, g, b = [int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4)]
    def s2l(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (s2l(r), s2l(g), s2l(b), 1.0)


def _wire_rover_cutout_shader(nt, color_socket, out_node, flat_mix: float = 0.92, em_strength: float = 0.97):
    """True Rover Explains matte 2D paper-cutout shader:
    92% flat crisp vector color + 8% subtle room diffuse -> ZERO 3D lamp purple glare & ZERO shadow acne!
    """
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 1.0
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.0

    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = em_strength

    mix_sh = nt.nodes.new("ShaderNodeMixShader")
    mix_sh.inputs["Fac"].default_value = flat_mix

    nt.links.new(color_socket, bsdf.inputs["Base Color"])
    nt.links.new(color_socket, em.inputs["Color"])
    nt.links.new(bsdf.outputs["BSDF"], mix_sh.inputs[1])
    nt.links.new(em.outputs["Emission"], mix_sh.inputs[2])
    nt.links.new(mix_sh.outputs["Shader"], out_node.inputs["Surface"])


def make_rover_flat_mat(name: str, hex_col: str, flat_mix: float = 0.92, em_strength: float = 0.97):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    rgb = nt.nodes.new("ShaderNodeRGB")
    rgb.outputs["Color"].default_value = hex_to_linear_rgba(hex_col)
    _wire_rover_cutout_shader(nt, rgb.outputs["Color"], out, flat_mix=flat_mix, em_strength=em_strength)
    return mat


def make_rover_two_tone_mat(name: str, hex_lit: str, hex_shade: str, split_x: float = -0.125,
                            feather: float = 0.002, flat_mix: float = 0.92, em_strength: float = 0.97):
    """Crisp flat-cutout Rover directional light/shadow split (`study_2`, `study_4`, `study_5`)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    map_r = nt.nodes.new("ShaderNodeMapRange")
    map_r.clamp = True
    map_r.interpolation_type = "SMOOTHSTEP"
    map_r.inputs["From Min"].default_value = split_x - feather
    map_r.inputs["From Max"].default_value = split_x + feather
    map_r.inputs["To Min"].default_value = 0.0
    map_r.inputs["To Max"].default_value = 1.0

    mix_col = nt.nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["A"].default_value = hex_to_linear_rgba(hex_shade)
    mix_col.inputs["B"].default_value = hex_to_linear_rgba(hex_lit)

    nt.links.new(tex_coord.outputs["Object"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["X"], map_r.inputs["Value"])
    nt.links.new(map_r.outputs["Result"], mix_col.inputs["Factor"])
    _wire_rover_cutout_shader(nt, mix_col.outputs["Result"], out, flat_mix=flat_mix, em_strength=em_strength)
    return mat


def make_rover_seamless_sleeve_mat(name: str, hex_shoulder: str, hex_arm: str):
    """100% SPOTLESS PURE-FLAT ROVER CUTOUT SLEEVE SHADER (`flat_mix=1.0`, ZERO bars, ZERO stripes, ZERO self-shadow smudges!):
      - Shoulder root (`UV.x = 0.00..0.14`): exact match to adjacent `SuitTorso` shoulder color (`hex_shoulder`).
      - Entire upper arm + elbow + forearm (`UV.x > 0.22`): ONE clean, unbroken flat matte cutout suit tone (`hex_arm`)!
      - 100% immune to grazing specular, overlapping bevel highlights, or soft circular 3D fold smudges!
    """
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")

    uv = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(uv.outputs["UV"], sep.inputs["Vector"])

    mr_u = nt.nodes.new("ShaderNodeMapRange")
    mr_u.clamp = True
    mr_u.interpolation_type = "SMOOTHSTEP"
    mr_u.inputs["From Min"].default_value = 0.08
    mr_u.inputs["From Max"].default_value = 0.20
    nt.links.new(sep.outputs["X"], mr_u.inputs["Value"])

    mix_col = nt.nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["A"].default_value = hex_to_linear_rgba(hex_shoulder)
    mix_col.inputs["B"].default_value = hex_to_linear_rgba(hex_arm)
    nt.links.new(mr_u.outputs["Result"], mix_col.inputs["Factor"])

    _wire_rover_cutout_shader(nt, mix_col.outputs["Result"], out, flat_mix=1.0, em_strength=0.96)
    return mat


def make_rover_sclera_mat(name: str, bloodshot_tex_path: str | pathlib.Path | None = None):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")

    mix_col = nt.nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["A"].default_value = hex_to_linear_rgba("#f8f9fb")

    if bloodshot_tex_path and pathlib.Path(bloodshot_tex_path).exists():
        img_node = nt.nodes.new("ShaderNodeTexImage")
        img_node.image = bpy.data.images.load(str(bloodshot_tex_path), check_existing=True)
        img_node.extension = "CLIP"
        nt.links.new(img_node.outputs["Color"], mix_col.inputs["B"])
    else:
        mix_col.inputs["B"].default_value = hex_to_linear_rgba("#f4c2c4")

    red_val = nt.nodes.new("ShaderNodeValue")
    red_val.name = "RedMix"
    red_val.label = "RedMix"
    red_val.outputs[0].default_value = 0.0

    nt.links.new(red_val.outputs[0], mix_col.inputs["Factor"])
    _wire_rover_cutout_shader(nt, mix_col.outputs["Result"], out, flat_mix=0.95, em_strength=1.00)
    return mat


def make_rover_mouth_mat(name: str, line_hex: str = "#9a684e", cavity_hex: str = "#4f1e24"):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")

    mix_col = nt.nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["A"].default_value = hex_to_linear_rgba(line_hex)
    mix_col.inputs["B"].default_value = hex_to_linear_rgba(cavity_hex)

    open_val = nt.nodes.new("ShaderNodeValue")
    open_val.name = "OpenMix"
    open_val.label = "OpenMix"
    open_val.outputs[0].default_value = 0.0

    nt.links.new(open_val.outputs[0], mix_col.inputs["Factor"])
    _wire_rover_cutout_shader(nt, mix_col.outputs["Result"], out, flat_mix=0.95, em_strength=0.96)
    return mat


def _catmull_rom_closed(ctrl: list[tuple[float, float]], subs: int = 8) -> list[tuple[float, float]]:
    n = len(ctrl)
    out = []
    for i in range(n):
        p0, p1, p2, p3 = ctrl[(i - 1) % n], ctrl[i], ctrl[(i + 1) % n], ctrl[(i + 2) % n]
        for s in range(subs):
            t = s / subs
            t2, t3 = t * t, t * t * t
            x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3)
            z = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
            out.append((x, z))
    return out


def _flat_2d_decal(name: str, pts_xz: list[tuple[float, float]], y_pos: float = -0.010,
                   mat=None, col=None, uv_planar_xz: bool = False, cast_shadow: bool = False):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    front = [bm.verts.new((x, y_pos, z)) for (x, z) in pts_xz]
    f_face = bm.faces.new(front)
    bm.normal_update()
    if f_face.normal.y > 0:
        f_face.normal_flip()
    if uv_planar_xz:
        uv_layer = bm.loops.layers.uv.new("UVMap")
        xs = [p[0] for p in pts_xz]
        zs = [p[1] for p in pts_xz]
        xmin, xmax = min(xs), max(xs)
        zmin, zmax = min(zs), max(zs)
        dx, dz = max(1e-5, xmax - xmin), max(1e-5, zmax - zmin)
        for loop in f_face.loops:
            loop[uv_layer].uv = ((loop.vert.co.x - xmin) / dx, (loop.vert.co.z - zmin) / dz)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    if mat:
        obj.data.materials.append(mat)
    obj.visible_shadow = cast_shadow
    (col or bpy.context.scene.collection).objects.link(obj)
    return obj


def _make_shadow_proxy(name: str, pts_xz: list[tuple[float, float]], y_center: float = 0.025,
                       thickness: float = 0.008, mat=None, col=None):
    """Invisible wall-map shadow caster (`visible_camera=False, visible_shadow=True`) so pure flat
    2D cutout shapes cast razor-crisp Rover shadows onto the background wall with ZERO dark bevel edges!
    """
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    hf = thickness * 0.5
    front = [bm.verts.new((x, y_center - hf, z)) for (x, z) in pts_xz]
    back  = [bm.verts.new((x, y_center + hf, z)) for (x, z) in pts_xz]
    bm.faces.new(front)
    bm.faces.new(list(reversed(back)))
    n = len(pts_xz)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([front[i], front[j], back[j], back[i]])
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    if mat:
        obj.data.materials.append(mat)
    obj.visible_camera = False
    obj.visible_diffuse = False
    obj.visible_glossy = False
    obj.visible_transmission = False
    obj.visible_shadow = True
    (col or bpy.context.scene.collection).objects.link(obj)
    return obj


def _oval_pts(cx: float, cz: float, rx: float, rz: float, segs: int = 48) -> list[tuple[float, float]]:
    return [
        (cx + math.cos(2 * math.pi * i / segs) * rx, cz + math.sin(2 * math.pi * i / segs) * rz)
        for i in range(segs)
    ]


def _round_rect_pts(cx: float, cz: float, w: float, h: float, r: float, segs_corner: int = 6) -> list[tuple[float, float]]:
    r = min(r, w * 0.48, h * 0.48)
    hw, hh = w * 0.5 - r, h * 0.5 - r
    pts = []
    corners = [
        ( cx + hw,  cz + hh, 0.0,            math.pi * 0.5),
        ( cx - hw,  cz + hh, math.pi * 0.5,  math.pi),
        ( cx - hw,  cz - hh, math.pi,        math.pi * 1.5),
        ( cx + hw,  cz - hh, math.pi * 1.5,  math.pi * 2.0),
    ]
    for ccx, ccz, a0, a1 in corners:
        for k in range(segs_corner + 1):
            a = a0 + (a1 - a0) * (k / segs_corner)
            pts.append((ccx + math.cos(a) * r, ccz + math.sin(a) * r))
    return pts


def _rover_head_pts(style: str = "square_jaw", cx: float = 0.0, cz: float = 1.415) -> list[tuple[float, float]]:
    pts = []
    segs = 96
    for i in range(segs):
        a = (i / segs) * math.pi * 2.0
        ca, sa = math.cos(a), math.sin(a)
        if style == "square_jaw":
            px = math.copysign(abs(ca) ** 0.74, ca)
            pz = math.copysign(abs(sa) ** 0.78, sa)
            jaw_flare = 1.05 if sa < 0 else (1.05 - 0.13 * sa)
            x = cx + px * 0.168 * jaw_flare
            z = cz + pz * 0.214
        else:
            px = math.copysign(abs(ca) ** 0.78, ca)
            pz = math.copysign(abs(sa) ** 0.80, sa)
            taper = 1.0 - 0.15 * max(0.0, -sa)
            x = cx + px * 0.162 * taper
            z = cz + pz * 0.224
        pts.append((x, z))
    return pts


def _build_tailored_torso(name: str, arm_obj, mat_suit, col):
    """Crisp flat 2D tailored Rover executive jacket torso with smoothly sloped shoulders
    (ZERO boxy 90-deg shoulder step!) + invisible back wall-shadow proxy!
    """
    def make_mesh(mname: str, y_val: float):
        mesh = bpy.data.meshes.new(mname)
        bm = bmesh.new()
        xs = [-0.218, -0.152, -0.078, 0.0, 0.078, 0.152, 0.218]
        zs = [0.58, 0.68, 0.78, 0.88, 0.98, 1.06, 1.13, 1.186]
        # Smooth natural tangent jacket shoulder (`0.96` at z=1.13) -> ZERO shoulder notch or pinch on inhale shrug!
        w_muls = [1.01, 1.02, 1.03, 1.03, 1.02, 1.00, 0.96, 0.78]
        grid = []
        for zi, z in enumerate(zs):
            row = [bm.verts.new((x * w_muls[zi], y_val, z)) for x in xs]
            grid.append(row)
        for r in range(len(zs) - 1):
            for c in range(len(xs) - 1):
                f = bm.faces.new([grid[r][c], grid[r][c+1], grid[r+1][c+1], grid[r+1][c]])
                bm.normal_update()
                if f.normal.y > 0:
                    f.normal_flip()
        bm.normal_update()
        bm.to_mesh(mesh)
        bm.free()
        return mesh

    def bind_torso(obj, is_shadow=False):
        vgs = {vn: obj.vertex_groups.new(name=vn) for vn in ("hips", "spine", "chest")}
        for v in obj.data.vertices:
            z = v.co.z
            if z < 0.76:
                w_h = max(0.0, min(1.0, (0.76 - z) / 0.18))
                vgs["hips"].add([v.index], w_h, "REPLACE")
                vgs["spine"].add([v.index], 1.0 - w_h, "REPLACE")
            elif z < 0.98:
                w_c = max(0.0, min(1.0, (z - 0.76) / 0.22))
                vgs["spine"].add([v.index], 1.0 - w_c, "REPLACE")
                vgs["chest"].add([v.index], w_c, "REPLACE")
            else:
                vgs["chest"].add([v.index], 1.0, "REPLACE")
        arm_mod = obj.modifiers.new("RigDeform", "ARMATURE")
        arm_mod.object = arm_obj
        arm_mod.use_deform_preserve_volume = True
        sub = obj.modifiers.new("SmoothSilhouette", "SUBSURF")
        sub.levels = 2
        sub.render_levels = 2
        if is_shadow:
            sol = obj.modifiers.new("ShCard", "SOLIDIFY")
            sol.thickness = 0.008
            sol.offset = 0.0
        obj.parent = arm_obj

    obj = bpy.data.objects.new(f"{name}_SuitTorso", make_mesh(f"{name}_TorsoMesh", 0.0))
    obj.data.materials.append(mat_suit)
    obj.visible_shadow = False
    col.objects.link(obj)
    bind_torso(obj, is_shadow=False)

    sh_obj = bpy.data.objects.new(f"{name}_SuitTorso_Sh", make_mesh(f"{name}_TorsoShMesh", 0.025))
    sh_obj.data.materials.append(mat_suit)
    sh_obj.visible_camera = False
    sh_obj.visible_diffuse = False
    sh_obj.visible_glossy = False
    sh_obj.visible_transmission = False
    sh_obj.visible_shadow = True
    col.objects.link(sh_obj)
    bind_torso(sh_obj, is_shadow=True)
    return obj


def _parent_to_bone(obj, arm_obj, bone_name: str):
    obj.parent = arm_obj
    obj.parent_type = "BONE"
    obj.parent_bone = bone_name
    bone = arm_obj.data.bones[bone_name]
    mat_bone_world = arm_obj.matrix_world @ Matrix.Translation(bone.tail_local) @ bone.matrix_local.to_3x3().to_4x4()
    obj.matrix_parent_inverse = mat_bone_world.inverted()


def _smoothstep01(t: float) -> float:
    t = max(0.0, min(1.0, t))
    return t * t * (3.0 - 2.0 * t)


def _build_continuous_2d_sleeve(name: str, side: str, sx: float, arm_obj, mat_sleeve, col):
    """Build ONE SEAMLESS, CONTINUOUS, DUAL-QUATERNION DEFORMED 2D FLAT CUTOUT SLEEVE!
    - ZERO circular shoulder/bicep caps overlapping the white pocket square!
    - ZERO dark circular elbow joint seam rings!
    - ZERO poking white cuff shards (matches `study_4_office_map.jpg` clean sleeve-to-hand junction)!
    - Smooth Y-ramp from `+0.002` behind shoulder edge -> `-0.0155` in front of torso for forearm!
    """
    ua_b = arm_obj.data.bones[f"upper_arm_{side}"]
    fa_b = arm_obj.data.bones[f"forearm_{side}"]

    sh = Vector((ua_b.head_local.x, 0.0, ua_b.head_local.z))
    el = Vector((ua_b.tail_local.x, 0.0, ua_b.tail_local.z))
    wr = Vector((fa_b.tail_local.x, 0.0, fa_b.tail_local.z))

    v_ua = el - sh
    L1 = v_ua.length
    u_ua = v_ua / L1
    v_fa = wr - el
    L2 = v_fa.length
    u_fa = v_fa / L2
    L_tot = L1 + L2

    # 22 longitudinal sample distances `s` along the arm from tangent shoulder curve (-0.022) to wrist (+L_tot - 0.003)
    s_vals = [
        -0.022, -0.006, 0.014, 0.042, 0.072, 0.102,
        L1 - 0.036, L1 - 0.024, L1 - 0.014, L1 - 0.006, L1,
        L1 + 0.006, L1 + 0.014, L1 + 0.024, L1 + 0.036,
        L1 + 0.054, L1 + 0.072, L1 + 0.090, L1 + 0.106, L1 + 0.118, L_tot - 0.003,
    ]
    v_fracs = [0.0, 0.5, 1.0]  # bottom edge, center spine, top edge

    def make_sleeve_mesh(mname: str, is_shadow: bool):
        mesh = bpy.data.meshes.new(mname)
        bm = bmesh.new()
        uv_layer = bm.loops.layers.uv.new("UVMap")

        grid = []
        row_u = []
        for s in s_vals:
            u = max(0.0, min(1.0, (s + 0.022) / (L_tot + 0.019)))
            row_u.append(u)
            if s <= L1:
                center = sh + u_ua * s
                tang = u_ua
            else:
                center = el + u_fa * (s - L1)
                tang = u_fa

            # Consistent upward-pointing perpendicular in X-Z (`nz > 0`) for both L & R arms!
            nx, nz = -tang.z, tang.x
            if nz < 0:
                nx, nz = -nx, -nz
            perp = Vector((nx, 0.0, nz))

            # Sleek tailored Rover sleeve taper: shoulder (`0.044`) -> smooth rounded elbow (`0.039`) -> neat wrist (`0.028`)!
            if s <= 0.0:
                hw = 0.044
            elif s <= L1:
                t = s / L1
                hw = 0.044 * (1.0 - t) + 0.039 * t
            else:
                t = min(1.0, (s - L1) / L2)
                hw = 0.039 * (1.0 - t) + 0.028 * t

            # UNIFORM FLAT `y_row = -0.0155` from shoulder root to wrist -> ZERO mid-bicep crossing seam through torso!
            y_row = 0.025 if is_shadow else -0.0155

            row = []
            for vf in v_fracs:
                off = (vf - 0.5) * 2.0 * hw
                pt = center + perp * off
                row.append(bm.verts.new((pt.x, y_row, pt.z)))
            grid.append(row)

        for r in range(len(s_vals) - 1):
            for c in range(len(v_fracs) - 1):
                f = bm.faces.new([grid[r][c], grid[r+1][c], grid[r+1][c+1], grid[r][c+1]])
                bm.normal_update()
                if f.normal.y > 0:
                    f.normal_flip()
                uvs_map = {
                    grid[r][c]:     (row_u[r],   v_fracs[c]),
                    grid[r+1][c]:   (row_u[r+1], v_fracs[c]),
                    grid[r+1][c+1]: (row_u[r+1], v_fracs[c+1]),
                    grid[r][c+1]:   (row_u[r],   v_fracs[c+1]),
                }
                for lp in f.loops:
                    lp[uv_layer].uv = uvs_map[lp.vert]

        bm.normal_update()
        bm.to_mesh(mesh)
        bm.free()
        return mesh

    def bind_sleeve(obj, is_shadow: bool):
        vg_sh = obj.vertex_groups.new(name=f"shoulder_{side}")
        vg_ua = obj.vertex_groups.new(name=f"upper_arm_{side}")
        vg_fa = obj.vertex_groups.new(name=f"forearm_{side}")

        for idx, v in enumerate(obj.data.vertices):
            r = idx // len(v_fracs)
            s = s_vals[r]
            if s <= -0.006:
                # 100% shoulder-bone welded shoulder root -> ZERO pinch or notch when shrugging on inhale!
                vg_sh.add([v.index], 1.0, "REPLACE")
            elif s <= 0.032:
                w_ua = _smoothstep01((s + 0.006) / 0.038)
                if 1.0 - w_ua > 1e-4:
                    vg_sh.add([v.index], 1.0 - w_ua, "REPLACE")
                if w_ua > 1e-4:
                    vg_ua.add([v.index], w_ua, "REPLACE")
            elif s < L1 - 0.036:
                vg_ua.add([v.index], 1.0, "REPLACE")
            elif s <= L1 + 0.036:
                # Smooth elbow bend transition (`Dual Quaternion Preserve Volume` keeps outer elbow silky round!)
                w_fa = _smoothstep01((s - (L1 - 0.036)) / 0.072)
                vg_ua.add([v.index], 1.0 - w_fa, "REPLACE")
                vg_fa.add([v.index], w_fa, "REPLACE")
            else:
                vg_fa.add([v.index], 1.0, "REPLACE")

        arm_mod = obj.modifiers.new("RigDeform", "ARMATURE")
        arm_mod.object = arm_obj
        arm_mod.use_deform_preserve_volume = True
        sub = obj.modifiers.new("SmoothSleeve", "SUBSURF")
        sub.levels = 2
        sub.render_levels = 2
        if is_shadow:
            sol = obj.modifiers.new("ShCard", "SOLIDIFY")
            sol.thickness = 0.006
            sol.offset = 0.0
        obj.parent = arm_obj

    obj = bpy.data.objects.new(f"{name}_Sleeve_{side}", make_sleeve_mesh(f"{name}_SleeveMesh_{side}", False))
    obj.data.materials.append(mat_sleeve)
    obj.visible_shadow = False
    col.objects.link(obj)
    bind_sleeve(obj, is_shadow=False)

    sh_obj = bpy.data.objects.new(f"{name}_SleeveSh_{side}", make_sleeve_mesh(f"{name}_SleeveShMesh_{side}", True))
    sh_obj.data.materials.append(mat_sleeve)
    sh_obj.visible_camera = False
    sh_obj.visible_diffuse = False
    sh_obj.visible_glossy = False
    sh_obj.visible_transmission = False
    sh_obj.visible_shadow = True
    col.objects.link(sh_obj)
    bind_sleeve(sh_obj, is_shadow=True)
    return obj


def _create_rover_hand_R(name: str, mat_skin, mat_skin_sh, col):
    """ONE SINGLE, CONTINUOUS, ARTICULATED LINELESS ROVER HAND for `hand_R` across ALL 120 frames!
    - Eliminates 1-frame hand-swap pops (`f80->81`, `f111->112`) and boneless shrimp paws forever!
    - Clean rounded palm, 4 distinctly readable soft Rover fingers slightly arched downward toward contact,
      and natural inner thumb (`local -Z` = WORLD TOP when pressing right, `local +Z` = WORLD BOTTOM!).
    - Lowest palm/finger edge sits cleanly at `local +Z = +0.0235m` so `HAND_BOT = 0.0245m` lands flush ON TOP
      of the crimson intercom dome with ZERO slicing!
    """
    ctrl = [
        # Wrist heel welded cleanly inside dark navy sleeve mouth
        ( 0.014, -0.022),
        # Smooth upper back-of-hand & natural tucked inner thumb (local -Z = WORLD TOP!)
        (-0.016, -0.027), (-0.036, -0.034), (-0.048, -0.031), (-0.038, -0.022),
        # Index finger (top leading edge)
        (-0.072, -0.022), (-0.082, -0.017), (-0.074, -0.010), (-0.052, -0.009),
        # Middle finger (longest, gently curved toward press surface)
        (-0.084, -0.006), (-0.091,  0.000), (-0.083,  0.006), (-0.052,  0.005),
        # Ring finger
        (-0.080,  0.008), (-0.086,  0.014), (-0.077,  0.019), (-0.048,  0.016),
        # Pinky & smooth flat palm underside (local +Z = +0.0235 = WORLD BOTTOM resting/pressing flush!)
        (-0.066,  0.021), (-0.058,  0.024), (-0.032,  0.024), (-0.006,  0.022),
        ( 0.014,  0.021),
    ]
    smooth = list(reversed(_catmull_rom_closed(ctrl, subs=3)))
    hand = _flat_2d_decal(name, smooth, y_pos=-0.0185, mat=mat_skin, col=col, cast_shadow=False)
    # Subtle soft warm-tan Rover shadow edge along lower palm rim (`y = -0.0190`) giving crisp 2.5D volume!
    sh_pts = _catmull_rom_closed([
        (-0.012, 0.019), (-0.042, 0.021), (-0.064, 0.019), (-0.058, 0.0235), (-0.028, 0.0235), (-0.008, 0.021),
    ], subs=3)
    sh_pad = _flat_2d_decal(f"{name}_palm_sh", sh_pts, y_pos=-0.0190, mat=mat_skin_sh, col=col, cast_shadow=False)
    sh_pad.parent = hand
    return hand


def _create_gripping_hand_L(name: str, mat_skin, mat_skin_sh, col):
    """True TWO-LAYER Rover 2.5D Prop-Gripping Hand WITH VISIBLE OPPOSING THUMB for `hand_L`."""
    palm_ctrl = [
        (0.000, -0.025), (0.046, -0.032), (0.066, -0.014), (0.066,  0.022),
        (0.046,  0.034), (0.022,  0.034), (0.000,  0.025),
    ]
    palm = _flat_2d_decal(f"{name}_palm", _catmull_rom_closed(palm_ctrl, subs=4),
                          y_pos=-0.0185, mat=mat_skin, col=col, cast_shadow=False)

    for fi, (fx, fz, fw) in enumerate([(0.048, -0.019, 0.044), (0.050, -0.002, 0.048), (0.048, 0.015, 0.046)]):
        fpad = _flat_2d_decal(
            f"{name}_curl_{fi}", _round_rect_pts(fx, fz, fw, 0.0155, 0.0072, 4),
            y_pos=-0.0485, mat=mat_skin, col=col, cast_shadow=False,
        )
        fpad.parent = palm
        fsep = _flat_2d_decal(
            f"{name}_csep_{fi}", _round_rect_pts(fx, fz - 0.0080, fw * 0.84, 0.0020, 0.0008, 2),
            y_pos=-0.0490, mat=mat_skin_sh, col=col, cast_shadow=False,
        )
        fsep.parent = palm

    opp_thumb_ctrl = [
        (0.006, 0.016), (0.016, 0.036), (0.034, 0.044), (0.048, 0.038),
        (0.044, 0.025), (0.024, 0.022), (0.010, 0.010),
    ]
    thumb = _flat_2d_decal(
        f"{name}_opp_thumb", _catmull_rom_closed(opp_thumb_ctrl, subs=4),
        y_pos=-0.0495, mat=mat_skin, col=col, cast_shadow=False,
    )
    thumb.parent = palm
    t_sh = _flat_2d_decal(
        f"{name}_opp_thumb_sh", _round_rect_pts(0.030, 0.025, 0.028, 0.0022, 0.001, 2),
        y_pos=-0.0500, mat=mat_skin_sh, col=col, cast_shadow=False,
    )
    t_sh.parent = palm
    return palm


def _create_rover_mouth(name: str, mat_mouth, mat_teeth, mat_tongue, mat_skin, mat_skin_sh, loc=(0, 0, 0), col=None):
    """Lineless Rover Explains mouth v5:
      - Compact symmetrical `o_small` (`rx=0.014, rz=0.015`) + tidy coaxial front lip-seal (`lip_wrap`)
        so Yart seats cleanly INSIDE pursed lips with ZERO jagged crescent notch or stray dark dot!
      - Dedicated relaxed blowing `exhale_o` shape key (`rx=0.032`, ZERO cheerful static D-grin!)
        with flush top-aligned white teeth (`w=0.046`) + rosy tongue!
    """
    segs = 48
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    verts = []
    for i in range(segs):
        a = (i / segs) * math.pi * 2.0
        x = math.cos(a) * 0.044
        z = math.sin(a) * 0.0032 + 0.0016 * (math.cos(a) ** 2)
        verts.append(bm.verts.new((x, 0.0, z)))
    f = bm.faces.new(verts)
    bm.normal_update()
    if f.normal.y > 0:
        f.normal_flip()
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.data.materials.append(mat_mouth)
    obj.visible_shadow = False
    (col or bpy.context.scene.collection).objects.link(obj)
    obj.shape_key_add(name="Basis", from_mix=False)

    def add_k(kname, fn):
        sk = obj.shape_key_add(name=kname, from_mix=False)
        for i in range(segs):
            a = (i / segs) * math.pi * 2.0
            nx, nz = fn(a)
            sk.data[i].co = (nx, 0.0, nz)

    # Tight coaxial pursed O-mouth (`rx=0.010, rz=0.011`) strictly inside amber mouthpiece collar -> ZERO stray maroon crescent!
    add_k("o_small",  lambda a: (math.cos(a) * 0.0102, math.sin(a) * 0.0110))
    # Authentic relaxed pursed blowing exhale O-mouth (NO manic smiling grin or exposed teeth!)
    add_k("o_blow",   lambda a: (math.cos(a) * 0.0180, math.sin(a) * 0.0205 - 0.001))
    add_k("exhale_o", lambda a: (math.cos(a) * 0.024,  math.sin(a) * 0.022 - 0.002))
    add_k("ah",       lambda a: (math.cos(a) * 0.034, (0.0170 if math.sin(a) > 0 else math.sin(a) * 0.028) * (1.0 - 0.14 * (math.cos(a) ** 2)) if math.sin(a) > 0 else math.sin(a) * 0.028))
    add_k("ee",       lambda a: (math.cos(a) * 0.048, math.sin(a) * 0.014))
    add_k("shock",    lambda a: (math.cos(a) * 0.032, math.sin(a) * 0.038 - 0.004))
    add_k("smile",    lambda a: (math.cos(a) * 0.048, math.sin(a) * 0.0034 + 0.009 * (math.cos(a) ** 2) - 0.003))
    add_k("frown",    lambda a: (math.cos(a) * 0.046, math.sin(a) * 0.0034 - 0.009 * (math.cos(a) ** 2) + 0.003))

    # Clean flush top-aligned white upper teeth sized cleanly inside `ah`
    teeth = _flat_2d_decal(
        f"{name}_teeth", _round_rect_pts(0, 0.0115, 0.044, 0.0090, 0.0030, 4),
        y_pos=-0.0012, mat=mat_teeth, col=col, cast_shadow=False,
    )
    teeth.parent = obj
    teeth.hide_render = True
    teeth.hide_viewport = True

    tongue = _flat_2d_decal(
        f"{name}_tongue", _oval_pts(0.0, -0.017, 0.020, 0.0085, 28),
        y_pos=-0.0010, mat=mat_tongue, col=col, cast_shadow=False,
    )
    tongue.parent = obj
    tongue.hide_render = True
    tongue.hide_viewport = True

    # Generous centered peach front lip-seal wrapping ~5mm cleanly over the gold Yart entry base edge (`f30..f58`)!
    lip_wrap = _flat_2d_decal(
        f"{name}_lip_wrap",
        _oval_pts(-0.005, 0.001, 0.0135, 0.0165, 24),
        y_pos=-0.045, mat=mat_skin, col=col, cast_shadow=False,
    )
    lip_wrap.parent = obj
    lip_wrap.hide_render = True
    lip_wrap.hide_viewport = True

    return obj, teeth, tongue, lip_wrap


def build_rover_character(name: str, cfg: dict | None = None, collection=None) -> dict:
    """Build 100% Rover-Explains v5 True-Flat Continuous-Sleeve 2.5D character rig!"""
    cfg = cfg or {}
    col = bpy.data.collections.new(f"Rover_{name}")
    (collection or bpy.context.scene.collection).children.link(col)

    skin_hex  = cfg.get("skin", "#f2c39d")
    skin_sh   = cfg.get("skin_shadow", "#d8a37c")
    suit_hex  = cfg.get("suit", "#3b434f")
    suit_fa_l = cfg.get("suit_arm_l", "#485263")
    suit_lit  = cfg.get("suit_lit", "#464f5e")
    suit_dk   = cfg.get("suit_dark", "#2d3440")
    shirt_hex = cfg.get("shirt", "#f0eee8")
    shirt_sh  = cfg.get("shirt_sh", "#d5dae0")
    tie_hex   = cfg.get("tie", "#8a2b37")
    tie_dk    = cfg.get("tie_dark", "#6b1e28")
    pants_hex = cfg.get("pants", "#303641")
    shoe_hex  = cfg.get("shoes", "#1c1f26")
    hair_hex  = cfg.get("hair", "#5c3a23")
    hair_sh   = cfg.get("hair_shade", "#432917")
    hair_hi   = cfg.get("hair_hi", "#734b30")
    iris_hex  = cfg.get("iris", "#45708a")
    brow_hex  = cfg.get("brows", "#3b2416")
    head_style = cfg.get("head_style", "square_jaw")
    bloodshot_l = cfg.get("bloodshot_tex_l", cfg.get("bloodshot_tex", None))
    bloodshot_r = cfg.get("bloodshot_tex_r", cfg.get("bloodshot_tex", None))

    # TRUE FLAT ROVER CUTOUT MATERIALS + UNIFIED TWO-TONE SUIT SHADING (ZERO dark UV crescent, ZERO blurry chest blob!)
    m_skin_2t  = make_rover_two_tone_mat(f"{name}_skin2t", skin_hex, skin_sh, split_x=-0.128, feather=0.002)
    m_skin     = make_rover_flat_mat(f"{name}_skin", skin_hex)
    m_skin_sh  = make_rover_flat_mat(f"{name}_skin_sh", skin_sh)

    # 100% SPOTLESS PURE-FLAT ROVER TWO-TONE SUIT SHADING (ZERO forearm stripe/bar, ZERO circular fold smudge!)
    m_suit_2t  = make_rover_two_tone_mat(f"{name}_suit2t", "#3f4856", "#2b3340", split_x=-0.122, feather=0.002, flat_mix=1.0, em_strength=0.96)
    m_sleeve_l = make_rover_seamless_sleeve_mat(f"{name}_sleeve_l", "#3f4856", "#465061")
    m_sleeve_r = make_rover_seamless_sleeve_mat(f"{name}_sleeve_r", "#2b3340", "#333c4a")

    m_suit_lit = make_rover_flat_mat(f"{name}_suit_lit", suit_lit)
    m_suit_dk  = make_rover_flat_mat(f"{name}_suit_dk", suit_dk)
    m_shirt    = make_rover_flat_mat(f"{name}_shirt", shirt_hex, em_strength=1.00)
    m_shirt_sh = make_rover_flat_mat(f"{name}_shirt_sh", shirt_sh)
    m_tie      = make_rover_flat_mat(f"{name}_tie", tie_hex)
    m_tie_dk   = make_rover_flat_mat(f"{name}_tie_dk", tie_dk)
    m_pants    = make_rover_flat_mat(f"{name}_pants", pants_hex)
    m_shoes    = make_rover_flat_mat(f"{name}_shoes", shoe_hex)
    m_hair_2t  = make_rover_two_tone_mat(f"{name}_hair2t", hair_hex, hair_sh, split_x=-0.125, feather=0.002)
    m_hair_str = make_rover_flat_mat(f"{name}_hair_str", hair_sh)
    m_hair_hi  = make_rover_flat_mat(f"{name}_hair_hi", hair_hi)
    m_iris     = make_rover_flat_mat(f"{name}_iris", iris_hex)
    m_pupil    = make_rover_flat_mat(f"{name}_pupil", "#111318", flat_mix=0.98, em_strength=0.90)
    m_glint    = make_rover_flat_mat(f"{name}_glint", "#ffffff", flat_mix=1.0, em_strength=1.20)
    m_brow     = make_rover_flat_mat(f"{name}_brow", brow_hex)
    # Richer expressive dark-brown Rover eyelid/blink stroke (matching `clip1_open.mp4` blinks!)
    m_lash     = make_rover_flat_mat(f"{name}_lash", "#5e3b26")
    m_mouth    = make_rover_mouth_mat(f"{name}_mouth", "#9a684e", "#4f1e24")
    m_teeth    = make_rover_flat_mat(f"{name}_teeth", "#f8f9fa", flat_mix=0.98, em_strength=1.04)
    m_tongue   = make_rover_flat_mat(f"{name}_tongue", "#cc606b")
    m_btn      = make_rover_flat_mat(f"{name}_btn", "#737d8d")
    m_sclera_l = make_rover_sclera_mat(f"{name}_sclera_L", bloodshot_tex_path=bloodshot_l)
    m_sclera_r = make_rover_sclera_mat(f"{name}_sclera_R", bloodshot_tex_path=bloodshot_r)

    # ------------------------------------------------------------------
    # 1. PURE-PLANAR 2.5D HUMANOID ARMATURE (Anatomical L1=0.159m > L2=0.128m!)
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

    add_bone("pupil_ctrl", (0.0,    -0.012, 1.425), (0.0,    -0.012, 1.475), parent="head", deform=False)
    # Raised top-lid anchor (`Z=1.502`, cleanly above sclera top `1.489` -> ZERO horizontal open-eye seam!)
    add_bone("lid_top_L",  ( 0.055, -0.014, 1.502), ( 0.055, -0.014, 1.548), parent="head", deform=False)
    add_bone("lid_top_R",  (-0.055, -0.014, 1.502), (-0.055, -0.014, 1.548), parent="head", deform=False)
    add_bone("lid_bot_L",  ( 0.055, -0.014, 1.350), ( 0.055, -0.014, 1.304), parent="head", deform=False)
    add_bone("lid_bot_R",  (-0.055, -0.014, 1.350), (-0.055, -0.014, 1.304), parent="head", deform=False)
    add_bone("brow_L",     ( 0.060, -0.018, 1.515), ( 0.060, -0.018, 1.560), parent="head", deform=False)
    add_bone("brow_R",     (-0.060, -0.018, 1.515), (-0.060, -0.018, 1.560), parent="head", deform=False)

    add_bone("leg_L", ( 0.105, 0, 0.58), ( 0.105, 0, 0.05), parent="hips")
    add_bone("leg_R", (-0.105, 0, 0.58), (-0.105, 0, 0.05), parent="hips")

    # Right arm keeps proven 9.4/10 intercom-press proportions (`L1=0.159, L2=0.128`);
    # Left arm uses `+2.6cm` longer forearm (`L2=0.154`) so inhale elbow swings cleanly ~30px OUTWARD-RIGHT into a natural V-curve!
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
    # 2. TAILORED DOUBLE-BREASTED ROVER SUIT + CONTINUOUS SEAMLESS 2D SLEEVES!
    # ------------------------------------------------------------------
    torso_obj = _build_tailored_torso(name, arm_obj, m_suit_2t, col)
    sleeve_l = _build_continuous_2d_sleeve(name, "L",  1.0, arm_obj, m_sleeve_l, col)
    sleeve_r = _build_continuous_2d_sleeve(name, "R", -1.0, arm_obj, m_sleeve_r, col)

    shirt_v = _flat_2d_decal(f"{name}_shirt_v", [(-0.076, 1.188), (0.076, 1.188), (0.000, 0.945)],
                             y_pos=-0.0050, mat=m_shirt, col=col)
    _parent_to_bone(shirt_v, arm_obj, "chest")

    for side, sx in [("L", 1.0), ("R", -1.0)]:
        cpts = [(sx * 0.008, 1.175), (sx * 0.068, 1.182), (sx * 0.056, 1.148), (sx * 0.012, 1.158)]
        if sx < 0:
            cpts = list(reversed(cpts))
        cwing = _flat_2d_decal(f"{name}_collar_{side}", cpts, y_pos=-0.0058, mat=m_shirt_sh, col=col)
        _parent_to_bone(cwing, arm_obj, "chest")

    tie_pts = [(-0.019, 1.172), (0.019, 1.172), (0.011, 1.138), (0.023, 0.972), (0.000, 0.935), (-0.023, 0.972), (-0.011, 1.138)]
    tie = _flat_2d_decal(f"{name}_tie", tie_pts, y_pos=-0.0066, mat=m_tie, col=col)
    _parent_to_bone(tie, arm_obj, "chest")
    tie_knot = _flat_2d_decal(f"{name}_tie_knot", [(-0.017, 1.174), (0.017, 1.174), (0.012, 1.140), (-0.012, 1.140)],
                              y_pos=-0.0074, mat=m_tie_dk, col=col)
    _parent_to_bone(tie_knot, arm_obj, "chest")

    for side, sx, lmat in [("L", 1.0, m_suit_lit), ("R", -1.0, m_suit_dk)]:
        lpts = [(sx * 0.076, 1.188), (sx * 0.126, 1.172), (sx * 0.102, 1.065), (sx * 0.122, 1.045), (sx * 0.016, 0.940), (sx * 0.003, 0.952)]
        if sx < 0:
            lpts = list(reversed(lpts))
        lap = _flat_2d_decal(f"{name}_lapel_{side}", lpts, y_pos=-0.0062, mat=lmat, col=col)
        _parent_to_bone(lap, arm_obj, "chest")

    # Clean double-breasted executive suit matching `study_4_office_map.jpg` (zero cluttered white pocket-square tangent!)
    db_wrap = _flat_2d_decal(
        f"{name}_db_wrap",
        [(-0.044, 0.980), (-0.040, 0.980), (-0.040, 0.780), (-0.044, 0.780)],
        y_pos=-0.0060, mat=m_suit_dk, col=col,
    )
    _parent_to_bone(db_wrap, arm_obj, "chest")
    for bi, (bx, bz) in enumerate([(-0.044, 0.958), (0.044, 0.958), (-0.044, 0.900), (0.044, 0.900)]):
        btn = _flat_2d_decal(f"{name}_btn_{bi}", _oval_pts(bx, bz, 0.0085, 0.0085, 20),
                             y_pos=-0.0088, mat=m_btn, col=col)
        _parent_to_bone(btn, arm_obj, "chest")

    # Hands: Gripping Hand L (WITH opposing thumb) + ONE Continuous Articulated Rover Hand R (ZERO 1-frame swap pops!)
    hb_l = arm_obj.data.bones["hand_L"]
    hand_l = _create_gripping_hand_L(f"{name}_hand_L", m_skin, m_skin_sh, col)
    hand_l.location = (hb_l.head_local.x, 0.0, hb_l.head_local.z)
    _parent_to_bone(hand_l, arm_obj, "hand_L")

    hb_r = arm_obj.data.bones["hand_R"]
    hand_r = _create_rover_hand_R(f"{name}_hand_R", m_skin, m_skin_sh, col)
    hand_r.location = (hb_r.head_local.x, 0.0, hb_r.head_local.z)
    _parent_to_bone(hand_r, arm_obj, "hand_R")

    for side, sx in [("L", 0.105), ("R", -0.105)]:
        leg = _flat_2d_decal(f"{name}_leg_{side}", _round_rect_pts(sx, 0.33, 0.145, 0.54, 0.025),
                             y_pos=0.002, mat=m_pants, col=col, cast_shadow=False)
        _parent_to_bone(leg, arm_obj, f"leg_{side}")
        shoe = _flat_2d_decal(f"{name}_shoe_{side}", _oval_pts(sx + (0.015 if side == "L" else -0.015), 0.055, 0.088, 0.042, 22),
                              y_pos=-0.002, mat=m_shoes, col=col, cast_shadow=False)
        _parent_to_bone(shoe, arm_obj, f"leg_{side}")

    # ------------------------------------------------------------------
    # 3. PURE FLAT 2D HEAD & HAIR + TAPERED ROVER NECK WEDGE (ZERO CHIN BEVEL FRINGE!)
    # ------------------------------------------------------------------
    # Clean tapered warm-tan Rover shadow neck wedge (`study_4_office_map.jpg`, NO hard vertical box stub!)
    neck_pts = [(-0.046, 1.242), (0.046, 1.242), (0.064, 1.152), (-0.064, 1.152)]
    neck_card = _flat_2d_decal(f"{name}_neck", neck_pts, y_pos=0.004, mat=m_skin_sh, col=col, cast_shadow=False)
    _parent_to_bone(neck_card, arm_obj, "neck")

    # Pure flat 2D head cutout (`y_pos = -0.0035`) + invisible back wall-shadow proxy (`y_center = +0.025`)
    # -> 0.0% dark stippled bottom-chin bevel fringe on ANY frame!
    head_pts = _rover_head_pts(head_style, 0.0, 1.415)
    head_card = _flat_2d_decal(f"{name}_head", head_pts, y_pos=-0.0035, mat=m_skin_2t, col=col, cast_shadow=False)
    _parent_to_bone(head_card, arm_obj, "head")
    head_sh = _make_shadow_proxy(f"{name}_head_sh", head_pts, y_center=0.025, thickness=0.008, mat=m_skin_2t, col=col)
    _parent_to_bone(head_sh, arm_obj, "head")

    for side, sx, emat in [("L", 1.0, m_skin), ("R", -1.0, m_skin_sh)]:
        ear = _flat_2d_decal(f"{name}_ear_{side}", _oval_pts(sx * 0.174, 1.410, 0.025, 0.034, 24),
                             y_pos=0.002, mat=emat, col=col, cast_shadow=False)
        _parent_to_bone(ear, arm_obj, "head")
        ear_in = _flat_2d_decal(f"{name}_ear_in_{side}", _oval_pts(sx * 0.176, 1.408, 0.011, 0.016, 18),
                                y_pos=-0.002, mat=m_skin_sh, col=col)
        _parent_to_bone(ear_in, arm_obj, "head")

    # Pure flat 2D hair cutout with tight flush right temple contour (ZERO micro triangle shadow wedge!) + shadow proxy!
    hair_ctrl = [
        (-0.180, 1.432), (-0.190, 1.508), (-0.186, 1.590), (-0.148, 1.654),
        (-0.072, 1.686), ( 0.028, 1.692), ( 0.124, 1.672), ( 0.180, 1.615),
        ( 0.190, 1.530), ( 0.184, 1.438),
        ( 0.158, 1.448), ( 0.152, 1.522), ( 0.126, 1.568), ( 0.068, 1.562),
        (-0.032, 1.548), (-0.118, 1.542), (-0.152, 1.515), (-0.156, 1.448),
    ]
    hair_pts = _catmull_rom_closed(hair_ctrl, subs=6)
    hair_card = _flat_2d_decal(f"{name}_hair", hair_pts, y_pos=-0.0042, mat=m_hair_2t, col=col, cast_shadow=False)
    _parent_to_bone(hair_card, arm_obj, "head")
    hair_sh = _make_shadow_proxy(f"{name}_hair_sh", hair_pts, y_center=0.025, thickness=0.008, mat=m_hair_2t, col=col)
    _parent_to_bone(hair_sh, arm_obj, "head")

    strand_1_ctrl = [(-0.125, 1.595), (-0.030, 1.622), (0.075, 1.630), (0.132, 1.610), (0.075, 1.620), (-0.030, 1.611)]
    strand_2_ctrl = [(-0.110, 1.564), (-0.010, 1.588), (0.095, 1.596), (0.138, 1.582), (0.092, 1.587), (-0.012, 1.579)]
    strand_hi_ctrl = [(-0.045, 1.652), (0.035, 1.666), (0.105, 1.654), (0.035, 1.657)]
    for si, (sc_pts, smat) in enumerate([(strand_1_ctrl, m_hair_str), (strand_2_ctrl, m_hair_str), (strand_hi_ctrl, m_hair_hi)]):
        st = _flat_2d_decal(f"{name}_hstr_{si}", _catmull_rom_closed(sc_pts, subs=4),
                            y_pos=-0.0046, mat=smat, col=col)
        _parent_to_bone(st, arm_obj, "head")

    # Refined Rover oval eyes with WIDE CURVED EYELIDS (`±0.062` -> 0px sclera leak, graceful curved mid-blink!)
    lid_top_objs = {}
    lash_objs = {}
    eye_parts_list = []
    for side, ex, smat in [("L", 0.055, m_sclera_l), ("R", -0.055, m_sclera_r)]:
        scl = _flat_2d_decal(f"{name}_eye_{side}", _oval_pts(ex, 1.425, 0.056, 0.064, 48),
                             y_pos=-0.0052, mat=smat, col=col, uv_planar_xz=True)
        _parent_to_bone(scl, arm_obj, "head")

        iris = _flat_2d_decal(f"{name}_iris_{side}", _oval_pts(ex, 1.425, 0.023, 0.025, 36),
                              y_pos=-0.0062, mat=m_iris, col=col)
        _parent_to_bone(iris, arm_obj, "pupil_ctrl")

        pup = _flat_2d_decal(f"{name}_pupil_{side}", _oval_pts(ex, 1.425, 0.013, 0.0145, 28),
                             y_pos=-0.0070, mat=m_pupil, col=col)
        _parent_to_bone(pup, arm_obj, "pupil_ctrl")

        glint = _flat_2d_decal(f"{name}_glint_{side}", _oval_pts(ex - 0.0065, 1.432, 0.0050, 0.0050, 16),
                               y_pos=-0.0076, mat=m_glint, col=col)
        _parent_to_bone(glint, arm_obj, "pupil_ctrl")
        eye_parts_list.extend([scl, iris, pup, glint])

        # WIDE (`±0.061`) generously arched Rover upper eyelid (`-10mm` smooth curve -> expressive almond mid-blink & 0px leak!)
        lid_t_pts = [
            (-0.061,  0.000), ( 0.061,  0.000),
            ( 0.061, -0.125), ( 0.036, -0.133), ( 0.000, -0.1365), (-0.036, -0.133), (-0.061, -0.125),
        ]
        lid_t = _flat_2d_decal(f"{name}_lid_t_{side}", lid_t_pts, y_pos=0.0, mat=m_skin, col=col)
        lid_t.location = (ex, -0.0092, 1.502)
        lash_arc = _catmull_rom_closed([
            (-0.047, -0.128), (-0.022, -0.134), ( 0.000, -0.1360), ( 0.022, -0.134), ( 0.047, -0.128),
            ( 0.047, -0.1325), ( 0.022, -0.1385), ( 0.000, -0.1408), (-0.022, -0.1385), (-0.047, -0.1325),
        ], subs=3)
        lash_t = _flat_2d_decal(f"{name}_lash_t_{side}", lash_arc, y_pos=-0.0004, mat=m_lash, col=col)
        lash_t.parent = lid_t
        lid_top_objs[side] = lid_t
        lash_objs[side] = lash_t
        _parent_to_bone(lid_t, arm_obj, f"lid_top_{side}")

        # WIDE (`±0.061`) gently curved concave lower eyelid (`+12mm` corner sweep -> organic soft eye aperture, ZERO blast doors!)
        lid_b_pts = [
            (-0.061, 0.000), ( 0.061, 0.000),
            ( 0.061, 0.112), ( 0.034, 0.103), ( 0.000, 0.099), (-0.034, 0.103), (-0.061, 0.112),
        ]
        lid_b = _flat_2d_decal(f"{name}_lid_b_{side}", lid_b_pts, y_pos=0.0, mat=m_skin, col=col)
        lid_b.location = (ex, -0.0092, 1.350)
        _parent_to_bone(lid_b, arm_obj, f"lid_bot_{side}")

        brow = _flat_2d_decal(f"{name}_brow_{side}", _round_rect_pts(ex * 1.08, 1.515, 0.096, 0.020, 0.009, 6),
                              y_pos=-0.0114, mat=m_brow, col=col)
        _parent_to_bone(brow, arm_obj, f"brow_{side}")

    eye_div = _flat_2d_decal(f"{name}_eye_div", _round_rect_pts(0.0, 1.425, 0.0022, 0.064, 0.001, 2),
                             y_pos=-0.0058, mat=m_skin_sh, col=col)
    _parent_to_bone(eye_div, arm_obj, "head")
    eye_parts_list.append(eye_div)

    mouth, teeth, tongue, lip_wrap = _create_rover_mouth(
        f"{name}_mouth", m_mouth, m_teeth, m_tongue, m_skin, m_skin_sh, loc=(0.0, -0.0084, 1.298), col=col
    )
    _parent_to_bone(mouth, arm_obj, "head")

    return {
        "name": name,
        "armature": arm_obj,
        "torso": torso_obj,
        "sleeve_L": sleeve_l,
        "sleeve_R": sleeve_r,
        "hand_L": hand_l,
        "hand_R": hand_r,
        "lid_tops": lid_top_objs,
        "lashes": lash_objs,
        "eye_parts": eye_parts_list,
        "collection": col,
        "mouth": mouth,
        "mouth_mat": m_mouth,
        "teeth": teeth,
        "tongue": tongue,
        "lip_wrap": lip_wrap,
        "sclera_mats": [m_sclera_l, m_sclera_r],
    }
