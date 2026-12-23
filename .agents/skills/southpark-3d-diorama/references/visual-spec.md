# Visual Specification — South Park 3D Diorama (*Rover Explains* Style)

Measured reference bible extracted directly from frame-by-frame `1080p` forensics and validated across 26 rendered shots.

## 1. Dual-Cadence Animation Clock (`engine/clock.js`)

- **Output timeline:** `24 fps` exact (`F(frame) = +(frame / 24).toFixed(6)`).
- **Smooth `24 fps` (`tCam`):** Camera push-ins (`+1%` to `+4%` per shot), pans, decaying 6–8 frame impact shakes, spinning globes/gears/astrolabes, drifting dust motes, falling snow, smoke columns, and flying sign/prop drops.
- **Stepped `12 fps` (`tRig = Math.floor(tCam * 12) / 12`):** Character pose updates, arm/head rotations, body sway (`±3–7°` pivoting from soles at `y = 0`), walk waddle hops, fear-squash, staggered non-unison eye blinks (`open → closed 1 step → half-lid 1 step → open` every `2.2–4.0 s` seeded by character ID), stylized campfire/brazier flame flickers, and Tesla lightning arcs.

## 2. Lineless Character Anatomy (`engine/rig/`)

Canvas resolution: `1024 × 1140` (`footY = 1114`, zero wasted top padding so real-world height matches `config.height` accurately).

| Element | Exact Measured Rule |
| --- | --- |
| **Outer Outlines** | **NONE (`0 px`)**. Only interior `2.5–4 px` darker strokes for eyelid creases, finger splits, inner ear C-curves, cloak folds, and armor seams. |
| **Proportions** | Adult head height `≈ 41%` of total height (`headW = 405, headH = 422, torsoH = 335, legH = 275` standing / `185` seated). Child (`isChild: true`): `headW = 395, headH = 410, torsoH = 275, legH = 235`. |
| **Human Eyes** | Two huge touching tall ovals (`eyeRx = headW * 0.195`, `eyeRy = eyeRx * 1.18`, `spacing = eyeRx * 1.84`). Warm cream-white sclera `#F5EFE4`. Flat straight/tilted upper eyelid mask in exact skin color with `2.5 px` darker skin crease stroke along the cut edge. Convex arched lower cheek-lid on `happy` / `smug` / `bored`. Solid colored iris + `#1B1514` pupil + **1 crisp white dot** upper-left of pupil. |
| **Noses** | **NONE** on human faces. Only masked/armored faces (like Doctor Doom) carry a subtle lighter trapezoidal nose-bridge facet. |
| **Mouths** | Discrete pantomime shapes (no narration lip-sync): `neutral`, `smile`, `smug`, `open_happy` (white top teeth bar + `#43141E` burgundy cavity + `#DF4A68` coral tongue), `frown`, `sad_deep`, `gritted` (rounded white teeth box with dividers), `shock_o`, `baby_sleep`. |
| **Inter-Layer Cutout Shadows** | Apply subtle soft drop shadows (`rgba(18, 16, 26, 0.20)`, blur `8–10 px`, offsetY `4 px`) under overlapping arms, hands, collars, crowns, hoods, and brows so flat layers read like stacked paper cutouts. |
| **3D Shadow Casting** | Mount character canvas on `MeshLambertMaterial({ map, transparent: true, alphaTest: 0.35, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.24 })` with matching alpha-tested `MeshDepthMaterial` so characters cast real soft silhouette shadows onto 3D floors and furniture. |
| **Hand Pose Library** | 8 poses in `anatomy_hands.js`: `open`, `fist`, `grip`, `point`, `beard_pinch`, `panic`, `hip`, `wave`. |
| **Wardrobe, Views & Held Props** | Supports `front`, `seated`, and hooded OR non-hooded `back` views (ensure `back` view preserves iconic headgear like horns, hoods, helmets, or bandages!); optional `glasses`, `shawlColor`, `cloakWrap`, `headBandage`, `redCap`, `tieColor`, `furCollar`, `crown`, `helmet`, `headscarf`, `vestColor`, `apronColor`, plus superhero extensions (`chestEmblem`, `leftSleeveColor`/`leftGloveColor`, custom helmets/visors/horns); held props: `baby_victor`, `empty_bowl`, `walking_stick`, `sword`, `open_book`, `stack_books`, `wrench`, `phone_and_letter`, `cloak_bundle`, `purple_spark`, `green_spark`, `gold_spark`, `iron_mask_hot`, etc. |
| **Strict Style-Lock & Inside-Rig Reveals** | **NEVER** layer thick dark-outlined 2D cartoon plates, off-model hand-drawn character tableaus (mismatched dot eyes / outlined tube limbs), or semi-transparent screen-space face smears on top of `CutoutCharacter` rigs. Any kneeling, horizontal/lying, hero-gauntlet, or identity-reveal beat MUST either live inside `CutoutCharacter` (e.g., `pose.maskOpen` revealing the true face inside the hood while carrying continuous camera motion across the cut) or call the exact `anatomy_eyes.js` + lineless palette builders with **`0 px` outer strokes**. |
| **Physical Prop Contact & Sightlines** | Never float shields, weapons, or cases beside limp hanging arms. Stage explicit palm contact (`propHand`) or synchronized two-hand handoffs (both actors gripping opposite sides before release), and position open lids, shields, hands, and diegetic date displays strictly clear of faces, eyes, and reaction nods. |

