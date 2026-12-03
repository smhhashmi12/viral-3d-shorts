#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
PIN=29a0ba402f904c13e98685dddc42e9413c928d7c
REPO="${SKILL_CACHE_DIR:-$PWD/.cache/stickman-video-director}"

if [ -f "$REPO/.source-commit" ] && [ "$(cat "$REPO/.source-commit")" = "$PIN" ] && [ -f "$REPO/skills/directing-stickman-videos/scripts/autopilot-core.mjs" ]; then
  if [ -d "$REPO/.git" ] && [ "$(git -C "$REPO" rev-parse HEAD)" != "$PIN" ]; then
    echo 'Skill cache commit does not match the pinned revision.' >&2; exit 1
  fi
else
  if [ -e "$REPO" ]; then
    echo "Skill cache is incomplete or has a different revision: $REPO" >&2
    echo 'Remove or relocate that cache explicitly, then run setup again.' >&2; exit 1
  fi
  mkdir -p "$(dirname "$REPO")"
  TMP=$(mktemp -d "$(dirname "$REPO")/stickman-download.XXXXXXXX")
  trap 'rm -rf "$TMP"' EXIT
  # The upstream archive includes unrelated, very large reference libraries.
  # Fetch only this skill's scripts, references and B2/B1/fonts assets.
  git clone --filter=blob:none --no-checkout --depth=1 https://github.com/kaomei/stickman-video-director.git "$TMP/repo"
  git -C "$TMP/repo" sparse-checkout init --no-cone
  printf '%s\n' \
    '/LICENSE' \
    '/skills/directing-stickman-videos/SKILL.md' \
    '/skills/directing-stickman-videos/package.json' \
    '/skills/directing-stickman-videos/package-lock.json' \
    '/skills/directing-stickman-videos/scripts/' \
    '/skills/directing-stickman-videos/references/' \
    '/skills/directing-stickman-videos/assets/fonts/' \
    '/skills/directing-stickman-videos/assets/b1/' \
    '/skills/directing-stickman-videos/assets/b2/' > "$TMP/repo/.git/info/sparse-checkout"
  git -C "$TMP/repo" fetch --depth=1 --filter=blob:none origin "$PIN"
  git -C "$TMP/repo" checkout --detach FETCH_HEAD
  [ "$(git -C "$TMP/repo" rev-parse HEAD)" = "$PIN" ]
  printf '%s\n' "$PIN" > "$TMP/repo/.source-commit"
  mv "$TMP/repo" "$REPO"
fi
npm ci --prefix "$REPO/skills/directing-stickman-videos" --no-audit --no-fund
printf 'Pinned B2 skill available at %s\n' "$REPO/skills/directing-stickman-videos"
