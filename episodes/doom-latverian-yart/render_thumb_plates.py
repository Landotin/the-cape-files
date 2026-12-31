"""
Render native 9:16 (1080x1920) and 16:9 (1920x1080) high-CTR thumbnail plates
directly from doom_latverian_yart.blend using the real lineless Rover puppets
and Bob matte Castle Doom Balcony set (32 spp EEVEE Next).
Never overwrites doom_latverian_yart.blend.
"""
import math
import pathlib
import bpy
from mathutils import Vector

EP_DIR = pathlib.Path("/home/jed/Large Storage/The Cape Files/episodes/doom-latverian-yart")
OUT_QA = EP_DIR / "qa"
OUT_QA.mkdir(parents=True, exist_ok=True)
SX = 48.0  # Castle Doom Stone Balcony


def solve_2d_arm(sh_x, sh_z, tx, tz, L1, L2, side):
    sx = 1.0 if side == "L" else -1.0
    dx, dz = tx - sh_x, tz - sh_z
    dist = math.hypot(dx, dz)
    min_r = max(abs(L1 - L2) + 0.085, 0.135)
    max_r = (L1 + L2) - 0.008
    if dist > max_r:
        dx, dz, dist = dx * (max_r / dist), dz * (max_r / dist), max_r
    elif dist < min_r:
        dx, dz, dist = dx * (min_r / dist), dz * (min_r / dist), min_r
    a = (L1 * L1 - L2 * L2 + dist * dist) / (2.0 * dist)
    h = math.sqrt(max(0.0, L1 * L1 - a * a))
    mx, mz = sh_x + a * (dx / dist), sh_z + a * (dz / dist)
    px, pz = -dz / dist, dx / dist
    c1 = (mx + h * px, mz + h * pz)
    c2 = (mx - h * px, mz - h * pz)
    s1 = sx * 4.2 * (c1[0] - sh_x) - 0.7 * (c1[1] - sh_z)
    s2 = sx * 4.2 * (c2[0] - sh_x) - 0.7 * (c2[1] - sh_z)
    el = c1 if s1 >= s2 else c2
    rest_ua = math.atan2(1.061 - 1.105, sx * (0.351 - 0.198))
    rest_fa = math.atan2(-0.043 if side == "L" else -0.036, sx * (0.148 if side == "L" else 0.123))
    cur_ua = math.atan2(el[1] - sh_z, el[0] - sh_x)
    cur_fa = math.atan2(tz - el[1], tx - el[0])
    def wrap(r):
        while r > math.pi: r -= 2 * math.pi
        while r < -math.pi: r += 2 * math.pi
        return r
    return wrap(cur_ua - rest_ua), wrap((cur_fa - rest_fa) - (cur_ua - rest_ua))


def clear_anim(obj):
    if obj and obj.animation_data:
        obj.animation_data_clear()
    if obj and obj.data and hasattr(obj.data, "animation_data") and obj.data.animation_data:
        obj.data.animation_data_clear()


def set_card_opacity(obj_name, val, hide=False):
    obj = bpy.data.objects.get(obj_name)
    if not obj:
        return None
    clear_anim(obj)
    obj.hide_render = hide
    obj.hide_viewport = hide
    if obj.data and obj.data.materials:
        mat = obj.data.materials[0]
        if mat and mat.use_nodes:
            if mat.node_tree.animation_data:
                mat.node_tree.animation_data_clear()
            nd = mat.node_tree.nodes.get("Opacity")
            if nd:
                nd.outputs[0].default_value = val
    return obj


