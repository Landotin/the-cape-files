#!/usr/bin/env python3
"""pull_yt_analytics.py — Automated read-only YouTube Analytics fetcher for The Cape Files.

Supports two modes:
  1. Full OAuth API mode (default):
     Uses free Google YouTube Data API v3 + YouTube Analytics API with READ-ONLY scopes
     (youtube.readonly + yt-analytics.readonly). Fetches views, engagedViews (when
     available), watch time, averageViewDuration, averageViewPercentage, subs gained/lost,
     and 100-point per-video audience retention curves — then runs analyze_shorts_export.py.
  2. Public-only mode (--public-only):
     Zero OAuth setup! Uses local yt-dlp to pull live public views, likes, comments,
     durations, and upload dates into analytics/api_snapshots/public_latest.json.

Credentials live OUTSIDE git:
  ~/.config/the-cape-files/youtube_client_secret.json
  ~/.config/the-cape-files/youtube_token.json

Usage:
  python3 scripts/pull_yt_analytics.py --check
  python3 scripts/pull_yt_analytics.py --public-only
  python3 scripts/pull_yt_analytics.py --days 30 --max-videos 25
"""

import argparse
import csv
import json
import re
import subprocess
import sys
from datetime import date, datetime, timedelta
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
ANALYTICS_DIR = REPO_ROOT / "analytics"
API_DIR = ANALYTICS_DIR / "api_snapshots"
DEFAULT_CHANNEL_URL = "https://www.youtube.com/channel/UC4fHpU8EvVICQzt-xOxhibw"

CONFIG_DIR = Path.home() / ".config" / "the-cape-files"
CLIENT_SECRET_PATH = CONFIG_DIR / "youtube_client_secret.json"
TOKEN_PATH = CONFIG_DIR / "youtube_token.json"

SCOPES = [
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]

SETUP_HELP = f"""
One-time YouTube Analytics API Setup (free, read-only, ~3 min):
  1. Install Python packages:
       pip install google-api-python-client google-auth-oauthlib
  2. Open Google Cloud Console -> create/select a project -> enable BOTH APIs:
       - YouTube Data API v3
       - YouTube Analytics API
  3. APIs & Services -> Credentials -> Create Credentials -> OAuth client ID
       - Application type: Desktop app
       - Download the JSON file
  4. Save that file to:
       {CLIENT_SECRET_PATH}
  5. Run:
       python3 scripts/pull_yt_analytics.py
     (A browser window will open once to approve read-only access; token caches locally.)

Tip: Zero setup right now? Run:
  python3 scripts/pull_yt_analytics.py --public-only
"""


def parse_iso8601_duration(s):
    m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", s or "")
    if not m:
        return 0
    h, mi, sec = (int(x or 0) for x in m.groups())
    return h * 3600 + mi * 60 + sec


def check_status():
    print("=== The Cape Files — YouTube Analytics Setup Check ===")
    deps_ok = True
    for mod in ("googleapiclient", "google_auth_oauthlib", "google.oauth2"):
        try:
            __import__(mod)
            print(f"  [OK]      python module: {mod}")
        except ImportError:
            deps_ok = False
            print(f"  [MISSING] python module: {mod}")
    print(f"  [{'OK' if CLIENT_SECRET_PATH.exists() else 'MISSING'}] client secret: {CLIENT_SECRET_PATH}")
    print(f"  [{'OK' if TOKEN_PATH.exists() else 'PENDING'}] cached token:  {TOKEN_PATH}")
    ytdlp_ok = subprocess.run(["which", "yt-dlp"], capture_output=True).returncode == 0
    print(f"  [{'OK' if ytdlp_ok else 'MISSING'}] yt-dlp (public-only mode)")
    if not deps_ok or not CLIENT_SECRET_PATH.exists():
        print(SETUP_HELP)
        return False
    return True


