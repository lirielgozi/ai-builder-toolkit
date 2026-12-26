#!/usr/bin/env bash
# Link every skill in this repo into Claude Code.
#   ./install.sh            symlink into ~/.claude/skills   (edit here, live there)
#   ./install.sh --copy     copy instead of symlink
#   ./install.sh --project  install into ./.claude/skills of the current directory
#   ./install.sh --skill ui-craft   only this skill (repeat it for more)
#   ./install.sh --force    replace a real folder with a skill's name; the old
#                           folder is moved to skills-backup, next to the skills
#                           folder, so Claude Code does not load it twice
# Only folders named like a skill in this repo are touched; everything else in
# the target folder is left as it is. An existing link is replaced (only the
# link is removed); a real folder is left alone unless --force is given.
# When CLAUDE_CONFIG_DIR is set, it is used in place of ~/.claude.
set -euo pipefail

MODE="link"; TARGET="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills"; FORCE=0; ONLY=""
while [ $# -gt 0 ]; do
  case "$1" in
    --copy) MODE=copy ;;
    --project) TARGET="$PWD/.claude/skills" ;;
    --force) FORCE=1 ;;
    --skill) [ $# -ge 2 ] || { echo "--skill needs a name"; exit 1; }
      ONLY="$ONLY $2"; shift ;;
    *) echo "unknown option: $1"; exit 1 ;;
  esac
  shift
done

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
for name in $ONLY; do
  [ -f "$REPO/skills/$name/SKILL.md" ] || { echo "no skill called $name in $REPO/skills"; exit 1; }
done
mkdir -p "$TARGET"
refused=()

for dir in "$REPO"/skills/*/; do
  name="$(basename "$dir")"
  dest="$TARGET/$name"
  if [ -n "$ONLY" ]; then case " $ONLY " in *" $name "*) ;; *) continue ;; esac; fi
  [ -f "$dir/SKILL.md" ] || { echo "  skip $name (no SKILL.md)"; continue; }
  if [ -L "$dest" ]; then
    # A link is removed as a link (no trailing slash), never followed into the skill.
    rm "$dest"
  elif [ -e "$dest" ]; then
    if [ "$FORCE" != 1 ]; then
      echo "  REFUSED $name: $dest is a real folder, not a link. Left as it is."
      echo "          Rerun with --force to move it to a backup and install."
      refused+=("$name")
      continue
    fi
    # Moved, never deleted: the folder may hold someone's own edits.
    # Outside the skills folder, because a copy inside it would load as a second skill.
    backup="$(dirname "$TARGET")/skills-backup/$name-$(date +%Y%m%d-%H%M%S)"
    [ ! -e "$backup" ] || { echo "  FAILED $name: $backup exists already"; exit 1; }
    mkdir -p "$(dirname "$backup")"
    mv "$dest" "$backup"
    echo "  backup $name -> $backup"
  fi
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
if [ "${#refused[@]}" -gt 0 ]; then
  echo "Not installed: ${refused[*]}. A real folder with that name is in $TARGET."
  echo "Rerun with --force to move it aside (into skills-backup, next to that folder) and install."
  exit 1
fi
echo "Done. Restart Claude Code; skills load at startup."
