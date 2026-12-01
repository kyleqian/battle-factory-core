#!/usr/bin/env bash
# t2k20: score + analyse one corpus on the current engine. usage: run.sh NAME(t2|t2x|t2y|t2z|t2w|t2v|t2u|t2t) STAGE(score-on|score-off|an|tables|tables2)
# Reuses t2u1/score.sh and t2u1/an.sh (T2U1_OUT redirects their output); outputs in .integration/evidence/t2k20/ (an-NAME/, NAME-SCENE-scoreboard.txt, classes-/detail-/bigwin-/big3-NAME.txt)
set -u
N=$1; ST=$2; export T2U1_OUT=${SPB_OUT:-.integration/evidence/spb2/base}; E=$T2U1_OUT
MAIN=/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence
declare -A SRC=([t2]=$MAIN/t2n [t2x]=$MAIN/t2x1/corpus [t2y]=$MAIN/t2y1/corpus [t2z]=$MAIN/t2z1/corpus [t2w]=$MAIN/t2w1/corpus [t2v]=$MAIN/t2v1/corpus [t2u]=$MAIN/t2u1/corpus [t2t]=$MAIN/t2t1/corpus [t2s]=$MAIN/t2s1/corpus)
mkdir -p "$E"
case $ST in
score-on|score-off) sed "s#^declare -A SRC=.*#declare -A SRC=([$N]=${SRC[$N]})#" tools/integration/t2u1/score.sh > "$E/.score-$N-${ST#score-}.sh"; bash "$E/.score-$N-${ST#score-}.sh" "$N" "${ST#score-}";;
an) sed "s#^N=\$1; E=.integration/evidence/t2u1#N=\$1; E=$E#" tools/integration/t2u1/an.sh > "$E/.an-$N.sh"; bash "$E/.an-$N.sh" "$N" "${SRC[$N]}";;
tables) A=$E/an-$N; export T2K4_DIR=$A
  nice -n 10 python3 tools/integration/t2k10/classes.py both > "$E/classes-$N.txt" 2>&1
  for sc in on off; do nice -n 10 python3 tools/integration/t2k11/detail.py $sc > "$E/detail-$N-$sc.txt" 2>&1; done
  nice -n 10 python3 tools/integration/t2k12/bigwin.py > "$E/bigwin-$N.txt" 2>&1
  nice -n 10 python3 tools/integration/t2k14/big3.py > "$E/big3-$N.txt" 2>&1
  python3 tools/integration/t2u1/d4share.py "$E"/detail-$N-*.txt;;
tables2) A=$E/an-$N; export T2K4_DIR=$A
  for sc in on off; do nice -n 10 python3 tools/integration/t2k11/permove.py $sc > "$E/permove-$N-$sc.txt" 2>&1; nice -n 10 python3 tools/integration/t2k11/repeats.py $sc > "$E/repeats-$N-$sc.txt" 2>&1; done;;
esac
