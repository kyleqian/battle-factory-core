#!/usr/bin/env bash
# t2f1: an9.sh over several corpora of one finished score9 run, resumable (a corpus with big3-CORPUS.txt is skipped). usage: anloop.sh SCORE9_NAME CUTOFF_SECONDS CORPUS...   (run from workspace/, SCORE9_EVIDENCE set)
N=$1; CUT=$2; shift 2; T0=$(date +%s)
for c in "$@"; do
  [ -s ".integration/evidence/t2f1/big3-$c.txt" ] && [ -e ".integration/evidence/t2f1/.done-$N-$c" ] && continue
  [ $(( $(date +%s) - T0 )) -ge "$CUT" ] && { echo "cutoff before $c"; exit 0; }
  nice -n 10 bash tools/integration/t2f1/an9.sh "$N" "$c" 2>&1 | tail -1 && touch ".integration/evidence/t2f1/.done-$N-$c"
done
echo "all done"
