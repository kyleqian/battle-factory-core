#!/bin/sh
# Live-game delivery through the frame catcher (lvb1, tools/frame-catcher/README.md "Live-game deliveries"):
#   tools/frame-catcher/liveBatch.sh DELIVERY_DIR OUT_DIR [--jobs N] [--exports DIR] [--only ID...]
# DELIVERY_DIR holds manifest.json (build -> core commit) and the challenge traces. One export per core commit goes to OUT_DIR/exports/<commit>/
# (git archive of workspace/src + package.json, node_modules linked; an existing complete export is reused; --exports DIR looks there instead),
# run.sh plays each commit's games on its own export (GAME=), the runs land in OUT_DIR/runs/<commit>/<id>/, the log of each commit in
# OUT_DIR/logs/<commit>.log, and OUT_DIR/live-summary.md has one row per game. Resumable: a game with skipped.txt, or report.md and gameplay.json,
# is not run again (delete its directory to force it). --only takes id prefixes. --jobs N = battles at a time (default 2).
# Run from workspace/. env as run.sh (GAMEPLAY=0 is not for this: the summary needs the gameplay verdicts).
set -eu
usage() { echo "usage: tools/frame-catcher/liveBatch.sh DELIVERY_DIR OUT_DIR [--jobs N] [--exports DIR] [--only ID...]" >&2; exit 2; }
[ $# -ge 2 ] || usage
HERE=$(cd "$(dirname "$0")" && pwd)
WS=$(cd "$HERE/../.." && pwd)
DELIVERY=$(cd "$1" && pwd) || usage
mkdir -p "$2"; OUT=$(cd "$2" && pwd); shift 2
JOBS=2; EXPORTS=$OUT/exports; ONLY=""
while [ $# -gt 0 ]; do
  case $1 in
    --jobs) [ $# -ge 2 ] || usage; JOBS=$2; shift 2 ;;
    --exports) [ $# -ge 2 ] || usage; mkdir -p "$2"; EXPORTS=$(cd "$2" && pwd); shift 2 ;;
    --only) shift; [ $# -ge 1 ] || usage; ONLY="--only"; while [ $# -gt 0 ] && [ "${1#--}" = "$1" ]; do ONLY="$ONLY $1"; shift; done ;;
    *) usage ;;
  esac
done
REPO=$(git -C "$WS" rev-parse --show-toplevel)
mkdir -p "$OUT/logs" "$OUT/runs" "$EXPORTS"
# shellcheck disable=SC2086
PLAN=$(python3 "$HERE/liveBatch.py" plan "$DELIVERY" "$OUT" $ONLY)
if [ -n "$PLAN" ]; then
  COMMITS=$(printf '%s\n' "$PLAN" | cut -f1 | sort -u)
  # shellcheck disable=SC2086
  python3 "$HERE/liveBatch.py" exports "$OUT" "$EXPORTS" "$REPO" $COMMITS
  for c in $COMMITS; do
    traces=$(printf '%s\n' "$PLAN" | awk -F'\t' -v c="$c" '$1 == c { print $3 }')
    echo "== $c: $(echo "$traces" | wc -l | tr -d ' ') game(s)"
    # a failed group is reported by the summary (its games stay "NOT RUN"), the other groups still run
    # shellcheck disable=SC2086
    (cd "$WS" && GAME="$EXPORTS/$c/workspace" JOBS="$JOBS" nice -n 10 tools/frame-catcher/run.sh "$OUT/runs/$c" $traces) 2>&1 | tee "$OUT/logs/$c.log" || echo "$c: run.sh failed (see $OUT/logs/$c.log)" >&2
  done
fi
# shellcheck disable=SC2086
python3 "$HERE/liveBatch.py" summary "$DELIVERY" "$OUT" $ONLY
