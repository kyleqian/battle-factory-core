#!/usr/bin/env bash
# t2k22: the t2k4 analysis chain (an + tables + tables2) for one corpus of a finished score9 run. usage: an9.sh SCORE9_NAME CORPUS [OUT_DIR=.integration/evidence/t2k22]
# Merges score9's on/ and off/ rescore dirs for the corpus into OUT_DIR/CORPUS (symlinks), then runs t2k20/run.sh an / tables / tables2 with SPB_OUT=OUT_DIR.
set -eu
N=$1; C=$2; E=${3:-.integration/evidence/t2k22}; S=$(realpath ".integration/evidence/score9/$N"); mkdir -p "$E/$C"
for sc in on off; do for f in "$S/$sc/$C"/*; do ln -sf "$f" "$E/$C/$(basename "$f")"; done; cp "$S/$sc/$C-$sc-scoreboard.txt" "$E/$C-$sc-scoreboard.txt"; done
export SPB_OUT=$E
for st in an tables tables2; do tools/integration/t2k20/run.sh "$C" "$st"; done
echo ANDONE "$C"
