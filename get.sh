#!/usr/bin/env bash
# Install the AI Engineer Toolkit skills and agents for Claude Code with one command.
#
#   curl -fsSL https://raw.githubusercontent.com/lirielgozi/ai-engineer-toolkit/main/get.sh | bash
#
# Options go after "bash -s --":
#
#   curl -fsSL <the same address> | bash -s -- --skill ui-craft
#
# Run with --help for the list. What it does:
#   1. Fetches the toolkit with git, or as an archive when git is missing.
#   2. Keeps it in ~/.claude/ai-engineer-toolkit (or under CLAUDE_CONFIG_DIR).
#   3. Links the skills into ~/.claude/skills, and the agents argus and atlas
#      into ~/.claude/agents, with the toolkit's own installer.
# It needs no admin rights, sends no usage data, and leaves alone every skill
# and agent that it did not make itself.
# The hooks, strict mode included, come only with the plugin.
#
# For a fork, a mirror or a test, these replace the default source. Each takes
# an https:// address or a local path:
#   AI_ENGINEER_TOOLKIT_REPO      the git repository
#   AI_ENGINEER_TOOLKIT_ARCHIVE   the .tar.gz that is used when git is missing
#
# Everything is in functions and the last line is one closed group, so a
# download that was cut off runs nothing. It works with bash 3.2 on macOS.
# Every removal names its folder as ${NAME:?}, so an empty value stops the
# script and can never turn into a wider removal.

usage() {
  cat <<'USAGE'
AI Engineer Toolkit installer

  (no option)        install all skills and both agents, or bring them up to date
  --skill NAME       install only this skill. Repeat it, or use commas.
                     The name "agents" stands for argus and atlas
  --list             show what there is and whether each part is installed
  --update           fetch the newest version of what is installed
  --uninstall        remove what this installer made. Add --skill for one skill
  --version TAG      use this tag or branch, and stay on it.
                     "--version latest" goes back to the newest
  --dry-run          say what would happen and change nothing
  --help             show this text
USAGE
}

say() { printf '%s\n' "$*"; }
die() { printf 'Error: %s\n' "$*" >&2; exit 1; }

# in_list NAME "a b c"
in_list() { case " $2 " in *" $1 "*) return 0 ;; *) return 1 ;; esac; }

on_windows() { case "$(uname -s)" in MINGW*|MSYS*|CYGWIN*) return 0 ;; *) return 1 ;; esac; }

# One spelling per path, so that two paths can be compared.
norm() {
  if on_windows; then cygpath -u "$(cygpath -w "$1")"; else printf '%s\n' "$1"; fi
}

have_git() {
  command -v git >/dev/null 2>&1 || return 1
  # On a Mac without the developer tools, git is a stub that opens a dialog.
  if [ "$(uname -s)" = Darwin ] && [ "$(command -v git)" = /usr/bin/git ]; then
    xcode-select -p >/dev/null 2>&1 || return 1
  fi
}

check_source() {
  case "$1" in
    https://*|file:///*) ;;
    *) [ -e "$1" ] || die "the source must be an https:// address or a local path, not: $1" ;;
  esac
}

# Read one value from the state file.
state() {
  [ -f "$ROOT/state" ] || return 0
  tr -d '\r' < "$ROOT/state" | sed -n "s/^$1=//p"
}

# Where a part goes. The two agents are one part, called agents.
path_of() {
  if [ "$1" = agents ]; then say "$AGENTS_DIR/ai-engineer-toolkit"; else say "$SKILLS_DIR/$1"; fi
}