### Exact Head Height & Close-Up Camera Trigonometry

Never guess close-up camera distance or lookAt Y! Compute directly from character world height `realH = config.height * scale`:

- **Standing adult (`legH = 275`):** `headCy_world = pos.y + 0.70 * realH`
- **Seated adult (`legH = 185`):** `headCy_world = pos.y + 0.62 * realH`
- **Standing child (`legH = 235`):** `headCy_world = pos.y + 0.61 * realH`
- **Visible vertical frame height at distance `d`:** `visH = 2 * d * tan(fov_deg * π / 360)`
  - Close-up portrait (`head + shoulders`, `fov = 34°`): target `visH ≈ 1.35–1.45 m` → `d ≈ 2.25 m`
  - Child close-up (`fov = 32°`): target `visH ≈ 0.78 m` → `d ≈ 1.35 m`
  - Intimate 2-character chest-up (`fov = 36°`): target `visH ≈ 1.55 m` → `d ≈ 2.40 m`

## 3. Procedural 3D Sets, Lighting & Post Stack

- **Geometry Language:** Flat-shaded low-poly boxes, beveled extrusions, 4-sided pyramid pine trees (giving the signature left-dark / right-lit vertical crease!), faceted icosahedron planets/rocks, procedural `CanvasTexture` seams (castle bricks, cobblestones, marble tiles, wood planks, rugs, tapestries).
- **Shadows:** Single `DirectionalLight` with `2048 × 2048 PCFSoftShadowMap` (`bias = -0.0004`, `normalBias = 0.025`, `radius = 4.5`) + `HemisphereLight` sky/ground fill + localized warm `PointLight` pools for campfires, candles, torches, and magic.
- **Post Stack Order (`engine/stage.js`):**
  1. `RenderPass` (`4x MSAA HalfFloatType`)
  2. `BokehPass` (enabled *only* on close-ups, over-the-shoulder portraits, and display-case inserts; **MUST pass `dof: { enabled: true, focus, aperture, maxblur }`** because `stage.js:setDOF()` checks `if (dof && dof.enabled)` — omitting `enabled: true` silently disables DOF! Typical values: `aperture ≈ 0.00018–0.00030`, `maxblur ≈ 0.005–0.0065`; disabled on wides)
  3. `UnrealBloomPass` (high threshold `0.80–0.94`, low strength `0.14–0.38` so emissives glow softly without washing out matte sets)
  4. `GradeShader` (`uBlackFloor` lifts blacks to tinted dark charcoal/indigo `[0.04..0.09]`, subtle saturation `1.03`, gentle vignette `0.06–0.16`)
  5. `OutputPass` (`NeutralToneMapping`, `SRGBColorSpace`).

