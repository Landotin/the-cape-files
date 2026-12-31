# Rig, Pure-Planar 2D Kinematics & Acting Laws (`rover-blender-bob`)

Distilled directly from 9 unbiased Neon XHigh critic loops (`3.5/10` → `9.7/10`) in `engine/blender/rover_rig.py` and `episodes/poc-rover-replica/build_rover_poc.py`.

---

## 1. Pure 1-Axis Planar 2D Arm Architecture (Zero Normal Flips, Zero IK Pops)

### Why 3D Forward Arm Pitch Always Fails on 2.5D Cutout Puppets
Any 3D arm rotation pitching forward toward the camera (`> 15°` around X/Y) foreshortens flat cutout sleeves and cuffs into razor-thin vertical toothpicks, flips single-face normals pitch-black at fold transitions, twists cuffs into dark blocks, and creates grazing bevel artifacts.

### Mandatory Invariants
1. **Place Character Close to Desk/Props:** Stand the character directly behind the foreground prop/desk (e.g. Agent at `Y = +0.19`, desk intercom dome center at `Y = +0.068`, framed map at `Y = +0.812` for crisp Rover diorama cast shadow).
2. **Flat Arm Bone Plane (`align_roll((0, -1, 0))`):** Construct `shoulder`, `upper_arm`, `forearm`, and `hand` strictly in one flat X-Z plane (`Y = -0.0155`) with every bone's local `+Z` aligned toward camera `-Y`.
3. **1-Axis Local-Z Rotation Only (`rotation_euler = (0.0, 0.0, rz)`):** Unwrap `rz` continuously against `prev_rz[bone]` and force **`LINEAR` interpolation** on per-frame 24fps arm f-curves (`upper_arm_*`, `forearm_*`, `hand_*`) so Blender never injects Bezier overshoot between adjacent IK frames. Keep `BEZIER` (`AUTO_CLAMPED`) only for facial, spine, chest, and head curves.
4. **Continuous Nearest-Previous-Elbow IK (`solve_continuous_2d_arm`):**
   - Frame 1 initializes on the outward-lower anatomical candidate (`sx * 2.0 * cx - 1.2 * cz`).
   - Frames `2..N` pick the IK candidate with **minimum Euclidean distance** to `prev_el[side]` — making 1-frame branch flips/teleports mathematically impossible.
5. **Over-Prop Depth Glide (Zero Slicing):** When a flat 2D hand must press ON TOP of a 3D desk prop (e.g., intercom dome front rim `Y = +0.022`, crown `Z = 0.996`):
   - Lift the hand smoothly UP above prop crown height (`Z_CLEAR >= crown + HAND_BOT + 0.014`) *before* gliding `shoulder_R.location` forward along local `+Z` (world `-Y`) to put the hand cleanly in front of the front rim (`Y_hand ≈ +0.018 < +0.022`).
   - On press, track the exact surface curve `wz(f) = btn_z(f) + DOME_H + HAND_BOT` so palm/fingers stay flush dead-center on top of the dome with `0.0mm` slicing.
   - Lift straight UP above `Z_CLEAR` before retracting depth back behind the prop, then follow a fluid downward-inward elliptical pendulum arc back to rest (never a rigid horizontal crane shelf).
6. **Hard Build-Time 120-Frame Assertion Gate:** Before saving/rendering, run an automated check across every frame `1..N`:
   - `max_jump_L <= 35.0 mm` and `max_jump_R <= 35.0 mm` (elbow continuity)
   - `len(dome_slice_frames) == 0` (zero mid-prop Y penetration when inside prop X-span and below crown)
   - `dxz_lip <= 3.0 mm` (mouthpiece/prop exact lip lock during hold)
   - Abort with `RuntimeError` if any assertion fails.

---

## 2. Seamless Flat-Cutout Sleeves, Torso & Head Craft

- **True-Flat Rover Cutout Shaders (`_wire_rover_cutout_shader`):**
  - Use `Emission` + `Principled BSDF` (`Roughness=1.0, Specular=0.0`) mixed via `MixShader`.
  - **Sleeves & Suit Torso MUST use `flat_mix = 1.0, em_strength = 0.96`** — 100% immune to practical lamp purple specular glare, grazing edge highlights, and fuzzy circular self-shadow smudges when arms fold across the chest.
  - **Face & Hair use `flat_mix = 0.92, em_strength = 0.97`** with a crisp `ShaderNodeMapRange` (`feather = 0.002`) vertical two-tone directional shadow split (`split_x = -0.128` on head, `-0.125` on hair, `-0.122` on suit torso) so head, hair, and jacket share one unified upper-right key-light split.
