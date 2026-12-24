#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_ROOT"

# Ensure ~/.local/bin is persisted on PATH for non-interactive shells too
if [ -f "$HOME/.bashrc" ]; then
  sed -i '/case \$- in/,/esac/d' "$HOME/.bashrc" 2>/dev/null || true
  grep -qxF 'export PATH="$HOME/.local/bin:$PATH"' "$HOME/.bashrc" || echo 'export PATH="$HOME/.local/bin:$PATH"' >> "$HOME/.bashrc"
fi
mkdir -p "$HOME/.local/bin"
export PATH="$HOME/.local/bin:$PATH"

# 1. System packages: ffmpeg (with librubberband/alimiter/ebur128) & fallback fonts
NEED_APT=()
command -v ffmpeg >/dev/null 2>&1 || NEED_APT+=(ffmpeg)
[ -f /usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf ] || NEED_APT+=(fonts-dejavu-core)
[ -f /usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf ] || NEED_APT+=(fonts-liberation)

if [ "${#NEED_APT[@]}" -gt 0 ]; then
  echo "Installing system packages: ${NEED_APT[*]}"
  sudo DEBIAN_FRONTEND=noninteractive apt-get update -qq
  sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq "${NEED_APT[@]}"
fi

# 2. Bob 3D (bundled static x86-64 binary)
if [ -f "$REPO_ROOT/tools/bin/bob" ]; then
  chmod +x "$REPO_ROOT/tools/bin/bob"
  ln -sfn "$REPO_ROOT/tools/bin/bob" "$HOME/.local/bin/bob"
fi

# 3. Node.js dependencies (three, esbuild, hyperframes)
if [ -f "$REPO_ROOT/package-lock.json" ]; then
  npm ci --no-audit --no-fund
else
  npm install --no-audit --no-fund
fi

# 4. Python audio, alignment, image & media libraries
PY_PKGS=()
python3 -c "import numpy" >/dev/null 2>&1 || PY_PKGS+=(numpy)
python3 -c "import scipy" >/dev/null 2>&1 || PY_PKGS+=(scipy)
python3 -c "import PIL" >/dev/null 2>&1 || PY_PKGS+=(pillow)
python3 -c "import faster_whisper" >/dev/null 2>&1 || PY_PKGS+=(faster-whisper)
python3 -c "import yt_dlp" >/dev/null 2>&1 || PY_PKGS+=(yt-dlp)

if [ "${#PY_PKGS[@]}" -gt 0 ]; then
  echo "Installing Python packages: ${PY_PKGS[*]}"
  pip install --no-input --quiet "${PY_PKGS[@]}"
fi

# 5. Google Colab CLI (isolated via uv tool when available)
if ! command -v colab >/dev/null 2>&1; then
  if command -v uv >/dev/null 2>&1; then
    uv tool install google-colab-cli
  elif command -v pipx >/dev/null 2>&1; then
    pipx install google-colab-cli
  else
    pip install --no-input --quiet google-colab-cli
  fi
fi

echo "Environment setup complete:"
echo "  bob:         $(command -v bob || echo MISSING)"
echo "  colab:       $(command -v colab || echo MISSING)"
echo "  yt-dlp:      $(command -v yt-dlp || echo MISSING)"
echo "  ffmpeg:      $(command -v ffmpeg || echo MISSING)"
echo "  hyperframes: $(npx --no-install hyperframes --version 2>/dev/null || echo MISSING)"
