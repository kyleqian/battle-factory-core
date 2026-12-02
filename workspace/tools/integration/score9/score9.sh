#!/usr/bin/env bash
# tl1 score9: score the T2 corpora (t2 .. t2s, t2p, t2r, t2q) on the current tree, detached, one command.
#   score9.sh NAME [on|off|both] [--corpora t2,t2x,...] [--base-json FILE] [--fresh]   start (returns at once; both = ON and OFF queues side by side)
#   score9.sh --wait NAME [SECONDS]      poll (<= 540 s): exit 0 done, 1 failed / dead, 2 still running (call it again)
#   score9.sh --status NAME              one-shot status grid;  score9.sh --table NAME [--base-json FILE]  re-render the totals table
# Output: .integration/evidence/score9/NAME/ (made if missing; ON / OFF scored in on/ and off/, so queues never share a temp name):
#   status (state line), cells/<corpus>-<scene>.status, <scene>/<corpus>-<scene>-scoreboard.{txt,json}, totals.json, totals.md, driver.log
# Corpora are read from the MAIN checkout's .integration/evidence (absolute paths into tools/integration/t2u1/score.sh). HELD-OUT SWITCH: env SCORE9_HELDOUT=t2r (default, this run) | t2q (next run). The held-out corpus prints totals only and stays out of the tuning sums; the other of the two is then
#   t2r mode: T2R held out (since 2026-12-01; 23 seeds per scene: 11 of t2r1 + 12 of t2r2), T2Q (16 seeds, drawn 2026-12-02) RESERVED: totals only, not in the tuning sums, and NOT in the default corpus list (add it with --corpora ...,t2q);
#   t2q mode: T2Q held out (default list has all twelve corpora), T2R a TUNING corpus (23 seeds) inside both tuning sums.
#   The mode is stored in OUT/args, so --table / --wait re-render a run the way it was started. T2P (t2p1, seed 7640 split off T2R) is a one-seed TUNING corpus.
# A finished cell is skipped on a re-run of the same NAME (--fresh redoes everything); a cell FAILS when a seed dropped (aligned count != 25 / 24 for T2, 1 for T2P, 23 for T2R, 16 for T2Q, 12 elsewhere) or a replay failed.
set -u
SELF=$(realpath "${BASH_SOURCE[0]}"); W=$(cd "$(dirname "$SELF")/../../.." && pwd); cd "$W" || exit 2
alive() { kill -0 "$(cat "$1" 2>/dev/null || echo 999999999)" 2>/dev/null; }
HERE=tools/integration/score9
HELDOUT=${SCORE9_HELDOUT:-t2r}; HELDOUT=${HELDOUT,,}
case $HELDOUT in t2r|t2q) ;; *) echo "SCORE9_HELDOUT must be t2r or t2q (got $HELDOUT)" >&2; exit 2 ;; esac
ALL=t2,t2x,t2y,t2z,t2w,t2v,t2u,t2t,t2s,t2p,t2r; [ "$HELDOUT" = t2q ] && ALL=$ALL,t2q
M=${SCORE9_EVIDENCE:-}
if [ -z "$M" ]; then M=$(git rev-parse --path-format=absolute --git-common-dir 2>/dev/null); M=${M%/.git}/workspace/.integration/evidence; fi
[ -d "$M/t2n" ] || M=/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence
declare -A DIR=([t2]=t2n [t2x]=t2x1/corpus [t2y]=t2y1/corpus [t2z]=t2z1/corpus [t2w]=t2w1/corpus [t2v]=t2v1/corpus [t2u]=t2u1/corpus [t2t]=t2t1/corpus [t2s]=t2s1/corpus [t2p]=t2p1/corpus [t2r]=t2r1/corpus [t2q]=t2q1/corpus)
expect() { case $1 in t2) [ "$2" = on ] && echo 25 || echo 24 ;; t2p) echo 1 ;; t2r) echo 23 ;; t2q) echo 16 ;; *) echo 12 ;; esac; }
out() { echo ".integration/evidence/score9/$1"; }

case "${1:-}" in
--wait)
  O=$(out "${2:?NAME}"); T=${3:-540}; [ "$T" -gt 540 ] && T=540
  end=$((SECONDS + T))
  while :; do
    s=$(cat "$O/state" 2>/dev/null || echo none)
    case $s in
      done) python3 $HERE/table.py status "$O"; echo "SCORE9 DONE: $O/totals.md"; exit 0 ;;
      failed*) python3 $HERE/table.py status "$O"; echo "SCORE9 FAILED ($s): see $O/driver.log and the FAILED cells above"; exit 1 ;;
      none) echo "SCORE9: no run named $2 ($O/state missing)"; exit 1 ;;
    esac
    if ! alive "$O/driver.pid"; then python3 $HERE/table.py status "$O"; echo "SCORE9 DEAD: the driver exited without finishing (re-run the same command to resume; finished cells are kept)"; exit 1; fi
    [ $SECONDS -ge $end ] && { python3 $HERE/table.py status "$O"; echo "SCORE9 still running; call --wait $2 again"; exit 2; }
    sleep 15
  done ;;
