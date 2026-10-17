#!/usr/bin/env bash
# Link every skill in this repo into Claude Code.
#   ./install.sh            symlink into ~/.claude/skills   (edit here, live there)
#   ./install.sh --copy     copy instead of symlink
#   ./install.sh --project  install into ./.claude/skills of the current directory
# Only folders named like a skill in this repo are touched; everything else in
# the target folder is left as it is.
set -euo pipefail

MODE=link; TARGET="$HOME/.claude/skills"
for a in "$@"; do
  case "$a" in
    --copy) MODE=copy ;;
    --project) TARGET="$PWD/.claude/skills" ;;
    *) echo "unknown option: $a"; exit 1 ;;
  esac
done

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
mkdir -p "$TARGET"

for dir in "$REPO"/skills/*/; do
  name="$(basename "$dir")"
  dest="$TARGET/$name"
  [ -f "$dir/SKILL.md" ] || { echo "  skip $name (no SKILL.md)"; continue; }
  # A link is removed as a link (no trailing slash), never followed into the skill.
  if [ -L "$dest" ]; then rm "$dest"; elif [ -e "$dest" ]; then rm -rf "$dest"; fi
  if [ "$MODE" = link ]; then ln -s "${dir%/}" "$dest"
  else cp -r "${dir%/}" "$dest"; fi
  # ln -s succeeds even when the target does not exist, so verify rather than trust.
  if [ ! -f "$dest/SKILL.md" ]; then
    echo "  FAILED $name: $dest/SKILL.md not reachable"; exit 1
  fi
  made=$MODE
  # Git Bash on Windows turns ln -s into a plain copy unless native symlinks are
  # enabled, so say what was really made. install.ps1 links there instead.
  if [ "$MODE" = link ] && [ ! -L "$dest" ]; then
    made="copy (ln -s made a copy here; on Windows, install.ps1 makes a link)"
  fi
  echo "  $made  $name -> $dest"
done

echo
echo "Done. Restart Claude Code; skills load at startup."
