# Pure Bob `v1.3.1` Path-Traced Diorama Pipeline (Zero Sculta / Zero Three.js)

Default max-quality pipeline: **Bob `v1.3.1` (`bob-gpu`)** path-traces all 3D sets, lighting, GI, reflections, sky backdrops, 3D props, explosions, and transparent FG occlusion passes, while a headless **Canvas2D compositor** layers **only lineless 2.5D `CutoutCharacter` rigs**, dynamic contact shadows, 2D VFX, callouts, and word-synced captions on top.

Verified in production on **`nightcrawler-plothole`** (`9.36/10` mean, `27/27 PASS`, Colab T4, `1.70` compute units) and **`doom-becomes-iron-man`** (`9.44/10` mean, `24/24 PASS` after 6 Neon QA loops, `2,043` frames rendered locally on RTX 3050 Ti in `47.7m`, `0` Colab units, `-14.9 LUFS`, `-1.2 dBFS` TP).

*(For Bob `.pipe` language syntax, `scale`-before-`move`, CPU-only features, and `bob-gpu` CLI flags, read [`bob/SKILL.md`](../../bob/SKILL.md).)*

## 1. Division of Labor & Reference Files

| Layer | Renderer | Reference Implementation |
| --- | --- | --- |
| 3D sets, floors, lighting, GI, backdrops, animated props, debris, camera moves & shutter blur | **Bob `v1.3.1` (`bob-gpu`)** | `episodes/doom-becomes-iron-man/scripts/{bob_scene_lib.py, build_bob_manifest.py, generate_bob_shots.py}` |
| Transparent 3D foreground occlusion passes (glass pods, tables, sills, caps *in front of* actors) | **Bob `v1.3.1` (`transparent=true`)** | `episodes/doom-becomes-iron-man/bob_shots/*_fg.pipe` |
| 2.5D lineless characters, contact shadows, 2D VFX, callouts, word-synced captions | **Headless Canvas2D (`puppeteer-core`)** | `episodes/doom-becomes-iron-man/{pure_bob_stage.html, src/pure_bob_compositor.js, scripts/composite_episode.mjs}` |
| Review contact strips (`k0/k1/k2` per shot) | **Pillow** | `scripts/make_motion_sheets.py` |

## 2. Exact Coordinate & Camera Contract

- Bob is **Z-up** with front camera at `-Y` looking `+Y` (`up=(0,0,1)`).
- Pin-hole vertical FOV projection matches Bob to **`0.1 px`**:
  ```js
  const f = (h / 2) / Math.tan((fovDeg * Math.PI) / 360);
  ```
- Export `posKeys`, `scaleKeys`, `rotKeys`, `camKeys`, `shake`, and `fgOcclusion` in **`episodes/<slug>/direction/bob_shots.json`** (single source of truth driving both `.pipe` generation and Canvas2D projection).

## 3. Core Visual & Compositing Rules

1. **Zero-Blinking Floors (Physical Z Separation):** Never stack coplanar slabs/stripes ending at the same `z`. Separate physically: subfloor (`-0.138..-0.018`), disjoint planks/tiles (`-0.018..0.000`), raised trim/stripes (`0.000..+0.012..+0.016`).
2. **Full-Body Kinetic Motion:** Combine `posKeys`, squash/stretch `scaleKeys`, `rotKeys` + continuous bob/sway, grounded perspective contact shadows shifting with `sin(rot)`, animated 3D props, camera `shake`, and `shutter` (`0.22–0.42` action; `0.00` flat UI cards & FG passes).
3. **Upright Seamless Backdrops (`unit_quad.obj`):** Copy `kit/models/unit_quad.obj` into `episodes/<slug>/bob_sets/unit_quad.obj`, load via `load(...)`, scale to fill frustum, and set `emissive="#ffffff", emission=1.10–1.55, roughness=1.0` so backdrops bounce colored GI light.
4. **Transparent FG Occlusion Passes:** Set `fgOcclusion: true` in `bob_shots.json`, hide the occluding prop in the BG pass, emit `<sid>_fg.pipe` (`transparent=true, ground=false, shutter=0.00`) locked to the exact `camKeys`, and composite `bgImg → shadows → CutoutCharacter → fgImg → VFX → callouts → captions` (`~0.09–0.20 s/f` on GPU).
5. **Canvas2D, Node ESM, NTFS & Audio Gotchas:**
   - `drawCaptions()` clears its canvas — render onto an offscreen canvas and `drawImage` onto `#stage`.
   - Avoid Unicode `"★"` in headless Chrome — draw vector Canvas2D stars.
   - **Paths with spaces (`Large Storage`):** Resolve ESM paths with `path.dirname(fileURLToPath(import.meta.url))` (never `new URL(import.meta.url).pathname`).
   - **`esbuild` on NTFS `fuseblk` (`EACCES`):** Copy `node_modules/@esbuild/linux-x64/bin/esbuild` to `/tmp/esbuild_bin`, `chmod +x`, and run with `ESBUILD_BINARY_PATH=/tmp/esbuild_bin`.
   - **Disk hygiene:** Write intermediate PNG sequences (`1–2 GB`) to `scratch/<slug>_bob_frames` on `Large Storage` (never `/tmp`), and delete them once the final MP4 passes verification.
   - **Audio master:** `aformat=sample_rates=48000:channel_layouts=stereo,loudnorm=I=-14.5:TP=-1.5:LRA=7.0` (`-14.9 LUFS`, `-1.2 dBFS` TP).

## 4. Review Loop (Neon Perfectionist Audit, Max 6 Loops)

1. Render `k0/k1/k2` keyframes per shot (`450×800` or `540×960`, `spp=10–16`), composite via `--mode review`, and pack motion sheets.
2. Have unbiased **`neon`** (`gemini-4-neon-high`) score every shot muted against `direction/script.txt`; **`helium`** workers fix shots `< 9.0/10` until **all shots `>= 9.0/10`, `0 CRITICAL`, `0 MAJOR`**.

## 5A. Local RTX GPU Resumable Batch Render (`$0`, Preferred)

When local CUDA is available (`bob-gpu devices`, e.g., RTX 3050 Ti Laptop GPU), run the per-shot resumable script (`episodes/doom-becomes-iron-man/scripts/render_full_local_gpu.py`):
- **`720×1280, spp=12, bounces=3`** runs at `~0.9–3.1 s/f` (BG) and `~0.09–0.20 s/f` (FG) — ~45–50 min for a full 63s Short (`~2,040` frames), auto-skipping completed shots on resume.
- Automatically chains `composite_episode.mjs --mode video`, `scripts/verify_render.py`, and 6-consecutive-frame MP4 strip extraction.

## 5B. Colab T4 Detached Batch Render (`google-colab-cli`)

1. Use **`720×1280, spp=12, bounces=3`** (same speed as `540×960 spp=16 b=4` with `1.78×` pixels; pass `BOB_GPU_LIB=/usr/lib64-nvidia/libcuda.so.1` so `bob-gpu` uses CUDA).
2. Launch detached (`colab exec` websocket times out at ~10 min):
   ```bash
   nohup python3 -u /tmp/render_bob_colab.py --base /content/bob --shots-json /content/bob_shots.json > /tmp/render.log 2>&1 &
   ```
3. Monitor via REST API (`colab ls`), download `batchN.tar.gz` as each finishes, delete remote tarballs, and **always run `colab stop -s <session>`** (verify `colab usage` shows `Active assignments: 0`).
4. Composite, run `scripts/verify_render.py`, and inspect a **6-consecutive-frame strip extracted from the final MP4**.