# True when the user has an agent of their own called argus or atlas. Claude
# Code loads only one agent for each name, so ours would get in its way.
same_agents() {
  [ -d "$AGENTS_DIR" ] || return 1
  [ -n "$(find -L "$AGENTS_DIR" -name '*.md' -type f ! -path "$AGENTS_DIR/ai-engineer-toolkit/*" \
    -exec grep -lE "^name:[[:space:]]*[\"']?(argus|atlas)[\"']?[[:space:]]*$" {} + 2>/dev/null)" ]
}

why_skipped() {
  if [ "$1" = agents ] && [ ! -e "$(path_of agents)" ] && [ ! -L "$(path_of agents)" ]; then say "you have your own agent called argus or atlas"
  else say "$(path_of "$1") was not made by this installer"
  fi
}

# Who made the part with this name: none, ours or other.
owner() {
  local dest target
  dest="$(path_of "$1")"
  if [ -L "$dest" ]; then
    target="$(norm "$(readlink "$dest")")"
    case "$target" in
      "$ROOT"/versions/*|"$ROOT_REAL"/versions/*) say ours ;;
      *) say other ;;
    esac
  elif [ -e "$dest" ]; then say other
  elif [ "$1" = agents ] && same_agents; then say other
  else say none
  fi
}

# Remove one link. Without -r and without a slash at the end, rm takes the link
# and never the files behind it.
unlink_part() {
  local dest
  dest="$(path_of "${1:?}")"
  rm "${dest:?}"
}

# The names of the parts that this installer linked.
our_links() {
  local path name
  for path in "$SKILLS_DIR"/*; do
    [ -L "$path" ] || continue
    name="$(basename "$path")"
    if [ "$(owner "$name")" = ours ]; then printf '%s ' "$name"; fi
  done
  if [ "$(owner agents)" = ours ]; then printf 'agents '; fi
}

skills_in() {
  local dir
  for dir in "$1"/skills/*/; do
    if [ -f "$dir/SKILL.md" ]; then printf '%s ' "$(basename "$dir")"; fi
  done
}

# Everything that can be installed. An older version may have no agents.
parts_in() {
  skills_in "$1"
  if [ -f "$1/agents/argus.md" ]; then printf 'agents '; fi
}

# True when someone edited a file in this version after it was fetched.
was_edited() {
  [ -f "$1/.fetched" ] || return 1
  [ -n "$(find "$1" -type f -newer "$1/.fetched" ! -path '*/__pycache__/*' 2>/dev/null | head -n 1)" ]
}

# Put the toolkit in $TMP/src and its version in $ID. $1 is a tag or a branch.
fetch() {
  local ref="$1" url file
  mkdir "$TMP/src"
  if have_git; then
    check_source "$REPO"
    say "Fetching the toolkit with git"
    set -- clone --quiet --depth 1
    [ "$ref" = latest ] || set -- "$@" --branch "$ref"
    git -c advice.detachedHead=false "$@" -- "$REPO" "$TMP/src" || die "git could not fetch $REPO ($ref).
Check the connection and the version name. If the repository is private, your
git needs access to it. Nothing was changed."
    ID="$(git -C "$TMP/src" rev-parse HEAD)" || die "git could not read the fetched version."
    rm -rf "${TMP:?}/src/.git"
  else
    [ "$ref" = latest ] && ref=HEAD
    url="${AI_ENGINEER_TOOLKIT_ARCHIVE:-https://github.com/lirielgozi/ai-engineer-toolkit/archive/$ref.tar.gz}"
    check_source "$url"
    say "git was not found, so this downloads an archive instead"
    file="$TMP/toolkit.tar.gz"
    case "$url" in
      https://*)
        if command -v curl >/dev/null 2>&1; then
          curl -fsSL --proto '=https' --tlsv1.2 -o "$file" "$url"
        elif command -v wget >/dev/null 2>&1; then
          wget -q --https-only -O "$file" "$url"
        else die "this needs git, curl or wget. Install one of them and run it again."
        fi || die "could not download $url
Check the connection and the version name. A private repository cannot be
downloaded this way, it needs git. Nothing was changed." ;;
      *) cp "${url#file://}" "$file" || die "could not read $url" ;;
    esac
    tar -xzf "$file" -C "$TMP/src" --strip-components=1 || die "the archive could not be unpacked. Nothing was changed."
    # Archives made by git carry the commit in their first block.
    ID="$(gzip -dc "$file" 2>/dev/null | head -c 1024 | LC_ALL=C tr '\0' '\n' | LC_ALL=C sed -n 's/.*comment=\([0-9a-f]\{40\}\).*/\1/p' | head -n 1 || true)"
    [ -n "$ID" ] || ID="$(date -u +%Y%m%d%H%M%S)"
  fi
  ID="$(printf '%s' "$ID" | cut -c1-12)"
  [ -n "$(skills_in "$TMP/src")" ] || die "the fetched copy has no skills in it. Nothing was changed."
}

