# Matte Sets, Single-Shadow Lighting, Cutout VFX & 9.5+ QA Rubric (`rover-blender-bob`)

---

## 1. Bob `v1.3.3` Matte Storybook Sets & 2K Artwork

1. **Watertight `.pipe` → `.glb` Export:**
   - Compile sets and interactive props with `bob eval --scene --out <file>.glb <file>.pipe`.
   - Every part must report `WT=ok` with zero warnings. Always inline `cut(...)` sub-expressions directly inside the final solid (e.g., `mug_body = (cyl(...) | cut(cyl(...))) | move(...)`) so unused helper shapes never export at the world origin.
   - Use smooth 32-segment hollow C-ring handles (`cyl | bevel | cut(cyl)`) instead of blocky 90° handles; mitered inner fillets on wall frames; wainscoting extending cleanly up behind frames (zero horizontal wall light-leaks); drawer pulls placed safely below the 9:16 bottom frame crop.
2. **Matte Storybook Material Normalization (`force_rover_matte_materials`):**
   - On imported Bob GLBs, force `Roughness = 0.96`, `Specular IOR Level = 0.04`, `Metallic = 0.0` (except subtle gloss on liquid coffee `0.35` and translucent glass/LEDs `0.50`).
   - Keep brass props (banker's lamp base/stem, desk blotter rails) muted satin antique gold (`roughness = 0.90–0.92`, darker warm hex `#7e5c24`–`#9c752b`) so they match engraved brass plaques and never clip to canary yellow or neon white.
3. **2K Cartography & Props (`generate_textures.py`):**
   - Match `study_4_office_map.jpg` crisp angular-organic vector cartography; keep bathymetry tone subtle (`#92aebc` vs `#9cb6c3`) so it never creates an apparent diagonal split inside wall cast shadows; place decorative compass roses safely in open corners (zero ear/head tangents).

---

## 2. Single-Shadow Lighting & Practical Light Pools

- **EXACTLY ONE Shadow-Casting Key Light:**
  - Use a single `WarmOfficeSun` (`type="SUN"`, `energy = 3.05`, warm cream `(1.0, 0.94, 0.85)`, tight `angle = math.radians(0.18)`) angled from upper-right (`rot = (74°, 0°, 24°)`) with `sc.eevee.shadow_resolution_scale = 2.0`, `use_shadow_jitter_viewport = False`.
  - This produces ONE razor-crisp, single-value Rover silhouette cast shadow behind the character on the wall map.
- **ALL Practical & Accent Lights MUST Set `use_shadow = False`:**
  - Banker's lamp `SPOT` (`energy = 24.0`, warm muted gold `(1.0, 0.72, 0.28)`, `spot_blend = 0.94`, offset clearly away from the brass stem), intercom status jewel `POINT`, and Yart cyan LED `POINT` (`cutoff_distance = 0.10`, `energy <= 0.85` peak during draw only) MUST all disable shadow casting to prevent double-layered wall shadows.
  - Pair practical desk lamps with a soft, wide feathered matte `QUADRATIC_SPHERE` gradient light-pool decal (`alpha = 0.16`, `Z = blotter_top + 0.0015`) directly on the desk blotter for clean storybook glow with zero fireflies.
- **Render Color Contract:** `BLENDER_EEVEE_NEXT`, `taa_render_samples = 24`, `use_raytracing = False`, `view_transform = "Standard"`, `exposure = -0.08`.

---

## 3. Crisp-Edged Two-Tone Flat-Cel Rover Cutout VFX

Never use 3D primitive icospheres, Gaussian-blurred fog sprites (`blur > 0px`), detached symmetrical sky-cloud icons (`☁️`), or ribbon meshes with sharp pinched detachment tails.

### Proven Budding Cutout Vapor Recipe (`9.5/10` VFX)
1. **4x-SSAA `0px`-Blur Rounded Cutout Clouds (`vapor_puff_a/b/c.png`):**
   - Draw overlapping convex circles at `1024×1024` with **0px Gaussian blur**, flat `#d2dce3` underside + offset `#f1f5f7` upper fill, downsampled to `512×512 LANCZOS`. Render via `Transparent + Emission` shader (`Strength = 0.99`, zero lighting muddiness).
2. **Solid-Opaque S-Curve Breath Jet (`RoverBreathJet`):**
   - Anchor `start_x` **dead-center inside the pursed `O`-mouth** (`w_base ≈ 0.011`, immediate flare along a buoyant S-curve, identical `#f1f5f7` / `#d2dce3` flat colors at `opacity = 1.0`).
   - Hold mouth attachment through the final open-mouth exhale frame (`f72`), then rapidly retract the jet **inside the plump rounded trailing cloud** right as the mouth closes (`f73–f74`) — zero sharp speech-bubble beak tail!
3. **Organic Budding & Curling Dissipation:**
   - Spawn secondary upper/trailing clouds **physically nested INSIDE the hero main cloud's solid opaque silhouette** (`f69–f71`) so they visibly pinch and bud off the main cloud's crest (zero mid-air ghost spawning!).
   - Separate the 3 rounded clouds cleanly *before* fading alpha (`f77+`), with diverging upward-right drift, gentle counter-rotation, and staggered scale-down to dissipation.

---

## 4. Fast Verification, HyperFrames Preview & Mandatory `9.5+/10` Critic Rubric

### Fast Check + HD Render Command Pattern
```bash
# 1. Fast 540x960 keyframe verification (~6-9s) + automated 120-frame assertion gate
blender -b --factory-startup --python "episodes/<slug>/build_<slug>.py" -- --keyframes

# 2. Full 1080x1920 @ 24fps HD render (~0.7-1.0s/frame), mux audio, extract 1080p QA stills, wipe temp PNGs
rm -f /mnt/large-storage/blender/cache/renders/<slug>/frame_*.png \
  && blender -b --factory-startup --python "episodes/<slug>/build_<slug>.py" -- --full \
  && ffmpeg -y -framerate 24 -i /mnt/large-storage/blender/cache/renders/<slug>/frame_%04d.png \
     -i "<audio.wav>" -c:v libx264 -pix_fmt yuv420p -crf 16 -c:a aac -b:a 192k -shortest \
     "episodes/<slug>/out/<slug>_1080x1920.mp4" -loglevel error \
  && rm -f /mnt/large-storage/blender/cache/renders/<slug>/frame_*.png
```

### Unbiased `Gemini Neon (XHigh)` Critic Gate
Launch a fresh `research` subagent (`Model: "Gemini Neon (XHigh)"`) comparing BOTH full-motion `out/<slug>_1080x1920.mp4` (`FPS: 6` overview + 24fps forensic scrub on fast transitions) AND 1080p high-res hero stills + 5-frame strips directly against `scratch/ref_InvwvHiTGCU/` (`study_1..6.jpg`, `clip1_open.mp4`, `clip2_char.mp4`).

**Required 6-Axis Scorecard (`0.0 – 10.0`):**
1. **Character Style & Silhouette Fidelity** (`>= 9.3`)
2. **Natural Human Arm, Hand & Body Motion** (`>= 9.3`)
3. **Physical Prop & Desk Contact Accuracy** (`>= 9.3`)
4. **Environment, Lighting & Matte Storybook Craft** (`>= 9.3`)
5. **VFX & Secondary Polish** (`>= 9.3`)
6. **Broadcast Parity ("Drop directly into Rover Explains undetected?")** (`>= 9.3`)

**Pass Condition:** Overall **`>= 9.5 / 10`**, every axis **`>= 9.3 / 10`**, **`0 CRITICAL`**, **`0 MAJOR`**.
