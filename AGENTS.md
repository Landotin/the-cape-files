---
description: Workspace guardrails for The Cape Files animation production, Large Storage hygiene, and 9.5+/10 QA gates.
---

# The Cape Files — Workspace Rules

## 1. Default Animation Engine (Rover Explains Style)
- For new animated Shorts and episodes in **The Cape Files' Rover Explains style** (especially Mode C Interactive Yart episodes), default to the **`rover-blender-bob`** skill (**Bob `v1.3.3` `.pipe` → `.glb` matte sets + Blender `4.2.23 LTS` EEVEE Next + `engine/blender/rover_rig.py` + CMU BVH mocap + HyperFrames preview**).
- Only use `southpark-3d-diorama` (legacy Pure Bob Canvas2D) or `gobas-bob-shorts` (3D chibi) when explicitly requested or when continuing an existing legacy episode folder (e.g. `episodes/thanos-yart-test/`).

## 2. Large Storage & Disk Safety (Strict)
- Always invoke Blender via `/home/jed/.local/bin/blender` (which loads Blender `4.2.23 LTS` from `/mnt/large-storage/blender/` via `/lib64/ld-linux-x86-64.so.2` for NTFS `fuseblk` compatibility).
- Store **all** Blender assets, CMU `.bvh` mocap files (`/mnt/large-storage/blender/assets/mocap/cmu/`), shader caches, temp PNG render frames (`/mnt/large-storage/blender/cache/renders/`), and bulky scratch files strictly on **`/mnt/large-storage/`** — never on `/` root disk or `/tmp`.
- Delete intermediate PNG frame sequences immediately after `ffmpeg` muxing and QA still extraction succeed.

## 3. Mandatory `9.5–10/10` Broadcast-Parity QA Gate
- Run automated geometric assertions (zero IK elbow jumps `> 35mm`, zero foreground prop/dome slices, exact `< 3mm` prop-to-mouth lock) and visually inspect fast `--keyframes` (`540×960`, ~6–9s) **before** every full `1080×1920 @ 24fps` render.
- Before declaring a `rover-blender-bob` render complete, run a fresh, independent unbiased **`Gemini Neon (XHigh)`** critic auditing both the encoded 24fps MP4 and 1080p stills directly against `scratch/ref_InvwvHiTGCU/`.
- **Strict Pass Gate:** Overall `>= 9.5 / 10`, every single axis `>= 9.3 / 10`, **`0 CRITICAL`**, **`0 MAJOR`**. Iterate surgical fixes until passing; never hand-wave visual defects.
