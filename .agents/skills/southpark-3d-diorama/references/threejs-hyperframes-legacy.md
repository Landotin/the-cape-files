# Legacy Three.js + HyperFrames Workflow & Pitfalls (Opt-In Only)

Read this file **only** when editing an older Three.js + HyperFrames episode or explicitly requested to use live WebGL instead of Pure Bob `v1.3.1` path tracing.

## 1. Scaffolding, Multi-Chapter Wiring & Build Gate

```bash
node .agents/skills/southpark-3d-diorama/scripts/scaffold_project.mjs "<target-dir>" --episode "<episode-slug>" [--episode-only]
npm run build   # Runs hardened scripts/validate_episode.mjs && esbuild bundle
npx hyperframes check "episodes/<slug>" --json --timeout 120000
python3 scripts/audit_chapter.py --episode "<slug>" --chapter "<chNN_name>" --offset <sec> --closeups <S_hero1,S_hero2> --out-dir "<scratch-dir>"
npx hyperframes render "episodes/<slug>" --fps 24 --quality high -o "episodes/<slug>/out/<slug>.mp4"
```

- **Auto-wire multi-chapter HTML:** Run `node .agents/skills/southpark-3d-diorama/scripts/compile_chapter.mjs --episode <slug> --chapter <chNN_name> --phase <N>` (`--dry-run` supported) instead of hand-editing `compositions/chNN_*.html`, `src/episode_entry.js`, and `index.html`.
- **Slice long masters into 1–3 min Facebook Reels:** `python3 .agents/skills/southpark-3d-diorama/scripts/export_fb_reel.py`.
- **Stage-Kit One-Shot Craft Architecture (`engine/sets/stage_kit.js`, `prefabs.js`, `illustrations.js`):**
  - Import `floor`, `wall`, `vista`, `trim`, `panel`, `art` (`createCanvasTableau` with `depthWrite: false`), `poly`, `disk`, `lightColumn`, `spell`, `spellImpact`, `decorateSet`, `widenFrontSightline`, and `box/drum/ball/ring/glow`.
  - Wrap shared base set factories with `decorateSet(createBaseSet, (scene) => ...)` rather than mutating earlier chapters' set files.
  - Layer animated Canvas2D `art()` plates across Z-depth (`-10` sky, `-5.5` giant silhouettes, `-4.5` flames/atmosphere, `-2.3` banners/pillars, `-1.2` foreground clutter, `y = 0.008` floor cracks, `+0.25` foreground sparks).
  - Compact Shot-DSL manifests: use `roles`, `spaces`, `beats` (`'expr1 mouth1 arms1 expr2 mouth2 arms2'`), and `direct(n, len, room, roster, dist, flags)` with `actBeats()` (zero static `animate: () =>`), exact `24 fps` seek offsets `F(n) = (offsetFrames + n) / 24 - offsetSec`, `hemiIntensity <= 0.68 * keyIntensity`, `uBlackFloor` in `[0.030, 0.048]`, `fog: null` on interiors, `bloomThreshold >= 0.86` (`0.94` candlelit), and explicit `dof: { enabled: true, ... }`.

## 2. Three.js / HyperFrames Battle-Tested Pitfalls

1. **GLSL `pow()` `NaN` Black/Purple Box Through Bloom:** Clamp before `pow()` + epsilon (`pow(clamp(1.0 - clamp(vNormal.z, 0.0, 1.0), 0.0, 1.0) + 0.0001, 2.2)`) and clamp `gl_FragColor.rgb` to `[0.0, 1.35]`.
2. **`emissiveMat().emissive` Crash & Chained `.rotate*().translate*()`:** `emissiveMat()` returns `THREE.MeshBasicMaterial` — mutate `.color.setHex(...)`, never `.emissive`. Set `.rotation.*` and `.position.set(x, y, z)` explicitly (gated by `validate_episode.mjs`).
3. **HyperFrames Lint & Multi-Chapter Bundles:** Add `data-layout-allow-overflow` on `#stage-3d` and `#overlay-2d`; pad audio WAVs to exact `data-duration`; load one unified `episode_bundle.js` in `index.html` `<head>` with unique per-chapter canvas IDs and `localT = t - offset`; filter snapshots strictly for `frame-*.png`.
4. **Disk-Full `ENOSPC` & Snapshot CLI Flags:** Invoke `./node_modules/.bin/hyperframes` with `TMPDIR=/tmp`, pass `--output <dir>` (not `--out`), skip `--sheet` (stitch with PIL), and read `at-<sec>s.png`.
5. **Seated Character / Child Z-Clipping:** Place seated actors at `z_actor >= z_seatFront + 0.08` (`view: "seated"`, `throne_rest`); pull `isChild: true` actors slightly forward/elevated (`z >= -0.14`) on adult thrones.
6. **Grounded Vehicles & Mounts:** Seat riders inside a recessed 3D cockpit behind a foreground panel (`z_panel > z_actor`), spin wheels at `omega = -(tCam * v) / R`, articulate walking legs with 2-segment joints.
7. **2D Tabletop vs. Vertical Plates & Cage Bars:** Build horizontal tabletop food/props as true 3D multi-part meshes at `y = tableTopY` (never slice vertical `createCanvasTableau` cards into tables). Call `widenFrontSightline()` on Sculta cages/chambers so vertical bars don't bisect faces.
8. **Crude 3D Primitive VFX & Hexagonal Motes:** Ban `wireframe: true` cages, `CylinderGeometry` lightning/siphons/flames, `TorusGeometry`/`RingGeometry` portals/fire/bubbles, `ConeGeometry` spinning-top islands, and `CircleGeometry(..., 6)` hex dust. Use animated `createCanvasTableau` 2D billboards + soft radial sprites (`origin.z <= -1.5`).
9. **Transparent Floor `art()` Overdraw & Off-Frame Pillar Shadows:** Set `renderOrder = -10; transparent = false; depthWrite = true;` on full-coverage floor `art()` planes and `renderOrder >= 16` on foreground VFX. Set `castShadow = false` / `userData.noShadow = true` on off-frame flanking pillars casting vertical face stripes. Check curved hull radius (`z > rTop + 0.15`) before mounting placards.
10. **9:16 Insert Overscan & Backdrop Frustum Band:** Overscan full-bleed `9:16` insert planes ~15% (`12.4 × 22.0` at `z = -4.6`, `INSERT_CAM` `z = 10.15 → 9.90`, `fov: 42`, `portraitFov: 1.78`) so camera `shake` never shows black borders; place `9:16` backdrop landmarks inside `x ∈ [0.37w, 0.63w]`, `y ≈ 0.44h–0.47h`.
11. **Mist & Radial Gradient Borders:** Apply vertical `destination-in` top-edge fade on mist/smoke planes and keep radial overlay gradient radii `<= 0.44w` so alpha reaches `0` strictly inside plane edges.
12. **1-Arg `springPop` & Uninitialized `createCanvasTableau`:** Always pass 3 args `springPop(t, start, dur)` (gated in `validate_episode.mjs`) and guard `drawFn` args (`Number.isFinite(p) ? p : 0`, `state?.tCam ?? 0`).
13. **Live Studio Preview Check:** Scrub transitions in live HyperFrames Studio preview to catch WebGL material errors, playback freezes, duplicate camera paths, or audio drift missed by static checks.