def run_public_only(channel_url, max_videos):
    API_DIR.mkdir(parents=True, exist_ok=True)
    shorts_url = channel_url.rstrip("/") + "/shorts"
    print(f"Fetching public Shorts list via yt-dlp: {shorts_url}")
    proc = subprocess.run(
        ["yt-dlp", "--flat-playlist", "-J", shorts_url],
        capture_output=True, text=True, check=False,
    )
    if proc.returncode != 0:
        print(f"yt-dlp failed: {proc.stderr[:400]}", file=sys.stderr)
        sys.exit(1)
    listing = json.loads(proc.stdout)
    entries = (listing.get("entries") or [])[:max_videos]
    videos = []
    for e in entries:
        vid = e.get("id")
        if not vid:
            continue
        meta_proc = subprocess.run(
            ["yt-dlp", "--skip-download", "--print",
             "%(id)s\t%(upload_date)s\t%(duration)s\t%(view_count)s\t%(like_count)s\t%(comment_count)s\t%(title)s",
             f"https://www.youtube.com/shorts/{vid}"],
            capture_output=True, text=True, check=False,
        )
        if meta_proc.returncode == 0 and meta_proc.stdout.strip():
            parts = meta_proc.stdout.strip().splitlines()[-1].split("\t")
            if len(parts) >= 7:
                _, udate, dur, views, likes, comments, title = parts[:7]
                videos.append({
                    "id": vid,
                    "title": title,
                    "published_at": f"{udate[:4]}-{udate[4:6]}-{udate[6:8]}" if len(udate) == 8 else udate,
                    "duration": int(float(dur)) if dur.replace(".", "").isdigit() else 0,
                    "views": int(views) if views.isdigit() else 0,
                    "likes": int(likes) if likes.isdigit() else None,
                    "comments": int(comments) if comments.isdigit() else None,
                })
                print(f"  {vid} | views={views:>5} | likes={likes:>3} | cmt={comments:>2} | {title[:55]}")
    out = {
        "fetched_at": datetime.now().isoformat(timespec="seconds"),
        "mode": "public_yt_dlp",
        "channel_url": channel_url,
        "videos": videos,
    }
    out_path = API_DIR / "public_latest.json"
    out_path.write_text(json.dumps(out, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"Saved {len(videos)} videos -> {out_path}")


def get_credentials():
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials
    from google_auth_oauthlib.flow import InstalledAppFlow

    CONFIG_DIR.mkdir(parents=True, exist_ok=True)
    creds = None
    if TOKEN_PATH.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN_PATH), SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not CLIENT_SECRET_PATH.exists():
                print(SETUP_HELP, file=sys.stderr)
                sys.exit(1)
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET_PATH), SCOPES)
            creds = flow.run_local_server(port=0)
        TOKEN_PATH.write_text(creds.to_json(), encoding="utf-8")
    return creds


