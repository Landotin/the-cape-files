"""5-Second Proof-of-Concept: Bob v1.3.3 Interactive Props + Rover-Style 2.5D South Park Rig in Blender 4.2 EEVEE Next.

Run headlessly via:
  blender -b --factory-startup --python episodes/poc-blender-bob/build_poc.py

Outputs:
  - episodes/poc-blender-bob/poc_bridge_yart.blend (open in Blender & press Spacebar for live 24fps preview!)
  - episodes/poc-blender-bob/out/poc_eevee_1080x1920.mp4 (full 1080x1920 @ 24fps GPU EEVEE Next render!)
"""
from __future__ import annotations

import math
import pathlib
import sys
import time
import bpy
from mathutils import Vector, Euler

ROOT = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from engine.blender.sp_rig import build_sp_character, make_matte_mat, hex_to_linear_rgba

EP = pathlib.Path(__file__).resolve().parent
ASSETS = EP / "bob_assets"
OUT_DIR = EP / "out"
FRAMES_DIR = pathlib.Path("/mnt/large-storage/blender/cache/renders/poc_bridge_yart")
OUT_DIR.mkdir(parents=True, exist_ok=True)
FRAMES_DIR.mkdir(parents=True, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def import_bob_glb(glb_path: pathlib.Path, col_name: str, location=(0, 0, 0)):
    """Import a Bob v1.3.3 GLB into a dedicated parent Empty so world transforms are clean."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(glb_path))
    added = [o for o in bpy.data.objects if o not in before]

    col = bpy.data.collections.new(col_name)
    bpy.context.scene.collection.children.link(col)

    root = bpy.data.objects.new(f"{col_name}_Root", None)
    root.location = location
    col.objects.link(root)

    roots = [o for o in added if o.parent is None]
    for o in added:
        for c in list(o.users_collection):
            c.objects.unlink(o)
        col.objects.link(o)
    for r in roots:
        r.parent = root
    return root, added


def set_bezier(action):
    if not action:
        return
    for fc in action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"


def add_diegetic_label(text_str: str, loc, rot_deg=(0, 0, 0), size=0.048, hex_col="#ffffff", col=None):
    curve = bpy.data.curves.new(name=f"Txt_{text_str}", type="FONT")
    curve.body = text_str
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.size = size
    curve.extrude = 0.003
    obj = bpy.data.objects.new(f"Label_{text_str}", curve)
    obj.location = loc
    obj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    mat = make_matte_mat(f"mat_txt_{text_str}", hex_col, roughness=0.4, emission_hex=hex_col, emission_strength=0.9)
    obj.data.materials.append(mat)
    (col or bpy.context.scene.collection).objects.link(obj)
    return obj


def kf_bone(pb, bname: str, frame: int, loc=None, rot_deg=None, scale=None):
    b = pb[bname]
    b.rotation_mode = "XYZ"
    if loc is not None:
        b.location = loc
        b.keyframe_insert(data_path="location", frame=frame)
    if rot_deg is not None:
        b.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        b.keyframe_insert(data_path="rotation_euler", frame=frame)
    if scale is not None:
        b.scale = scale
        b.keyframe_insert(data_path="scale", frame=frame)


def kf_world_ik(arm_obj, pb, bname: str, frame: int, world_xyz):
    """Set an IK bone's pose location so its head hits an exact world-space (X, Y, Z) point!"""
    bone = arm_obj.data.bones[bname]
    # Desired local pos inside armature space:
    arm_inv = arm_obj.matrix_world.inverted()
    target_arm = arm_inv @ Vector(world_xyz)
    # In Blender pose space, bone head world = armature @ (rest_head + rest_rot @ pose_loc)
    rest_mat = bone.matrix_local.to_3x3()
    delta_arm = target_arm - bone.head_local
    pose_loc = rest_mat.inverted() @ delta_arm
    pb[bname].location = pose_loc
    pb[bname].keyframe_insert(data_path="location", frame=frame)


def build_scene():
    t0 = time.time()
    clear_scene()
    sc = bpy.context.scene
    sc.render.fps = 24
    sc.frame_start = 1
    sc.frame_end = 120

    # ------------------------------------------------------------------
    # 1. WORLD SKY (Deep Space Starfield Glow Outside Viewport)
    # ------------------------------------------------------------------
    world = bpy.data.worlds.new("SpaceWorld")
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    bg = nt.nodes.new("ShaderNodeBackground")
    # Subtle deep-space slate-blue world backdrop so viewport mullions & planet pop cinematically!
    bg.inputs["Color"].default_value = hex_to_linear_rgba("#0d1729")
    bg.inputs["Strength"].default_value = 0.85
    out_w = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(bg.outputs["Background"], out_w.inputs["Surface"])

    # ------------------------------------------------------------------
    # 2. IMPORT BOB v1.3.3 ASSETS (Sets & Interactive Props!)
    # ------------------------------------------------------------------
    bridge_root, _ = import_bob_glb(ASSETS / "bridge_set.glb", "Bob_BridgeSet", (0.0, 0.0, 0.0))

    CONSOLE_POS = Vector((0.0, -0.20, 0.0))
    console_root, _ = import_bob_glb(ASSETS / "console_desk.glb", "Bob_ConsoleDesk", CONSOLE_POS)

    # Movable Giant Red INTERCOM Button seated right inside red_bezel!
    RED_BTN_REST = Vector((-0.12, -0.34, 0.925))
    RED_BTN_PRESSED = Vector((-0.12, -0.34, 0.885))
    red_btn_root, _ = import_bob_glb(ASSETS / "red_button.glb", "Bob_RedButton", RED_BTN_REST)

    # Chronos-style bold diegetic labels angled cleanly toward the camera on the console front!
    lbl_col = bpy.data.collections.new("DiegeticLabels")
    sc.collection.children.link(lbl_col)
    add_diegetic_label("THRUSTERS", (-0.52, -0.49, 0.916), rot_deg=(24, 0, 0), size=0.044, hex_col="#80d8ff", col=lbl_col)
    add_diegetic_label("INTERCOM",  (-0.12, -0.49, 0.916), rot_deg=(24, 0, 0), size=0.050, hex_col="#ff9090", col=lbl_col)

    # Glowing Yart resting on the console tray (+0.36, -0.30, 1.015), ready for IK pickup!
    YART_REST = Vector((0.36, -0.30, 1.015))
    yart_root, yart_objs = import_bob_glb(ASSETS / "yart_prop.glb", "Bob_YartProp", YART_REST)
    yart_root.rotation_euler = (math.radians(-6), math.radians(10), math.radians(-15))

    # Add glowing cyan point light attached directly to the Yart tip (flares during inhale!)
    yart_l_data = bpy.data.lights.new("YartCyanGlow", type="POINT")
    yart_l_data.color = (0.15, 0.92, 1.0)
    yart_l_data.energy = 6.0
    yart_l_data.shadow_soft_size = 0.08
    yart_light = bpy.data.objects.new("YartCyanGlow", yart_l_data)
    yart_light.parent = yart_root
    yart_light.location = (0.0, -0.04, -0.08)
    sc.collection.objects.link(yart_light)

    # Add subtle twinkling stars outside viewport (Y = 14)
    star_col = bpy.data.collections.new("SpaceStars")
    sc.collection.children.link(star_col)
    m_star = make_matte_mat("StarGlow", "#ffffff", roughness=0.2, emission_hex="#e6f2ff", emission_strength=3.0)
    import random
    rng = random.Random(42)
    for si in range(42):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=rng.uniform(0.025, 0.06),
                                              location=(rng.uniform(-7.0, 7.0), rng.uniform(13.0, 16.0), rng.uniform(1.2, 6.2)))
        so = bpy.context.active_object
        so.name = f"Star_{si:02d}"
        so.data.materials.append(m_star)
        for c in list(so.users_collection):
            c.objects.unlink(so)
        star_col.objects.link(so)

    # ------------------------------------------------------------------
    # 3. BUILD REUSABLE ROVER-STYLE 2.5D SOUTH PARK OFFICER RIG
    # ------------------------------------------------------------------
    char = build_sp_character("Officer", {
        "skin": "#ebba94",
        "shirt": "#535f6e",
        "pants": "#38414d",
        "hat": "#454f5c",
    })
    arm_obj = char["armature"]
    arm_obj.location = (0.0, 0.16, 0.0)
    bpy.context.view_layer.update()

    # Create a dedicated grip socket Empty parented to hand_L so Yart snaps cleanly upright inside palm!
    grip_socket = bpy.data.objects.new("YartGripSocket", None)
    grip_socket.parent = arm_obj
    grip_socket.parent_type = "BONE"
    grip_socket.parent_bone = "hand_L"
    grip_socket.location = (0.0, -0.050, 0.015)
    grip_socket.rotation_euler = (math.radians(-42), math.radians(26), math.radians(-18))
    char["collection"].objects.link(grip_socket)

    # Attach COPY_LOCATION + COPY_ROTATION constraints on yart_root -> grip_socket (influence 0 -> 1 on grab!)
    c_loc = yart_root.constraints.new("COPY_LOCATION")
    c_loc.target = grip_socket
    c_loc.influence = 0.0
    c_rot = yart_root.constraints.new("COPY_ROTATION")
    c_rot.target = grip_socket
    c_rot.influence = 0.0

    # ------------------------------------------------------------------
    # 4. STYLIZED ROVER-STYLE 3D SMOKE PUFFS (Billowing on exhale F63..F105!)
    # ------------------------------------------------------------------
    smoke_col = bpy.data.collections.new("SmokePuffs")
    sc.collection.children.link(smoke_col)
    m_smoke = make_matte_mat("MatteSmoke", "#dceaf5", roughness=0.92)
    # Give smoke subtle soft emissive lift so it reads crisp like Rover Explains' stylized smoke!
    m_smoke.node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = hex_to_linear_rgba("#c8e2f5")
    m_smoke.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0.22

    smoke_specs = [
        # (start_frame, end_frame, dx, dy, dz, max_r) — layered stylish puffs drifting up & past cheek so eyes stay clear!
        (63, 95,   0.10, -0.18, 0.24, 0.095),
        (65, 100, -0.14, -0.22, 0.34, 0.115),
        (67, 104,  0.20, -0.24, 0.42, 0.125),
        (69, 108, -0.06, -0.26, 0.50, 0.130),
        (71, 112,  0.24, -0.20, 0.54, 0.110),
        (74, 115, -0.22, -0.24, 0.58, 0.115),
        (77, 118,  0.08, -0.22, 0.64, 0.095),
    ]
    for idx, (sf, ef, dx, dy, dz, mr) in enumerate(smoke_specs):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1.0, location=(0.0, 0.03, 1.30))
        puff = bpy.context.active_object
        puff.name = f"SmokePuff_{idx}"
        for p in puff.data.polygons:
            p.use_smooth = True
        puff.data.materials.append(m_smoke)
        for c in list(puff.users_collection):
            c.objects.unlink(puff)
        smoke_col.objects.link(puff)

        puff.scale = (0.001, 0.001, 0.001)
        puff.keyframe_insert("scale", frame=sf - 1)
        puff.keyframe_insert("location", frame=sf)

        mid_f = sf + int((ef - sf) * 0.35)
        puff.location = (dx * 0.45, 0.03 + dy * 0.55, 1.30 + dz * 0.38)
        puff.scale = (mr, mr * 0.85, mr * 0.92)
        puff.keyframe_insert("location", frame=mid_f)
        puff.keyframe_insert("scale", frame=mid_f)

        puff.location = (dx, 0.03 + dy, 1.30 + dz)
        puff.scale = (0.001, 0.001, 0.001)
        puff.keyframe_insert("location", frame=ef)
        puff.keyframe_insert("scale", frame=ef)
        set_bezier(puff.animation_data.action)

    # ------------------------------------------------------------------
    # 5. CINEMATIC BRIDGE LIGHTING (Real Cast Shadows Across Face & Torso!)
    # ------------------------------------------------------------------
    lights_col = bpy.data.collections.new("BridgeLights")
    sc.collection.children.link(lights_col)

    # Balanced Rover-style warm directional key light -> crisp real 3D diagonal shadow across shoulder & chest!
    key_d = bpy.data.lights.new("KeyLight", type="SPOT")
    key_d.energy = 580.0
    key_d.color = (1.0, 0.94, 0.86)
    key_d.spot_size = math.radians(56)
    key_d.spot_blend = 0.28
    key_d.shadow_soft_size = 0.07
    key_l = bpy.data.objects.new("KeyLight", key_d)
    key_l.location = (2.15, -1.85, 3.65)
    direction = Vector((0.0, 0.10, 1.15)) - key_l.location
    key_l.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    lights_col.objects.link(key_l)

    # Cool blue ambient fill from front-left so shadow side stays clean & legible
    fill_d = bpy.data.lights.new("CoolFill", type="AREA")
    fill_d.energy = 115.0
    fill_d.color = (0.55, 0.75, 1.0)
    fill_d.size = 2.6
    fill_l = bpy.data.objects.new("CoolFill", fill_d)
    fill_l.location = (-2.4, -2.0, 1.9)
    fill_l.rotation_euler = (Vector((0, 0.15, 1.2)) - fill_l.location).to_track_quat("-Z", "Y").to_euler()
    lights_col.objects.link(fill_l)

    # Crisp rim light from panoramic viewport behind character
    rim_d = bpy.data.lights.new("SpaceRim", type="AREA")
    rim_d.energy = 210.0
    rim_d.color = (0.45, 0.78, 1.0)
    rim_d.size = 1.8
    rim_l = bpy.data.objects.new("SpaceRim", rim_d)
    rim_l.location = (-0.9, 2.4, 2.3)
    rim_l.rotation_euler = (Vector((0, 0.16, 1.35)) - rim_l.location).to_track_quat("-Z", "Y").to_euler()
    lights_col.objects.link(rim_l)

    # Console cyan up-bounce light
    cons_d = bpy.data.lights.new("ConsoleCyanBounce", type="AREA")
    cons_d.energy = 26.0
    cons_d.color = (0.20, 0.88, 1.0)
    cons_d.size = 0.75
    cons_l = bpy.data.objects.new("ConsoleCyanBounce", cons_d)
    cons_l.location = (-0.42, -0.18, 1.00)
    cons_l.rotation_euler = (Vector((0, 0.16, 1.40)) - cons_l.location).to_track_quat("-Z", "Y").to_euler()
    lights_col.objects.link(cons_l)

    # Red INTERCOM Alarm light (0W until F98 button smash -> dramatic pulsing crimson wash!)
    alarm_d = bpy.data.lights.new("RedAlarmLight", type="AREA")
    alarm_d.energy = 0.0
    alarm_d.color = (1.0, 0.10, 0.10)
    alarm_d.size = 1.4
    alarm_l = bpy.data.objects.new("RedAlarmLight", alarm_d)
    alarm_l.location = (-1.1, -1.35, 2.45)
    alarm_l.rotation_euler = (Vector((0, 0.16, 1.25)) - alarm_l.location).to_track_quat("-Z", "Y").to_euler()
    lights_col.objects.link(alarm_l)

    # ------------------------------------------------------------------
    # 6. SMOOTH 24 FPS KEYFRAMED CHOREOGRAPHY (F1 .. F120 = 5.0 SECONDS!)
    # ------------------------------------------------------------------
    pb = arm_obj.pose.bones
    mouth_kb = char["mouth"].data.shape_keys.key_blocks
    red_node = char["sclera_mat"].node_tree.nodes["RedMix"]

    def kf_mouth(frame: int, **vals):
        for k in ("o_small", "ah", "ee", "shock", "smile", "frown"):
            mouth_kb[k].value = float(vals.get(k, 0.0))
            mouth_kb[k].keyframe_insert("value", frame=frame)

    def kf_lids(frame: int, top_close: float = 0.02, bot_close: float = 0.02, tilt_l: float = 0.0, tilt_r: float = 0.0):
        # Scale bone local Y (along lid Z-axis) cleanly to slide lids open/closed!
        kf_bone(pb, "lid_top_L", frame, scale=(1.0, max(0.02, top_close), 1.0), rot_deg=(0, 0, tilt_l))
        kf_bone(pb, "lid_top_R", frame, scale=(1.0, max(0.02, top_close), 1.0), rot_deg=(0, 0, tilt_r))
        kf_bone(pb, "lid_bot_L", frame, scale=(1.0, max(0.02, bot_close), 1.0))
        kf_bone(pb, "lid_bot_R", frame, scale=(1.0, max(0.02, bot_close), 1.0))

    def kf_brows(frame: int, lz=0.0, rz=0.0, lrot=0.0, rrot=0.0):
        kf_bone(pb, "brow_L", frame, loc=(0, lz, 0), rot_deg=(0, 0, lrot))
        kf_bone(pb, "brow_R", frame, loc=(0, rz, 0), rot_deg=(0, 0, rrot))

    def kf_pupils(frame: int, gx=0.0, gz=0.0):
        # In head-parented bone space: local X = +X (screen-right), local Y = +Z (up)
        kf_bone(pb, "pupil_ctrl", frame, loc=(gx * 0.032, gz * 0.034, 0))

    # --- BEAT 1 (F1..F30): Curious glance down at glowing Yart -> Smooth 2-Bone IK Left Arm grabs it! ---
    # Rest pose at F1 — both arms hanging cleanly along sides (zero inward crossing!)
    kf_bone(pb, "spine", 1, rot_deg=(0, 0, 0))
    kf_bone(pb, "head",  1, rot_deg=(0, 0, 0))
    kf_world_ik(arm_obj, pb, "hand_ik_L", 1, ( 0.30, -0.01, 0.72))
    kf_world_ik(arm_obj, pb, "hand_ik_R", 1, (-0.30, -0.01, 0.72))
    kf_pupils(1, gx=0.0, gz=0.0)
    kf_lids(1, top_close=0.03, bot_close=0.02)
    kf_brows(1, lz=0.0, rz=0.0, lrot=0, rrot=0)
    kf_mouth(1)

    # F10: Pupils track smoothly down-right toward the glowing Yart + curious asymmetric brow arch!
    kf_pupils(10, gx=0.85, gz=-0.85)
    kf_bone(pb, "head", 12, rot_deg=(-8, 0, -9))
    kf_brows(12, lz=0.018, rz=-0.006, lrot=10, rrot=-5)
    kf_mouth(12, o_small=0.35)

    # F14 -> F27: Torso leans gently forward + Left 2-bone IK hand reaches smoothly across to grab Yart!
    kf_bone(pb, "spine", 14, rot_deg=(0, 0, 0))
    kf_world_ik(arm_obj, pb, "hand_ik_L", 14, (0.36, -0.02, 0.94))
    kf_bone(pb, "spine", 26, rot_deg=(11, 0, -4))
    kf_world_ik(arm_obj, pb, "hand_ik_L", 26, (0.36, -0.30, 1.00))
    kf_world_ik(arm_obj, pb, "hand_ik_L", 29, (0.36, -0.30, 1.00))  # crisp 3-frame contact grip hold!

    # Dynamic Child-Of / Copy-Transforms handoff RIGHT on F27!
    c_loc.influence = 0.0
    c_rot.influence = 0.0
    c_loc.keyframe_insert("influence", frame=26)
    c_rot.keyframe_insert("influence", frame=26)
    c_loc.influence = 1.0
    c_rot.influence = 1.0
    c_loc.keyframe_insert("influence", frame=27)
    c_rot.keyframe_insert("influence", frame=27)

    # --- BEAT 2 (F30..F62): Smoothly lifts Yart to mouth -> Squint + "O" inhale + Cyan LED flare! ---
    kf_bone(pb, "spine", 42, rot_deg=(3, 0, 2))
    kf_bone(pb, "head",  42, rot_deg=(5, 0, 4))
    kf_world_ik(arm_obj, pb, "hand_ik_L", 42, (0.06, -0.13, 1.24))
    kf_world_ik(arm_obj, pb, "hand_ik_L", 58, (0.05, -0.13, 1.25))  # holds steadily at mouth during rip!
    kf_pupils(40, gx=0.15, gz=-0.40)
    kf_lids(38, top_close=0.05, bot_close=0.03)
    kf_lids(46, top_close=0.52, bot_close=0.35)  # focused inhale squint!
    kf_lids(58, top_close=0.58, bot_close=0.38)
    kf_brows(46, lz=-0.008, rz=-0.008, lrot=-8, rrot=8)
    kf_mouth(42, o_small=0.95)
    kf_mouth(58, o_small=1.0)

    # Yart LED cyan bounce light flares intensely during inhale (F42 -> F58 -> F64)!
    yart_l_data.energy = 6.0
    yart_l_data.keyframe_insert("energy", frame=38)
    yart_l_data.energy = 52.0
    yart_l_data.keyframe_insert("energy", frame=48)
    yart_l_data.energy = 58.0
    yart_l_data.keyframe_insert("energy", frame=58)
    yart_l_data.energy = 12.0
    yart_l_data.keyframe_insert("energy", frame=68)

    # --- BEAT 3 (F60..F86): Exhale smoke cloud + Bloodshot Red-Eye Snap + Smooth Lip-Sync Viseme Arc! ---
    # Arm lowers smoothly while torso recoils back slightly on exhale
    kf_bone(pb, "spine", 68, rot_deg=(-6, 0, -2))
    kf_bone(pb, "head",  68, rot_deg=(7, 0, -5))
    kf_world_ik(arm_obj, pb, "hand_ik_L", 70, (0.27, -0.17, 1.04))
    kf_world_ik(arm_obj, pb, "hand_ik_L", 120, (0.27, -0.17, 1.03))
    kf_pupils(66, gx=0.0, gz=0.10)

    # Sclera snaps cleanly to bloodshot crimson red at F64..F68!
    red_node.outputs[0].default_value = 0.0
    red_node.outputs[0].keyframe_insert("default_value", frame=62)
    red_node.outputs[0].default_value = 1.0
    red_node.outputs[0].keyframe_insert("default_value", frame=68)

    # Wide brief surprise on F64 -> then heavy-lidded fried droop on F72!
    kf_lids(64, top_close=0.06, bot_close=0.04)
    kf_lids(72, top_close=0.56, bot_close=0.22)
    kf_brows(64, lz=0.022, rz=0.022, lrot=6, rrot=-6)
    kf_brows(72, lz=0.010, rz=0.010, lrot=-6, rrot=6)

    # Smooth 24fps shape-key lip-sync showcase ("Whoa... okay.")
    kf_mouth(64, o_small=0.95)
    kf_mouth(70, ah=0.85, o_small=0.15)
    kf_mouth(76, ee=0.65, smile=0.35)
    kf_mouth(82, smile=0.55)

    # --- BEAT 4 (F84..F120): Pupils drift to giant RED INTERCOM button -> Right 2-Bone IK hand SMASHES it! ---
    kf_pupils(84, gx=0.0, gz=0.05)
    kf_pupils(90, gx=-0.45, gz=-0.90)  # eyes smoothly drift down-left to red INTERCOM button!
    kf_bone(pb, "head", 92, rot_deg=(-10, 0, 6))
    kf_bone(pb, "spine", 86, rot_deg=(-3, 0, 0))
    kf_world_ik(arm_obj, pb, "hand_ik_R", 86, (-0.28, -0.02, 0.94))

    # Anticipation lift -> decisive downward smash onto RED_BTN (-0.12, -0.34, 0.98 -> 0.935)!
    kf_world_ik(arm_obj, pb, "hand_ik_R", 92, (-0.14, -0.26, 1.12))
    kf_bone(pb, "spine", 98, rot_deg=(12, 0, 5))
    kf_world_ik(arm_obj, pb, "hand_ik_R", 98, (-0.12, -0.34, 0.96))
    kf_world_ik(arm_obj, pb, "hand_ik_R", 104, (-0.12, -0.34, 0.955))
    kf_world_ik(arm_obj, pb, "hand_ik_R", 114, (-0.24, -0.18, 1.00))

    # Physical 3D Bob Red Button depresses right on F97..F99 and stays latched!
    red_btn_root.location = RED_BTN_REST
    red_btn_root.keyframe_insert("location", frame=96)
    red_btn_root.location = RED_BTN_PRESSED
    red_btn_root.keyframe_insert("location", frame=99)
    red_btn_root.location = RED_BTN_PRESSED
    red_btn_root.keyframe_insert("location", frame=120)
    set_bezier(red_btn_root.animation_data.action)

    # Red Bridge Alarm Lights kick on at F98 and pulse dramatically across face & bridge!
    alarm_d.energy = 0.0
    alarm_d.keyframe_insert("energy", frame=97)
    alarm_d.energy = 380.0
    alarm_d.keyframe_insert("energy", frame=100)
    alarm_d.energy = 90.0
    alarm_d.keyframe_insert("energy", frame=109)
    alarm_d.energy = 360.0
    alarm_d.keyframe_insert("energy", frame=118)
    set_bezier(alarm_d.animation_data.action)

    # Final deadpan camera stare + slow fried blink (F104..F120)!
    kf_bone(pb, "spine", 108, rot_deg=(0, 0, 0))
    kf_bone(pb, "head",  108, rot_deg=(2, 0, 0))
    kf_pupils(106, gx=0.0, gz=0.0)
    kf_mouth(104, smile=0.1)
    kf_mouth(108)  # crisp Rover deadpan flat line!
    # Slow deliberate blink at F110..F115
    kf_lids(108, top_close=0.55, bot_close=0.22)
    kf_lids(112, top_close=0.98, bot_close=0.32)
    kf_lids(116, top_close=0.55, bot_close=0.22)
    kf_lids(120, top_close=0.55, bot_close=0.22)

    # Apply smooth clamped Bezier curves to all character rig & mouth f-curves!
    set_bezier(arm_obj.animation_data.action)
    set_bezier(char["mouth"].data.shape_keys.animation_data.action)
    set_bezier(yart_l_data.animation_data.action)

    # ------------------------------------------------------------------
    # 7. CAMERA (9:16 Vertical Framing + Smooth Chronos Crash-Zoom + Subtle Handheld!)
    # ------------------------------------------------------------------
    cam_data = bpy.data.cameras.new("MainCam")
    cam_data.lens = 44.0
    cam_data.dof.use_dof = True
    cam_data.dof.focus_distance = 2.65
    cam_data.dof.aperture_fstop = 4.0
    cam_obj = bpy.data.objects.new("MainCam", cam_data)
    sc.collection.objects.link(cam_obj)
    sc.camera = cam_obj

    # Dedicated LookAt empty so camera framing stays rock-solid centered!
    cam_tgt = bpy.data.objects.new("CamTarget", None)
    sc.collection.objects.link(cam_tgt)
    tr = cam_obj.constraints.new("TRACK_TO")
    tr.target = cam_tgt
    tr.track_axis = "TRACK_NEGATIVE_Z"
    tr.up_axis = "UP_Y"

    cam_keys = [
        # (frame, cam_pos, tgt_pos)
        (1,   ( 0.08, -2.55, 1.38), (0.02, -0.05, 1.18)),
        (26,  ( 0.16, -2.35, 1.36), (0.06, -0.08, 1.14)),  # drifts slightly toward Yart pickup
        (52,  ( 0.04, -2.18, 1.44), (0.02,  0.04, 1.34)),  # lifts gently for inhale close-up
        (63,  ( 0.02, -2.15, 1.44), (0.02,  0.04, 1.35)),
        (72,  ( 0.00, -1.82, 1.45), (0.00,  0.08, 1.36)),  # crisp Chronos ease-out crash zoom on red eyes!
        (86,  (-0.04, -2.10, 1.40), (-0.02, -0.04, 1.20)), # pulls slightly back to reveal red button!
        (100, (-0.10, -2.18, 1.34), (-0.04, -0.10, 1.14)), # frames button smash + red alarm face!
        (120, (-0.04, -1.96, 1.42), ( 0.00,  0.04, 1.28)), # settles on deadpan alarm reaction
    ]
    for f, cpos, tpos in cam_keys:
        cam_obj.location = cpos
        cam_obj.keyframe_insert("location", frame=f)
        cam_tgt.location = tpos
        cam_tgt.keyframe_insert("location", frame=f)
    set_bezier(cam_obj.animation_data.action)
    set_bezier(cam_tgt.animation_data.action)

    # ------------------------------------------------------------------
    # 8. EEVEE NEXT GPU RENDER SETTINGS (1080x1920 @ 24fps, Crisp Shadows & Bloom/AgX!)
    # ------------------------------------------------------------------
    sc.render.engine = "BLENDER_EEVEE_NEXT"
    sc.eevee.taa_render_samples = 24
    sc.eevee.use_shadows = True
    sc.eevee.shadow_resolution_scale = 1.0
    if hasattr(sc.eevee, "use_raytracing"):
        sc.eevee.use_raytracing = True
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    sc.view_settings.exposure = -0.05

    sc.render.resolution_x = 1080
    sc.render.resolution_y = 1920
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sc.render.filepath = str(FRAMES_DIR / "frame_")

    # Save live editable .blend file FIRST so you can open it & press Spacebar anytime!
    blend_path = EP / "poc_bridge_yart.blend"
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_path))
    print(f"SAVED_BLEND: {blend_path} ({time.time() - t0:.2f}s)")

    cli_args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if "--keyframes" in cli_args:
        sc.render.resolution_x = 540
        sc.render.resolution_y = 960
        sc.eevee.taa_render_samples = 16
        t1 = time.time()
        for kf in [1, 27, 52, 72, 99, 116]:
            sc.frame_set(kf)
            sc.render.filepath = str(FRAMES_DIR / f"kf_{kf:03d}.png")
            bpy.ops.render.render(write_still=True)
        print(f"KEYFRAMES_DONE in {time.time() - t1:.2f}s")
    elif "--full" in cli_args:
        t1 = time.time()
        bpy.ops.render.render(animation=True)
        dt = time.time() - t1
        print(f"RENDERED_120_HD_FRAMES in {dt:.2f}s ({dt/120:.3f}s/frame, {120/max(0.01, dt):.1f} fps!)")
    else:
        print("BLEND_ONLY_MODE: Pass -- --keyframes or -- --full to render.")


if __name__ == "__main__":
    build_scene()
