#!/bin/sh
# Frame catcher (tools/frame-catcher/README.md): engine run, ROM run and compare for each trace, JOBS at a time.
#   tools/frame-catcher/run.sh OUTDIR TRACE.json [TRACE.json ...]
# A trace whose draft never finishes (no rentals) is skipped after the engine run (OUTDIR/<name>/skipped.txt).
# After the picture compare it runs the gameplay and text checks (fcl2: engineStates.mjs, gameplayCompare.py, textCompare.py) and puts the
# gameplay verdict at the top of report.md and in summary.md; GAMEPLAY=0 switches that off.
# env: GAME=<workspace whose src/ is played> (default: this workspace), JOBS (default 3), KEEP=1 keeps the frame stores, GAMEPLAY=0.
# Run from workspace/. OUTDIR/<trace name>/report.md per battle, OUTDIR/summary.md over all of them.
set -eu
[ $# -ge 2 ] || { echo "usage: tools/frame-catcher/run.sh OUTDIR TRACE.json [TRACE.json ...]" >&2; exit 2; }
OUT=$(cd "$(dirname "$1")" && pwd)/$(basename "$1"); shift
mkdir -p "$OUT"
HERE=$(cd "$(dirname "$0")" && pwd)
WS=$(cd "$HERE/../.." && pwd)
GAME=${GAME:-$WS}
JOBS=${JOBS:-3}
one() {
  trace=$1
  name=$(basename "$trace" .json)
  dir="$OUT/$name"
  rm -rf "$dir"; mkdir -p "$dir/rom"
  start=$(date +%s)
  node --experimental-strip-types --no-warnings "$HERE/engineRun.mjs" "$trace" "$dir/engine" --game "$GAME" > "$dir/engine.log" 2>&1
  e=$(date +%s)
  if python3 -c "import json,sys; sys.exit(0 if json.load(open(sys.argv[1]))['facts'].get('rentals') else 1)" "$dir/engine/timeline.json"; then :; else
    echo "no draft finished on the engine side (no rentals picked): nothing for the ROM to play" > "$dir/skipped.txt"
    echo "$name: skipped, the trace never finished the draft ($(( $(date +%s) - start )) s)"
    return 0
  fi
  (cd "$WS" && python3 tools/run-mgba-probe.py "$dir/rom/done.json" -- python3 tools/frame-catcher/romRun.py "$dir/engine" "$dir/rom") > "$dir/rom.log" 2>&1
  r=$(date +%s)
  python3 "$HERE/compare.py" "$dir" --title "$name" ${KEEP:+--keep-stores} > "$dir/compare.log" 2>&1
  c=$(date +%s)
  gp=""
  if [ "${GAMEPLAY:-1}" != 0 ]; then
    node --experimental-strip-types --no-warnings "$HERE/engineStates.mjs" "$trace" "$dir/states.json" --game "$GAME" > "$dir/states.log" 2>&1 || true
    if [ -f "$dir/states.json" ]; then
      python3 "$HERE/textCompare.py" "$dir/states.json" "$dir" --line "$dir/text-line.txt" > "$dir/text.txt" 2>&1 || true
      python3 "$HERE/gameplayCompare.py" "$dir/states.json" "$dir" --json "$dir/gameplay.json" --report-md "$dir/report.md" --text-line "$dir/text-line.txt" > "$dir/gameplay.txt" 2>&1 || true
      gp="; $(grep '^gameplay:' "$dir/gameplay.txt" | head -1)"
    else gp="; gameplay: engineStates failed (states.log)"; fi
  fi
  g=$(date +%s)
  echo "{\"engineSeconds\": $((e - start)), \"romSeconds\": $((r - e)), \"compareSeconds\": $((c - r)), \"gameplaySeconds\": $((g - c))}" > "$dir/times.json"
  echo "$name: $(tail -1 "$dir/compare.log")$gp ($((g - start)) s)"
}
if [ "${FRAME_CATCHER_ONE:-}" = 1 ]; then one "$1"; exit; fi
for t in "$@"; do (cd "$(dirname "$t")" && echo "$(pwd)/$(basename "$t")"); done |
  FRAME_CATCHER_ONE=1 GAME="$GAME" xargs -P "$JOBS" -I{} sh "$0" "$OUT" {}
python3 "$HERE/summary.py" "$OUT"
