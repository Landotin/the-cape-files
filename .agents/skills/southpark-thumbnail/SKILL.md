---
name: southpark-thumbnail
description: >-
  Create high-CTR 9:16 (1080x1920) and 16:9 (1920x1080) thumbnails in the exact
  lineless South Park cutout style of a southpark-3d-diorama episode using real
  cast rigs, Pure Bob (or legacy Three.js) plates, Poppins 800 text, and curved
  pointer arrow.
---

# South Park / Rover Explains Thumbnail Skill

Builds clickbait `9:16` (`1080×1920`) and `16:9` (`1920×1080`) thumbnails matching the exact lineless South Park paper-cutout style of *The Cape Files* — zero AI art, zero style breaks, zero typos.

## Core Rules (Non-Negotiable)

1. **Always use the episode's real `manifest/cast.js` lineless rigs & real set plates.** Never substitute glossy 3D toys or off-model AI images.
2. **Single-Scene Clickbait Default (No Split Screen Unless Requested):**
   - Pick the single highest-stakes betrayal, twist, or reaction scene with clear foreground/midground depth separation and **100% unobstructed faces**.
   - **Cold-scroll hook text (`1–2` plain-English words):** High-stakes *action/consequence* words (`stole it`, `sold her`, `homework?`, `his fault`) readable in `0.2 s` to a stranger.
   - **Typography & arrow:** White lowercase `Poppins 800`, tight tracking (`-7px` to `-9px`), soft dark drop shadow (`topScrim: true` over bright backdrops), and **one** smooth curved hand-drawn white arrow (`lineWidth: 14–15`, open V arrowhead) stopping cleanly **outside** the target hood/helmet edge (never poking into forehead, mask, or eyes).
   - **Zero clutter:** No timestamps, channel logos, sub-banners, multi-sentence text, or sparkles covering eyes/pupils.
3. **Native Framing for `9:16` (Never Crop `16:9`):** Render natively at `1080×1920` with characters in the lower two-thirds and the bold lowercase word across the top with the curved arrow dropping cleanly toward the target hood.
4. **Optional Split-Face Mode (Only When Requested):** Render `actorA` and `actorB` in the same shot at the exact same timestamp (`visible: window.__SHOW === actorId`), normalize heights via `extraScale = heightA / heightB`, and clip any white-costume desaturation filter strictly to the character polygon.
5. **Engine Cue Gotchas:** Nest custom rig cues (`twin_green_eyes`, `bruised`, etc.) inside `poseOverrides` (top-level `actBeats` `cue` is ignored). Keep looming background villains' arms tucked (`fists_clenched`/`relaxed`) and route arrows away from faces.

## Workflow A — Pure Bob `v1.3.1` Mode (Default / Zero Three.js)

1. Render a high-quality **`1080×1920, spp=24, bounces=4`** Bob BG plate — plus an optional transparent **`fgOcclusion`** plate (e.g., frosted glass coma pod or tabletop sitting *in front of* an actor) — via `bob-gpu render --gpu`.
2. Composite `manifest/cast.js` rigs between the BG and FG plates using `pure_bob_stage.html` + `render_pure_bob_thumb.mjs` (reference: `episodes/doom-becomes-iron-man/scripts/render_pure_bob_thumb.mjs`; always use `fileURLToPath(import.meta.url)` so spaces in workspace paths never break HTTP mounts).
3. Run the **Mandatory Visual Audit** below.

## Workflow B — Legacy Three.js `CapeDirector` Mode (Opt-In)

1. Copy `./templates/{thumb_entry.js, thumb_scene.html, render_south.mjs}` (plus `thumb_south.html` only for split-face) into `episodes/<slug>/{src,scripts}/` and bundle `src/thumb_entry.js` → `assets/bundles/thumb_bundle.js` with `esbuild` (`ESBUILD_BINARY_PATH=/tmp/esbuild_bin` on NTFS mounts).
2. Pass a JSON config (`set`, `lighting`, `camera`, `actors[]`, `fire`, `sparkles`, `topScrim`, `text`) to `render_south.mjs`:
   ```bash
   node episodes/<slug>/scripts/render_south.mjs \
     episodes/<slug>/out/thumbnail_<name>_9x16.png \
     "?cfg=$(node -e 'console.log(encodeURIComponent(require("fs").readFileSync("scratch/thumbs/cfg_9x16.json","utf8")))')" \
     1080x1920 thumb_scene.html
   ```
   *(Pass `?raw=1` first to inspect exact pixel coordinates before placing text/arrow.)*

## Mandatory Visual Audit (Step Final)

Open every rendered PNG with `read_file` (`MediaResolution: high`) and verify:
- Eye glows align dead-center on mask/eye slits (zero offset or double-eye bleed).
- Hook word has `>= 10:1` contrast and doesn't clip edges; **curved arrow tip stops cleanly outside the hood/helmet silhouette**.
- Foreground occlusion glass/props leave background character faces clearly readable.
- Save final PNG to `episodes/<slug>/out/` and copy to the conversation artifacts directory.
