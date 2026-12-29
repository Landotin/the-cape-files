#!/usr/bin/env python3
"""export_studio_csv.py — Download YouTube Studio Analytics CSV via persistent Chrome profile.

Zero Google Cloud OAuth required! Uses your local `agent-browser` + Google Chrome
(same pattern as /home/jed/Large Storage/Clipping/scripts/schedule_yt.py) so you get
100% of Studio metrics including `Stayed to watch (%)` and `Engaged views`, then
automatically runs `scripts/analyze_shorts_export.py`.

Default persistent profile (does not collide with your open Chrome windows):
  ~/.config/the-cape-files/chrome-profile
Or pass an existing Chrome profile name via --profile (e.g. --profile "Default").

Usage:
  # 1. One-time login (opens headed Chrome; sign into The Cape Files Studio once)
  python3 scripts/export_studio_csv.py --login

  # 2. Automatic export + 2-Gate analysis
  python3 scripts/export_studio_csv.py

  # Optional: reuse an existing named Chrome profile or custom Studio Explore URL
  python3 scripts/export_studio_csv.py --profile "Default"
  python3 scripts/export_studio_csv.py --headless
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
ANALYTICS_DIR = REPO_ROOT / "analytics"
INBOX_DIR = ANALYTICS_DIR / "inbox"
DEBUG_PNG = ANALYTICS_DIR / "studio_export_debug.png"
DEBUG_SNAPSHOT = ANALYTICS_DIR / "studio_export_snapshot.txt"
DEFAULT_CHANNEL_ID = "UC4fHpU8EvVICQzt-xOxhibw"
DEFAULT_PROFILE_DIR = "Profile 6"  # Chrome profile "Ewan" (Google account: Trev Trex)
DEFAULT_CHROME = "/usr/bin/google-chrome"
DEFAULT_SESSION = "cape-yt-analytics"

# YouTube Studio Advanced Mode URL with Views + Stayed to watch (%) + Engaged views
DEFAULT_EXPLORE_URL = (
    f"https://studio.youtube.com/channel/{DEFAULT_CHANNEL_ID}"
    "/analytics/hub_overview/explore"
    f"?entity_type=CHANNEL&entity_id={DEFAULT_CHANNEL_ID}"
    "&time_period=4_weeks&explore_type=TABLE_AND_CHART"
    "&metrics_computation_type=DELTA&metric=EXTERNAL_VIEWS&granularity=DAY"
    "&t_metrics=SHORTS_FEED_IMPRESSIONS_VTR&t_metrics=ENGAGED_VIEWS"
    "&t_metrics=EXTERNAL_VIEWS&t_metrics=EXTERNAL_WATCH_TIME"
    "&t_metrics=SUBSCRIBERS_NET_CHANGE"
    "&t_metrics=VIDEO_THUMBNAIL_IMPRESSIONS"
    "&t_metrics=VIDEO_THUMBNAIL_IMPRESSIONS_VTR"
    "&dimension=VIDEO&o_column=EXTERNAL_VIEWS&o_direction=ANALYTICS_ORDER_DIRECTION_DESC"
)


def resolve_agent_browser():
    found = shutil.which("agent-browser")
    if found:
        return found
    for cand in sorted(Path.home().glob(".nvm/versions/node/*/bin/agent-browser"), reverse=True):
        if cand.exists():
            return str(cand)
    raise FileNotFoundError("agent-browser CLI not found on PATH or ~/.nvm/versions/node/*/bin/")


class StudioExporter:
    def __init__(self, profile, session=DEFAULT_SESSION, headless=False, chrome_exe=DEFAULT_CHROME):
        self.bin = resolve_agent_browser()
        self.session = session
        self.profile = str(profile)
        self.headless = headless
        self.chrome_exe = chrome_exe
        self.env = os.environ.copy()
        bin_dir = str(Path(self.bin).parent)
        if bin_dir not in self.env.get("PATH", ""):
            self.env["PATH"] = f"{bin_dir}:{self.env.get('PATH', '')}"
        self.env.setdefault("DISPLAY", ":1")

    def run(self, args, include_launch=False, timeout=60, check=True):
        cmd = [self.bin, "--session", self.session]
        if include_launch:
            cmd += ["--profile", self.profile]
            if self.chrome_exe and Path(self.chrome_exe).exists():
                cmd += ["--executable-path", self.chrome_exe]
            if not self.headless:
                cmd += ["--headed"]
        cmd += args
        proc = subprocess.run(cmd, env=self.env, capture_output=True, text=True, timeout=timeout)
        if check and proc.returncode != 0:
            msg = (proc.stderr or proc.stdout or "").strip()
            raise RuntimeError(f"agent-browser {' '.join(args)} failed (rc={proc.returncode}): {msg}")
        return proc.stdout.strip()

    def open_url(self, url):
        self.run(["open", url], include_launch=True, timeout=90)

    def eval_js(self, js, timeout=30):
        out = self.run(["eval", js], timeout=timeout)
        if not out:
            return None
        try:
            return json.loads(out)
        except json.JSONDecodeError:
            return out

    def current_url(self):
        return str(self.eval_js("location.href") or "")

    def save_debug(self):
        ANALYTICS_DIR.mkdir(parents=True, exist_ok=True)
        try:
            self.run(["screenshot", str(DEBUG_PNG)], timeout=30, check=False)
        except Exception:
            pass
        try:
            snap = self.run(["snapshot", "-i"], timeout=30, check=False)
            DEBUG_SNAPSHOT.write_text(snap, encoding="utf-8")
        except Exception:
            pass

    def close(self):
        try:
            self.run(["close"], timeout=20, check=False)
        except Exception:
            pass


def wait_for_js(exp, js, timeout=35, interval=1.5):
    deadline = time.time() + timeout
    while time.time() < deadline:
        val = exp.eval_js(js)
        if val:
            return val
        time.sleep(interval)
    return None


def find_newest_export(watch_dirs, since_ts, timeout=30):
    deadline = time.time() + timeout
    while time.time() < deadline:
        cands = []
        for d in watch_dirs:
            if not d.exists():
                continue
            for p in d.glob("*.zip"):
                if p.stat().st_mtime >= since_ts - 2 and p.stat().st_size > 200:
                    cands.append(p)
        if cands:
            cands.sort(key=lambda p: p.stat().st_mtime, reverse=True)
            return cands[0]
        time.sleep(1.0)
    return None


def main():
    ap = argparse.ArgumentParser(description="Export YouTube Studio CSV via persistent Chrome profile.")
    ap.add_argument("--login", action="store_true", help="Open headed Chrome to sign into YouTube Studio once")
    ap.add_argument("--profile", default=str(DEFAULT_PROFILE_DIR),
                    help="Chrome profile path or named profile (default: ~/.config/the-cape-files/chrome-profile)")
    ap.add_argument("--session", default=DEFAULT_SESSION, help="agent-browser session name")
    ap.add_argument("--url", default=DEFAULT_EXPLORE_URL, help="YouTube Studio Analytics Explore URL")
    ap.add_argument("--headless", action="store_true", help="Run headless after initial login")
    ap.add_argument("--no-analyze", action="store_true", help="Skip running analyze_shorts_export.py")
    ap.add_argument("--keep-open", action="store_true", help="Keep Chrome open after export")
    args = ap.parse_args()

    prof = args.profile
    if "/" in prof or prof.startswith("."):
        Path(prof).expanduser().mkdir(parents=True, exist_ok=True)
        prof = str(Path(prof).expanduser())

    exp = StudioExporter(prof, session=args.session, headless=(False if args.login else args.headless))
    if args.login:
        print(f"Opening YouTube Studio using profile: {prof}")
        print("Sign into The Cape Files account, confirm the Analytics table loads, then return here.")
        exp.open_url(args.url)
        try:
            input("\nPress Enter once YouTube Studio Analytics is visible to save & close... ")
        except EOFError:
            pass
        print(f"Saved session (last URL: {exp.current_url()}).")
        exp.close()
        return

    INBOX_DIR.mkdir(parents=True, exist_ok=True)
    downloads_dir = Path.home() / "Downloads"
    started_at = time.time()

    try:
        print(f"Opening YouTube Studio Analytics Explore ({prof})...")
        exp.open_url(args.url)
        time.sleep(3.5)

        url = exp.current_url()
        if "accounts.google.com" in url:
            exp.save_debug()
            print(
                "\n[AUTH NEEDED] YouTube Studio is not signed in on this profile.\n"
                f"Run once:\n  python3 scripts/export_studio_csv.py --login --profile \"{args.profile}\"",
                file=sys.stderr,
            )
            sys.exit(2)

        # Wait for Export current view button to appear in Studio Explore UI
        export_btn_js = r"""
        (() => {
          const all = [...document.querySelectorAll('button, ytcp-icon-button, [role="button"]')];
          const match = all.find(el => {
            const label = ((el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('title') || '') + ' ' + (el.textContent || '')).toLowerCase();
            return label.includes('export current view') || label === 'export';
          });
          if (!match) return false;
          match.click();
          return true;
        })()
        """
        clicked = wait_for_js(exp, export_btn_js, timeout=30)
        if not clicked:
            exp.save_debug()
            print(
                f"[ERROR] Could not find 'Export current view' button on {url}.\n"
                f"Saved debug screenshot -> {DEBUG_PNG}\n"
                f"Saved snapshot -> {DEBUG_SNAPSHOT}",
                file=sys.stderr,
            )
            sys.exit(1)

        time.sleep(1.2)

        # Click "Comma-separated values (.csv)" option in export dropdown
        csv_opt_js = r"""
        (() => {
          const isMatch = (el) => {
            const t = (el.textContent || '').trim().toLowerCase();
            return t.includes('comma-separated values') || t === 'csv' || t.includes('(.csv)');
          };
          const menuItems = [...document.querySelectorAll('tp-yt-paper-item, [role="menuitem"], ytcp-text-menu-item, li')];
          let hit = menuItems.find(isMatch);
          if (!hit) {
            const leaves = [...document.querySelectorAll('div, span, button')].filter(el => el.children.length === 0);
            hit = leaves.find(isMatch);
          }
          if (!hit) return false;
          hit.click();
          return true;
        })()
        """
        clicked_csv = wait_for_js(exp, csv_opt_js, timeout=15)
        if not clicked_csv:
            exp.save_debug()
            print(
                f"[ERROR] Export menu opened, but could not click 'Comma-separated values (.csv)'.\n"
                f"Saved debug screenshot -> {DEBUG_PNG}\n"
                f"Saved snapshot -> {DEBUG_SNAPSHOT}",
                file=sys.stderr,
            )
            sys.exit(1)

        print("Clicked CSV export; waiting for ZIP download...")
        zip_path = find_newest_export([downloads_dir, INBOX_DIR], started_at, timeout=35)
        if not zip_path:
            exp.save_debug()
            print(
                f"[ERROR] Timed out waiting for downloaded .zip in {downloads_dir} or {INBOX_DIR}.\n"
                f"Saved debug screenshot -> {DEBUG_PNG}",
                file=sys.stderr,
            )
            sys.exit(1)

        stamp = time.strftime("%Y-%m-%d_%H%M")
        dest = INBOX_DIR / f"studio_export_{stamp}.zip"
        if zip_path.resolve() != dest.resolve():
            shutil.copy2(zip_path, dest)
        print(f"Downloaded Studio export -> {dest} ({dest.stat().st_size:,} bytes)")

        if not args.no_analyze:
            analyzer = REPO_ROOT / "scripts" / "analyze_shorts_export.py"
            subprocess.run([sys.executable, str(analyzer), "--zip", str(dest)], check=False)
    finally:
        if not args.keep_open:
            exp.close()


if __name__ == "__main__":
    main()
