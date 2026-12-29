---
name: southpark-thumbnail
description: Create high-CTR YouTube (16:9, 1920x1080) and Shorts/Reels (9:16, 1080x1920) thumbnails in the exact lineless South Park / Rover Explains paper-cutout style of a `southpark-3d-diorama` episode. Uses the episode's real `CapeDirector`, `CutoutCharacter` cast rigs, sets, and lighting — never off-model AI art or glossy 3D toys — defaulting to a single cohesive clickbait story scene (split-face optional) with fiery embers, massive lowercase Poppins typography, and a hand-drawn curved pointer arrow.
---

# South Park / Rover Explains Thumbnail Skill

Build clickbait `16:9` (`1920×1080`) and `9:16` (`1080×1920`) thumbnails that match the **exact** lineless South Park paper-cutout aesthetic of *The Cape Files* / `southpark-3d-diorama` episodes — zero API quota needed, zero style breaks, zero typos.

## Core Rules (Non-Negotiable)

1. **Always use the episode's real engine & cast rigs (`CapeDirector` + `CutoutCharacter`).**
   - Never substitute glossy 3D toy busts or off-model AI images. Characters in the thumbnail MUST be the exact same lineless rigs from `episodes/<slug>/manifest/cast.js`, rendered inside a real episode set (`sets/*.js`) and lighting preset (`manifest/lighting.js`).
2. **Rover Explains Visual Grammar (Single-Scene Clickbait Default):**
   - **Default to ONE cohesive story scene — NO split screen unless the user explicitly asks.** Pick the single highest-stakes betrayal, reaction, or twist moment with clear foreground/midground depth separation (e.g., smug hero casually smirking in the foreground while tragedy unfolds right behind them). Keep **all** faces 100% unobstructed on both `16:9` and `9:16`.
   - **Cold-scroll hook text (1–2 plain-English words):** Choose bold, high-stakes *action/consequence* words (`sold her`, `homework?`, `still evil`, `his fault`) that make sense in `0.2 s` to a stranger who hasn't watched the video. Avoid vague mid-script insults/labels like `fraud?` without stakes.
   - **Typography & arrow:** Crisp white lowercase `Poppins 800`, tight tracking (`-7px` to `-9px`), soft dark drop shadow (plus `topScrim: true` when over bright backdrops), and **one** smooth curved hand-drawn white arrow (`lineWidth: 14–15`, open V arrowhead) stopping just outside the target helmet/hood edge.
   - **Zero clutter:** No timestamps, no channel logos, no sub-banners, no multi-sentence text, no extra sparkles placed over eyes/pupils (rely on built-in rig cues like `mog_sparkle`), and omit floating 2D chain overlays when the villain's extended hand already connects directly to the victim's wrist.
3. **Split-Face Alignment Trick (Optional — Only When Explicitly Requested):**
   - Render **both** actors (`actorA` and `actorB`) inside a **single** shot at the **exact same timestamp** (`t = 0.5`), toggling `visible: window.__SHOW === actorId` between pass A and pass B.
   - Normalize height difference via `extraScale = heightA / heightB` (e.g. `1.80 / 1.86` for `doom` vs `god_doom`) so the brow, eyes, mouth grille, and hood contour align pixel-for-pixel across the jagged gold split seam.
   - If the lighting preset tints a white costume (e.g., red incursion lighting tinting `god_doom` pink), apply a localized `ctx.filter = "saturate(0.30) brightness(1.18) contrast(1.04)"` clipped **strictly** to the character's hood/body polygon so the saturated background stays untouched.
4. **Native Re-Framing for `9:16` (Never Crop `16:9`):**
   - Re-render at `width: 1080, height: 1920` with the camera pulled back and centered (`from: [0, 1.49, 2.64]`), placing the hero in the lower two-thirds and the massive lowercase word across the top (`size: 285`) with the curved arrow dropping down to the hood.
5. **Mandatory Visual Inspection:**
   - Always open every rendered PNG with `read_file` to verify eye-glow alignment, split-seam cleanliness, text readability at mobile size, and zero clipping before delivering.
