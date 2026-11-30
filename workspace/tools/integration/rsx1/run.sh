#!/usr/bin/env bash
# rsx1: score one corpus in one scene on the current engine. usage: [RSX1_OUT=DIR] run.sh NAME(t2|t2x|t2y|t2z|t2w|t2v|t2u|t2t|t2s) on|off  (prints the TOTAL line; output under DIR, default .integration/evidence/rsx1/score)
set -u
N=$1; SC=$2; export T2U1_OUT=${RSX1_OUT:-.integration/evidence/rsx1/score}; E=$T2U1_OUT
MAIN=/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence
declare -A SRC=([t2]=$MAIN/t2n [t2x]=$MAIN/t2x1/corpus [t2y]=$MAIN/t2y1/corpus [t2z]=$MAIN/t2z1/corpus [t2w]=$MAIN/t2w1/corpus [t2v]=$MAIN/t2v1/corpus [t2u]=$MAIN/t2u1/corpus [t2t]=$MAIN/t2t1/corpus [t2s]=$MAIN/t2s1/corpus)
mkdir -p "$E"
sed "s#^declare -A SRC=.*#declare -A SRC=([$N]=${SRC[$N]})#" tools/integration/t2u1/score.sh > "$E/.score-$N.sh"; bash "$E/.score-$N.sh" "$N" "$SC"