## 4. Typography & Diegetic Overlays (`engine/vfx/diegetic_ui.js` + `engine/director.js`)

Draw crisp screen-space vector overlays on `#overlay-2d` (stacked above `#stage-3d`):
1. **3D-Projected Character Intro Callouts (Never Hardcode 2D Coords!):** Lowercase bold geometric sans (`700 46–72px "Poppins", "Montserrat", sans-serif` scaled cleanly for 1080p), dark `#181A1D` on bright scenes or `#F6F5F0` on dark scenes, with `halo: true` for adaptive contrast over busy backdrops. Always bind callouts via **`targetActor: "<id>"`** (plus `meshAnchor: true` when tracking moving actors across camera moves) or **`targetWorldPos: [x, y, z]`** so `director.js` projects the exact 3D head position through the live camera:
   - Exact head radius formula: `fullScreenW = 2 * camDist * tan(fov/2) * aspect`, `headHalfW = clamp((realH * 0.175) / fullScreenW, 0.028, 0.088)`, `headHalfH = clamp(headHalfW * aspect * 1.04, 0.048, 0.15)` (omitting the `2×` factor stops arrows 100 px off-target in mid-air!).
   - Account for seated (`hRatio ≈ 0.62–0.66`) vs. standing (`hRatio ≈ 0.71`) vs. child (`hRatio ≈ 0.65`) head height, and disable `autoFlip` whenever `labelX` is manually set so arrows never slash across faces.
   - Aim the arrowhead along the exact ray from `(textX, textY)` to `(sx, sy)` stopping cleanly `0.012` outside the head ellipse, starting cleanly outside the text bounding box and bowing gently inward toward the character's head.
2. **Globe / Map Labels:** Bold white sans (`80–84 px`) with subtle drop shadow bound via `targetWorldPos` popping beside the rotating 3D pin (verify margin clearance near left/right screen edges).
3. **In-World Signs, Posters & Broadcast HUD:** Painted onto 3D mesh `CanvasTexture` faces using bold serif (`Cinzel` / `Georgia`) or italic sans/mono for blueprints and chalkboards; keep `● LIVE` / lower-third broadcast graphics inside title-safe margins (`>= 5%` inset) and clear of character faces and visual effects.

## 5. Anti-Flatness Contrast, Fog & Prop-Density Laws (Phase 2 Upgrade)

1. **Zero milky fog haze:** Set `fog: null` on all indoor sets (`tent_interior`, `baron_bedroom`, `dean_office`, custom rooms/labs) and push outdoor fog far behind foreground characters (`near: 28–42`). Keep `GradeShader` `uBlackFloor` calibrated to **`[0.030, 0.048]`** (never `0.08–0.095`, which washes dark wood and shadows flat!).
2. **Selective bloom discipline:** Keep `bloomThreshold >= 0.86` (and `0.94` in dark candlelit rooms) so bright yellow/cream clothing or skin never develops an accidental neon glow halo.
3. **Never ship bare primitives:**
   - Furniture/tables/benches have distinct legs, under-shelves, and floor clutter (never solid brown cubes).
   - Cliffs and stone structures use procedural chiseled rock-strata `CanvasTexture` seams, beveled snow/cornice overhangs, and silhouettes (dead trees, boulders, wainscoting, diamond emblems).
   - Bottles, chests, sails, and machines are multi-part sculpted silhouettes (glass body + neck + cork + paper label; carved panel chest + silver bands/rivets; curved displaced `PlaneGeometry` billowing sails + rope shrouds; dark iron machine frames behind brass gears).