6. **Engine Cue Forwarding & Dual-Character Framing Gotchas:**
   - **`actBeats` `cue` trap:** Passing `{ cue: "twin_green_eyes" }` or `{ cue: "bruised" }` at the top level of `actBeats(..., opts)` is silently ignored — always nest custom `drawPostMask`/`drawAura`/`drawPalm` cues inside **`poseOverrides`** (`{ poseOverrides: { blink: 0, headTilt: 0, cue: "twin_green_eyes" } }`).
   - **Secondary looming characters (e.g., villain behind split-face hero):** Keep their arms menacingly tucked (`fists_clenched` / `relaxed`, never wide T-posed arms poking behind the hero's ears), place the bold word cleanly **above** their hood with `topScrim: true`, and route the curved pointer arrow away from their face (e.g., curving down the left side in `9:16`).

## Workflow (4 Fast Steps)

### Step 1 — Wire the Episode Thumbnail Harness
Copy the templates from this skill's `templates/` folder into the episode:
- `templates/thumb_entry.js` → `episodes/<slug>/src/thumb_entry.js` (import the episode's `cast.js`, `lighting.js`, and 1–3 background sets; supports both `cfg.actors[]` single-scene multi-actor mode and optional legacy `actorA`/`actorB` split-face mode).
- `templates/thumb_scene.html` → `episodes/<slug>/scripts/thumb_scene.html` (**default** single-scene clickbait template)
- `templates/thumb_south.html` → `episodes/<slug>/scripts/thumb_south.html` *(optional split-face template)*
- `templates/render_south.mjs` → `episodes/<slug>/scripts/render_south.mjs` (includes `.glb`/`.svg`/`.woff`/`.ttf` MIME types, `/scripts/assets/` → `/assets/` rewrite, and optional 5th `htmlName` CLI arg)

Bundle the harness with `esbuild`:
```bash
node -e '
import("esbuild").then(es => es.build({
  entryPoints: ["episodes/<slug>/src/thumb_entry.js"],
  bundle: true, format: "iife", platform: "browser", target: ["chrome120"],
  outfile: "episodes/<slug>/assets/bundles/thumb_bundle.js"
}))
'
```
*(Rebuild `thumb_bundle.js` whenever `src/thumb_entry.js` changes!)*

### Step 2 — Render `16:9` (`1920×1080`)
Create a JSON config (e.g., `scratch/thumbs/cfg_16x9.json`) specifying `set`, `lighting`, `setOpts`, `camera`, `actors[]` (or legacy `pose`/`splitX`/`eyes`), `fire`, `sparkles`, `topScrim`, and `text`:
```bash
node episodes/<slug>/scripts/render_south.mjs \
  episodes/<slug>/out/thumbnail_<name>_16x9.png \
  "?cfg=$(node -e 'console.log(encodeURIComponent(require("fs").readFileSync("scratch/thumbs/cfg_16x9.json","utf8")))')" \
  1920x1080 \
  thumb_scene.html
```
- Tip: Pass `?raw=1` (single-scene) or `?raw=A` / `?raw=B` (split-face) first to check exact pixel coordinates before placing `text`, arrow, or optional `chain`.

### Step 3 — Render `9:16` (`1080×1920`)
Create a native portrait JSON config (`width: 1080, height: 1920`, keeping all faces unobstructed across foreground/midground depth, top-centered `text` with `topScrim: true`) and run:
```bash
node episodes/<slug>/scripts/render_south.mjs \
  episodes/<slug>/out/thumbnail_<name>_9x16.png \
  "?cfg=$(node -e 'console.log(encodeURIComponent(require("fs").readFileSync("scratch/thumbs/cfg_9x16.json","utf8")))')" \
  1080x1920 \
  thumb_scene.html
```

### Step 4 — Visual Audit & Polish
1. Inspect both PNGs with `read_file`.
2. Check:
   - Eye glows sit dead-center on the mask/eye slits (no offset or double-eye bleed).
   - Split seam passes cleanly down the nose/chin centerline without mismatched head tilt.
   - Word has `>= 10:1` contrast, doesn't clip off the right edge, and the **curved white arrow tip stops cleanly outside the hero's hood/helmet silhouette** (never poking into the forehead, mask, or eyes).
3. Save final PNGs to `episodes/<slug>/out/` and copy to the conversation artifacts directory for easy preview.

### Pure Bob `v1.3.1` Thumbnail Mode (Zero Three.js)
For Pure Bob episodes (`southpark-3d-diorama/references/bob-pure-path-tracing.md`), replace Steps 1–3 with:
1. Render a high-quality `1080×1920, spp=24, bounces=4` Bob BG plate — plus an optional transparent `fgOcclusion` plate (e.g., frosted glass coma pod or tabletop sitting in front of an actor) — via `bob-gpu render --gpu`.
2. Composite the real `manifest/cast.js` lineless rigs between the BG and FG plates using `pure_bob_stage.html` + `render_pure_bob_thumb.mjs` (reference: `episodes/doom-becomes-iron-man/scripts/render_pure_bob_thumb.mjs`, always using `fileURLToPath(import.meta.url)` so spaces in workspace paths never break HTTP asset mounts).
3. Run the same Step 4 visual inspection (verifying arrow-tip clearance, face readability behind transparent FG glass, and mobile contrast).