def fetch_api_analytics(days, max_videos):
    from googleapiclient.discovery import build
    from googleapiclient.errors import HttpError

    creds = get_credentials()
    yt = build("youtube", "v3", credentials=creds)
    yta = build("youtubeAnalytics", "v2", credentials=creds)

    ch = yt.channels().list(part="id,snippet,contentDetails", mine=True).execute()
    items = ch.get("items") or []
    if not items:
        raise RuntimeError("No YouTube channel found for the authorized Google account.")
    ch_id = items[0]["id"]
    ch_title = items[0]["snippet"]["title"]
    uploads_pl = items[0]["contentDetails"]["relatedPlaylists"]["uploads"]
    print(f"Authorized channel: {ch_title} ({ch_id})")

    # Gather recent uploaded video IDs
    vid_ids = []
    page_token = None
    while len(vid_ids) < max_videos:
        resp = yt.playlistItems().list(
            part="contentDetails",
            playlistId=uploads_pl,
            maxResults=min(50, max_videos - len(vid_ids)),
            pageToken=page_token,
        ).execute()
        for it in resp.get("items", []):
            vid_ids.append(it["contentDetails"]["videoId"])
        page_token = resp.get("nextPageToken")
        if not page_token:
            break

    # Fetch video metadata + live public stats
    meta = {}
    for i in range(0, len(vid_ids), 50):
        chunk = vid_ids[i:i + 50]
        resp = yt.videos().list(part="snippet,contentDetails,statistics", id=",".join(chunk)).execute()
        for it in resp.get("items", []):
            meta[it["id"]] = {
                "id": it["id"],
                "title": it["snippet"]["title"],
                "published_at": it["snippet"]["publishedAt"],
                "duration": parse_iso8601_duration(it["contentDetails"]["duration"]),
                "views_live": int(it["statistics"].get("viewCount", 0)),
                "likes_live": int(it["statistics"].get("likeCount", 0)),
                "comments_live": int(it["statistics"].get("commentCount", 0)),
            }

    end_d = date.today().isoformat()
    start_d = (date.today() - timedelta(days=days)).isoformat()

    # Core analytics query (widely supported)
    base_metrics = (
        "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,"
        "likes,comments,shares,subscribersGained,subscribersLost"
    )
    rows_by_id = {}
    resp = yta.reports().query(
        ids=f"channel=={ch_id}",
        startDate=start_d,
        endDate=end_d,
        dimensions="video",
        metrics=base_metrics,
        filters=f"video=={','.join(vid_ids)}",
        maxResults=200,
        sort="-views",
    ).execute()
    cols = [h["name"] for h in resp.get("columnHeaders", [])]
    for r in resp.get("rows", []):
        row = dict(zip(cols, r))
        rows_by_id[row["video"]] = row

    # Optional engagedViews query (graceful fallback if unsupported by API/channel)
    engaged_by_id = {}
    try:
        er = yta.reports().query(
            ids=f"channel=={ch_id}",
            startDate=start_d,
            endDate=end_d,
            dimensions="video",
            metrics="engagedViews",
            filters=f"video=={','.join(vid_ids)}",
            maxResults=200,
        ).execute()
        for r in er.get("rows", []):
            engaged_by_id[r[0]] = int(r[1])
        print("Fetched engagedViews from YouTube Analytics API.")
    except HttpError as e:
        print(f"[INFO] engagedViews not returned by API ({e.resp.status}); using Studio ZIP if needed for Stayed-to-Watch %.")

    # Fetch 100-point retention curve for each Short
    retention_curves = {}
    for vid in vid_ids:
        m = meta.get(vid, {})
        if m.get("duration", 0) <= 0 or m.get("duration", 0) > 180:
            continue
        try:
            rr = yta.reports().query(
                ids=f"channel=={ch_id}",
                startDate=start_d,
                endDate=end_d,
                dimensions="elapsedVideoTimeRatio",
                metrics="audienceWatchRatio,relativeRetentionPerformance",
                filters=f"video=={vid}",
            ).execute()
            if rr.get("rows"):
                retention_curves[vid] = [[float(r[0]), float(r[1])] for r in rr["rows"]]
        except HttpError:
            pass

    videos = []
    for vid in vid_ids:
        m = meta.get(vid)
        if not m:
            continue
        a = rows_by_id.get(vid, {})
        videos.append({
            "id": vid,
            "title": m["title"],
            "published_at": m["published_at"],
            "duration": m["duration"],
            "views": int(a.get("views", m["views_live"])),
            "engaged_views": engaged_by_id.get(vid),
            "stay_pct": None,  # Not exposed publicly by YouTube Analytics API; merge via Studio ZIP if desired
            "estimated_minutes_watched": float(a.get("estimatedMinutesWatched", 0)),
            "average_view_duration_s": float(a.get("averageViewDuration", 0)),
            "average_view_percentage": float(a.get("averageViewPercentage", 0)),
            "subscribers_gained": int(a.get("subscribersGained", 0)),
            "subscribers_lost": int(a.get("subscribersLost", 0)),
            "likes": int(a.get("likes", m["likes_live"])),
            "comments": int(a.get("comments", m["comments_live"])),
            "shares": int(a.get("shares", 0)),
        })

    API_DIR.mkdir(parents=True, exist_ok=True)
    snap = {
        "fetched_at": datetime.now().isoformat(timespec="seconds"),
        "channel_id": ch_id,
        "channel_title": ch_title,
        "window": {"start": start_d, "end": end_d},
        "videos": videos,
        "retention_curves": retention_curves,
    }
    dated = API_DIR / f"{date.today().isoformat()}.json"
    latest = API_DIR / "latest.json"
    dated.write_text(json.dumps(snap, indent=2, ensure_ascii=False), encoding="utf-8")
    latest.write_text(json.dumps(snap, indent=2, ensure_ascii=False), encoding="utf-8")

    # Also write a Studio-like CSV for easy spreadsheet viewing
    csv_out = API_DIR / "latest_table.csv"
    with csv_out.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["Content", "Video title", "Video publish time", "Duration", "Views",
                    "Engaged views", "Watch time (hours)", "AVD (s)", "APV (%)", "Subs net", "Likes", "Comments"])
        for v in videos:
            w.writerow([v["id"], v["title"], v["published_at"][:10], v["duration"], v["views"],
                        v["engaged_views"] if v["engaged_views"] is not None else "",
                        round(v["estimated_minutes_watched"] / 60.0, 4),
                        v["average_view_duration_s"], v["average_view_percentage"],
                        v["subscribers_gained"] - v["subscribers_lost"], v["likes"], v["comments"]])

    print(f"Saved API snapshot ({len(videos)} videos, {len(retention_curves)} retention curves) -> {latest}")
    # Automatically run the 2-Gate analyzer
    analyzer = REPO_ROOT / "scripts" / "analyze_shorts_export.py"
    if analyzer.exists():
        subprocess.run([sys.executable, str(analyzer), "--api", str(latest)], check=False)


def main():
    ap = argparse.ArgumentParser(description="Fetch read-only YouTube Analytics automatically for The Cape Files.")
    ap.add_argument("--check", action="store_true", help="Check local Python dependencies and OAuth setup")
    ap.add_argument("--public-only", action="store_true", help="Fetch public metrics only via yt-dlp (no OAuth)")
    ap.add_argument("--channel-url", default=DEFAULT_CHANNEL_URL, help="Channel URL for --public-only mode")
    ap.add_argument("--days", type=int, default=30, help="Lookback window in days (default: 30)")
    ap.add_argument("--max-videos", type=int, default=25, help="Max recent uploads to fetch (default: 25)")
    args = ap.parse_args()

    if args.check:
        sys.exit(0 if check_status() else 1)
    if args.public_only:
        run_public_only(args.channel_url, args.max_videos)
        return
    fetch_api_analytics(args.days, args.max_videos)


if __name__ == "__main__":
    main()