4. **Foreground framing depth & anti-plain backgrounds:** Anchor every shot with dark/mid-tone foreground elements (framing tree trunks, boughs, pillars, boulders, fence posts, debris) PLUS textured/patterned midground walls and rich multi-stop vistas (clouds, ridges, spires, starfields, nebulae — **zero flat solid-color walls or bare gradient voids**). Add a vertical `destination-in` top-edge alpha fade onto translucent mist/smoke planes so they never expose a hard horizontal seam against the sky.
5. **Frustum-aware backdrop placement (Round-1 accuracy):** Before painting background landmarks onto a `CanvasTexture` backdrop plane, compute the camera's visible world slice (`visH = 2 * d * tan(fov/2)`, `visW = visH * aspect`) at the backdrop's Z-depth and convert to normalized `(cx/w, cy/h)` coordinates so hero crests, framing trees, and towers land cleanly inside the frame with proper headroom on Round 1.
6. **Native `9:16` (`1080x1920`) vertical authoring & subtitle spec:** When `9:16` is the primary/only deliverable, author, review, and render natively at `1080x1920` (no `16:9 -> 9:16` double render). Extend floors, backdrop fill planes, pillars, and banner cords well beyond tall vertical frustum bounds (zero void gaps at top/bottom). Render word-synced mixed-case `Poppins 900` subtitles (`62px` auto-shrinking to `42px` within `86%` width, `#FFE066` active word pop `1.07x` vs `#FFFFFF`, `#090B12` thick stroke, proper-noun glue so `"Dr. Doom"` / `"Castle Doom"` never split) at safe zone **`y = 75.5%`** — skip hook banners unless explicitly requested.

## 6. Grounded Vehicle, Mount & Parallax Physics

Whenever a character rides a wagon, horse, car, boat, train, or spaceship:
1. **Recessed seating occlusion (never float a rider):** Build an actual 3D seatbox/cockpit with a bench cushion beneath the character, a backrest behind them, and a **foreground panel/rail placed strictly in front of their lower legs** (`z_panel > z_rider`), plus taut reins/steering props connecting to their hands.
2. **Exact rolling kinematics:** Drive every wheel's rotation directly from ground travel speed `v` and wheel radius `R`: `wheel.rotation.z = -(tCam * v) / R`. Zero sliding wheels.
3. **Articulated 2-segment animals (`12 fps`):** Give horses/mounts pivoting hip/shoulder + bending knee/hock joints (`upper thigh` + `lower shin/hoof`), synchronized vertical torso bounce, head nod, tail sway, and trailing ground dust/wake puffs behind wheels and hooves.
4. **Camera-tracked multi-layer parallax:** Keep the hero vehicle cleanly composed while scrolling foreground props (`1.0×` ground speed), midground hills/buildings (`0.25–0.40×`), and distant mountains/sky (`0.05–0.12×`).

## 7. Reusable Superhero Prefabs, Hand-FK Props & `actBeats()` Acting Kit

