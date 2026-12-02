#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
PIN=29a0ba402f904c13e98685dddc42e9413c928d7c
REPO="$PWD/.cache/stickman-video-director"
if [ ! -f "$REPO/.source-commit" ] || [ "$(cat "$REPO/.source-commit")" != "$PIN" ]; then
  mkdir -p "$REPO"
  ARCHIVE="$PWD/.cache/stickman-video-director-$PIN.tar.gz"
  curl --fail --show-error --location --output "$ARCHIVE" "https://codeload.github.com/kaomei/stickman-video-director/tar.gz/$PIN"
  tar -xzf "$ARCHIVE" --strip-components=1 -C "$REPO"
  printf '%s\n' "$PIN" > "$REPO/.source-commit"
fi
npm ci --prefix "$REPO/skills/directing-stickman-videos" --no-audit --no-fund
printf 'Pinned skill available at %s\n' "$REPO/skills/directing-stickman-videos"
