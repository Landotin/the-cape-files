# Bob (Primary) & Sculta (Fallback) 3D Sets, Props & Hero Objects (`.pipe`/`.sculta` → `.glb`)

**Prioritize Bob (`tools/bin/bob` `v1.3.1`, `.pipe` → `.glb`) as the primary 3D environment & prop builder**—all backgrounds, floors, walls, pods, furniture, trees, ships, and hero objects rendered in 3D by Bob (+ Bob path-traced `world(...)` sky/space PNG backdrops), keeping **characters as lineless 2D `CutoutCharacter` rigs**. For **zero-Sculta / zero-Three.js full path-traced animation** (highest quality, real GI/reflections, shutter motion blur, transparent FG occlusion passes on Colab `bob-gpu`), follow **[bob-pure-path-tracing.md](./bob-pure-path-tracing.md)**. Keep **Sculta** (`npx -y sculta-3d`) below as an optional fallback.

## 0. Bob Full-Environment Hybrid (Fast Live Three.js Alternative)

- Author watertight Z-up `.pipe` scripts under `episodes/<slug>/assets/models/` and **always pass `--scene`** so every named part exports with its own PBR material into one GLB (without `--scene`, Bob silently omits most parts!):
  ```bash
  tools/bin/bob eval --json --scene \
    --out episodes/<slug>/assets/models/<name>.glb \
    episodes/<slug>/assets/models/<name>.pipe
  ```
- Verify `ok: true`, `watertight: true`, and `warnings: []`, then visually inspect rendered preview PNGs via `read_file` before bundling.
- Prefer this **live Three.js GLB hybrid** (`hemi/key <= 0.26`, `RoomEnvironment` `environmentIntensity = 0.18`, `glow_*` materials auto-mapped to unlit `MeshBasicMaterial`) over static baked path-traced `pt_plates/` overlays when fast local WebGL iteration is preferred over `bob-gpu` path tracing.
- Use Bob path-traced `world(...)` sky/space PNGs under `assets/backdrops/` as distant backdrop planes (`loadBackdropPlane`). Coordinate mapping is identical to Sculta: `(x, y, z)_Bob -> (x, z, -y)_Three`, front `-Y` faces camera `+Z`.
- Load Bob `.glb` files identically through `loadScultaAsset()` (no Monte Carlo fireflies).

## 1. Sculta Fallback Division of Labor (Where Sculta Wins vs. Where It Does Not)

| Use **Sculta (`.sculta` → `.glb`)** For | Keep **Three.js + Canvas2D** For |
| --- | --- |
| Hero vehicles & craft (ships, rockets, surfboards, jets, chariots) | **ALL Characters (`CutoutCharacter`)** — 2.5D lineless cutout rigs beat 3D clay for faces/acting |
| Architectural & mechanical hero props (thrones, lab siphons, time platforms, carved lampposts, arched stone gates) | Walls & floors with painted `CanvasTexture` / baked AO (`createMultiplaneWall`, `castleStoneMat`, `cobbleMat`) |
| Reusable high-detail prop kits (CSG-recessed crates, fluted barrels, mooring bollards, tied sacks, furniture, consoles) | Volumetric light cones, sky/starfields, smoke/ember particles, camera animation & 2D hero inserts (`createHeroInsertCard`, blueprints, headlines) |

## 2. Fast Deterministic Compile & 4-View Self-Check (< 0.4 s)

Write `.sculta` source files under `episodes/<slug>/assets/models/` (or copy starter models from `kit/models/`: `ship.sculta`, `lamp.sculta`, `props.sculta`), then compile and visually verify BEFORE booting Chrome:

```bash
npx -y sculta-3d eval --scene --strict \
  --out episodes/<slug>/assets/models/<name>.glb \
  --render scratch/<name>_quad.png \
  episodes/<slug>/assets/models/<name>.sculta
```

- Always pass **`--scene`** so every named part exports with its own PBR material into one GLB hierarchy (without `--scene`, only the last-modified part exports!).
- Always inspect `<name>_quad.png` (`F`, `R`, `T`, `ISO`) via `read_file` right after compilation—catching geometry bugs in `0.3s` avoids expensive full Chrome snapshot loops!

## 3. Coordinate Mapping & Battle-Tested Syntax Rules (Zero Retries)

1. **Axes (`Z-up` in Sculta → `Y-up` in Three.js GLB):**
   - Sculta `+X` → Three.js `+X` (screen right)
   - Sculta `+Z` → Three.js `+Y` (up)
   - Sculta `-Y` → Three.js `+Z` (front facing the camera!)