--status) python3 $HERE/table.py status "$(out "${2:?NAME}")"; cat "$(out "$2")/state" 2>/dev/null; exit 0 ;;
--table) O=$(out "${2:?NAME}"); shift 2; SCORE9_HELDOUT=${SCORE9_HELDOUT:-} python3 $HERE/table.py final "$O" "$@"; exit $? ;;
--cell)  # internal: --cell NAME SCENE CORPUS FRESH
  O=$(out "$2"); sc=$3; c=$4; cs=$O/cells/$c-$sc.status; mkdir -p "$O/$sc" "$O/cells"
  if [ "$5" != 1 ] && grep -q '^done' "$cs" 2>/dev/null; then exit 0; fi
  echo "running since $(date -u +%H:%M:%SZ)" > "$cs"
  T2U1_OUT=$O/$sc bash tools/integration/t2u1/score.sh "$c" "$sc" "$M/${DIR[$c]}" > "$O/$sc/$c-$sc.run.log" 2>&1
  n=$(grep -c '^FAIL ' "$O/$sc/$c-$sc.run.log"); tot=$(grep -m1 '^TOTAL' "$O/$sc/$c-$sc-scoreboard.txt" 2>/dev/null)
  al=$(grep -m1 "aligned seeds" "$O/$sc/$c-$sc-scoreboard.txt" 2>/dev/null | sed -E 's/^== Scene [A-Z]+: ([0-9]+) aligned.*/\1/'); al=${al:-0}; ex=$(expect "$c" "$sc")
  if [ -z "$tot" ]; then echo "FAILED no TOTAL line (see $c-$sc.run.log)" > "$cs"
  elif [ "$n" != 0 ]; then echo "FAILED $n seed replays failed ($(grep '^FAIL ' "$O/$sc/$c-$sc.run.log" | tr '\n' ';'))" > "$cs"
  elif [ "$al" != "$ex" ]; then echo "FAILED seeds aligned $al, expected $ex (a seed dropped); $tot" > "$cs"
  else echo "done aligned=$al/$ex $tot" > "$cs"; fi
  exit 0 ;;
--scene)  # internal: --scene NAME SCENE CORPORA FRESH
  for c in ${4//,/ }; do bash "$SELF" --cell "$2" "$3" "$c" "$5"; done; exit 0 ;;
--drive)  # internal: --drive NAME SCENES CORPORA FRESH BASEJSON
  O=$(out "$2"); pids=()
  for sc in ${3//,/ }; do bash "$SELF" --scene "$2" "$sc" "$4" "$5" > "$O/$sc.queue.log" 2>&1 & pids+=($!); done
  wait "${pids[@]}"
  if python3 $HERE/table.py final "$O" ${6:+--base-json "$6"} > "$O/final.log" 2>&1; then echo done > "$O/state"; else echo "failed: a cell FAILED or is missing" > "$O/state"; fi
  cat "$O/final.log"; exit 0 ;;
-*) sed -n '2,10p' "$0"; exit 2 ;;
esac

NAME=${1:?usage: score9.sh NAME [on|off|both] [--corpora t2,t2x,...] [--base-json FILE] [--fresh]}; shift
SC=both; [ "${1:-}" ] && case $1 in on|off|both) SC=$1; shift ;; esac
CORP=$ALL; BASE=""; FRESH=0
while [ $# -gt 0 ]; do case $1 in
  --corpora) CORP=${2:?}; shift 2 ;; --base-json) BASE=${2:?}; shift 2 ;; --fresh) FRESH=1; shift ;; *) echo "unknown arg $1" >&2; exit 2 ;;
esac; done
CORP=${CORP,,}; for c in ${CORP//,/ }; do [ -n "${DIR[$c]:-}" ] || { echo "unknown corpus $c (one of $ALL)" >&2; exit 2; }; [ -d "$M/${DIR[$c]}" ] || { echo "corpus dir missing: $M/${DIR[$c]}" >&2; exit 2; }; done
[ -z "$BASE" ] || { [ -f "$BASE" ] && BASE=$(realpath "$BASE") || { echo "base json not found: $BASE" >&2; exit 2; }; }
O=$(out "$NAME"); mkdir -p "$O/cells"
if alive "$O/driver.pid"; then echo "score9 $NAME is already running (pid $(cat "$O/driver.pid")); use --wait $NAME" >&2; exit 2; fi
[ $FRESH = 1 ] && rm -rf "$O/cells" "$O/on" "$O/off" "$O/state" && mkdir -p "$O/cells"
rm -f "$O/state" "$O/totals.json" "$O/totals.md"; echo running > "$O/state"
SCENES=$SC; [ "$SC" = both ] && SCENES=on,off
echo "heldout=$HELDOUT corpora=$CORP scenes=$SCENES base=${BASE:-none} evidence=$M started=$(date -u +%FT%TZ)" > "$O/args"
nohup setsid bash "$SELF" --drive "$NAME" "$SCENES" "$CORP" "$FRESH" "$BASE" > "$O/driver.log" 2>&1 < /dev/null &
echo $! > "$O/driver.pid"
echo "score9 $NAME started (pid $!, corpora $CORP, scenes $SCENES); poll with: tools/integration/score9/score9.sh --wait $NAME"