1. **Hand-FK Prop Anchoring (`cutout_character.js` + `anatomy_hands.js`):** `_drawArm()` computes exact canvas palm coordinates `{ handX, handY, totalAngle, side, handColor }` via forward kinematics. Every held prop (`mug`, `clipboard`, `expulsion_paper`, `cloak_bundle`, `wrench`, `sword`, `purple_spark`, `green_spark`, etc.) MUST pass `propHand: "left" | "right"` so the prop renders strictly at the palm with curled thumb/finger grip overlays (`drawGripOverlay`) or centered inside an open `cup_palm` (energy orbs) — never floating near the forearm!
2. **Fail-Fast Pose Enums & `actBeats()` Sequencer (`acting_presets.js`):** Invalid `expression`, `mouth`, `hand`, or `prop` strings throw immediately instead of silently defaulting to blank neutral. Always import `actBeats(tCam, tRig, beats)` from `engine/rig/acting_presets.js` to drive 12fps multi-beat pantomime (zero static `animate: () =>` actor blocks!).
3. **Reusable Superhero Prefab & Multiplane Backdrop Libraries (`engine/sets/prefabs.js` + `engine/sets/illustrations.js`):**
   - **Option A Multiplane 2.5D Backdrops (`prefabs.js`):**
     - `createMultiplaneWall` (`stone_ashlar` / `plaster_timber` / `industrial_steel` / `brick_warm` / `marble_hall`) — automatically bakes floor/ceiling/corner ambient occlusion gradients, optional radial warm/cool light pools, and storytelling micro-clutter (`wainscot`, `ivy`, `pipes`, `rivets`, `cracks`) into muted film-harmony walls so vibrant characters pop!
     - `createSkyVistaLayer` (`alpine_day` / `twilight_peaks` / `city_skyline` / `storm_clouds`) — organic curved cumulus clouds, atmospheric mist ridges, and curved mountain/skyline horizons (zero jagged `ConeGeometry` peaks!).
     - `createMicroClutterStrip` (`hanging_ivy` / `roof_icicles` / `overhead_cables` / `string_lights`) — transparent 2.5D detail strips for building eaves, factory ceilings, and streets.
     - `createHeroInsertCard` (`diploma` / `newspaper` / `scroll_decree` / `custom`) — dedicated framed 2D hero close-up inserts for iconic joke/prop beats.
   - **3D Architectural & World Prefabs (`prefabs.js`):** `createMullionedWindow`, `createLayeredTree`, `createPaintedVistaPlane`, `createBillowingSmoke`, `createSunbeamShaft`, `createBookshelf`, `createCanvasTableau`, `createRadialSunburst`, `createStreetLamp` (hexagonal iron cage + soft vertical-gradient volumetric light cone), `createFramedBanner` (timber posts + scalloped gold fringe + lanterns), `createSailingShip` (contoured 3-masted tall ship + glowing stern cabin + bowsprit + jib + tiered sails), `createHarborCargoCluster` (crates, grain sack, bollards, coiled rope, puddles & 2 perched seagulls), `createDistantLighthouse`, and `createArmorMannequin`.
   - **Hero 2D-in-3D Illustrations (`illustrations.js`):** `drawMoltenDoomMask` (dark recessed eye cutouts, 3D nose bridge/shadow, clamps, wavy heat shimmer), `drawHeroArmorBlueprint` (contoured limbs, joints, scalloped skirt, red callout ring/leader, exact `drawDoomMaskFace` front + side cutaway + scale bar), `drawForgeToolWall` (hanging forged tongs & beveled hammers), `drawDoombotCutout` & `drawDoombotWreckHeap` (reusing exact `drawDoomMaskFace` anatomy), and `drawBronzeDoomStatue`.
   - **High-Detail Sculta `.glb` 3D Prop Pipeline (`engine/sets/sculta_loader.js` + `kit/models/`):** For intricate hero 3D objects, vehicles, furniture, and reusable foreground prop packs (ships, rockets, surfboards, carved crates w/ iron brackets, fluted 12-stave barrels, sculpted sacks, Victorian streetlamps, thrones, lab machines), compile `.sculta` → `.glb` via `npx -y sculta-3d eval --scene --strict` and mount via `loadScultaAsset()` / `extractScultaParts()`. See [sculta-props.md](./sculta-props.md) for syntax & detail laws (never use Sculta for characters—keep all characters as 2.5D lineless `CutoutCharacter` rigs!).
   - **Soft Atmospheric Smoke & Canvas2D VFX (`engine/vfx/particles.js` + episode `src/vfx_2d.js`):** Both `createAmbientMotes` and `createSmokeColumn` use soft radial-gradient translucent `CanvasTexture` sprites (never hard-edged `CircleGeometry(..., 6)` hexagons!). For energy VFX, holograms, lightning, portals, bubbles, halos, and impact starbursts, author high-res animated `createCanvasTableau` billboards + painted `CanvasTexture` planet globes instead of raw cylinder/torus/wireframe primitives. Keep `drawAura` gradients inside `r <= 340 px` (zero hard circular canvas border), lock `blink: 0` on intense hero close-ups, override base torso shirt buttons via `drawChest` on chrome/armored bodies, and pass explicit raised `leftArm`/`rightArm` (`shoulder: ±1.85..±2.45`) when lifting gauntlets/weapons cleanly above `frontDrapes` capes.