2. **Prefix temporary/cutter meshes with `_`** (`_cut = ...`, `_bar = ...`) so `--scene` only exports final named parts (`WT=ok NM=0 B=0`).
3. **`cone(r_bot, r_top, height)` takes 3 numeric arguments** (bottom radius, top radius, height—NOT `(radius, height, segments)`!).
4. **No `%` modulo operator in expressions:** Use smooth trig (e.g., `abs(cos(i * 12 * pi / n))`) inside `loft()` list comprehensions for carved flutes/grooves.
5. **Glowing materials:** Name any self-lit glass/energy material with `"glow"` or `"emissive"` (e.g., `mat("warm_glow", color=(1.0, 0.88, 0.48), ...)`). `loadScultaAsset()` automatically converts matching meshes into unlit `MeshBasicMaterial` that bloom cleanly without casting shadows!

## 4. High-Detail Craftsmanship Law (Never Ship Plain Smooth Blobs)

Sculta's entire advantage over raw Three.js is **carved architectural micro-detail in 30–120 lines**. Never settle for an untextured solid box or cylinder when writing `.sculta`:
- **Vehicles / Ships / Rockets:** Double-curved `loft()` hulls, raised timber strakes/panels (`intersect(_hull_shell)`), **CSG-bored portholes/windows with raised metallic rims & mullion crossbars**, balustrades/fins, antennae/rigging.
- **Crates & Boxes:** Beveled outer timber frame, **CSG-recessed inner panels** with carved horizontal plank grooves, diagonal cross-brace, and **forged iron corner L-brackets**.
- **Barrels & Containers:** Bulged `loft()` profile with **12+ carved vertical stave flutes**, recessed lid, and **4 raised metal hoops**.
- **Organic Soft Props (Sacks, Cushions):** Multi-section asymmetric `loft()` with sinusoidal fabric creases, pinched rope cinch, and flared gathered ruff.
- **Lamps, Columns & Machinery:** Stepped beveled octagonal pedestals, decorative molding rings, scrolled brackets, and carved hollow lantern/frame cages.

## 5. Loading, Async `ready` Hook & Face-Sightline Clearance (`sculta_loader.js` + `stage_kit.js`)

```js
import { loadScultaAsset, extractScultaParts } from "../../../engine/sets/sculta_loader.js";
import { put, widenFrontSightline } from "../../../engine/sets/stage_kit.js";

// CapeDirector.init() natively awaits `if (inst.ready) await inst.ready;`
// before auto-enabling shadows and rendering frame 0!
let cage;
const ready = loadScultaAsset("assets/models/hell_soul_cage.glb").then((model) => {
  cage = put(root, model, -1.55, 0, 0);
  // Whenever an actor stands INSIDE a Sculta cage/chamber/cockpit, part the front bars
  // around the face so expressions stay 100% readable!
  widenFrontSightline(model, /^(iron|rod)11$/, /^(iron|rod)0$/, 0.17);
});
return { root, ready, update(tCam, tRig, opts) { /* ... */ } };

// Multi-prop sheet extraction (1 HTTP fetch -> unlimited instanced props):
const propsScene = await loadScultaAsset("assets/models/props.glb");
const { crate, barrel, bollard, sack } = extractScultaParts(propsScene, {
  crate:   { match: "crate" },
  barrel:  { match: "barrel",  offsetX: 2.0 },
  bollard: { match: "bollard", offsetX: 3.5 },
  sack:    { match: "sack",    offsetX: 5.0 },
});
```

- **Selectivity Rule:** Cap bespoke Sculta props to **1–3 iconic hero mechanical/sculptural objects per chapter** (patrol robots, neural chairs, cosmic siphons, prism chambers, soul cages, mystic astrolabes, ships). Never use Sculta for flat walls/streets or characters.
- Pair Sculta `.glb` sets with subtle `RoomEnvironment` IBL (`scene.environmentIntensity = 0.25–0.32`) so beveled metallic brass/iron trims and carved wood edges catch soft cinema rim highlights while flat 2.5D cutout characters stay crisp in front.


## 6. Bob Alternative (`.pipe` → `.glb`)

When **Bob** (`tools/bin/bob` `v1.3.1`) is preferred or explicitly requested over Sculta for hero 3D props:
- Author watertight Z-up `.pipe` scripts under `episodes/<slug>/assets/models/`, run `bob eval --scene --out <name>.glb <name>.pipe` (verify `watertight: true`, `components: 1`, `NM=0`, `B=0`, `0` warnings), and visually inspect the preview PNGs with `read_file` before bundling.
- Load the resulting `.glb` files identically through `loadScultaAsset()` (no Three.js Monte Carlo fireflies; `glow_*` material names auto-map to unlit `MeshBasicMaterial`).
