#!/usr/bin/env bash
# Writes BODY as the preview comment on pull request PR, editing the one already there instead of
# adding another. Needs GH_TOKEN and GH_REPO.
set -euo pipefail
pr=$1
body="<!-- rivet-preview -->
$2"
id=$(gh api "repos/$GH_REPO/issues/$pr/comments" --paginate \
  --jq '.[] | select(.user.login == "github-actions[bot]" and (.body | startswith("<!-- rivet-preview -->"))) | .id' | head -1)
if [ -n "$id" ]; then
  gh api -X PATCH "repos/$GH_REPO/issues/comments/$id" -f body="$body" >/dev/null
else
  gh api -X POST "repos/$GH_REPO/issues/$pr/comments" -f body="$body" >/dev/null
fi
