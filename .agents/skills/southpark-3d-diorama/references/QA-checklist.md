# QA Checklist & Battle-Tested Pitfalls (Pure Bob + 2.5D Cutout Pipeline)

Check these before launching any full GPU render. *(For Three.js / WebGL / HyperFrames-only pitfalls, see [threejs-hyperframes-legacy.md](./threejs-hyperframes-legacy.md).)*

## 1. Critical Pitfalls to Prevent

### Pure Bob `v1.3.1` Sets & Compositing
1. **Coplanar Floor Blinking:** Stacking slabs or road stripes ending at the exact same `z` flickers between frames. Physically separate subfloor (`-0.138..-0.018`), tiles/planks (`-0.018..0.000`), and raised trim/stripes (`0.000..+0.012`).
2. **Static Standing Statues:** Never hold `pos`, `scale`, or `rot` constant. Animate `posKeys`, squash/stretch `scaleKeys`, `rotKeys`, continuous sway/bob, and dynamic grounded contact shadows that shift with `sin(rot)`.
3. **Missing FG Occlusion:** When a 3D prop sits *in front of* a character (glass coma pod, table rim, sill, helmet/cap), render a synced `<sid>_fg.pipe` (`transparent=true, shutter=0.00`) and composite it **above** `CutoutCharacter`.
4. **Paths with Spaces & NTFS Mounts:** Always use `fileURLToPath(import.meta.url)` in Node ESM scripts (never `new URL(...).pathname`, which leaves `%20` and breaks HTTP mounts), run `esbuild` via `ESBUILD_BINARY_PATH=/tmp/esbuild_bin`, and keep bulky PNG frames in `scratch/` on `Large Storage` (never `/tmp`).
5. **Headless Chrome Rendering Quirks:** `drawCaptions()` clears its canvas (composite via an offscreen canvas); avoid Unicode `"★"`/exotic runes (draw Canvas2D vector paths); wrap each cloud `ctx.ellipse()` in its own `beginPath() ... fill()`.

### `CutoutCharacter` Anatomy, Blocking & Continuity
6. **Lineless Style-Lock & Top-Padding:** Enforce `0 px` outer black outlines everywhere (`TEX_W = 1024, TEX_H = 1140, footY = 1114`). Never overlay outlined 2D clipart or off-model face smears.
7. **Arm Sign & Cape-Occluded Power Casts:** Right arm (`side = +1`) swings inward/upward with **positive** `shoulder`/`elbow` and outward with **negative**; left arm (`side = -1`) is mirrored. For heroic raised gauntlets/beams/chains above `frontDrapes` capes, pass explicit `shoulder: ±1.72..2.45` (never unlisted `arms` presets, which silently fall back to `relaxed`).
8. **Rear Views (`*_back`), `drawComplexion`, `drawChest`, `drawPalm`:**
   - Pass `{ view: "back" }` explicitly on every `*_back` actor, omit `chestEmblem`/`buckleColor`, match `torsoColor` to `jacketColor` on open jackets, and guard face/bruise `drawComplexion` hooks with `if (state?.view === "back") return;`.
   - Cap wide muscular `drawChest` at `<= 1.04 * TORSO_W` so arms aren't swallowed; lift near-black hair to `#2C3528`+ on dark interiors.
   - `drawPalm` fires strictly on `rightHand` (screen-right) — stage pouring/holding interactions accordingly. For facepalms across the face, hide the base arm and draw sleeve + palm inside `drawPostMask`.
9. **Props, `flipX`, Blinks & KO Grounding:** Bind held props via `propHand: "left" | "right"` (zero floating props); never set `flipX: true` on emblem-bearing heroes; pass `poseOverrides: { blink: 0 }` on short shock/defeat/focus close-ups; keep downed/KO actors grounded at `y >= 0.02..0.06` (never negative `y` sinking through floors); counter-offset `bodyLean` when rotating inside bubbles (`[bx + h*sin(theta), by - h*cos(theta)]`).
10. **Literal Muted Clarity & Continuity:** Stage the exact narrated action and consequence (show the named hero/foe, remove disintegrated enemies completely, never spoil hidden faces/twists early, keep beams/hands/labels clear of faces and eyes, stagger ensembles into depth V-formations).

### Callouts, Captions & Audio
11. **Callouts & Captions:** Verify curved pointer arrows stop cleanly **outside** the target hood/head edge (never slashing faces or drifting into empty space), use `halo: true` + bright colors on mid-dark backdrops, clean misheard names in `manifest/narration.json` (gluing proper nouns like `"Dr. Doom"`), and extend the final caption's `end` to `totalDur - 0.05` (and across intentional tension holds).
12. **Audio Loudness & Integrity:** Verify locked `narration.wav` checksum is unchanged after visual loops; keep final MP4 within **`-16` to `-11 LUFS`**, **True Peak `<= -1.4 dBFS`**, zero silent `1s` windows `< -24 dB`, and all clauses within `~3 LU` of baseline.

---

## 2. Mandatory Pre-Render & Post-Render Sign-Off

- [ ] Every BG and FG `.pipe` script passes `bob-gpu eval --strict --json` with **`0` errors, `0` warnings**.
- [ ] `k0/k1/k2` motion contact sheets audited muted against `direction/script.txt` by an **unbiased `neon` reviewer** (`helium` workers fixing; max **6 loops**) — **all shots `>= 9.0/10`, `0 CRITICAL`, `0 MAJOR`**.
  - [ ] Zero coplanar flicker, floating props, style breaks, plain/empty backgrounds, face-blocking beams/arrows, or muted-story contradictions.
  - [ ] Native `9:16` framing clean (zero top/bottom void gaps, captions clean at `y = 75.5%`, zero unrequested hook banners).
- [ ] Post-render `scripts/verify_render.py` confirms exact `1080×1920 @ 24 fps`, exact frame count, `-16..-11 LUFS`, `TP <= -1.0 dBFS`, and stable floor luma.
- [ ] Visually inspected a **6-consecutive-frame strip extracted from the final encoded MP4** (confirming zero floor blinking, crisp motion blur, clean FG occlusions, and readable captions), then deleted intermediate scratch PNG frames.
