#!/usr/bin/env bash
# Stop hook: keep Claude working while typecheck or tests fail.
# Exit 2 + stderr blocks the stop and feeds the errors back to Claude.
set -uo pipefail

MAX_ATTEMPTS=3

input="$(cat)"

# Read a top-level field from the hook's stdin JSON (jq, falling back to node).
json_field() {
	if command -v jq >/dev/null 2>&1; then
		printf '%s' "$input" | jq -r --arg k "$1" '.[$k] // empty'
	else
		printf '%s' "$input" | node -e '
			let s = ""; process.stdin.on("data", (c) => (s += c)).on("end", () => {
				const v = JSON.parse(s || "{}")[process.argv[1]];
				if (v !== undefined && v !== null) process.stdout.write(String(v));
			});' "$1"
	fi
}

cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0

# Nothing to verify when no source file differs from HEAD (e.g. a Q&A-only turn).
if [ -z "$(git status --porcelain -- '*.ts' '*.tsx' '*.js' '*.jsx' '*.mjs' '*.cjs' 2>/dev/null)" ]; then
	exit 0
fi

# Loop guard: stop_hook_active is true when Claude is already continuing because
# of this hook. Allow a bounded number of fix attempts, then let the turn end.
session_id="$(json_field session_id)"
counter_file="${TMPDIR:-/tmp}/claude-verify-${session_id:-default}.count"
if [ "$(json_field stop_hook_active)" = "true" ]; then
	attempts=$(($(cat "$counter_file" 2>/dev/null || echo 0) + 1))
else
	attempts=1
fi
if [ "$attempts" -gt "$MAX_ATTEMPTS" ]; then
	rm -f "$counter_file"
	exit 0
fi
echo "$attempts" >"$counter_file"

export FORCE_COLOR=0 NO_COLOR=1 NODE_NO_WARNINGS=1

if ! out="$(pnpm run --silent typecheck 2>&1)"; then
	{
		echo "Stop hook: typecheck failed (attempt $attempts/$MAX_ATTEMPTS). Fix the errors below, then finish."
		echo "$out" | tail -n 60
	} >&2
	exit 2
fi

if ! out="$(pnpm run --silent test 2>&1)"; then
	{
		echo "Stop hook: tests failed (attempt $attempts/$MAX_ATTEMPTS). Fix the cause (do not skip tests or change expectations), then finish."
		echo "$out" | grep -vE '^\s*✓' | tail -n 80
	} >&2
	exit 2
fi

rm -f "$counter_file"
exit 0
