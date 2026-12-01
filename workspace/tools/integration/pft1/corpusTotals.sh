#!/usr/bin/env bash
# pft1: rescore corpora on the current engine and print the scoreboard TOTAL per corpus and scene. usage: corpusTotals.sh TAG CORPUS... (t2t1 ...) ; run from workspace/ ; evidence read from the main checkout
T=$1; shift; E=/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence
for c in "$@"; do for sc in on off; do
  D=.integration/evidence/pft1/c6-$T-$c-$sc
  RESCORE_SCENES=$sc nice -n 10 tools/audio/rescoreAll.sh "$D" "$E/$c/corpus" >/dev/null 2>&1
  echo "$T $c $sc $(python3 tools/audio/soundScoreboard.py "$D" | grep TOTAL)"
done; done
