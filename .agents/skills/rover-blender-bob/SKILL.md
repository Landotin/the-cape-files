---
name: rover-blender-bob
description: >-
  Build 9.5-10/10 broadcast-parity Rover Explains (InvwvHiTGCU) lineless 2.5D
  animations combining Bob v1.3.3 matte 3D sets/props, Blender 4.2.23 LTS
  EEVEE Next, engine/blender/rover_rig.py continuous-sleeve puppets, CMU BVH
  human mocap, crisp cutout VFX, and HyperFrames live preview. Use whenever
  producing or revising Rover-style animated Shorts, Mode C Chronos Interactive
  Yart episodes, or natural human-motion 2.5D character shots.
---

# Rover Explains Hybrid Engine (`rover-blender-bob`)

Produces `1080×1920 @ 24fps` (or `16:9` when requested) lineless 2.5D storybook animations proven to pass unbiased **`Gemini Neon (XHigh)` `9.7/10` broadcast-parity audits** against Rover Explains (`scratch/ref_InvwvHiTGCU/`), rendering at `~0.7–1.0s/frame` on local RTX 3050 Ti GPU.

## Reference Guides (Load Only What You Need)

| Need | Reference |
| --- | --- |
| **Puppet Rig, Pure-Planar 2D IK & Acting Laws** — `rover_rig.py`, continuous dual-quaternion sleeves, nearest-elbow IK, 120-frame assertion gate, curved blinks, gaze-proof bloodshot, two-layer prop grips | [rig-and-motion-laws.md](./references/rig-and-motion-laws.md) |
| **Matte Sets, Single-Shadow Lighting, Cutout VFX & 9.5+ QA Loop** — Bob `.pipe` → `.glb` rules, `0px`-blur budding cutout clouds, lamp pools, HyperFrames preview & Neon XHigh rubric | [vfx-lighting-qa.md](./references/vfx-lighting-qa.md) |

**Proven Reference Implementation:**
- Puppet & Mocap Engine: `engine/blender/rover_rig.py`, `engine/blender/bvh_retarget.py`
- Passing `9.7/10` Gold Master Episode: `episodes/poc-rover-replica/` (`build_rover_poc.py`, `generate_textures.py`, `bob_assets/war_room.pipe`, `index.html`)
- Style Ground Truth: `scratch/ref_InvwvHiTGCU/` (`study_1..6.jpg`, `clip1_open.mp4`, `clip2_char.mp4`)

## End-to-End Production Loop

### 1. Environment & Asset Setup (Large Storage Only)
- Launch Blender strictly via `/home/jed/.local/bin/blender` (`4.2.23 LTS`, all caches/temp under `/mnt/large-storage/blender/`). Never write render frames or shader caches to `/` or `/tmp`.
- Model architectural sets & interactive 3D props in **Bob `v1.3.3`** (`.pipe` → `bob eval --scene --out <name>.glb <name>.pipe`). Every part must print `WT=ok` with zero warnings; inline `cut(...)` expressions directly into final parts so helper solids never export at origin.
- Generate crisp 2K / 4x-SSAA flat vector textures (`PIL`) for maps, dossiers, signs, balanced medial+lateral asymmetric bloodshot scleras (`eye_bloodshot_L/R.png`), and `0px`-blur rounded cutout VFX clouds.

### 2. Build Puppet, Mocap Timing & Pure-Planar 2D Kinematics
Read [rig-and-motion-laws.md](./references/rig-and-motion-laws.md) before animating:
1. Build characters via `engine/blender/rover_rig.py` (`build_rover_character`) using **pure flat cutout shaders** (`flat_mix=1.0` on sleeves/torso, `0.92` on face), **single continuous dual-quaternion sleeves** (zero overlapping bicep circles, UV rim bars, or poking cuff shards), and **invisible back wall-shadow proxies**.
2. Drive organic spine/chest/head phrasing and lift envelopes from real CMU human mocap in `/mnt/large-storage/blender/assets/mocap/cmu/` (`INDEX.md`) via `engine/blender/bvh_retarget.py`.
3. Solve every arm frame strictly in **1-axis planar 2D (`rx=0, ry=0, rz=theta`, `LINEAR` f-curves)** with **nearest-previous-elbow continuity** and timed over-prop Z-glides — enforced by a hard build-time assertion (`max_jump < 35mm`, `prop_slices == 0`, prop-to-mouth `<= 3mm`) that aborts before rendering on any violation.

### 3. Fast Keyframe Check → Full HD Render → HyperFrames Preview
1. **Fast Visual Check (`~6–9s`):** Run `blender -b --factory-startup --python <build.py> -- --keyframes` (`540×960` covering idle, blink, prop-entry, peak acting, VFX emergence/detachment, press contact, and retract frames) and inspect every PNG visually via `read_file`. Fix every visual seam, tangent, or arc defect before full HD render.
2. **Full `1080×1920 @ 24fps` Render (`EEVEE Next`, `Standard` view transform, `24 spp`, `shadow_resolution_scale=2.0`):** Render PNGs to `/mnt/large-storage/blender/cache/renders/<slug>/`, mux with audio via `ffmpeg` (`libx264 -pix_fmt yuv420p -crf 16 -c:a aac -b:a 192k`), extract 1080p QA stills + 5-frame contact strips into `episodes/<slug>/qa/`, and immediately `rm -f` intermediate PNG frames.
3. **HyperFrames Live Preview:** Mount the MP4 in `episodes/<slug>/index.html`, verify `0 errors` via `hyperframes lint`, and serve live via `hyperframes preview`.

### 4. Mandatory Unbiased `9.5–10/10` Critic Loop
Spawn a fresh, independent `research` subagent on **`Gemini Neon (XHigh)`** comparing both the full 24fps MP4 and 1080p stills directly against `scratch/ref_InvwvHiTGCU/` using the exact 6-axis rubric in [vfx-lighting-qa.md](./references/vfx-lighting-qa.md). Iterate surgical fixes until achieving **Overall `>= 9.5/10`, every axis `>= 9.3/10`, `0 CRITICAL`, `0 MAJOR`**.
