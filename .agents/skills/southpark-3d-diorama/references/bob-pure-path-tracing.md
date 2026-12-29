# Pure Bob `v1.3.1` Path-Traced Diorama Pipeline (Zero Sculta / Zero Three.js)

Use this mode when the user requests **pure Bob**, **path tracing**, **no Sculta**, or maximum GI/reflection/material quality — keeping **only characters as lineless 2.5D `CutoutCharacter` rigs** + crisp vector UI/VFX/captions composited over path-traced Bob frames.

Verified in production on **`nightcrawler-plothole`** (`9.36/10` mean, `27/27 PASS` on Loop 3 of 6, `2,040` frames rendered on Colab Tesla T4 for **`1.70` compute units**, zero floor blinking) and **`doom-becomes-iron-man`** (`9.44/10` mean, `24/24 PASS` after 6 Neon QA loops, `2,043` frames rendered locally on RTX 3050 Ti in `47.7m`, `0` Colab compute units, `-14.9 LUFS`, `-1.2 dBFS` TP, cadence `1.07x`).

## 1. Division of Labor & Reference Implementation

| Layer | Renderer | Repo Reference |
| --- | --- | --- |
| Sets, floors, walls, windows, lighting, GI, reflections, sky backdrops, 3D props, explosions, debris, camera moves & shutter motion blur | **Bob `v1.3.1` (`bob-gpu`)** | `scripts/bob_scene_lib.py`, `scripts/generate_bob_shots.py`, `episodes/<slug>/bob_shots/*.pipe` |
| Transparent 3D foreground occlusion passes (brick sills, caps, rails sitting *in front of* 2.5D actors) | **Bob `v1.3.1` (`transparent=true`)** | `S07_fg.pipe`, `S08_fg.pipe`, `S25_fg.pipe`, `S26_fg.pipe` |
| Animated 2.5D lineless characters, dynamic contact shadows, silhouettes, corkboard insert cards, VFX, callouts, word-synced captions | **Canvas2D headless compositor** | `scripts/build_pure_bob_compositor.mjs`, `scripts/composite_pure_bob.mjs`, `episodes/<slug>/src/pure_bob_compositor.js`, `src/three_noop_shim.js`, `pure_bob_stage.html` |
| Review contact strips (`k0/k1/k2` per shot) | **Pillow** | `scripts/make_motion_sheets.py` |

## 2. Exact Coordinate & Camera Contract

- Bob is **Z-up** with front camera at `-Y` looking `+Y` (`up=(0,0,1)`).
- Pin-hole vertical FOV projection matches Bob to **`0.1 px`** (verified via `bob eval --visibility`):
  ```js
  const f = (h / 2) / Math.tan((fovDeg * Math.PI) / 360);
  ```
- Export `posKeys`, `scaleKeys`, `rotKeys`, `camKeys`, and `shake` in **`episodes/<slug>/direction/bob_shots.json`** (single source of truth driving both `.pipe` generation and Canvas2D projection).

## 3. Non-Negotiable Visual Quality Laws

### A. Zero-Blinking Floors (Physical Z Separation)
Never stack coplanar slabs or flush stripes ending at the same `z`. Separate layers by real physical thickness:
- Subfloor / grout: `z = -0.138 .. -0.018`
- Disjoint planks / marble tiles / pavers: `z = -0.018 .. 0.000`
- Raised brass inlays / aisle trim / road stripes / treads: `z = 0.000 .. +0.012..+0.016`
- For cobblestones/brick streets, use dual-height physical 3D tiles over mortar.

### B. Full-Body Kinetic Motion (Zero Standing Statues)
Never lock `pos`, `scale`, or `rot` to constants. Every acting shot should combine:
- `posKeys` (jumps, falls, slide-ins, rebounds, collapses)
- Squash/stretch `scaleKeys` on landings and impacts
- `rotKeys` (tilts, tumbles, face-plants, floating drift) + continuous `bobAmp`/`swayDeg`
- Grounded soft perspective **contact shadows** that shift and stretch with `sin(rot)` under tilted/fallen bodies
- Animated 3D Bob props (exploding bricks, crashing vehicles, curving `follow()` gliders, orbiting shards, shockwave tori, pulsing beacons, tumbling hats) + synced camera `shake` & `shutter` motion blur (`0.22–0.42` on action shots, `0.00` on flat UI cards & FG occlusion passes).

### C. Upright Seamless Backdrops (`unit_quad.obj`)
- **Do NOT** use `box | unwrap()` (rotates textures 90°) or `tscale` (tiles from origin).
- Copy `kit/models/unit_quad.obj` (4-vertex `1×1` UV-mapped vertical quad facing `-Y`) into `episodes/<slug>/bob_sets/unit_quad.obj`, load via `load(...)`, scale to fill the frustum, and set `emissive="#ffffff", emission=1.10–1.55, roughness=1.0` so backdrops stay upright, seamless, and bounce colored GI light.

### D. Transparent Foreground 3D Occlusion Passes
When a 3D prop must visibly sit **in front of** a 2.5D character's face/hair/torso (e.g., brick-wall cavity sill, chauffeur cap worn over hair):
1. Set `fgOcclusion: true` on the shot in `bob_shots.json` and hide the prop in the background pass (`capMode: "off"`).
2. Emit `<sid>_fg.pipe` with `transparent=true, ground=false, shutter=0.00` containing only the occluding 3D prop locked to the exact same `camKeys` and animated transform.
3. Composite `bgImg` → contact shadows → 2.5D `CutoutCharacter` → `fgImg` → front VFX → callouts → captions. Sparse FG passes render at **`~0.09–0.10 s/f`** on Tesla T4!