4. **5-Layer Diorama Depth, Muted-Background Contrast, 3D Tabletops & Seated Throne Clearance Laws:**
   - **5 Depth Planes:** Every exterior establishing shot composes (1) Curved sky/starfield + distant skyline/landmark (`createSkyVistaLayer` / `createDistantLighthouse`), (2) Water/far ground, (3) Hero midground architecture/vessel + `createMicroClutterStrip` eaves/cables, (4) Textured playable stage floor + practical light pools (`createStreetLamp`), and (5) Asymmetric foreground dressing (crates, ropes, wildlife, puddles).
   - **Muted-Background / Vibrant-Character Law:** Keep walls & backdrops in dusted mid-tone film palettes (`luma >= 0.16`, baked corner AO via `createMultiplaneWall`) with `hemiIntensity <= 0.68 * keyIntensity` so saturated character silhouettes separate cleanly.
   - **3D Tabletop vs. 2D Vertical Backdrop Law:** Always build horizontal tabletop items (food feasts, platters, goblets, lab equipment) as **multi-part 3D meshes** resting cleanly at `tableTopY` (zero flat 2D billboards slicing through 3D tables!). Use 2D illustrated planes strictly for vertical walls, backdrops, banners, and framed hero inserts.
   - **Seated Throne Z-Clearance Law:** Always seat characters with `view: "seated"` (which draws splayed foreshortened thighs, bent knee caps, vertical shins, and forward-facing boots) at **`z_actor >= z_seatFront + 0.08`** (strictly in front of the 3D seat cushion front face, snugly behind armrest fronts, with `y_actor` resting squarely on the floor/dais step) so knees, shins, and feet render 100% unclipped!
   - **Ensemble Staggered V-Formations, Polished Surfaces & Chiaroscuro:** Never line 4–7 heroes up in a flat horizontal bowling-pin row on a dead-matte floor. Stagger ensembles across foreground lead, midground flanks, and rear/elevated apex tiers (`z` spread `>= 0.8 m`) with contrasting individual poses/reactions; give sleek modern interiors & water planes subtle reflective sheen/silhouette reflections and real localized `PointLight` contrast pools (`hemiIntensity ≈ 0.46–0.58` on dramatic/ominous interiors).

## 8. Multi-Chapter HyperFrames Composition & Bespoke Episode Sets

1. **Bespoke episode worlds (`customSets` & `customLighting`):** Every new story builds its own world-native sets in `episodes/<slug>/sets/set_<name>.js` and custom lighting presets in `episodes/<slug>/manifest/lighting.js`, passed into `new CapeDirector({ ..., customSets, customLighting })`. Only reuse built-in universal sets (`space_globe`, `voronoi_sun`, `nature_montage`, `snow_mountain`, `harbor_dean`) or matching archetype sets when they truly fit the story's setting.
2. **Single shared bundle:** Compile all chapter mount functions (`__CapeMountCh01`, `__CapeMountCh02`, ...) into **one** `assets/bundles/episode_bundle.js` loaded in `index.html` `<head>` so Three.js is imported exactly once (`0` runtime warnings).
3. **Global-to-local `hf-seek` offset & `director.js` helpers:** HyperFrames dispatches **global** timeline time `e.detail.time` onto `window`. Every chapter `<template>` must keep `id="root"`, use unique per-chapter canvas IDs (`stage-3d-ch01`, `stage-3d-ch02`), read its host clip's `data-start` offset, and render `localT = Math.max(0, Math.min(dur - 0.01, t - hostStart))`. Use `evaluated.visible === false` to hide departing actors cleanly behind closing doors, and `{ type: "flash", at, dur, color }` in `overlays` for crisp 3-frame impact flashes.
