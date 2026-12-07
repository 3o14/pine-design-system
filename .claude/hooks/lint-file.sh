#!/usr/bin/env bash
# PostToolUse hook (Edit|Write): lint only the file that was just changed.
# Exit 2 + stderr feeds the lint errors back to Claude.
set -uo pipefail

input="$(cat)"

if command -v jq >/dev/null 2>&1; then
	file="$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')"
else
	file="$(printf '%s' "$input" | node -e '
		let s = ""; process.stdin.on("data", (c) => (s += c)).on("end", () => {
			const p = JSON.parse(s || "{}").tool_input?.file_path;
			if (p) process.stdout.write(p);
		});')"
fi

case "$file" in
	*.ts | *.tsx | *.js | *.jsx | *.mjs | *.cjs) ;;
	*) exit 0 ;;
esac

project_dir="${CLAUDE_PROJECT_DIR:-$(cd "$(dirname "$0")/../.." && pwd)}"

# Skip deleted files and files outside this project.
[ -f "$file" ] || exit 0
case "$file" in
	"$project_dir"/*) ;;
	*) exit 0 ;;
esac

cd "$project_dir" || exit 0
export FORCE_COLOR=0 NO_COLOR=1 NODE_NO_WARNINGS=1

# Call the local binary directly: `pnpm exec` runs a dependency check first, which is slow per edit.
eslint_cmd=("$project_dir/node_modules/.bin/eslint")
[ -x "${eslint_cmd[0]}" ] || eslint_cmd=(npx --no-install eslint)

# --no-warn-ignored: editing a file ESLint ignores (e.g. docs/) must not count as a warning.
if ! out="$("${eslint_cmd[@]}" --no-warn-ignored --max-warnings=0 "$file" 2>&1)"; then
	{
		echo "PostToolUse hook: ESLint failed for ${file#"$project_dir"/}. Fix it without eslint-disable, @ts-ignore, or 'as any'."
		echo "$out"
	} >&2
	exit 2
fi

exit 0
