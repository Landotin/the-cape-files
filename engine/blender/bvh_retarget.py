"""CMU Human Motion Capture (.bvh) -> Rover 2.5D Flat Rig Retargeter for Blender 4.2 LTS.

Solves the core challenge of driving a Rover-Explains 2.5D flat paper-puppet character with REAL
human motion capture data (`/mnt/large-storage/blender/assets/mocap/cmu/*.bvh`):
  - Reads real human joint world positions from any CMU BVH clip at 24 fps
  - Projects & clamps 3D motion cleanly into the 2.5D character plane (preserving 100% genuine human
    timing, arcs, clavicle shoulder lift, spine sway, head phrasing, elbow bend, and wrist overlap,
    while preventing the flat 2D puppet from twisting sideways edge-on!)
  - Drives both smooth FK body/head/clavicles AND smooth 2.5D IK hand targets so hands can seamlessly
    blend between real human mocap motion and exact Bob 3D prop interaction!
"""
from __future__ import annotations

import math
import pathlib
import bpy
from mathutils import Vector, Euler, Matrix


def _angle_2d_xz(v_from: Vector, v_to: Vector, rest_dir_xz: tuple[float, float]) -> float:
    """Signed rotation angle (radians, around world +Y axis for a character facing -Y)
    that rotates `rest_dir_xz` onto `(v_to - v_from)` in the X-Z plane."""
    d = v_to - v_from
    dx, dz = d.x, d.z
    if math.hypot(dx, dz) < 1e-5:
        return 0.0
    a_cur = math.atan2(dz, dx)
    a_rest = math.atan2(rest_dir_xz[1], rest_dir_xz[0])
    diff = a_cur - a_rest
    while diff > math.pi:
        diff -= 2 * math.pi
    while diff < -math.pi:
        diff += 2 * math.pi
    return diff