def pose_armature(arm_name, loc, *, scale=1.0, head_deg=0.0, chest_deg=0.0,
                  hand_l=(0.28, 0.88), hand_r=(-0.28, 0.88), hl_rot=0.0, hr_rot=0.0,
                  gaze=(0.0, 0.0), squint=0.0, brow="neutral", bloodshot=0.0,
                  grille_active=0.0, mouth_open=0.0, mouth_scale_z=1.0, mask_lift=0.0):
    arm = bpy.data.objects.get(arm_name)
    if not arm:
        raise RuntimeError(f"Missing armature {arm_name}")
    clear_anim(arm)
    arm.hide_render = False
    arm.location = Vector(loc)
    arm.rotation_euler = (0.0, 0.0, 0.0)
    arm.scale = (scale, scale, scale)
    pb = arm.pose.bones
    pb["hips"].location = (0.0, 0.0, 0.0)
    pb["chest"].rotation_euler = (0.0, 0.0, math.radians(chest_deg))
    pb["head"].rotation_euler = (0.0, 0.0, math.radians(head_deg))
    if "mask_plate" in pb:
        pb["mask_plate"].location = (0.0, mask_lift, 0.0)

    for side, sx, tgt, hrot, L1, L2 in [
        ("L",  1.0, hand_l, hl_rot, 0.159, 0.154),
        ("R", -1.0, hand_r, hr_rot, 0.159, 0.128),
    ]:
        if f"shoulder_{side}" in pb:
            pb[f"shoulder_{side}"].rotation_euler = (0.0, 0.0, 0.0)
        ua, fa = solve_2d_arm(sx * 0.198, 1.105, tgt[0], tgt[1], L1, L2, side)
        pb[f"upper_arm_{side}"].rotation_euler = (0.0, 0.0, ua)
        pb[f"forearm_{side}"].rotation_euler = (0.0, 0.0, fa)
        pb[f"hand_{side}"].rotation_euler = (0.0, 0.0, math.radians(hrot))

    pb["pupil_ctrl"].location = (gaze[0], gaze[1], 0.0)
    top_c = max(0.0, min(1.0, squint * 0.85))
    bot_c = max(0.0, min(1.0, squint * 0.35))
    for side in ("L", "R"):
        pb[f"lid_top_{side}"].location = (0.0, 0.0, 0.0)
        pb[f"lid_bot_{side}"].location = (0.0, 0.0, 0.0)
        pb[f"lid_top_{side}"].scale = (1.0, max(0.01, top_c), 1.0)
        pb[f"lid_bot_{side}"].scale = (1.0, max(0.01, bot_c), 1.0)

    brow_map = {
        "neutral": (0.0, 0.0, 0.0),
        "shock":   (-15.0, 15.0, 0.022),
        "smug":    (-4.0, 7.0, 0.004),
        "bored":   (2.0, -2.0, -0.010),
    }
    bl_d, br_d, bz = brow_map.get(brow, (0.0, 0.0, 0.0))
    pb["brow_L"].rotation_euler = (0.0, 0.0, math.radians(bl_d))
    pb["brow_R"].rotation_euler = (0.0, 0.0, math.radians(br_d))
    pb["brow_L"].location = (0.0, bz, 0.0)
    pb["brow_R"].location = (0.0, bz, 0.0)

    prefix = arm_name.replace("_Rig", "")
    for obj in bpy.data.objects:
        if not obj.name.startswith(prefix):
            continue
        clear_anim(obj)
        if "_lid_top_" in obj.name:
            obj.hide_render = (top_c <= 0.04)
        elif "_eye_" in obj.name or "_pupil_" in obj.name or "_glint_" in obj.name or "_iris_" in obj.name:
            obj.hide_render = False
        elif "_sock_" in obj.name:
            obj.hide_render = (mask_lift > 0.04)
        elif obj.name.endswith("_mouth"):
            obj.scale = (0.95, 1.0, mouth_scale_z)
            if obj.data and obj.data.shape_keys:
                if obj.data.shape_keys.animation_data:
                    obj.data.shape_keys.animation_data_clear()
                kb = obj.data.shape_keys.key_blocks
                if "ah" in kb:
                    kb["ah"].value = mouth_open
                if "frown" in kb:
                    kb["frown"].value = 0.0
        elif "_teeth" in obj.name:
            obj.hide_render = True  # Clean dark shocked 'O' gasp without tiny tooth bar
        if obj.data and hasattr(obj.data, "materials"):
            for mat in obj.data.materials:
                if not mat or not mat.use_nodes:
                    continue
                if mat.node_tree.animation_data:
                    mat.node_tree.animation_data_clear()
                for nname in ("RedMix", "Bloodshot"):
                    nd = mat.node_tree.nodes.get(nname)
                    if nd:
                        nd.outputs[0].default_value = bloodshot
                if "Grille" in mat.name or "grille" in mat.name:
                    nd = mat.node_tree.nodes.get("Active")
                    if nd:
                        nd.outputs[0].default_value = grille_active
                for nname in ("OpenMix", "Open"):
                    nd = mat.node_tree.nodes.get(nname)
                    if nd:
                        nd.outputs[0].default_value = mouth_open


