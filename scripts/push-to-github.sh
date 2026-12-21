#!/usr/bin/env bash
# push-to-github.sh — one command to publish this folder to your GitHub repo.
#
# What it does:
#   1. clones https://github.com/qdxnnyq/catgame into a temporary folder (your real clone is never touched)
#   2. copies this version's files in: public/, src/, scripts/, .github/, wrangler.jsonc, README.md, AGENTS.md, .gitignore
#      (uploads/ and artifacts/ are never copied)
#   3. shows you exactly what changed, asks once, commits and pushes to main
#   4. the "Deploy to GitHub Pages" workflow then puts it live at https://qdxnnyq.github.io/catgame/
#
# Usage:   bash scripts/push-to-github.sh            (or:  sh scripts/push-to-github.sh)
# Options: --repo owner/name   --branch main   --remote <git url>   -m "message"   -y (no prompt)   --dry-run
#
# Signing in: use the git sign-in you already push with (Git Credential Manager pops up a browser window).
# If git asks for a password over https, GitHub does not accept account passwords there — see the hint it prints.
set -u

REPO="qdxnnyq/catgame"
BRANCH="main"
REMOTE_URL=""
MESSAGE=""
YES=0
DRY=0

usage() {
  sed -n '2,15p' "$0" | sed 's/^# \{0,1\}//'
}

while [ $# -gt 0 ]; do
  case "$1" in
    --repo) REPO="${2:-}"; shift 2 ;;
    --branch) BRANCH="${2:-}"; shift 2 ;;
    --remote) REMOTE_URL="${2:-}"; shift 2 ;;
    -m|--message) MESSAGE="${2:-}"; shift 2 ;;
    -y|--yes) YES=1; shift ;;
    --dry-run) DRY=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $1 (try --help)" >&2; exit 2 ;;
  esac
done

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [ ! -f "$SRC/public/index.html" ]; then
  echo "✗ Can't find public/index.html next to the scripts folder." >&2
  echo "  Unzip the whole download first, then run:  bash scripts/push-to-github.sh" >&2
  exit 1
fi
if ! command -v git >/dev/null 2>&1; then
  echo "✗ git is not installed. Install it from https://git-scm.com/downloads and run this again." >&2
  exit 1
fi

[ -n "$REMOTE_URL" ] || REMOTE_URL="https://github.com/$REPO.git"
PAGES_URL="https://$(echo "$REPO" | cut -d/ -f1 | tr '[:upper:]' '[:lower:]').github.io/$(echo "$REPO" | cut -d/ -f2)/"
ACTIONS_URL="https://github.com/$REPO/actions"

TMP="$(mktemp -d "${TMPDIR:-/tmp}/catgame-push.XXXXXX")"
cleanup() { rm -rf "$TMP"; }
trap cleanup EXIT

echo "→ Cloning $REMOTE_URL …"
if ! git clone --quiet --branch "$BRANCH" "$REMOTE_URL" "$TMP/repo" 2>/dev/null; then
  if ! git clone --quiet "$REMOTE_URL" "$TMP/repo" 2>/dev/null; then
    echo "✗ Could not clone $REMOTE_URL" >&2
    echo "  Check the repo name and your internet connection (and that the repo exists on GitHub)." >&2
    exit 1
  fi
  echo "  (branch '$BRANCH' not found yet — using the repo's default branch as a base)"
fi
cd "$TMP/repo" || exit 1
git checkout -q -B "$BRANCH" 2>/dev/null || true

# ---- copy this version's files into the clone ----
copy_dir() {
  [ -d "$SRC/$1" ] || return 0
  if command -v rsync >/dev/null 2>&1; then
    rsync -a --delete "$SRC/$1/" "$TMP/repo/$1/"
  else
    rm -rf "$TMP/repo/$1"
    cp -R "$SRC/$1" "$TMP/repo/$1"
  fi
}
for d in public src scripts .github; do copy_dir "$d"; done
for f in wrangler.jsonc README.md AGENTS.md .gitignore; do
  [ -f "$SRC/$f" ] && cp "$SRC/$f" "$TMP/repo/$f"
done
# never publish local-only stuff
rm -rf "$TMP/repo/uploads" "$TMP/repo/artifacts"

git add -A
if git diff --cached --quiet; then
  echo "✓ Your GitHub repo already has this exact version — nothing to push."
  echo "  Live link (after the last deploy finished): $PAGES_URL"
  exit 0
fi

echo
echo "Changes that will be pushed to $REPO ($BRANCH):"
git diff --cached --stat | tail -n 30
echo
[ -n "$MESSAGE" ] || MESSAGE="Update Danai's Cat House ($(date +%Y-%m-%d))"
if [ "$DRY" = 1 ]; then
  echo "(dry run) would commit as: $MESSAGE"
  exit 0
fi
if [ "$YES" != 1 ]; then
  if [ -t 0 ]; then
    printf "Push these changes to %s (%s)? [y/N] " "$REPO" "$BRANCH"
    read -r answer || answer=""
    case "$answer" in y|Y|yes|YES) ;; *) echo "Cancelled — nothing was pushed."; exit 0 ;; esac
  else
    echo "Not a terminal and --yes was not given — nothing was pushed. Re-run with -y to confirm." >&2
    exit 1
  fi
fi

GIT_NAME="$(git config user.name || true)"; GIT_NAME="${GIT_NAME:-Danai Cat House}"
GIT_EMAIL="$(git config user.email || true)"; GIT_EMAIL="${GIT_EMAIL:-cat-house@users.noreply.github.com}"
if ! git -c user.name="$GIT_NAME" -c user.email="$GIT_EMAIL" commit -q -m "$MESSAGE"; then
  echo "✗ Could not create the commit." >&2
  exit 1
fi
echo "→ Pushing to $REPO …"
if ! git push -u origin "$BRANCH"; then
  echo "  First push didn't go through — trying to rebase on the latest GitHub copy and push once more…"
  if git pull --quiet --rebase origin "$BRANCH" && git push -u origin "$BRANCH"; then
    :
  else
    echo >&2
    echo "✗ GitHub did not accept the push." >&2
    echo "  If git asked for a username/password: GitHub no longer accepts account passwords over https." >&2
    echo "  Use the browser sign-in from Git Credential Manager (comes with Git for Windows / Xcode git)," >&2
    echo "  or install the GitHub CLI and run:  gh auth login  &&  gh auth setup-git" >&2
    echo "  Then run this script again — GitHub will now be one commit behind and the push will fast-forward." >&2
    exit 1
  fi
fi

echo
echo "✓ Pushed to https://github.com/$REPO"
echo "  GitHub Actions is now deploying. Watch it here:  $ACTIONS_URL"
echo "  Once the run is green (usually under two minutes), your link is live:"
echo "      $PAGES_URL"
echo "  Open it and hard-refresh (Ctrl+F5, or Cmd+Shift+R on a Mac)."
echo
echo "  First time only: if that link gives a 404, open $REPO/settings/pages"
echo "  and set Source to \"GitHub Actions\" (the repo must be Public)."
