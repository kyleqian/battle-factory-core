#!/usr/bin/env bash
# psm1: score corpora on both scenes in parallel. usage: scoreCorpora.sh TREE_WORKSPACE OUTDIR NAME...   (NAME in t2 t2x t2y t2z t2w t2v t2u; OUTDIR gets NAME/, NAME-{on,off}-scoreboard.{txt,json})
T=$1; O=$2; shift 2; mkdir -p "$O"
cd "$T" || exit 2
for n in "$@"; do
  for sc in on off; do T2U1_OUT=$O tools/integration/t2u1/score.sh "$n" "$sc" 2>&1 | sed "s/^/$n $sc: /" & done
  wait
done
