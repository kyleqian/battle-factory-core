#!/usr/bin/env bash
# usage: score.sh TAG NAME SCENE  -> .integration/evidence/lsd3/NAME-TAG/{rescores}, scoreboard NAME-TAG-SCENE.txt
TAG=$1; N=$2; SC=$3; OUT=.integration/evidence/lsd3
declare -A SRC=([t2]=.integration/evidence/t2n [t2x]=.integration/evidence/t2x1/corpus [t2y]=.integration/evidence/t2y1/corpus [t2z]=.integration/evidence/t2z1/corpus [t2w]=.integration/evidence/t2w1/corpus [t2v]=.integration/evidence/t2v1/corpus [t2u]=.integration/evidence/t2u1/corpus)
D=$OUT/$N-$TAG; mkdir -p "$D" "$D-$SC"
RESCORE_SCENES=$SC nice -n 10 tools/audio/rescoreAll.sh "$D" "${SRC[$N]}"
for f in "$D"/*-"$SC".*; do ln -sf "$(realpath "$f")" "$D-$SC/$(basename "$f")"; done
python3 tools/audio/soundScoreboard.py "$D-$SC" --out "$OUT/$N-$TAG-$SC-scoreboard.json" > "$OUT/$N-$TAG-$SC-scoreboard.txt"
grep TOTAL "$OUT/$N-$TAG-$SC-scoreboard.txt" | sed "s/^/$N $TAG $SC /"
