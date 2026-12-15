#!/usr/bin/env bash
# tools/test/vt.sh FILE... [-- VITEST_OPTS...]: `npx vitest run` on exactly those test files (tlp8).
# `npx vitest run $(...)` with an empty expansion, or with a bare `tests/` / directory filter, silently runs the WHOLE suite (tbd7 lost ~18 min);
# this wrapper refuses an empty list, an empty string, a directory and a name that is not an existing file, then runs vitest on the files.
set -euo pipefail
cd "$(dirname "$0")/../.."
FILES=() OPTS=()
while [ $# -gt 0 ]; do
  case "$1" in
    --) shift; OPTS=("$@"); break ;;
    -h|--help) sed -n '2,5p' "$0"; exit 0 ;;
    -*) echo "vt.sh: option $1 before the files; put vitest options after --  (vt.sh FILE... -- --maxWorkers=2)" >&2; exit 2 ;;
    *) FILES+=("$1"); shift ;;
  esac
done
[ ${#FILES[@]} -gt 0 ] || { echo "vt.sh: no test file given (an empty list would run the whole suite); usage: tools/test/vt.sh tests/a.test.ts [tests/b.test.ts ...] [-- vitest options]" >&2; exit 2; }
for f in "${FILES[@]}"; do
  [ -n "$f" ] || { echo "vt.sh: an empty file name (an empty expansion?) would run the whole suite" >&2; exit 2; }
  [ ! -d "$f" ] || { echo "vt.sh: $f is a directory; a directory filter runs every test under it; name the test files" >&2; exit 2; }
  [ -f "$f" ] || { echo "vt.sh: $f is not a file (a vitest filter that matches nothing, or a typo, would not fail fast)" >&2; exit 2; }
done
exec npx vitest run "${FILES[@]}" ${OPTS[@]+"${OPTS[@]}"}
