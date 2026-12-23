# The Cape Files — Reel Export Workflow

Use `scripts/export_fb_reel.py` to plan, preview in HyperFrames Studio, and GPU-render 9:16 Reels cleanly with minimal tokens.

## Non-Negotiable Rules
1. **Never read raw `manifest/narration_p*.json` files** to plan cuts. Always run `digest` first (~1.5 KB per chapter instead of ~50 KB).
2. **Never render MP4s before explicit user approval.** `render` enforces this in code — never pass `--force-unapproved` unless the user explicitly overrides the gate.
3. Keep `reels_plan.json` as the single source of truth for cuts, hooks, preview paths, and approval hashes.
4. **Automatic Audio/Subtitle Sync:** `export_fb_reel.py` automatically detects chapter pre-roll lead-in (`audio_offset`) by cross-correlating the rendered chapter MP4 against `assets/audio/<whisper_stem>.wav` and verifies every rendered MP4 post-export (`±80ms` hard gate) before replacing the output file.

## 4-Step Workflow

### 1. Digest (~1.5 KB/chapter)
```bash
python3 scripts/export_fb_reel.py digest episodes/doctor-doom
```
Read the segment indices (`#00`, `#01`, ...) and pause markers (`[gap ...]`), then propose a clean timeline table (Clip ID, Chapter, Cut Range, Duration, Part Badge, Hook with `*keyword*` highlights) and write `episodes/<episode>/out/reels_plan.json` with `status: "proposed"`.

### 2. Instant HyperFrames Studio Preview (< 1s, zero video encoding)
```bash
python3 scripts/export_fb_reel.py preview episodes/<episode>/out/reels_plan.json
```
Optionally start a background HyperFrames Studio preview server for requested clips:
```bash
python3 scripts/export_fb_reel.py preview-server episodes/<episode>/out/reels_plan.json --id reel_01
python3 scripts/export_fb_reel.py preview-server episodes/<episode>/out/reels_plan.json --stop-all
```
Stop and wait for the user to review the table / Studio preview before proceeding.

### 3. Approve (after user confirmation)
```bash
python3 scripts/export_fb_reel.py approve episodes/<episode>/out/reels_plan.json --all
# or specific clips:
python3 scripts/export_fb_reel.py approve episodes/<episode>/out/reels_plan.json --ids reel_01,reel_03
```

### 4. Parallel GPU Render (NVENC + downscaled blur + skip cache)
```bash
python3 scripts/export_fb_reel.py render episodes/<episode>/out/reels_plan.json --workers 2
```

## Example `reels_plan.json`
```json
{
  "schema_version": 1,
  "episode_dir": "episodes/doctor-doom",
  "series": "THE CAPE FILES",
  "accent": "#38C172",
  "highlight": "#FFE066",
  "reels": [
    {
      "id": "reel_01_reed_warning",
      "input": "episodes/doctor-doom/out/phase3_university.mp4",
      "whisper": "episodes/doctor-doom/manifest/narration_p3.json",
      "out": "episodes/doctor-doom/out/fb_reel_01_reed_warning.mp4",
      "part": "PART 3",
      "hook": "REED WARNED HIM THE MATH WAS *WRONG*...",
      "start_seg": 12,
      "end_seg": 21,
      "status": "proposed"
    }
  ]
}
```