def aim_cam(cam_o, cam_d, loc, target, lens):
    clear_anim(cam_o)
    if cam_d.animation_data:
        cam_d.animation_data_clear()
    cam_o.location = Vector(loc)
    rot_q = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y")
    cam_o.rotation_euler = rot_q.to_euler()
    cam_d.lens = lens


def setup_base_balcony(sc):
    sc.frame_set(2220)
    sc.eevee.taa_render_samples = 32
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.exposure = -0.02

    for i in range(1, 7):
        a = bpy.data.objects.get(f"Doombot0{i}_Rig")
        if a:
            clear_anim(a)
            a.location = (0.0, 30.0, -10.0)
            a.hide_render = True

    # Hide distracting extreme-left turret window in 16:9 widescreen framing
    for obj in bpy.data.objects:
        if any(k in obj.name.lower() for k in ("turret", "spire")):
            obj.hide_render = True

    set_card_opacity("BalcSkyTwilight", 0.0, hide=True)
    sky_bw = set_card_opacity("BalcSkyBattleworld", 1.0, hide=False)
    if sky_bw:
        sky_bw.location = (SX, 4.35, 2.2)
    set_card_opacity("BattleworldGlobe", 0.0, hide=True)
    set_card_opacity("BattleworldTitle", 0.0, hide=True)

    balc_pt = bpy.data.objects.get("BalcSkyPt")
    if balc_pt and balc_pt.data:
        clear_anim(balc_pt)
        balc_pt.location = (SX + 0.10, -1.10, 2.05)
        balc_pt.data.energy = 36.0
        balc_pt.data.color = (1.0, 0.76, 0.68)

    # Crisp upright glowing Latverian Yart in Doom's left hand (100% readable at mobile scale!)
    hy = bpy.data.objects.get("DoomHeldYart")
    if hy:
        clear_anim(hy)
        hy.hide_render = False
        for c in hy.children_recursive:
            clear_anim(c)
            c.hide_render = False
        hy.location = (0.048, -0.026, 0.028)
        hy.rotation_euler = (0.0, math.radians(-14), 0.0)
        hy.scale = (1.88, 1.88, 1.88)


def place_incursion_fx(e616_loc, e1610_loc, earth_scale, ring_loc, ring_scale, shard_center, shard_spread):
    e616 = set_card_opacity("IncursionEarth616", 1.0, hide=False)
    e1610 = set_card_opacity("IncursionEarth1610", 1.0, hide=False)
    ring = set_card_opacity("IncursionShockwave", 0.94, hide=False)
    if e616:
        e616.location = e616_loc
        e616.scale = (earth_scale, earth_scale, earth_scale)
    if e1610:
        e1610.location = e1610_loc
        e1610.scale = (earth_scale, earth_scale, earth_scale)
    if ring:
        ring.location = ring_loc
        ring.scale = (ring_scale, ring_scale, ring_scale)
    for si in range(12):
        sh = bpy.data.objects.get(f"Shard_{si}")
        if not sh:
            continue
        clear_anim(sh)
        ang = (si / 12.0) * math.pi * 2.0 + 0.32
        rad = shard_spread * (0.68 + 0.32 * (si % 3))
        sh.hide_render = (si % 3 == 2)  # Keep 8 crisp shards so planets stay super readable
        sh.location = (
            shard_center[0] + math.cos(ang) * rad,
            shard_center[1] - 0.14,
            shard_center[2] + math.sin(ang) * rad * 0.80,
        )
        sh.scale = (0.95, 0.95, 0.95)


