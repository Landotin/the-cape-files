#!/usr/bin/env python3
"""analyze_shorts_export.py — 2-Gate YouTube Shorts analyzer for The Cape Files.

Reads any YouTube Studio Content export ZIP (or Table data.csv / API snapshot JSON),
computes Stayed-to-Watch (Gate 1) + Engaged APV% (Gate 2) + Day-1/Day-2 carry-over
+ same-day upload cannibalization + correlations, matches videos to local episode
scripts/storyboards, and optionally pinpoints exact spoken lines at retention cliffs.

Usage:
  python3 scripts/analyze_shorts_export.py
  python3 scripts/analyze_shorts_export.py --zip analytics/inbox/export.zip
  python3 scripts/analyze_shorts_export.py --api analytics/api_snapshots/latest.json
  python3 scripts/analyze_shorts_export.py --zip path.zip --public-json analytics/api_snapshots/public_latest.json
  python3 scripts/analyze_shorts_export.py --retention path/to/retention.csv --episode magneto-carried-doomsday
"""

import argparse
import csv
import io
import json
import os
import re
import statistics
import sys
import zipfile
from collections import defaultdict
from datetime import datetime
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
ANALYTICS_DIR = REPO_ROOT / "analytics"
INBOX_DIR = ANALYTICS_DIR / "inbox"
API_DIR = ANALYTICS_DIR / "api_snapshots"
EPISODES_DIR = REPO_ROOT / "episodes"
REPORT_PATH = ANALYTICS_DIR / "latest_report.md"
HISTORY_CSV = ANALYTICS_DIR / "history.csv"

# Heuristic keyword overrides to map YouTube titles -> episodes/<slug>
TITLE_TO_SLUG_HINTS = {
    "magneto": "magneto-carried-doomsday",
    "gas station yart": "doom-gas-station-yart",
    "golden cosmic yart": "sentry-golden-yart",
    "sentry": "sentry-golden-yart",
    "nightcrawler": "nightcrawler-vs-wade-logan",
    "smartest man alive": "reed-richards-fraud",
    "real movie in the background": "doomsday-background-scenes",
    "put the real movie": "doomsday-background-scenes",
    "tobey": "tobey-nanotech-plot-hole",
    "nanotech": "tobey-nanotech-plot-hole",
    "steve rogers": "old-steve-bench-plot-hole",
    "blame captain america": "old-steve-bench-plot-hole",
    "kids' movie": "russo-kids-movie",
    "kids movie": "russo-kids-movie",
}

TAG_LINE_RE = re.compile(r"^\[(RANT|RAGE|ASIDE|SOFT)\]\s*(.*?)\s*(?:\[(\d+(?:\.\d+)?)s\])?\s*$")


def _num(val, default=None):
    if val is None:
        return default
    s = str(val).strip().replace("%", "").replace(",", "")
    if not s:
        return default
    try:
        return float(s)
    except ValueError:
        return default


def _corr(a, b):
    if len(a) < 3 or len(a) != len(b):
        return 0.0
    ma, mb = statistics.mean(a), statistics.mean(b)
    num = sum((x - ma) * (y - mb) for x, y in zip(a, b))
    den = (sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b)) ** 0.5
    return num / den if den else 0.0


GENERIC_TOKENS = {"doctor", "doom", "the", "of", "and", "in", "to", "a", "is", "plot", "hole", "avengers", "doomsday", "dr"}


def match_episode_slug(title):
    t = title.lower()
    for kw, slug in TITLE_TO_SLUG_HINTS.items():
        if kw in t and (EPISODES_DIR / slug).exists():
            return slug
    # Fallback: distinctive token overlap against episode dir names (ignore generic franchise words)
    tw = set(re.findall(r"[a-z0-9]+", t)) - GENERIC_TOKENS
    best_slug, best_score = None, 0
    if EPISODES_DIR.exists():
        for d in EPISODES_DIR.iterdir():
            if not d.is_dir():
                continue
            dw = set(re.findall(r"[a-z0-9]+", d.name.lower())) - GENERIC_TOKENS
            overlap = len(tw & dw)
            if overlap >= 2 and overlap > best_score:
                best_slug, best_score = d.name, overlap
    return best_slug


