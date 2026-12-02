#!/bin/sh
# Links dev-standards into your personal Claude Code folder (~/.claude). macOS and Linux.
#
#   sh scripts/install.sh                    link the skills and the always-on rules
#   sh scripts/install.sh --rules-only       link only the rules (use if the skills come from the plugin)
#   sh scripts/install.sh --uninstall        remove the links this script created
#   sh scripts/install.sh --force            re-point links that point somewhere else (never real folders)
#   sh scripts/install.sh --claude-home DIR  use DIR instead of ~/.claude
#
# It creates symlinks, so editing this repo (or running git pull) updates every project right away.
set -eu

repo=$(cd "$(dirname "$0")/.." && pwd -P)
claude_home="$HOME/.claude"
rules_only=0
uninstall=0
force=0

while [ $# -gt 0 ]; do
  case "$1" in
    --rules-only) rules_only=1 ;;
    --uninstall) uninstall=1 ;;
    --force) force=1 ;;
    --claude-home)
      [ $# -ge 2 ] || { echo "--claude-home needs a folder" >&2; exit 2; }
      claude_home=$2
      shift
      ;;
    -h | --help) sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "unknown option: $1 (try --help)" >&2; exit 2 ;;
  esac
  shift
done

problems=0

# link_one <link> <target>: create, keep, or remove one link. Never deletes a real folder.
link_one() {
  link=$1
  target=$2
  if [ "$uninstall" -eq 1 ]; then
    if [ -L "$link" ]; then
      if [ "$(readlink "$link")" = "$target" ]; then
        rm "$link"
        echo "  removed         $link"
      else
        echo "warning: $link points to $(readlink "$link"), not this repo. Left it alone." >&2
        problems=$((problems + 1))
      fi
    elif [ -e "$link" ]; then
      echo "warning: $link is a real folder, not a link. Left it alone." >&2
      problems=$((problems + 1))
    else
      echo "  not installed   $link"
    fi
    return 0
  fi

  if [ -L "$link" ]; then
    if [ "$(readlink "$link")" = "$target" ]; then
      echo "  already linked  $link"
      return 0
    fi
    if [ "$force" -ne 1 ]; then
      echo "warning: $link points to $(readlink "$link"). Run again with --force to point it at this repo." >&2
      problems=$((problems + 1))
      return 0
    fi
    rm "$link"
  elif [ -e "$link" ]; then
    echo "warning: $link already exists as a real folder. Rename or remove it, then run this again." >&2
    problems=$((problems + 1))
    return 0
  fi
  mkdir -p "$(dirname "$link")"
  ln -s "$target" "$link"
  echo "  linked          $link -> $target"
}

link_one "$claude_home/rules/dev-standards" "$repo/global"
if [ "$rules_only" -eq 0 ]; then
  for dir in "$repo"/skills/*/; do
    name=$(basename "$dir")
    link_one "$claude_home/skills/$name" "$repo/skills/$name"
  done
fi

echo
if [ "$uninstall" -eq 1 ]; then
  echo "Uninstalled. Open a new Claude Code session for it to take effect."
elif [ "$rules_only" -eq 1 ]; then
  echo "Rules linked. Open a new Claude Code session: they load at startup."
else
  echo "Done. Open a new Claude Code session: the always-on rules load at startup."
  echo "Try /kickoff in a new project or /audit in an existing one."
  echo "Undo: sh scripts/install.sh --uninstall"
fi
[ "$problems" -eq 0 ]
