#!/usr/bin/env bash
set -euo pipefail

branch=automation/refresh-plugins
data=src/data/plugins.json
bot_name='plugin-refresh[bot]'
bot_email='plugin-refresh[bot]@users.noreply.github.com'
snapshot=$(mktemp)
trap 'rm -f "$snapshot"' EXIT
cp "$data" "$snapshot"
git restore -- "$data"

git config user.name "$bot_name"
git config user.email "$bot_email"
git fetch origin '+refs/heads/*:refs/remotes/origin/*'
if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
  echo "main changed during refresh; rerun against the latest data." >&2
  exit 1
fi

prs=$(gh pr list --head "$branch" --base main --state open --json url --jq '.[].url')
if [ "$(printf '%s\n' "$prs" | grep -c . || true)" -gt 1 ]; then
  echo "Multiple refresh pull requests exist; resolve them manually." >&2
  exit 1
fi

if git show-ref --verify --quiet "refs/remotes/origin/$branch"; then
  base=$(git merge-base "origin/main" "origin/$branch")
  if [ -n "$(git diff --name-only "$base" "origin/$branch" -- . ":(exclude)$data")" ]; then
    echo "Refresh branch contains unrelated changes; resolve it manually." >&2
    exit 1
  fi
  while IFS= read -r commit; do
    author=$(git show -s --format='%an <%ae>' "$commit")
    subject=$(git show -s --format='%s' "$commit")
    if [ "$author" != "$bot_name <$bot_email>" ] || [[ "$subject" != "chore: refresh plugin data"* && "$subject" != "chore: sync main into plugin refresh" ]]; then
      echo "Refresh branch contains a non-refresh commit; resolve it manually." >&2
      exit 1
    fi
  done < <(git rev-list "origin/$branch" --not origin/main)
  git switch -c "$branch" "origin/$branch"
  git merge --no-edit -X theirs origin/main -m 'chore: sync main into plugin refresh'
else
  git switch -c "$branch" origin/main
fi

cp "$snapshot" "$data"
git add -- "$data"
if ! git diff --cached --quiet; then
  count=$(node -e "console.log(JSON.parse(require('fs').readFileSync(process.argv[1])).value.length)" "$data")
  git commit -m "chore: refresh plugin data ($count plugins)"
fi
git push origin "HEAD:refs/heads/$branch"

if [ -z "$prs" ]; then
  prs=$(gh pr create --head "$branch" --base main \
    --title 'chore: refresh plugin data' \
    --body "Automated plugin data refresh. Review and merge after the required validate check passes.

Reason: ${REFRESH_REASON:-Scheduled refresh}")
fi
echo "Plugin data proposed in $prs; it is not published until merged into main." | tee -a "$GITHUB_STEP_SUMMARY"
