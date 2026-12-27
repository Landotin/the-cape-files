# Geeked Dentist ("Lead Vest Hero") — Loop 2 QA Review

**Reviewer:** `neon-reviewer` (`gemini-4-neon-high`)  
**Loop:** 2 of 6 (Pass threshold: **>= 9.00 / 10** with **ZERO P0 blocking defects**)  
**Overall Score:** **`8.90 / 10`** *(held just below 9.00 solely by 2 small P0 visual glitches caught on re-render — 100% localized to `@helium-sets`)*  
**Verdict:** **`FAIL (FINAL 60-SECOND MICRO-PASS — `@helium-sets` ONLY)`**

---

## Executive Summary

Loop 2 was a **massive leap** — 19 of 22 shots are already **9.5–10/10 viral-ready**, and **three of four workers (`@helium-chars`, `@helium-director`, `@helium-audio-colab`) have PASSED 100% with ZERO remaining issues**:
- **Verified PASS — `@helium-chars`**: Sleek charcoal shades, heavy draped dental X-ray apron with yellow patch, curved 5–6 tooth piano-key blinding veneers (verified on Grandma, Pink Dog, AND Pink-Plucked Pigeon in `S17`!), paw-locked cat mug (`S06`–`S07`), bold angled cyan/hot-pink neon Earth braces (`S20`), matte photo/cash roughness.
- **Verified PASS — `@helium-director`**: `captions.json` has `64` cues / `202` single-word tokens (`multi_word=0`), `screen_bob_editor.png` has zero diagonal line bleed, `poster_live_laugh.png` is crisp and high-contrast.
- **Verified PASS — `@helium-audio-colab`**: `colab/render_geeked_dentist.ipynb` passes JSON & AST across all 8 cells, points cleanly to `bob_shots/`, parses `[NARRATOR]`/`[DENTIST]`/`[HERO]`/`[VILLAIN]` + pauses from `script.md`, syncs Gemini TTS per-shot with gentle `atempo`, fixes Whisper `"cues"` alignment, and `assemble_geeked_dentist.py` aligns the caption band cleanly to `72%–88%`.
- **Verified PASS — `bob eval --json`**: All 22 production `1080x1920` `.pipe` shots pass with **`errors=0, warnings=0, non_wt_solid=0, abs_path_leaks=0`**.

Only **3 tiny visual bugs** (all in `sets.py` / `shots.py`, owned solely by **`@helium-sets`**) block an immediate `9.5+/10 PASS`:
1. **P0 (`S10` & `S16`) — Floating crowd character (`cheer_amp=1.0`)**: In `S10`, `c3` (yellow shirt) is literally **floating 1.0 meter off the ground** mid-air right behind Hero & Dr. Rinse (`emit_crowd_person` moves Z by `cheer_amp * abs(sin(...))`, so `cheer_amp=1.0` launches a 1.25 m tall chibi 1.0 m into the air!).
2. **P0 (`S08` & `S15`) — Street-level blimp cloud (`scale` applied after `at=`)**: In `sets.py` line 451, `sphere(cr, at=(cx,cy,cz)) | scale(1.5,0.9,0.55)` scales `cz` by `0.55`, dropping the cloud from `16 m` down to `~8 m` right between the buildings so it looks like a giant floating white blimp/pill right behind the bus (`S08`) and Bounce Mike's truck (`S15`)!
3. **P0 (`S01`) — Nitrous mask clipping into Hero's face**: Hero's nose sits at `y = -0.252, z = 1.108`, so `gmask` at `pos=(0.0, -0.25, "1.14+...")` buries the translucent nose cone inside Hero's face and makes only one crooked hose poke out in `S01 [mid]`.

