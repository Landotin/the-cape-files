#!/usr/bin/env python3
"""Sync large episode media (.wav/.mp4) between local repo and Google Drive via `gdrive` CLI.

Defaults:
- Skips `assets/audio/tests/` scratch takes unless --include-tests is passed.
- Reads/writes the shared Drive root folder ID from `colab/drive_config.json`.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
CONFIG_PATH = ROOT / "colab" / "drive_config.json"
DEFAULT_FOLDER_NAME = "The Cape Files Media"
MEDIA_EXTS = {".mp4", ".wav"}


def run_gdrive(args: list[str], expect_json: bool = False, retries: int = 4) -> str | dict | list:
    cmd = ["gdrive", *args]
    if expect_json and "--json" not in cmd:
        cmd.append("--json")
    for attempt in range(retries):
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode == 0:
            out = proc.stdout.strip()
            if expect_json:
                return json.loads(out) if out else {}
            return out
        err = proc.stderr or proc.stdout
        if ("RATE_LIMIT_EXCEEDED" in err or "rateLimitExceeded" in err) and attempt < retries - 1:
            wait_s = 15 * (attempt + 1)
            print(f"[rate-limit] waiting {wait_s}s before retry ({attempt + 1}/{retries - 1})...", flush=True)
            time.sleep(wait_s)
            continue
        raise RuntimeError(f"gdrive command failed ({' '.join(cmd)}):\n{err}")
    raise RuntimeError(f"gdrive command failed after {retries} retries: {' '.join(cmd)}")


def extract_id(obj) -> str:
    if isinstance(obj, dict):
        if "id" in obj:
            return obj["id"]
        if "file" in obj and isinstance(obj["file"], dict) and "id" in obj["file"]:
            return obj["file"]["id"]
    raise RuntimeError(f"Could not extract Drive ID from output: {obj!r}")


def list_children(parent_id: str) -> list[dict]:
    data = run_gdrive(["readonly", "ls", parent_id, "--max", "0"], expect_json=True)
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        return data.get("files", data.get("items", []))
    return []


def ensure_folder(name: str, parent_id: str | None = None, cache: dict | None = None) -> str:
    key = (parent_id or "ROOT", name)
    if cache is not None and key in cache:
        return cache[key]
    if parent_id:
        for item in list_children(parent_id):
            if item.get("name") == name and "folder" in str(item.get("mimeType", item.get("type", ""))).lower():
                fid = item["id"]
                if cache is not None:
                    cache[key] = fid
                return fid
    args = ["mutate", "mkdir", name]
    if parent_id:
        args.extend(["--parent", parent_id])
    out = run_gdrive(args)
    # Try parsing ID from JSON or text line
    fid = None
    try:
        fid = extract_id(json.loads(out))
    except Exception:
        # Look up by listing parent or searching
        if parent_id:
            for item in list_children(parent_id):
                if item.get("name") == name:
                    fid = item["id"]
                    break
        else:
            found = run_gdrive(["readonly", "search", "--name-exact", name], expect_json=True)
            items = found if isinstance(found, list) else found.get("files", [])
            for item in items:
                if item.get("name") == name:
                    fid = item["id"]
                    break
    if not fid:
        raise RuntimeError(f"Created folder {name!r} but could not resolve its ID: {out}")
    if cache is not None:
        cache[key] = fid
    return fid


def load_config() -> dict:
    if CONFIG_PATH.exists():
        return json.loads(CONFIG_PATH.read_text(encoding="utf-8"))
    return {"folder_name": DEFAULT_FOLDER_NAME, "root_folder_id": None}


def save_config(cfg: dict) -> None:
    CONFIG_PATH.parent.mkdir(parents=True, exist_ok=True)
    CONFIG_PATH.write_text(json.dumps(cfg, indent=2) + "\n", encoding="utf-8")


def collect_local_media(episode: str | None, include_tests: bool, skip_full_doom: bool) -> list[pathlib.Path]:
    base = ROOT / "episodes" / episode if episode else ROOT / "episodes"
    files: list[pathlib.Path] = []
    for p in sorted(base.rglob("*")):
        if not p.is_file() or p.suffix.lower() not in MEDIA_EXTS:
            continue
        rel = p.relative_to(ROOT).as_posix()
        if not include_tests and "/assets/audio/tests/" in rel:
            continue
        if skip_full_doom and rel.endswith("episodes/doctor-doom/out/doctor_doom_full_16x9.mp4"):
            continue
        files.append(p)
    return files


def cmd_upload(args: argparse.Namespace) -> None:
    cfg = load_config()
    folder_id = args.folder_id or cfg.get("root_folder_id")
    if not folder_id:
        folder_id = ensure_folder(cfg.get("folder_name", DEFAULT_FOLDER_NAME))
        cfg["root_folder_id"] = folder_id
        save_config(cfg)
    print(f"Drive root folder ID: {folder_id}")

    files = collect_local_media(args.episode, args.include_tests, args.skip_full_doom)
    total_mb = sum(f.stat().st_size for f in files) / (1024 * 1024)
    print(f"Found {len(files)} media files ({total_mb:.1f} MB)")
    if args.dry_run:
        for f in files:
            print("  ", f.relative_to(ROOT).as_posix(), f"({f.stat().st_size / 1048576:.1f} MB)")
        return

    folder_cache: dict = {}
    children_cache: dict[str, dict[str, dict]] = {}

    def get_children_map(pid: str) -> dict[str, dict]:
        if pid not in children_cache:
            children_cache[pid] = {c["name"]: c for c in list_children(pid)}
        return children_cache[pid]

    uploaded = 0
    skipped = 0
    for f in files:
        rel_parts = f.relative_to(ROOT).parts  # e.g. ('episodes', 'reed-richards-fraud', 'out', 'x.mp4')
        parent = folder_id
        for part in rel_parts[:-1]:
            parent = ensure_folder(part, parent, folder_cache)
        existing = get_children_map(parent).get(f.name)
        if existing and not args.overwrite:
            # Skip if already present with same byte size (when reported)
            sz = existing.get("size")
            if sz is None or int(sz) == f.stat().st_size:
                skipped += 1
                print(f"[skip] {f.relative_to(ROOT).as_posix()}")
                continue
        if existing and args.overwrite:
            run_gdrive(["mutate", "update", existing["id"], str(f)])
            print(f"[update] {f.relative_to(ROOT).as_posix()}")
        else:
            run_gdrive(["mutate", "upload", str(f), "--parent", parent])
            print(f"[upload] {f.relative_to(ROOT).as_posix()}")
            children_cache.pop(parent, None)
        uploaded += 1
    print(f"Done. Uploaded/updated: {uploaded}, skipped: {skipped}")


def cmd_download(args: argparse.Namespace) -> None:
    cfg = load_config()
    folder_id = args.folder_id or cfg.get("root_folder_id")
    if not folder_id:
        sys.exit("No root_folder_id configured in colab/drive_config.json (pass --folder-id).")

    def walk(fid: str, rel_prefix: pathlib.Path) -> None:
        for item in list_children(fid):
            name = item["name"]
            rel = rel_prefix / name
            is_folder = "folder" in str(item.get("mimeType", item.get("type", ""))).lower()
            if is_folder:
                if args.episode and rel_prefix == pathlib.Path("episodes") and name != args.episode:
                    continue
                walk(item["id"], rel)
            else:
                dest = ROOT / rel
                if dest.exists() and not args.overwrite:
                    continue
                dest.parent.mkdir(parents=True, exist_ok=True)
                print(f"[download] {rel.as_posix()}")
                run_gdrive(["readonly", "download", item["id"], "--out", str(dest)])

    walk(folder_id, pathlib.Path("."))
    print("Download complete.")


def main() -> None:
    ap = argparse.ArgumentParser(description="Sync The Cape Files media with Google Drive.")
    sub = ap.add_subparsers(dest="cmd", required=True)

    up = sub.add_parser("upload", help="Upload local .wav/.mp4 files to Google Drive")
    up.add_argument("--episode", help="Only sync one episode slug")
    up.add_argument("--folder-id", help="Override Drive root folder ID")
    up.add_argument("--include-tests", action="store_true", help="Include assets/audio/tests/ takes")
    up.add_argument("--skip-full-doom", action="store_true", help="Skip doctor_doom_full_16x9.mp4 (806 MB)")
    up.add_argument("--overwrite", action="store_true", help="Update existing files in place")
    up.add_argument("--dry-run", action="store_true", help="List files without uploading")
    up.set_defaults(func=cmd_upload)

    dl = sub.add_parser("download", help="Download .wav/.mp4 files from Google Drive")
    dl.add_argument("--episode", help="Only download one episode slug")
    dl.add_argument("--folder-id", help="Override Drive root folder ID")
    dl.add_argument("--overwrite", action="store_true", help="Overwrite existing local files")
    dl.set_defaults(func=cmd_download)

    args = ap.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
