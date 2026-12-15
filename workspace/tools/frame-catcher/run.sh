#!/bin/sh
# Frame catcher (tools/frame-catcher/README.md): engine run, ROM run and compare for each trace, JOBS at a time.
#   tools/frame-catcher/run.sh OUTDIR TRACE.json [TRACE.json ...]
# A trace whose draft never finishes (no rentals) is skipped after the engine run (OUTDIR/<name>/skipped.txt).
# After the picture compare it runs the gameplay and text checks (fcl2: engineStates.mjs, gameplayCompare.py, textCompare.py) and puts the
# gameplay verdict at the top of report.md and in summary.md; GAMEPLAY=0 switches that off.
# env: GAME=<workspace whose src/ is played> (default: this workspace), JOBS (default 3), GAMEPLAY=0,
#   KEEP=0 deletes the frame stores after the compare (default: they stay, so RECOMPARE=1 can skip the engine and ROM stages; KEEP=1 = the default;
#   a game whose two stores together exceed KEEP_MAX_MB, default 400, loses them anyway),
#   RECOMPARE=1 reuses OUTDIR/<name>/engine and rom when both hold a complete frame store and re-runs only the compare and the gameplay / text checks.
# A run is written into OUTDIR/.<name>.tmp.<pid> and renamed over OUTDIR/<name> only when it finished; an interrupted or failed run leaves the
# earlier complete OUTDIR/<name> as it was (SIGTERM / SIGINT / SIGHUP stop the run's process groups and remove the temp directory).
# Run from workspace/. OUTDIR/<trace name>/report.md per battle, OUTDIR/summary.md over all of them; the last lines are one `verdict <trace>: gameplay ...; menus compared; sound differences ...` per trace (tlp8, also OUTDIR/verdicts.txt).
set -eu
[ $# -ge 2 ] || { echo "usage: tools/frame-catcher/run.sh OUTDIR TRACE.json [TRACE.json ...]" >&2; exit 2; }
OUT=$(cd "$(dirname "$1")" && pwd)/$(basename "$1"); shift
mkdir -p "$OUT"
HERE=$(cd "$(dirname "$0")" && pwd)
WS=$(cd "$HERE/../.." && pwd)
GAME=${GAME:-$WS}
JOBS=${JOBS:-3}
KEEP_STORES=1; [ "${KEEP:-1}" != 0 ] || KEEP_STORES=0
PY="python3 $HERE/rundir.py"
step() { setsid "$@" & child=$!; wait "$child"; }  # own session = own process group; a background job + wait lets the trap run while the step is still going
one() {
  trace=$1
  name=$(basename "$trace" .json)
  final="$OUT/$name"
  dir="$OUT/.$name.tmp.$$"
  child=""
  stop() { [ -z "$child" ] || kill -s TERM -- "-$child" 2> /dev/null || true; rm -rf "$dir"; exit "$1"; }
  trap 'stop 143' TERM; trap 'stop 130' INT; trap 'stop 129' HUP
  for stale in "$OUT/.$name.tmp."* "$OUT/.$name.old."*; do [ ! -e "$stale" ] || rm -rf "$stale"; done
  rm -rf "$dir"; mkdir -p "$dir"
  start=$(date +%s)
  reuse=0
  if [ "${RECOMPARE:-}" = 1 ] && $PY stores "$final"; then
    reuse=1
    mkdir "$dir/engine" "$dir/rom"
    cp -al "$final/engine/." "$dir/engine/"; cp -al "$final/rom/." "$dir/rom/"  # hard links: the old result stays untouched
    echo "$name: recompare, engine and ROM stages reused from $final"
  else
    mkdir -p "$dir/rom"
    step node --experimental-strip-types --no-warnings "$HERE/engineRun.mjs" "$trace" "$dir/engine" --game "$GAME" > "$dir/engine.log" 2>&1 || true
  fi
  e=$(date +%s)
  if [ ! -f "$dir/engine/timeline.json" ]; then
    echo "engine run failed (engine.log)" > "$dir/failed.txt"
    if [ -f "$final/report.md" ]; then rm -rf "$dir"; echo "$name: engine run failed, the earlier result in $final stays" >&2
    else $PY swap "$dir" "$final"; echo "$name: engine run failed (see $final/engine.log)" >&2; fi
    return 1
  fi
  if python3 -c "import json,sys; sys.exit(0 if json.load(open(sys.argv[1]))['facts'].get('rentals') else 1)" "$dir/engine/timeline.json"; then :; else
    echo "no draft finished on the engine side (no rentals picked): nothing for the ROM to play" > "$dir/skipped.txt"
    $PY swap "$dir" "$final"
    echo "$name: skipped, the trace never finished the draft ($(( $(date +%s) - start )) s)"
    return 0
  fi
  if [ "$reuse" = 0 ]; then
    step sh -c 'cd "$0" && exec "$@"' "$WS" python3 tools/run-mgba-probe.py "$dir/rom/done.json" -- python3 tools/frame-catcher/romRun.py "$dir/engine" "$dir/rom" > "$dir/rom.log" 2>&1 || true
  fi
  r=$(date +%s)
  step python3 "$HERE/compare.py" "$dir" --title "$name" --keep-stores > "$dir/compare.log" 2>&1 || true
  c=$(date +%s)
  gp=""
  if [ "${GAMEPLAY:-1}" != 0 ]; then
    step node --experimental-strip-types --no-warnings "$HERE/engineStates.mjs" "$trace" "$dir/states.json" --game "$GAME" > "$dir/states.log" 2>&1 || true
    if [ -f "$dir/states.json" ]; then
      step python3 "$HERE/textCompare.py" "$dir/states.json" "$dir" --line "$dir/text-line.txt" > "$dir/text.txt" 2>&1 || true
      step python3 "$HERE/gameplayCompare.py" "$dir/states.json" "$dir" --json "$dir/gameplay.json" --report-md "$dir/report.md" --text-line "$dir/text-line.txt" > "$dir/gameplay.txt" 2>&1 || true
      gp="; $(grep '^gameplay:' "$dir/gameplay.txt" | head -1)"
    else gp="; gameplay: engineStates failed (states.log)"; fi
  fi
  if [ "$KEEP_STORES" != 1 ] || [ "$(du -sk "$dir/engine/frames.bin" "$dir/rom/frames.bin" 2> /dev/null | awk '{ s += $1 } END { print int(s / 1024) }')" -gt "${KEEP_MAX_MB:-400}" ]; then
    rm -f "$dir/engine/frames.bin" "$dir/rom/frames.bin"  # KEEP=0, or this game's stores are over KEEP_MAX_MB
  fi
  g=$(date +%s)
  echo "{\"engineSeconds\": $((e - start)), \"romSeconds\": $((r - e)), \"compareSeconds\": $((c - r)), \"gameplaySeconds\": $((g - c)), \"recompare\": $reuse}" > "$dir/times.json"
  if [ ! -f "$dir/findings.json" ] && [ -f "$final/findings.json" ]; then
    echo "$name: compare failed (compare.log), the earlier result in $final stays: $(tail -1 "$dir/compare.log")"; rm -rf "$dir"; return 1
  fi
  $PY swap "$dir" "$final"
  echo "$name: $(tail -1 "$final/compare.log" | sed "s|$dir|$final|g")$gp ($((g - start)) s)"
}
if [ "${FRAME_CATCHER_ONE:-}" = 1 ]; then one "$1"; exit; fi
if [ "${FRAME_CATCHER_POOL:-}" = 1 ]; then
  for t in "$@"; do (cd "$(dirname "$t")" && echo "$(pwd)/$(basename "$t")"); done |
    FRAME_CATCHER_ONE=1 GAME="$GAME" KEEP="${KEEP:-1}" RECOMPARE="${RECOMPARE:-}" xargs -P "$JOBS" -I{} sh "$0" "$OUT" {}
  exit
fi
FRAME_CATCHER_POOL=1 GAME="$GAME" setsid sh "$0" "$OUT" "$@" &
pool=$!
trap 'kill -s TERM -- "-$pool" 2> /dev/null || true; wait "$pool" || true; exit 143' TERM INT HUP
status=0; wait "$pool" || status=$?
python3 "$HERE/summary.py" "$OUT"
python3 "$HERE/verdicts.py" "$OUT"  # tlp8: one verdict line per trace, also in OUTDIR/verdicts.txt
exit "$status"