Fixing these 3 lines and regenerating only the 4 affected shots (`S01`, `S08`, `S10`, `S15`, plus `S16`'s `cheer_amp`) will immediately achieve a **9.5+ / 10 PASS** in Loop 3!

---

## Per-Dimension Scorecard

| # | Dimension | Loop 1 | Loop 2 | Notes |
|---|---|---:|---:|---|
| 1 | **Style Fidelity to `@fried.gary`** | 8.0 | **9.3 / 10** | Charcoal shades, quilted dental apron, piano-key veneers, vibrant skies, matte concrete roads, rich teal clinic, neon space lair — spot-on! |
| 2 | **Camera Shifts & Staging** | 7.2 | **8.4 / 10** | All Loop 1 staging issues resolved (`S05`, `S06`, `S09`, `S11`, `S12`, `S14` Dutch + flying shades, `S15` full `BOUNCE MIKE`, `S17` 3-cut strip, `S18` bristle ride, `S19` back/visor/reveal, `S20` Earth braces, `S21` clean cotton rolls, `S22` full car). Held back ONLY by `S10` floating crowd (`1.0m` jump) & `S01` clipping nitrous mask. |
| 3 | **Lighting & Atmosphere** | 6.8 | **8.7 / 10** | Night-and-day upgrade across every world! Held back ONLY by the `S08`/`S15` street-level blimp cloud (`scale` after `at=`). |
| 4 | **Character Acting, Expressions & Continuity** | 7.4 | **9.3 / 10** | Hilarious, readable comedy gag in every single shot `S01`–`S22` (`S14` flying shades, `S17` 3x veneers, `S19` closed red-slit visor -> brow visor + photo, `S20` Earth braces). |
| 5 | **Technical & Colab Readiness** | 7.1 | **9.8 / 10** | 22/22 `bob eval` clean, 0 path leaks, 202 single-word caption tokens, turnkey Colab notebook with `script.md` multi-voice + per-shot synced Gemini TTS + fixed Whisper `"cues"` alignment + 72%–88% caption band. |
| | **OVERALL** | **7.30** | **8.90 / 10** | **FAIL — 3 surgical fixes for `@helium-sets` only -> Loop 3 PASS!** |

---

## Remaining Issues (Loop 3 Micro-Pass — `@helium-sets` ONLY)

| Shot / File | Sev | Owner | Observed Defect | Exact Surgical Fix |
|---|---|---|---|---|
| **S10** & **S16** (`shots.py`) | **P0** | `@helium-sets` | `cheer_amp=1.0` in `_build_s10` launches crowd bystanders (`c1..c4`) **1.0 m into the air** (`c3` hovers like a ghost above Dr. Rinse's shoulder!); `cheer_amp=0.6` in `_build_s16` jumps 60 cm. | In `episodes/geeked-dentist/bob_lib/shots.py`:<br>- `_build_s10` lines 557–560: change `cheer_amp=1.0` -> **`cheer_amp=0.14`** on `c1, c2, c3, c4` (natural joyful 14 cm hop with feet grounded cleanly!).<br>- `_build_s16` line 792: change `cheer_amp=0.6` -> **`cheer_amp=0.06`**. |
| **S08** & **S15** (`sets.py` `sunny_pastel_street`) | **P0** | `@helium-sets` | In `sets.py` line 451, `sphere(cr, at=(cx,cy,cz)) | scale(1.5,0.9,0.55)` multiplies `cz` by `0.55`, dropping the cloud down to `z≈8m` right between the street buildings as a giant white blimp/pill. | In `episodes/geeked-dentist/bob_lib/sets.py` lines 449–452: build fluffy 3-puff clouds scaling BEFORE `move` and keep them high above the skyline (`cz=18..22`, `cy=28..38`):<br>`join(sphere(cr) | scale(1.3,0.9,0.58), sphere(cr*0.75) | move(cr*0.9,0,-cr*0.15), sphere(cr*0.70) | move(-cr*0.85,0,-cr*0.15)) | move(cx, cy, cz)`. |
| **S01** (`shots.py`) | **P0** | `@helium-sets` | `gmask` at `pos=(0.0, -0.25, "1.14+0.03*sin(t*2.8)")` clips inside Hero's face (nose tip is at `y=-0.252, z=1.108`), burying the translucent teal hood and leaving one crooked hose poking out in `S01 [mid]`. | In `episodes/geeked-dentist/bob_lib/shots.py` `_build_s01`: move `gmask` forward onto the outside of Hero's nose: `pos=(0.0, -0.305, "1.10+0.014*sin(t*2.2)")`, `yaw=-4`, `scale=0.95`, and reduce Hero's head yaw oscillation slightly (`head_rot=("3*sin(t*1.9)", "2*cos(t*1.5)", "-4+2.5*sin(t*1.3)")`) so the mask hugs his nose cleanly throughout `start/mid/end`! |

### Loop 3 Verification Scope
- Only `@helium-sets` needs to apply those 3 surgical edits, regenerate all 22 `1080x1920` `.pipe` files (verifying `errors=0, warnings=0, non_wt_solid=0`), re-render QA frames for `S01` (`start/mid/end`), `S08` (`start/mid/end`), `S10`, `S15`, `S16`, and restitch the 3 QA sheets (`sheet_act1_2.jpg`, `sheet_act3_5.jpg`, `sheet_camera_motion.jpg`).
- `@helium-chars`, `@helium-director`, and `@helium-audio-colab`: **NO CHANGES NEEDED (PASSED!)**.
