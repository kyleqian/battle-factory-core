#!/usr/bin/env bash
# t2u1: score the current engine on one corpus + scene. usage: [T2U1_OUT=DIR] score.sh NAME(t2|t2x|t2y|t2z|t2w|t2v|t2u|t2t|any) on|off [CORPUS_DIR]   (CORPUS_DIR overrides the table, e.g. t2t1/corpus) -> $T2U1_OUT(.integration/evidence/t2u1)/NAME/ (rescores), NAME-SCENE/ (per-scene symlinks), NAME-SCENE-scoreboard.{txt,json}
declare -A SRC=([t2]=.integration/evidence/t2n [t2x]=.integration/evidence/t2x1/corpus [t2y]=.integration/evidence/t2y1/corpus [t2z]=.integration/evidence/t2z1/corpus [t2w]=.integration/evidence/t2w1/corpus [t2v]=.integration/evidence/t2v1/corpus [t2u]=/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2u1/corpus)
N=$1; SC=$2; E=${T2U1_OUT:-.integration/evidence/t2u1}; mkdir -p "$E/$N-$SC"
CORP=${3:-${SRC[$N]}}
RESCORE_SCENES=$SC nice -n 10 tools/audio/rescoreAll.sh "$E/$N" "$CORP"
for f in "$E/$N"/*-"$SC".*; do ln -sf "$(realpath "$f")" "$E/$N-$SC/$(basename "$f")"; done
python3 tools/audio/soundScoreboard.py "$E/$N-$SC" --out "$E/$N-$SC-scoreboard.json" > "$E/$N-$SC-scoreboard.txt"
grep TOTAL "$E/$N-$SC-scoreboard.txt"