- **Single Continuous Dual-Quaternion Sleeves (`_build_continuous_2d_sleeve`):**
  - Never stack separate upper-arm + forearm 2D capsules (which expose circular bicep joint caps over the chest).
  - Build ONE continuous 21-ring tapered quad strip (`hw`: shoulder `0.044` → elbow `0.039` → wrist `0.028`) deformed by an `ARMATURE` modifier with `use_deform_preserve_volume = True` + `SUBSURF` (`levels=2`), lying uniformly at `y_row = -0.0155` (zero mid-bicep crossing seam through torso).
  - **No UV rim stripes or poking white cuff shards:** Keep each sleeve ONE spotless flat matte tone matching its adjacent torso shoulder tone cleanly at `UV.x = 0.08..0.20` (Lit Left sleeve `#3f4856 → #465061`; Shaded Right sleeve `#2b3340 → #333c4a`). Keep executive blazer lapels & 4 buttons clean like `study_4_office_map.jpg` (avoid white pocket-square tangents behind moving props).
- **Zero Chin Bevel Fringe & Invisible Wall-Shadow Proxies:**
  - Build `head` and `hair` as **pure flat 2D decals** (`y_pos = -0.0035 / -0.0042`, `visible_shadow = False`) paired with **invisible extruded back shadow proxies** (`y_center = +0.025`, `visible_camera = False, visible_shadow = True`). This casts razor-crisp Rover shadows onto the background wall while eliminating dark stippled bottom-chin bevel acne completely.
  - Use a tapered flat warm-tan neck wedge (`#d8a37c`) tucked cleanly behind the head at `y_pos = +0.004` (never a boxy vertical cylinder).

---

## 3. Expressive Facial Craft, Hands & Human Acting

- **Sealed Curved Blinks (Zero Sclera Leak, Zero "Mail-Slot" Mid-Blinks):**
  - Anchor `lid_top` cleanly above sclera top (`Z = 1.502` vs sclera top `1.489`) and hide `lid_top` when `top_c <= 0.06` (zero horizontal skin seam across open eyes).
  - Make both `lid_top` and `lid_bot` **wide (`±0.061`) with smooth almond curves** and a rich curved dark-brown lash arc (`#5e3b26`, `w = 0.092` leaving a crisp nose-bridge gap).
  - Drive blinks primarily with the upper lid (`~75–80%` travel, `bot_c <= 0.22`) AND **hard-hide `eye_parts` (`hide_eyes = True`) on 100%-shut frames** so zero white/pink sclera pixels can ever bleed past closed lid edges.
- **Gaze-Proof Asymmetric Bloodshot Eyes (`eye_bloodshot_L/R.png`):**
  - Author **distinct non-mirrored** smooth Catmull-Rom tapered crimson capillaries on BOTH outer lateral AND inner medial corners (`~70%` intensity medially, plus subtle lower-rim rosy tint) so side eye-darts never leave one eyeball pure snow-white.
- **Single Articulated Hands & Two-Layer Prop Grips:**
  - Never do 1-frame boolean hand-mesh swaps (`hide_render` flips create jarring rig pops). Use ONE continuous articulated lineless hand mesh per arm (`_create_rover_hand_R`) animated via smooth wrist rotation/follow-through.
  - For held props (`hand_L` gripping a Yart/pen/folder), use a **3-layer sandwich**: back palm (`Y = -0.0185`) → prop barrel (`Y = -0.032`, `cast_shadow = False` to avoid tie shadow bars) → 3 curled rounded peach fingers + visible opposing thumb (`Y = -0.049`).
- **Alive Acting & CMU BVH Phrasing:**
  - Available CMU BVH mocap library: `/mnt/large-storage/blender/assets/mocap/cmu/` (`14_37.bvh` drink/lift phrasing, `13_09`, `13_14`, `13_27`, `14_13`, `02_01`, `02_05`, `02_06` — see `INDEX.md`).
  - Always layer: **eye-dart lead** (`3–5f` before arm/head moves, locking accurately onto target coordinates), **anticipatory mouth pursing** (`4–6f` before prop arrives at lips), **living breath & inhale ribcage swell** (`pb["chest"].scale` + vertical hip lift + clavicle shrug), **S-curve torso-vs-head counter-tilt** (torso leans toward action while head counter-tilts slightly upright), and **never pop wide-eyed or manic-grinning** when character acting calls for deadpan/heavy-lidded comedy.