def parse_script_lines(slug):
    script_path = EPISODES_DIR / slug / "direction" / "script.txt"
    if not script_path.exists():
        return []
    lines = []
    for raw in script_path.read_text(encoding="utf-8", errors="replace").splitlines():
        s = raw.strip()
        if not s:
            continue
        m = TAG_LINE_RE.match(s)
        if m:
            tag, text, gap = m.group(1), m.group(2), float(m.group(3) or 0.12)
        else:
            tag, text, gap = "TEXT", s, 0.12
        words = len(text.split())
        lines.append({"tag": tag, "text": text, "words": words, "gap": gap})
    return lines


def estimate_line_at_time(slug, at_sec, duration_sec):
    lines = parse_script_lines(slug)
    if not lines or duration_sec <= 0:
        return None
    total_w = sum(max(1, ln["words"]) for ln in lines)
    total_gap = sum(ln["gap"] * 1.6 for ln in lines)
    speak_time = max(1.0, duration_sec - min(total_gap, duration_sec * 0.25))
    cursor = 0.0
    for ln in lines:
        seg = speak_time * (max(1, ln["words"]) / total_w) + ln["gap"] * 1.6
        if cursor <= at_sec <= cursor + seg:
            return ln
        cursor += seg
    return lines[-1]


def load_from_zip(zip_path):
    table_rows, chart_rows = [], []
    with zipfile.ZipFile(zip_path) as zf:
        names = {Path(n).name: n for n in zf.namelist()}
        if "Table data.csv" in names:
            raw = zf.read(names["Table data.csv"]).decode("utf-8-sig", errors="replace")
            table_rows = list(csv.DictReader(io.StringIO(raw)))
        if "Chart data.csv" in names:
            raw = zf.read(names["Chart data.csv"]).decode("utf-8-sig", errors="replace")
            chart_rows = list(csv.DictReader(io.StringIO(raw)))
    return normalize_studio_rows(table_rows, chart_rows)


def load_from_table_csv(csv_path):
    raw = Path(csv_path).read_text(encoding="utf-8-sig", errors="replace")
    return normalize_studio_rows(list(csv.DictReader(io.StringIO(raw))), [])


def normalize_studio_rows(table_rows, chart_rows):
    total_stay = None
    total_views = 0
    total_subs = 0
    videos = []
    for r in table_rows:
        if r.get("Content") == "Total":
            total_stay = _num(r.get("Stayed to watch (%)"))
            total_views = int(_num(r.get("Views"), 0) or 0)
            total_subs = int(_num(r.get("Subscribers"), 0) or 0)
            continue
        vid = (r.get("Content") or "").strip()
        if not vid:
            continue
        dur = _num(r.get("Duration"), 0) or 0
        views = _num(r.get("Views"), 0) or 0
        eng = _num(r.get("Engaged views"))
        stay = _num(r.get("Stayed to watch (%)"))
        wt_hours = _num(r.get("Watch time (hours)"), 0) or 0
        wt_sec = wt_hours * 3600.0
        subs = int(_num(r.get("Subscribers"), 0) or 0)
        impr = int(_num(r.get("Thumbnail impressions"), 0) or 0)
        ctr = _num(r.get("Thumbnail click-through rate (%)"))
        pub = (r.get("Video publish time") or "").strip()
        title = (r.get("Video title") or "").strip()

        raw_avd = wt_sec / views if views > 0 else 0.0
        raw_apv = (raw_avd / dur * 100.0) if dur > 0 else 0.0
        eng_avd = (wt_sec / eng) if (eng and eng > 0) else None
        eng_apv = (eng_avd / dur * 100.0) if (eng_avd is not None and dur > 0) else None

        videos.append({
            "id": vid,
            "title": title,
            "published": pub,
            "duration": int(round(dur)),
            "views": int(round(views)),
            "engaged_views": int(round(eng)) if eng is not None else None,
            "stay_pct": round(stay, 2) if stay is not None else None,
            "raw_avd_s": round(raw_avd, 2),
            "raw_apv_pct": round(raw_apv, 2),
            "eng_avd_s": round(eng_avd, 2) if eng_avd is not None else None,
            "eng_apv_pct": round(eng_apv, 2) if eng_apv is not None else None,
            "api_apv_pct": None,
            "watch_time_hours": round(wt_hours, 4),
            "subs": subs,
            "impressions": impr,
            "ctr_pct": round(ctr, 2) if ctr is not None else None,
            "likes": None,
            "comments": None,
            "episode_slug": match_episode_slug(title),
        })

    # Compute Day-1 / Day-2 velocity from Chart data.csv only when Views column is present
    velocity = {}
    if chart_rows and "Views" in chart_rows[0]:
        daily = defaultdict(list)
        for r in chart_rows:
            vid = (r.get("Content") or "").strip()
            v = int(_num(r.get("Views"), 0) or 0)
            if v > 0 or daily[vid]:
                daily[vid].append((r.get("Date", ""), v))
        for vid, pts in daily.items():
            if not pts:
                continue
            d1 = pts[0][1]
            d2 = pts[1][1] if len(pts) > 1 else 0
            d3 = pts[2][1] if len(pts) > 2 else 0
            velocity[vid] = {"d1": d1, "d2": d2, "d3": d3, "d2_d1_pct": round(d2 / d1 * 100.0, 1) if d1 else 0.0}

    return {"total_views": total_views, "total_subs": total_subs, "total_stay_pct": total_stay,
            "videos": videos, "velocity": velocity, "retention_curves": {}}


