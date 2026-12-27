# Cloud Workflow Setup (Antigravity Cloud + GitHub + Google Drive + Colab)

This repo is configured to work seamlessly across **3 accounts** with zero local-path lock-in.

## Architecture
- **GitHub (`Landotin/the-cape-files`, private):** reusable kit only (`engine/`, `scripts/`, `sfx/`, `tools/bin/bob`, `.agents/skills/` incl. `bob`, `colab/render_episode.ipynb`) plus active cloud episodes (currently `episodes/magneto-carried-doomsday/`). Old local episodes are listed in `.gitignore` and kept on local disk only.
- **Google Drive (`The Cape Files Media`):** large `.wav` audio and rendered `.mp4` outputs (gitignored). Root folder ID is saved in `colab/drive_config.json`.
- **Google Colab (`colab/render_episode.ipynb`):** GPU-accelerated WhisperX alignment and `hyperframes render` for short-form videos.

## One-time setup for your other 2 accounts
1. **GitHub access:** Authorize the same GitHub account (`Landotin`) in Antigravity's GitHub integration on each account (or add your other GitHub usernames as collaborators on `Landotin/the-cape-files`).
2. **Google Drive access:** Share the `The Cape Files Media` folder with your other 2 Google accounts (Editor role), then on each account right-click it in Drive → **Organize → Add shortcut to Drive → My Drive** so Colab sees `/content/drive/MyDrive/The Cape Files Media`.
3. **Antigravity Cloud secrets:** Set `GEMINI_API_KEY` (from `.env.example`) as a workspace secret if running TTS in the cloud.
4. **Google Colab secrets:** Add `GITHUB_TOKEN` (fine-grained PAT with Contents read/write for `Landotin/the-cape-files`) and optionally `GEMINI_API_KEY`.

## Day-to-day workflow
1. Edit story, scenes, or skills in **Antigravity Cloud** and push to GitHub.
   - All 13 Cape Files + HyperFrames skills live in `.agents/skills/` and load automatically.
2. Sync media locally (if needed) with:
   ```bash
   python3 scripts/sync_media_drive.py upload --skip-full-doom
   python3 scripts/sync_media_drive.py download --episode reed-richards-fraud
   ```
3. Open `colab/render_episode.ipynb` on Google Colab, set `EPISODE`, and **Run all** to align/render and save the finished `.mp4` straight to Google Drive.

## Pure Bob `v1.3.1` GPU Path Tracing (`google-colab-cli`)
For zero-Sculta / zero-Three.js full path-traced Shorts (`episodes/<slug>/bob_shots/*.pipe` + `scripts/composite_pure_bob.mjs`):
1. Allocate a GPU runtime: `colab new -s bob-full --gpu T4` (fallback if `A100`/`L4` returns HTTP 503).
2. Install `bob-gpu` `v1.3.1` from `Bndrwe/bob` releases, upload `bob_sets/`, `bob_shots/`, and `assets/backdrops/`, plus `scripts/render_bob_colab.py`.
3. Launch **detached** (because `colab exec` websocket times out around ~10 min while the kernel keeps running):
   ```bash
   nohup python3 -u /tmp/render_bob_colab.py --base /content/nc_bob --episode <slug> --size 720x1280 --spp 12 --bounces 3 > /tmp/render.log 2>&1 &
   ```
4. Monitor via REST `colab ls` (no busy-kernel timeout), pull `batchN.tar.gz` with `colab download`, and **always terminate** when finished:
   ```bash
   colab stop -s bob-full && colab usage   # confirm Active assignments: 0
   ```
5. Composite locally with `node scripts/composite_pure_bob.mjs --mode video ...` and verify with `python3 scripts/verify_render.py --video <mp4> --acting-window <s,d> --check-floor <s,d>`.

