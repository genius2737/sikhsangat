#!/usr/bin/env bash
# Creates the GitHub repo from this folder and pushes every branch. Run once, on your own computer.
# Usage: ./scripts/bootstrap-github.sh [repo-name] [--public]
set -euo pipefail
NAME="${1:-sangat-saathi}"; VIS="--private"; [ "${2:-}" = "--public" ] && VIS="--public"
command -v gh >/dev/null || { echo "Install GitHub CLI first: https://cli.github.com"; exit 1; }
gh auth status >/dev/null 2>&1 || gh auth login
gh repo create "$NAME" $VIS --source=. --remote=origin --push
git push origin --all
git push origin --tags
gh repo set-default "$(gh repo view --json nameWithOwner -q .nameWithOwner)"
gh repo edit --default-branch main --delete-branch-on-merge
echo "Done. Repo: $(gh repo view --json url -q .url)"
echo "Now enable branch protection for main and develop (Settings > Branches)."