def load_from_api_json(json_path):
    data = json.loads(Path(json_path).read_text(encoding="utf-8"))
    videos = []
    for v in data.get("videos", []):
        dur = float(v.get("duration", 0) or 0)
        views = float(v.get("views", 0) or 0)
        eng = v.get("engaged_views")
        wt_sec = float(v.get("estimated_minutes_watched", 0) or 0) * 60.0
        api_avd = v.get("average_view_duration_s")
        api_apv = v.get("average_view_percentage")
        raw_avd = wt_sec / views if views > 0 else float(api_avd or 0)
        raw_apv = (raw_avd / dur * 100.0) if dur > 0 else 0.0
        eng_avd = (wt_sec / eng) if (eng and eng > 0) else (float(api_avd) if api_avd else None)
        eng_apv = (eng_avd / dur * 100.0) if (eng_avd is not None and dur > 0) else api_apv
        videos.append({
            "id": v["id"],
            "title": v.get("title", ""),
            "published": v.get("published_at", "")[:10],
            "duration": int(round(dur)),
            "views": int(round(views)),
            "engaged_views": int(eng) if eng is not None else None,
            "stay_pct": v.get("stay_pct"),
            "raw_avd_s": round(raw_avd, 2),
            "raw_apv_pct": round(raw_apv, 2),
            "eng_avd_s": round(eng_avd, 2) if eng_avd is not None else None,
            "eng_apv_pct": round(eng_apv, 2) if eng_apv is not None else None,
            "api_apv_pct": round(float(api_apv), 2) if api_apv is not None else None,
            "watch_time_hours": round(wt_sec / 3600.0, 4),
            "subs": int(v.get("subscribers_gained", 0) or 0) - int(v.get("subscribers_lost", 0) or 0),
            "impressions": 0,
            "ctr_pct": None,
            "likes": v.get("likes"),
            "comments": v.get("comments"),
            "episode_slug": match_episode_slug(v.get("title", "")),
        })
    return {
        "total_views": sum(v["views"] for v in videos),
        "total_subs": sum(v["subs"] for v in videos),
        "total_stay_pct": None,
        "videos": videos,
        "velocity": {},
        "retention_curves": data.get("retention_curves", {}),
    }


def merge_public_json(dataset, public_json_path):
    if not public_json_path or not Path(public_json_path).exists():
        return
    pub = json.loads(Path(public_json_path).read_text(encoding="utf-8"))
    by_id = {v["id"]: v for v in pub.get("videos", [])}
    for v in dataset["videos"]:
        p = by_id.get(v["id"])
        if p:
            if p.get("likes") is not None:
                v["likes"] = p["likes"]
            if p.get("comments") is not None:
                v["comments"] = p["comments"]


