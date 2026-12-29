---
name: youtube-improver
description: >-
  Run The Cape Files' automated self-improving YouTube Shorts feedback loop:
  pull fresh YouTube Studio CSV exports via persistent Chrome profile (`Profile 6` / Trev Trex,
  zero OAuth), diagnose the 2-Gate matrix (Stayed to watch % vs. Engaged APV %), catch
  same-day upload cannibalization and retention cliffs mapped to `episodes/<slug>/direction/script.txt`,
  and update `analytics/LEARNINGS.md` so `rover-story-director` improves every future episode.
  Use whenever the user asks to analyze channel performance, break out of view jail, pull
  YouTube analytics, check why a Short flopped or popped, update channel learnings, or plan
  the next batch experiment.
---

# YouTube Improver (`youtube-improver`)

Turns live *The Cape Files* YouTube Studio metrics into concrete, verified scripting/packaging rules inside `analytics/LEARNINGS.md` — which [`rover-story-director`](../rover-story-director/SKILL.md) reads before drafting every new episode.

## Workspace Files

| File | Purpose |
| --- | --- |
| `scripts/export_studio_csv.py` | Launches Chrome **`Profile 6` (Trev Trex)** via `agent-browser`, opens Studio `hub_overview/explore`, exports CSV ZIP (`Stayed to watch %`, `Engaged views`, `Views`, `Watch time`, `Subscribers`, `Impressions`, `CTR%`), and runs the analyzer (~13s). |
| `scripts/analyze_shorts_export.py` | Builds the 2-Gate report (`analytics/latest_report.md`), Day-1/Day-2 velocity table, same-day upload alerts, correlations, `analytics/history.csv`, and single-video retention cliff mapping. |
| `scripts/pull_yt_analytics.py` | `--public-only` uses `yt-dlp` for live public likes/comments/views (zero OAuth); optional OAuth mode fetches 100-point API retention curves. |
| `analytics/LEARNINGS.md` | Living channel memory: baseline medians, verified winning rules, banned patterns, active 1-variable experiments, and snapshot log. |
| `analytics/latest_report.md` | Latest auto-generated 2-Gate diagnostic report. |
| `analytics/history.csv` | Append-only snapshot history across pulls. |

## 5-Step Self-Improvement Loop

### Step 1 — Pull Fresh Data
Run from the repo root (`/home/jed/Large Storage/The Cape Files`):

```bash
python3 scripts/export_studio_csv.py
```

- **If Google shows a `"Verify it's you"` prompt** (check `analytics/studio_export_debug.png` if the script exits with code 1/2): **never** try to bypass it. Tell the user to run this once in their terminal and complete verification directly in Chrome:
  ```bash
  cd "/home/jed/Large Storage/The Cape Files" && python3 scripts/export_studio_csv.py --login
  ```
- **Optional live likes/comments enrichment** (zero auth, merges automatically into the analyzer):
  ```bash
  python3 scripts/pull_yt_analytics.py --public-only
  ```

### Step 2 — Diagnose Using the 2-Gate Matrix
Read `analytics/latest_report.md` and judge every established Short (`≥ 150` engaged views; ignore brand-new `< 24h` uploads for pass/fail verdicts):

| Gate | Metric | Breakout Target | If Failed |
| --- | --- | --- | --- |
| **Gate 1 (Swipe Gate)** | `Stayed to watch (%)` | **`≥ 75%`** | Fix **0–3s hook + first frame**: cold-scroll clarity, drop insider slang from seconds 0–3, open on concrete action/paradox. |
| **Gate 2 (Hold Gate)** | `Engaged APV (%)` | **`≥ 80%`** | Cut runtime toward the channel's median `Engaged AVD`, delete setup lines after the hook (`"Before you cry..."`, `"First of all..."`), escalate every 6–8s. |
| **Velocity Check** | `Day 2 / Day 1 views` | **`≥ 45–50%`** | Check whether a Day-2 push happened or died immediately. |
| **Cadence Check** | Same-day uploads | **`1 Short/day max`** | Flag any double/triple-upload cannibalization. |

*Metric honesty note:* When `Engaged AVD` / `Engaged APV` are computed from `Watch time ÷ Engaged views`, they slightly include 1–2s swipe-away watch time from non-engaged views — say so when citing them, and compare videos consistently using the same definition.

### Step 3 — Pinpoint Exact Script Cliffs (When Diagnosing a Specific Short)
When the user exports a single video's **Audience Retention CSV** from Studio (or runs optional OAuth API mode):

```bash
python3 scripts/analyze_shorts_export.py \
  --retention path/to/retention.csv \
  --episode "<episode-slug>" \
  --duration <seconds>
```

Report the exact second, `%` lost, and estimated `[RANT]`/`[RAGE]`/`[ASIDE]` line from `episodes/<slug>/direction/script.txt` (plus the matching shot in `direction/storyboard.json` if present).

### Step 4 — Update `analytics/LEARNINGS.md` (Evidence Only)
Update `analytics/LEARNINGS.md` **only** with verified numbers from real snapshots:
1. Refresh **Current Baseline** (totals, median views, duration, Stay%, Engaged AVD/APV, correlations).
2. Promote a tactic to **Verified Winning Rules** only after it beats the baseline median across multiple Shorts.
3. Move repeated underperformers into **What Failed / Banned Patterns**.
4. Update **Active Experiments** — keep strictly **1 variable changed per 3-Short batch** so you know what actually moved the metric.
5. Append one timestamped line to **Snapshot Log**.

### Step 5 — Feed Back Into the Next Episode
When moving into ideation or scripting:
- Hand off directly to **`rover-story-director`** (which reads `analytics/LEARNINGS.md` in Stage 1).
- Run a **pre-flight cold-scroll check** on the hook + Frame 1 before rendering: *Would a casual MCU fan scrolling at 1 AM understand the stakes in 1.5 seconds without insider slang?*
- Recommend **at most 1–2 concrete changes** for the next upload — never a laundry list of 15 tweaks.

## Known Technical Gotchas (Do Not Regress)
- **Working Studio Explore URL:** Use `/analytics/hub_overview/explore` with `SHORTS_FEED_IMPRESSIONS_VTR` for `Stayed to watch (%)`. Do **not** switch to `hub_content/explore` (renders blank) or `SHORTS_VIEW_THROUGH_RATE` (returns *"Oops, something went wrong."*).
- **Default Chrome profile:** `Profile 6` (local Chrome label `Ewan`, Google account `Trev Trex`). Never assume `Default` owns *The Cape Files*.
- **Chart CSV variability:** YouTube Studio's `Chart data.csv` exports whichever chart metric is selected in the UI; `analyze_shorts_export.py` only computes D1/D2 velocity when a `Views` column is present.
- **No fabricated stats or OAuth leaks:** Never invent metrics, and never print or commit credentials/cookies/tokens (`analytics/inbox/` and `analytics/api_snapshots/` stay gitignored).