def render_9x16(sc, cam_o, cam_d):
    sc.render.resolution_x = 1080
    sc.render.resolution_y = 1920

    # Doom foreground-right (hero), Reed midground-left (shocked reaction), lower 2/3 of frame!
    pose_armature(
        "DoctorDoom_Rig", (SX + 0.25, 0.05, 0.0), scale=1.06,
        head_deg=4.0, chest_deg=-2.0,
        hand_l=(0.14, 1.19), hand_r=(-0.27, 0.87), hl_rot=-16.0,
        gaze=(0.0, 0.0), squint=0.38, brow="smug", bloodshot=1.0,
        grille_active=0.75,
    )
    pose_armature(
        "Reed_Rig", (SX - 0.36, 0.28, 0.0), scale=0.98,
        head_deg=-5.0, chest_deg=3.0,
        hand_l=(0.24, 0.88), hand_r=(-0.34, 1.24), hl_rot=0.0, hr_rot=-20.0,
        gaze=(0.025, 0.004), squint=0.0, brow="shock", bloodshot=0.0,
        mouth_open=1.0, mouth_scale_z=1.55,
    )

    # TWO clearly visible colliding Earths + compact blazing shockwave ring cleanly in mid-sky (top 26% dark sky open!)
    place_incursion_fx(
        e616_loc=(SX - 0.62, 2.40, 2.02),
        e1610_loc=(SX + 0.56, 2.34, 2.12),
        earth_scale=0.84,
        ring_loc=(SX - 0.04, 2.18, 2.06),
        ring_scale=0.40,
        shard_center=(SX - 0.04, 2.10, 2.06),
        shard_spread=0.52,
    )

    # Clean emerald vapor puffs billowing from Doom's iron mask (zero overlap with pen grip or Reed!)
    va = set_card_opacity("VaporA", 0.92, hide=False)
    vb = set_card_opacity("VaporB", 0.88, hide=False)
    set_card_opacity("VaporC", 0.0, hide=True)
    if va:
        va.location = (SX + 0.62, -0.02, 1.50)
        va.scale = (0.86, 0.86, 0.86)
    if vb:
        vb.location = (SX - 0.01, 0.01, 1.46)
        vb.scale = (-0.54, 0.54, 0.54)

    aim_cam(cam_o, cam_d, (SX - 0.02, -2.76, 1.46), (SX - 0.02, 0.16, 1.62), lens=40.0)
    sc.render.filepath = str(OUT_QA / "thumb_raw_9x16.png")
    bpy.ops.render.render(write_still=True)


def render_16x9(sc, cam_o, cam_d):
    sc.render.resolution_x = 1920
    sc.render.resolution_y = 1080

    # Widescreen composition: Shocked Reed bottom-left, Hero bloodshot Doom right-center,
    # Two colliding Earths exploding cleanly in right/center-mid sky, wide-open dark crimson top-left for "doomsday?" + curved arrow!
    pose_armature(
        "DoctorDoom_Rig", (SX + 0.44, 0.02, 0.0), scale=1.08,
        head_deg=4.0, chest_deg=-2.0,
        hand_l=(0.20, 1.15), hand_r=(-0.27, 0.87), hl_rot=-12.0,
        gaze=(0.0, 0.0), squint=0.38, brow="smug", bloodshot=1.0,
        grille_active=0.75,
    )
    pose_armature(
        "Reed_Rig", (SX - 0.46, 0.24, 0.0), scale=0.98,
        head_deg=-5.0, chest_deg=3.0,
        hand_l=(0.26, 0.88), hand_r=(-0.34, 1.24), hl_rot=0.0, hr_rot=-20.0,
        gaze=(0.025, 0.004), squint=0.0, brow="shock", bloodshot=0.0,
        mouth_open=1.0, mouth_scale_z=1.55,
    )

    place_incursion_fx(
        e616_loc=(SX - 0.44, 2.40, 1.88),
        e1610_loc=(SX + 0.62, 2.34, 1.96),
        earth_scale=0.80,
        ring_loc=(SX + 0.08, 2.18, 1.92),
        ring_scale=0.38,
        shard_center=(SX + 0.08, 2.10, 1.92),
        shard_spread=0.48,
    )

    va = set_card_opacity("VaporA", 0.92, hide=False)
    vb = set_card_opacity("VaporB", 0.88, hide=False)
    set_card_opacity("VaporC", 0.0, hide=True)
    if va:
        va.location = (SX + 0.88, -0.02, 1.50)
        va.scale = (0.90, 0.90, 0.90)
    if vb:
        vb.location = (SX + 0.16, 0.01, 1.48)
        vb.scale = (-0.56, 0.56, 0.56)

    aim_cam(cam_o, cam_d, (SX + 0.02, -2.92, 1.44), (SX + 0.02, 0.16, 1.50), lens=37.0)
    sc.render.filepath = str(OUT_QA / "thumb_raw_16x9.png")
    bpy.ops.render.render(write_still=True)


def main():
    sc = bpy.context.scene
    cam_o = sc.camera
    cam_d = cam_o.data
    setup_base_balcony(sc)
    render_9x16(sc, cam_o, cam_d)
    render_16x9(sc, cam_o, cam_d)
    print("THUMB_RAW_PLATES_V2_DONE")


if __name__ == "__main__":
    main()