### E. Canvas2D, Node ESM, NTFS Mount & Audio Mastering Gotchas
- `drawCaptions(canvas, t, w, h)` **clears its target canvas**: always render onto an offscreen canvas and `drawImage` onto the stage canvas.
- Avoid Unicode `"★"` glyphs in headless Chrome (missing font tofu boxes); draw vector 5-point Canvas2D stars.
- **Paths with spaces (`Large Storage`):** Always resolve Node ESM script paths with `path.dirname(fileURLToPath(import.meta.url))` — NEVER `new URL(import.meta.url).pathname`, which leaves `%20` encoded and causes silent HTTP `404` / `null` canvas failures in headless Chrome.
- **`esbuild` on NTFS `fuseblk` mounts (`EACCES`):** Binaries inside `node_modules/` cannot execute directly on NTFS `fuseblk`. Copy `node_modules/@esbuild/linux-x64/bin/esbuild` to `/tmp/esbuild_bin`, run `chmod +x /tmp/esbuild_bin`, and invoke bundlers with `ESBUILD_BINARY_PATH=/tmp/esbuild_bin`.
- **Disk-space hygiene:** Store bulky intermediate Bob PNG sequences (`1–2 GB`) under `scratch/<slug>_bob_frames` on the Large Storage drive (NEVER `/tmp` on `/`), and delete the PNG folder only after `verify_render.py` + the 6-consecutive-frame MP4 strip audit pass.
- Master audio with `aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-14.5:TP=-1.5:LRA=7.0` (plain `alimiter=0.89` peaked at `+0.3 dBFS`; `loudnorm` delivers **`-14.8 LUFS`, `-1.2 dBFS` TP**).

## 4. Bob `v1.3.1` & `bob-gpu` Pitfalls
- `fog`, `rain`, and `fur` are **CPU-only** — omit them in `bob-gpu` scripts.
- No `enumerate()` in script expressions — use `range(len(...))`.
- `mirror(x)` keeps the original geometry — do not join the original twice.
- Set `t = <sec>` at the top of a script with `frames=1` to render exact-`t` review keyframes.
- `bob-gpu render --gpu --size WxH --spp N -o dir/S01.png run.pipe` outputs `S01_0000.png ... S01_{N-1}.png`.

## 5. Review Loop (Neon Perfectionist Retention Audit)
1. Render 3 keyframes (`k0/k1/k2`, `540×960, spp=16, bounces=4`, `~2.26 s/f` on T4) per shot.
2. Composite via `scripts/composite_pure_bob.mjs --mode review` and pack strips with `scripts/make_motion_sheets.py`.
3. Have **`neon`** (`gemini-4-neon-high`) critique all sheets (up to **6 loops**, early exit once **`>= 9.0/10` on all shots, `0 CRITICAL`, `0 MAJOR`**).

## 6A. Local RTX GPU Resumable Batch Render (`$0`, No Colab Needed)

When a local CUDA GPU (`bob-gpu devices`) is available (e.g., NVIDIA GeForce RTX 3050 Ti Laptop GPU), render all BG + transparent FG occlusion passes locally using a per-shot resumable runner (reference: `episodes/doom-becomes-iron-man/scripts/render_full_local_gpu.py`):
- **`720×1280, spp=12, bounces=3`** runs at `~0.9–3.1 s/f` (BG) and `~0.09–0.20 s/f` (FG) — ~45–50 min for a full 63s Short (`~2,040` frames), auto-skipping already-rendered shots on resume.
- Pass `--bob-dir "<workspace>/scratch/<slug>_bob_frames"` so intermediate PNGs write to the large data mount instead of `/tmp`.
- Chains `composite_episode.mjs --mode video`, `scripts/verify_render.py`, and 6-consecutive-frame MP4 strip extraction automatically, then delete the intermediate PNG folder once verified.

## 6B. Colab GPU Detached Batch Render (`google-colab-cli`)

1. **Recommended T4 setting:** **`720×1280`, `spp=12`, `bounces=3`** (`~0.6s/f` corkboard, `~1.2s/f` space, `~2.4s/f` street, `~2.9s/f` interiors, `~4.0s/f` chapel, `~0.1s/f` FG — same heavy-set speed as `540×960 spp=16 b=4` with `1.78×` more pixels), composited beneath crisp native `1080×1920` vector overlays.
2. **Always run detached:** `colab exec` websocket times out around **~10 min (`exit -1`)**, even though the Colab kernel keeps running. Upload `scripts/render_bob_colab.py` + packed `.pipe`/backdrop tarball, launch detached:
   ```bash
   nohup python3 -u /tmp/render_bob_colab.py --base /content/nc_bob --shots-json /content/bob_shots.json > /tmp/render.log 2>&1 &
   ```
3. **Monitor via REST API (`colab ls`)** to avoid busy-kernel timeouts, download `batchN.tar.gz` as each finishes, and delete remote tarballs to protect Colab disk.
4. **Always terminate:** run `colab stop -s <session>` and verify `colab usage` shows `Active assignments: 0` (`0.00/hr`).
5. **Composite & Verify Final MP4:**
   ```bash
   node scripts/composite_pure_bob.mjs --mode video --bob-dir /tmp/bob_frames --fg-dir /tmp/bob_frames --out episodes/<slug>/out/<slug>.mp4
   python3 scripts/verify_render.py --video episodes/<slug>/out/<slug>.mp4 --acting-window <start_s>,<dur_s> --check-floor <static_shot_start_s>,1.0
   ```
   Also inspect a **6-consecutive-frame strip extracted directly from the encoded MP4** to confirm zero floor blinking and crisp action/motion blur.