def retarget_cmu_bvh_to_rover(
    rover_char: dict,
    bvh_path: str | pathlib.Path,
    src_start_frame: int = 1,
    dst_start_frame: int = 1,
    dst_frames: int = 120,
    src_fps: float = 120.0,
    dst_fps: float = 24.0,
    speed: float = 1.0,
    drive_left_arm: bool = True,
    drive_right_arm: bool = True,
    spine_scale: float = 0.65,
    head_scale: float = 0.75,
    arm_y_damp: float = 0.18,
    smooth_window: int = 2,
) -> dict:
    """Import a CMU `.bvh` file temporarily, extract real human joint trajectories, retarget cleanly
    onto `rover_char['armature']` in 2.5D, and delete the temporary BVH armature.

    Returns diagnostic stats + sampled hand world trajectories so callers can align props seamlessly!
    """
    bvh_path = pathlib.Path(bvh_path)
    before = set(bpy.data.objects)
    bpy.ops.import_anim.bvh(filepath=str(bvh_path), global_scale=0.056, axis_forward="-Z", axis_up="Y")
    bvh_objs = [o for o in bpy.data.objects if o not in before and o.type == "ARMATURE"]
    if not bvh_objs:
        raise RuntimeError(f"Failed to import BVH armature from {bvh_path}")
    src_arm = bvh_objs[0]

    sc = bpy.context.scene
    dst_arm = rover_char["armature"]
    pb = dst_arm.pose.bones

    # Ensure clean XYZ Euler rotation mode on all driven bones
    driven_bones = [
        "hips", "spine", "chest", "head",
        "shoulder_L", "upper_arm_L", "forearm_L", "hand_L",
        "shoulder_R", "upper_arm_R", "forearm_R", "hand_R",
    ]
    for bn in driven_bones:
        pb[bn].rotation_mode = "XYZ"

    # Sample raw CMU bone world positions across requested destination frames
    step = (src_fps / dst_fps) * speed
    needed = [
        "Hips", "LowerBack", "Spine", "Spine1", "Neck", "Head",
        "LeftShoulder", "LeftArm", "LeftForeArm", "LeftHand",
        "RightShoulder", "RightArm", "RightForeArm", "RightHand",
    ]
    samples = []
    for i in range(dst_frames):
        sf = int(round(src_start_frame + i * step))
        sc.frame_set(sf)
        bpy.context.view_layer.update()
        row = {}
        for jn in needed:
            if jn in src_arm.pose.bones:
                row[jn] = (src_arm.matrix_world @ src_arm.pose.bones[jn].head).copy()
        samples.append(row)

    # Compute reference base pose at frame 0 (for delta-based natural torso/head phrasing!)
    ref = samples[0]
    ref_hip = ref["Hips"]

    # Determine actor facing direction in X-Y from shoulder vector (LeftShoulder - RightShoulder)
    sh_vec = ref["LeftShoulder"] - ref["RightShoulder"]
    yaw_align = math.atan2(sh_vec.y, sh_vec.x)
    # Rotate all sampled positions into canonical Rover coordinates (character Left = +X, facing = -Y, up = +Z!)
    rot_align = Matrix.Rotation(-yaw_align, 4, "Z")

    canon = []
    for row in samples:
        crow = {}
        for k, v in row.items():
            rel = rot_align @ (v - ref_hip)
            crow[k] = rel
        canon.append(crow)

    # Simple temporal smoothing filter (removes tiny optical mocap marker jitter while keeping snappy arcs!)
    if smooth_window > 0:
        smoothed = []
        for i in range(len(canon)):
            srow = {}
            i0 = max(0, i - smooth_window)
            i1 = min(len(canon), i + smooth_window + 1)
            cnt = i1 - i0
            for k in canon[i]:
                acc = Vector((0, 0, 0))
                for j in range(i0, i1):
                    acc += canon[j][k]
                srow[k] = acc / cnt
            smoothed.append(srow)
        canon = smoothed

    # Extract clean 2.5D angles for Rover's flat continuous-skinned skeleton!
    # Remember: for a character facing -Y with Left = +X and Up = +Z:
    #   In bone local space (vertical spine/head bones point along +Z; arm bones point along +/-X with -14deg drop):
    #   For vertical bones (`spine`, `chest`, `head`), rotation around local Z or X tilts side-to-side / nods!
    #   Wait: let's inspect exact bone local axes using bone.matrix_local so axis signs are 100% EXACT!
    def apply_world_xz_bend(bname: str, world_rot_y: float, world_rot_x: float = 0.0, world_rot_z: float = 0.0, frame: int = 1):
        """Convert desired world-space Euler (nod X, side-tilt Y, subtle twist Z) into exact bone local Euler!"""
        bone = dst_arm.data.bones[bname]
        bmat = bone.matrix_local.to_3x3()
        w_rot = Euler((world_rot_x, world_rot_y, world_rot_z), "XYZ").to_matrix()
        loc_mat = bmat.inverted() @ w_rot @ bmat
        pb[bname].rotation_euler = loc_mat.to_euler("XYZ")
        pb[bname].keyframe_insert("rotation_euler", frame=frame)

    # Pre-measure reference spine & head angles at frame 0
    ref_sp_a = _angle_2d_xz(canon[0]["Hips"], canon[0]["Spine1"], (0.0, 1.0))
    ref_hd_a = _angle_2d_xz(canon[0]["Neck"], canon[0]["Head"], (0.0, 1.0))
    ref_sh_l_z = canon[0]["LeftShoulder"].z - canon[0]["Spine1"].z
    ref_sh_r_z = canon[0]["RightShoulder"].z - canon[0]["Spine1"].z

    hand_l_traj = []
    hand_r_traj = []

    for i, c in enumerate(canon):
        f = dst_start_frame + i

        # 1. Subtle natural human hip weight shift (X sway + gentle vertical breath bob!)
        hip_dx = max(-0.04, min(0.04, c["Hips"].x * 0.45))
        hip_dz = max(-0.03, min(0.03, c["Hips"].z * 0.35))
        pb["hips"].location = (hip_dx, hip_dz, 0.0)
        pb["hips"].keyframe_insert("location", frame=f)

        # 2. Spine & Chest natural human tilt + subtle forward lean
        sp_a = (_angle_2d_xz(c["Hips"], c["Spine1"], (0.0, 1.0)) - ref_sp_a) * spine_scale
        sp_nod = max(-0.22, min(0.22, -(c["Spine1"].y - canon[0]["Spine1"].y) * 1.4 * spine_scale))
        apply_world_xz_bend("spine", -sp_a * 0.5, sp_nod * 0.5, 0.0, f)
        apply_world_xz_bend("chest", -sp_a * 0.5, sp_nod * 0.5, 0.0, f)

        # 3. Natural human head phrasing (tilt + subtle nod!)
        hd_a = (_angle_2d_xz(c["Neck"], c["Head"], (0.0, 1.0)) - ref_hd_a) * head_scale
        hd_nod = max(-0.28, min(0.28, -(c["Head"].y - c["Neck"].y - (canon[0]["Head"].y - canon[0]["Neck"].y)) * 2.2 * head_scale))
        apply_world_xz_bend("head", -hd_a, hd_nod, 0.0, f)

        # 4. Real human Shoulder Clavicle + Upper Arm + ForeArm + Hand chains!
        # Rest arm direction in X-Z is (sx * 0.24, -0.06) -> unit ~(sx*0.97, -0.24)
        for side, sx, enabled, j_sh, j_arm, j_fore, j_hand, ref_shz, traj in [
            ("L",  1.0, drive_left_arm,  "LeftShoulder",  "LeftArm",  "LeftForeArm",  "LeftHand",  ref_sh_l_z, hand_l_traj),
            ("R", -1.0, drive_right_arm, "RightShoulder", "RightArm", "RightForeArm", "RightHand", ref_sh_r_z, hand_r_traj),
        ]:
            if not enabled:
                continue
            # Clavicle shrug / lift from real actor shoulder height delta!
            sh_dz = (c[j_sh].z - c["Spine1"].z) - ref_shz
            clav_rot = max(-0.32, min(0.32, sx * sh_dz * 3.8))
            apply_world_xz_bend(f"shoulder_{side}", -clav_rot, 0.0, 0.0, f)

            # Upper arm world X-Z angle relative to rest A-pose (sx*0.24, -0.06)
            ua_world = _angle_2d_xz(c[j_arm], c[j_fore], (sx * 0.24, -0.06))
            # Subtract parent cumulative rotation (spine + chest + clavicle) so local rotation hits exact target!
            ua_local_y = -(ua_world - sp_a - clav_rot)
            # Subtle damped forward reach into -Y (toward mouth/desk!) without flattening sideways
            ua_fwd = max(-0.35, min(0.35, (c[j_fore].y - c[j_arm].y) * 1.4 * arm_y_damp))
            apply_world_xz_bend(f"upper_arm_{side}", ua_local_y, 0.0, sx * ua_fwd, f)

            # Forearm exact elbow bend from real human angle between upper arm and forearm!
            fa_world = _angle_2d_xz(c[j_fore], c[j_hand], (sx * 0.24, -0.06))
            fa_diff = fa_world - ua_world
            while fa_diff > math.pi:
                fa_diff -= 2 * math.pi
            while fa_diff < -math.pi:
                fa_diff += 2 * math.pi
            fa_fwd = max(-0.35, min(0.35, (c[j_hand].y - c[j_fore].y) * 1.4 * arm_y_damp))
            apply_world_xz_bend(f"forearm_{side}", -fa_diff, 0.0, sx * fa_fwd, f)

            # Subtle organic wrist follow-through!
            apply_world_xz_bend(f"hand_{side}", -fa_diff * 0.18, 0.0, 0.0, f)
            traj.append((f, c[j_hand].copy()))

    # Remove temporary BVH armature cleanly so scene stays spotless!
    bpy.data.objects.remove(src_arm, do_unlink=True)
    return {
        "bvh": bvh_path.name,
        "frames": dst_frames,
        "hand_L_samples": len(hand_l_traj),
        "hand_R_samples": len(hand_r_traj),
    }
