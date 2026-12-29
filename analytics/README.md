# Analytics & Self-Improving Loop

## Quick Commands

```bash
# Option A (RECOMMENDED — zero Google Cloud OAuth, gets Stayed to watch % + Engaged views!)
# 1. One-time login in a persistent Chrome profile
python3 scripts/export_studio_csv.py --login
# (or reuse an existing Chrome profile name, e.g. --profile "Profile 9")

# 2. Download fresh Studio CSV ZIP + run the 2-Gate analysis automatically
python3 scripts/export_studio_csv.py

# Zero-setup public pull (views, likes, comments via yt-dlp)
python3 scripts/pull_yt_analytics.py --public-only

# Analyze the newest Studio ZIP in analytics/inbox/ (merges public_latest.json automatically)
python3 scripts/analyze_shorts_export.py

# Option B (Optional OAuth API mode for 100-point retention curves)
python3 scripts/pull_yt_analytics.py --check
python3 scripts/pull_yt_analytics.py --days 30 --max-videos 25
```

## One-Time OAuth Setup (Read-Only, Free, ~3 min)
1. Install Python dependencies:
   ```bash
   pip install google-api-python-client google-auth-oauthlib
   ```
2. In **Google Cloud Console**, create/select a project and enable:
   - **YouTube Data API v3**
   - **YouTube Analytics API**
3. Under **APIs & Services → Credentials → Create Credentials → OAuth client ID**, choose **Desktop app**, and download the JSON file.
4. Save it **outside the repo** at:
   ```text
   ~/.config/the-cape-files/youtube_client_secret.json
   ```
5. Run `python3 scripts/pull_yt_analytics.py` once — your browser opens to approve **read-only** scopes (`youtube.readonly`, `yt-analytics.readonly`), caches the token at `~/.config/the-cape-files/youtube_token.json`, and fetches metrics + 100-point retention curves automatically every run after that.

## Note on `Stayed to watch (%)`
YouTube's Analytics API gives **views, watch time, average view duration/percentage, likes, comments, subscribers, `engagedViews` (when enabled), and 100-point audience retention curves**. Because **`Stayed to watch (%)`** is still occasionally Studio-UI-only, dropping an occasional Studio **Advanced Mode** ZIP (`Shown in feed`, `Stayed to watch (%)`, `Engaged views`) into `analytics/inbox/` gives you both automated retention cliffs **and** exact swipe-gate tracking.

## Files
- `analytics/LEARNINGS.md` — Living channel rules read by `rover-story-director` before drafting every new episode.
- `analytics/latest_report.md` — Auto-generated 2-Gate diagnostic report.
- `analytics/history.csv` — Append-only snapshot history across runs.
- `analytics/inbox/` — Local Studio ZIP exports (gitignored).
- `analytics/api_snapshots/` — Auto-fetched API JSON & CSV snapshots (gitignored).