def analyze_retention_csv(csv_path, slug=None, duration=None):
    rows = []
    with open(csv_path, newline="", encoding="utf-8-sig", errors="replace") as fh:
        for r in csv.reader(fh):
            vals = []
            for c in r:
                n = _num(c)
                if n is not None:
                    vals.append(n)
            if len(vals) >= 2:
                rows.append((vals[0], vals[1]))
    if len(rows) < 6:
        return {"error": f"Too few data points in {csv_path}"}
    xs = [r[0] for r in rows]
    ys = [r[1] for r in rows]
    is_pct = max(xs) <= 100.5
    to_sec = lambda x: (x / 100.0 * duration) if (is_pct and duration) else x

    def val_at_sec(sec):
        if is_pct and not duration:
            return None
        target = (sec / duration * 100.0) if (is_pct and duration) else sec
        nearest = min(rows, key=lambda r: abs(r[0] - target))
        return round(nearest[1], 1)

    drops = []
    for i in range(1, len(rows)):
        d = ys[i - 1] - ys[i]
        span = max(0.01, xs[i] - xs[i - 1])
        drops.append((d / span, xs[i - 1], xs[i], d))
    drops.sort(reverse=True)
    cliffs = []
    for _, x0, x1, d in drops[:5]:
        if d <= 1.0:
            continue
        sec = round(to_sec(x0), 1) if (duration or not is_pct) else None
        ln = estimate_line_at_time(slug, sec, duration) if (slug and sec is not None and duration) else None
        cliffs.append({"at_sec": sec, "from_pos": round(x0, 1), "lost_pct": round(d, 1), "line": ln})

    return {
        "start_pct": round(ys[0], 1),
        "end_pct": round(ys[-1], 1),
        "at_3s": val_at_sec(3),
        "at_10s": val_at_sec(10),
        "at_30s": val_at_sec(30),
        "cliffs": cliffs,
    }


def classify_gate(stay_pct, eng_apv_pct):
    g1 = stay_pct is not None and stay_pct >= 75.0
    g2 = eng_apv_pct is not None and eng_apv_pct >= 80.0
    if stay_pct is None and eng_apv_pct is None:
        return "Need data"
    if g1 and g2:
        return "PASS BOTH (Breakout)"
    if g1 and not g2:
        return "Pass G1 / Fail G2 (Cut middle)"
    if not g1 and g2:
        return "Fail G1 / Pass G2 (Fix 0-3s hook)"
    return "Fail BOTH (Hook + Length)"