# Remove the versions nothing uses. A version with edited files is kept.
prune() {
  local dir id
  for dir in "$ROOT"/versions/*; do
    [ -d "$dir" ] || continue
    id="$(basename "$dir")"
    [ "$id" = "$1" ] && continue
    if was_edited "$dir"; then
      say "  kept       $dir (you changed files in it)"
    else
      rm -rf "${ROOT:?}/versions/${id:?}" 2>/dev/null || say "  left       $dir (in use, the next run removes it)"
    fi
  done
}

save_state() {
  printf 'ref=%s\nskills=%s\nversion=%s\n' "$1" "$2" "$3" > "$ROOT/state"
}

run_list() {
  local src name status
  src="$ROOT/versions/$(state version)"
  if [ -z "$(state version)" ] || [ ! -d "$src" ]; then
    TMP="$(mktemp -d)"
    fetch "$REF"
    src="$TMP/src"
  fi
  say "In the toolkit (agents means argus and atlas):"
  for name in $(parts_in "$src"); do
    case "$(owner "$name")" in
      ours) status="installed" ;;
      none) status="not installed" ;;
      *) status="not installed, because $(why_skipped "$name")" ;;
    esac
    printf '  %-20s %s\n' "$name" "$status"
  done
}

run_uninstall() {
  local ours name left="" removed=0
  ours="$(our_links)"
  for name in $WANTED; do
    in_list "$name" "$ours" || die "$name was not installed by this installer, so there is nothing to remove."
  done
  for name in $ours; do
    if [ -n "$WANTED" ] && ! in_list "$name" "$WANTED"; then left="$left $name"; continue; fi
    if [ "$DRY" = 1 ]; then say "  would remove  $name"
    else unlink_part "$name"; say "  removed    $name"
    fi
    removed=1
  done
  if [ -n "$left" ]; then
    [ "$DRY" = 1 ] || save_state "$REF" "$(printf '%s' "$left" | xargs)" "$(state version)"
  elif [ ! -d "$ROOT" ]; then
    [ "$removed" = 1 ] || say "Nothing is installed."
    return 0
  elif [ "$DRY" = 1 ]; then say "  would remove  $ROOT"
  else
    prune ""
    rm -f "${ROOT:?}/state"
    # rmdir only takes empty folders, so anything that was kept stays.
    rmdir "$ROOT/versions" "$ROOT" 2>/dev/null || true
    [ -d "$ROOT" ] || say "  removed    $ROOT"
  fi
  if [ "$DRY" = 1 ]; then say "Dry run. Nothing was changed."
  else say "Done. Restart Claude Code."
  fi
}

run_install() {
  local all chosen names="" ready="" skipped="" name dest out saved
  saved="$(state skills)"
  if [ "$ACTION" = update ] && [ -z "$saved" ]; then
    die "nothing is installed yet. Run it again without --update."
  fi
  if [ "$DRY" = 1 ]; then TMP="$(mktemp -d)"
  else
    mkdir -p "$ROOT/versions"
    TMP="$(mktemp -d "$ROOT/tmp.XXXXXX")"
  fi
  fetch "$REF"
  all="$(parts_in "$TMP/src")"

  for name in $WANTED; do
    in_list "$name" "$all" || die "there is no skill called $name. The names are: $all"
  done
  # What to have at the end: all of them, or the earlier choice plus the new one.
  if [ "$saved" = all ] || { [ "$ACTION" = install ] && [ -z "$WANTED" ]; }; then chosen=all
  else chosen="$(printf '%s ' "$saved" "$WANTED")"
  fi
  for name in $all; do
    if [ "$chosen" = all ] || in_list "$name" "$chosen" || [ "$(owner "$name")" = ours ]; then
      names="$names $name"
      if [ "$(owner "$name")" = other ]; then skipped="$skipped $name"; else ready="$ready $name"; fi
    fi
  done
  [ "$chosen" = all ] || chosen="$(printf '%s' "$names" | xargs)"

  dest="$ROOT/versions/$ID"
  if [ "$DRY" = 1 ]; then
    say "  would use     version $ID in $dest"
    for name in $ready; do say "  would link    $name -> $(path_of "$name")"; done
    for name in $skipped; do say "  would skip    $name, because $(why_skipped "$name")"; done
    say "Dry run. Nothing was changed."
    return 0
  fi

  if [ ! -f "$dest/.fetched" ]; then
    # No marker means an earlier copy stopped half way.
    rm -rf "${ROOT:?}/versions/${ID:?}"
    # A virus scanner can hold a new folder for a moment, so copy if it will not move.
    mv "$TMP/src" "$dest" 2>/dev/null || cp -R "$TMP/src" "$dest"
    touch "$dest/.fetched"
  fi

  if [ -n "$ready" ]; then
    # Git Bash cannot make links on its own, so Windows uses the other installer.
    if on_windows; then
      out="$(CLAUDE_CONFIG_DIR="$(cygpath -w "$CONFIG")" powershell.exe -NoProfile -ExecutionPolicy Bypass \
        -File "$(cygpath -w "$dest/install.ps1")" -Skill "$(printf '%s' "$ready" | xargs | tr ' ' ',')" </dev/null 2>&1)" ||
        die "linking the skills failed: $out"
    else
      set --
      for name in $ready; do set -- "$@" --skill "$name"; done
      out="$(CLAUDE_CONFIG_DIR="$CONFIG" bash "$dest/install.sh" "$@" </dev/null 2>&1)" || die "linking the skills failed: $out"
    fi
  fi
  for name in $ready; do say "  installed  $name"; done
  for name in $(our_links); do
    in_list "$name" "$all" || { unlink_part "$name"; say "  removed    $name (no longer in the toolkit)"; }
  done
  save_state "$REF" "$chosen" "$ID"
  prune "$ID"

  for name in $skipped; do
    say "  SKIPPED    $name: $(why_skipped "$name")."
  done
  [ -z "$skipped" ] || say "To install a skipped part, move what is there away and run this again."
  [ -n "$ready" ] || die "nothing was installed."
  say ""
  say "The skills are linked in $SKILLS_DIR"
  if [ "$(owner agents)" = ours ]; then say "The agents argus and atlas are linked in $AGENTS_DIR"; fi
  say "The toolkit is in $ROOT (version $ID)"
  [ "$REF" = latest ] || say "It stays on $REF. Use --version latest to follow the newest version."
  say "Done. Restart Claude Code, because skills and agents load when it starts."
}

# Runs at every exit. The temporary folder comes from mktemp and is only ours.
cleanup() {
  [ -z "$TMP" ] || rm -rf "${TMP:?}"
  # After a failed first run, leave no empty folders. rmdir takes only empty ones.
  [ -f "$ROOT/state" ] || rmdir "$ROOT/versions" "$ROOT" 2>/dev/null || true
}

main() {
  set -euo pipefail
  ACTION=install; DRY=0; WANTED=""; REF=""; TMP=""; ID=""
  REPO="${AI_ENGINEER_TOOLKIT_REPO:-https://github.com/lirielgozi/ai-engineer-toolkit.git}"

  while [ $# -gt 0 ]; do
    case "$1" in
      --skill|--skills) [ $# -ge 2 ] || die "$1 needs a name"
        WANTED="$WANTED $(printf '%s' "$2" | tr ',' ' ')"; shift ;;
      --version) [ $# -ge 2 ] || die "--version needs a tag, a branch or the word latest"
        REF="$2"; shift ;;
      --list) ACTION=list ;;
      --update) ACTION=update ;;
      --uninstall) ACTION=uninstall ;;
      --dry-run) DRY=1 ;;
      -h|--help) usage; return 0 ;;
      *) usage >&2; die "unknown option: $1" ;;
    esac
    shift
  done
  case "$WANTED$REF" in *[!A-Za-z0-9._/\ -]*) die "a skill or version name has a character that is not allowed." ;; esac
  case "$REF" in -*) die "a version name cannot start with a dash." ;; esac

  [ -n "${CLAUDE_CONFIG_DIR:-}" ] || [ -n "${HOME:-}" ] || die "HOME is not set."
  CONFIG="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
  CONFIG="$(norm "$CONFIG")"
  case "$CONFIG" in /*) ;; *) CONFIG="$PWD/$CONFIG" ;; esac
  SKILLS_DIR="$CONFIG/skills"
  AGENTS_DIR="$CONFIG/agents"
  ROOT="$CONFIG/ai-engineer-toolkit"
  ROOT_REAL="$ROOT"
  if [ -d "$ROOT" ]; then
    ROOT_REAL="$(cd "$ROOT" && pwd -P)"
    # A folder with content and no state file is not ours to change.
    if [ ! -f "$ROOT/state" ] && [ ! -d "$ROOT/versions" ] && [ -n "$(ls -A "$ROOT")" ]; then
      die "$ROOT exists and was not made by this installer. Move it away and run this again."
    fi
  fi
  [ -n "$REF" ] || REF="$(state ref)"
  [ -n "$REF" ] || REF=latest

  trap cleanup EXIT
  case "$ACTION" in
    list) run_list ;;
    uninstall) run_uninstall ;;
    *) run_install ;;
  esac
}

{ main "$@"; }
