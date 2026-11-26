#!/usr/bin/env bash
# usage: tools/integration/prz1/t2sub.sh OUTDIR [SCENE=on] [SEEDS="2 165 830 1914 2230 2741 3738 5569 8612"]
# re-score a T2 seed subset against the CURRENT engine (aud249Rescore.sh over the main checkout's t2k14 rescoreAll dir, read only), then print the soundScoreboard TOTAL line
# T2BASE=DIR overrides the source dir. Baseline for the same subset: OUTDIR=.integration/evidence/prz1/base with an unedited tree.
set -u
D=$1; SC=${2:-on}; SEEDS=${3:-"2 165 830 1914 2230 2741 3738 5569 8612"}
F=${T2BASE:-/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2k14/t2}; mkdir -p "$D"
for s in $SEEDS; do [ -f "$F/$s-$SC.req.json" ] || continue; tools/audio/aud249Rescore.sh "$F" "$D" "$s" "$SC" >/dev/null 2>"$D/$s-$SC.err" || echo "FAIL $s $SC"; done
python3 tools/audio/soundScoreboard.py "$D" --per-seed 2>&1 | grep -E "TOTAL|^ *[0-9]+ " | cut -c1-200