def build_report(dataset, source_label):
    videos = dataset["videos"]
    shorts = [v for v in videos if 0 < v["duration"] <= 180]
    est = [v for v in shorts if (v["engaged_views"] or 0) >= 150 or (v["engaged_views"] is None and v["views"] >= 300)]

    by_day = defaultdict(list)
    for v in shorts:
        if v["published"]:
            by_day[v["published"]].append(v)
    multi_days = {d: vs for d, vs in by_day.items() if len(vs) > 1}

    stay_vals = [v["stay_pct"] for v in est if v["stay_pct"] is not None]
    eng_apv_vals = [v["eng_apv_pct"] for v in est if v["eng_apv_pct"] is not None]
    eng_avd_vals = [v["eng_avd_s"] for v in est if v["eng_avd_s"] is not None]
    dur_vals = [v["duration"] for v in est]

    med_stay = statistics.median(stay_vals) if stay_vals else None
    med_apv = statistics.median(eng_apv_vals) if eng_apv_vals else None
    med_avd = statistics.median(eng_avd_vals) if eng_avd_vals else None
    med_dur = statistics.median(dur_vals) if dur_vals else None
    med_views = statistics.median([v["views"] for v in est]) if est else 0

    corr_stay = _corr([v["views"] for v in est if v["stay_pct"] is not None],
                      [v["stay_pct"] for v in est if v["stay_pct"] is not None])
    corr_apv = _corr([v["views"] for v in est if v["eng_apv_pct"] is not None],
                     [v["eng_apv_pct"] for v in est if v["eng_apv_pct"] is not None])
    corr_dur = _corr([v["views"] for v in est], [v["duration"] for v in est])

    lines = [
        f"# The Cape Files — Shorts Diagnostic Report",
        f"",
        f"- **Generated:** {datetime.now().strftime('%Y-%m-%d %H:%M')}",
        f"- **Source:** `{source_label}`",
        f"- **Totals:** `{dataset['total_views']:,}` views | `{dataset['total_subs']}` net subs"
        + (f" | **`{dataset['total_stay_pct']:.2f}%` Stayed to watch**" if dataset.get("total_stay_pct") is not None else ""),
        f"- **Established Shorts (`n={len(est)}`):** Median views `{med_views:,.0f}` | "
        f"Median duration `{med_dur:.0f}s` | "
        + (f"Median Stay `{med_stay:.1f}%` | " if med_stay is not None else "")
        + (f"Median Engaged AVD `{med_avd:.1f}s` | Median Engaged APV `{med_apv:.1f}%`" if med_apv is not None else ""),
        f"- **Correlations vs Views:** "
        + (f"`Stay% {corr_stay:+.2f}` | " if stay_vals else "")
        + (f"`Eng APV% {corr_apv:+.2f}` | " if eng_apv_vals else "")
        + f"`Duration {corr_dur:+.2f}`",
        f"",
        f"## 2-Gate Breakdown (Targets: Gate 1 ≥ 75% Stay, Gate 2 ≥ 80% Engaged APV)",
        f"",
        f"| Views | Dur | Stay% | Eng AVD | Eng APV% | Subs | CTR% | Gate Verdict | Episode | Title |",
        f"| ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |",
    ]
    for v in sorted(shorts, key=lambda x: -x["views"]):
        stay_s = f"{v['stay_pct']:.1f}%" if v["stay_pct"] is not None else "—"
        eavd_s = f"{v['eng_avd_s']:.1f}s" if v["eng_avd_s"] is not None else "—"
        eapv_s = f"{v['eng_apv_pct']:.1f}%" if v["eng_apv_pct"] is not None else "—"
        ctr_s = f"{v['ctr_pct']:.1f}%" if v["ctr_pct"] is not None else "—"
        ep = v["episode_slug"] or "—"
        verdict = classify_gate(v["stay_pct"], v["eng_apv_pct"])
        title = v["title"].replace("|", "/")
        lines.append(f"| {v['views']:,} | {v['duration']}s | {stay_s} | {eavd_s} | {eapv_s} | {v['subs']} | {ctr_s} | {verdict} | `{ep}` | {title} |")

    if dataset.get("velocity"):
        lines += [
            "",
            "## Day-1 vs Day-2 Push Velocity",
            "",
            "| Total | D1 | D2 | D3 | D2/D1 | Title |",
            "| ---: | ---: | ---: | ---: | ---: | --- |",
        ]
        by_id = {v["id"]: v for v in videos}
        for vid, vel in sorted(dataset["velocity"].items(), key=lambda kv: -by_id.get(kv[0], {}).get("views", 0)):
            v = by_id.get(vid, {})
            lines.append(f"| {v.get('views', 0):,} | {vel['d1']:,} | {vel['d2']:,} | {vel['d3']:,} | **{vel['d2_d1_pct']:.0f}%** | {v.get('title', vid)} |")

    if multi_days:
        lines += ["", "## Same-Day Upload Cannibalization Alerts", ""]
        for d, vs in sorted(multi_days.items()):
            joined = ", ".join(f"{v['title'][:40]} ({v['views']:,} views)" for v in vs)
            lines.append(f"- **{d} ({len(vs)} uploads):** {joined}")

    # API retention curves summary if present
    rc = dataset.get("retention_curves", {})
    if rc:
        lines += ["", "## API Audience Retention Cliffs", ""]
        by_id = {v["id"]: v for v in videos}
        for vid, pts in rc.items():
            v = by_id.get(vid)
            if not v or not pts or not v["duration"]:
                continue
            dur = v["duration"]
            # pts: list of [ratio 0..1, watchRatio]
            pts_sorted = sorted(pts, key=lambda p: p[0])
            val_at = lambda s: round(min(pts_sorted, key=lambda p: abs(p[0] - s / dur))[1] * 100.0, 1)
            drops = []
            for i in range(1, len(pts_sorted)):
                d = (pts_sorted[i - 1][1] - pts_sorted[i][1]) * 100.0
                if d >= 2.0:
                    drops.append((d, pts_sorted[i - 1][0] * dur))
            drops.sort(reverse=True)
            lines.append(f"### {v['title']} (`{dur}s`, 3s=`{val_at(3)}%`, 10s=`{val_at(10)}%`, 30s=`{val_at(30)}%`)")
            for d, sec in drops[:4]:
                ln = estimate_line_at_time(v["episode_slug"], sec, dur) if v["episode_slug"] else None
                hint = f' → `[{ln["tag"]}]` "{ln["text"][:70]}"' if ln else ""
                lines.append(f"- `-{d:.1f}%` at **`{sec:.1f}s`**{hint}")
            lines.append("")

    # Ideal target length recommendation based on median engaged watch time
    if med_avd:
        rec_lo = max(35, int(round(med_avd * 0.95 / 5) * 5))
        rec_hi = max(rec_lo + 10, int(round(med_avd * 1.25 / 5) * 5))
        lines += [
            "",
            "## Next-Batch Recommendation",
            "",
            f"- Median engaged viewer watches **`{med_avd:.1f}s`**, so tighten next 3 Shorts to **`{rec_lo}–{rec_hi}s`** (~`{int(rec_lo*3.6)}–{int(rec_hi*3.8)}` words at `orus_clean`).",
            "- Limit uploads to **1 Short/day max**.",
            "- Prioritize **specific 'What If' absurd stories** and **action hero-glaze** over generic 'Plot Hole' complaints.",
        ]

    return "\n".join(lines) + "\n"


