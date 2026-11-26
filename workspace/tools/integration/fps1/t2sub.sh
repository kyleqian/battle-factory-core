#!/usr/bin/env bash
# usage: tools/integration/fps1/t2sub.sh OUTDIR [SCENE=on] [SEEDS="1415 310"]   re-score a T2 seed subset against the CURRENT engine (aud249Rescore.sh on .integration/evidence/fps1/t2 = a rescoreAll dir), then print the soundScoreboard TOTAL line
set -u
D=$1; SC=${2:-on}; SEEDS=${3:-"1415 310"}; F=.integration/evidence/fps1/t2; mkdir -p "$D"
for s in $SEEDS; do tools/audio/aud249Rescore.sh "$F" "$D" "$s" "$SC" >/dev/null 2>"$D/$s-$SC.err" || echo "FAIL $s $SC"; done
python3 tools/audio/soundScoreboard.py "$D" --per-seed 2>&1 | grep -E "TOTAL|^ *(1415|310)" | cut -c1-200