def append_history(dataset, source_label):
    ANALYTICS_DIR.mkdir(parents=True, exist_ok=True)
    exists = HISTORY_CSV.exists()
    ts = datetime.now().strftime("%Y-%m-%d %H:%M")
    with HISTORY_CSV.open("a", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        if not exists:
            w.writerow(["snapshot_at", "source", "video_id", "title", "published", "duration_s",
                        "views", "engaged_views", "stay_pct", "eng_avd_s", "eng_apv_pct", "subs", "ctr_pct"])
        for v in dataset["videos"]:
            w.writerow([ts, source_label, v["id"], v["title"], v["published"], v["duration"],
                        v["views"], v["engaged_views"], v["stay_pct"], v["eng_avd_s"],
                        v["eng_apv_pct"], v["subs"], v["ctr_pct"]])


def main():
    ap = argparse.ArgumentParser(description="Analyze YouTube Studio exports or API snapshots for The Cape Files.")
    ap.add_argument("--zip", help="Path to YouTube Studio export ZIP")
    ap.add_argument("--csv", help="Path to Table data.csv")
    ap.add_argument("--api", help="Path to API snapshot JSON from pull_yt_analytics.py")
    ap.add_argument("--public-json", default=str(API_DIR / "public_latest.json"), help="Optional yt-dlp public metadata JSON")
    ap.add_argument("--retention", help="Optional single-video Audience Retention CSV")
    ap.add_argument("--episode", help="Episode slug for mapping --retention cliffs to script.txt")
    ap.add_argument("--duration", type=float, help="Video duration in seconds (for --retention)")
    ap.add_argument("--no-history", action="store_true", help="Do not append to analytics/history.csv")
    args = ap.parse_args()

    if args.retention:
        res = analyze_retention_csv(args.retention, slug=args.episode, duration=args.duration)
        print(json.dumps(res, indent=2, ensure_ascii=False))
        return

    ANALYTICS_DIR.mkdir(parents=True, exist_ok=True)
    if args.api:
        src = args.api
        dataset = load_from_api_json(src)
    elif args.zip:
        src = args.zip
        dataset = load_from_zip(src)
    elif args.csv:
        src = args.csv
        dataset = load_from_table_csv(src)
    else:
        zips = sorted(INBOX_DIR.glob("*.zip"), key=lambda p: p.stat().st_mtime, reverse=True) if INBOX_DIR.exists() else []
        api_latest = API_DIR / "latest.json"
        if zips:
            src = str(zips[0])
            dataset = load_from_zip(src)
        elif api_latest.exists():
            src = str(api_latest)
            dataset = load_from_api_json(src)
        else:
            print("No ZIP in analytics/inbox/ and no analytics/api_snapshots/latest.json found.")
            print("Run: python3 scripts/pull_yt_analytics.py  (or drop a Studio ZIP in analytics/inbox/)")
            sys.exit(1)

    merge_public_json(dataset, args.public_json)
    report = build_report(dataset, Path(src).name)
    REPORT_PATH.write_text(report, encoding="utf-8")
    if not args.no_history:
        append_history(dataset, Path(src).name)
    print(report)
    print(f"Saved report -> {REPORT_PATH}")


if __name__ == "__main__":
    main()
