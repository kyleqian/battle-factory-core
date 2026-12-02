#!/usr/bin/env bash
# t2q1: t2r2/an9.sh for the T2R corpus (t2k20/run.sh's SRC table has no t2r entry; a patched copy is run from OUT_DIR, t2k20 is untouched).
# usage: an9.sh SCORE9_NAME [CORPUS=t2r] [OUT_DIR=.integration/evidence/t2q1]
set -eu
N=$1; C=${2:-t2r}; E=${3:-.integration/evidence/t2q1}; mkdir -p "$E"
sed 's#\[t2s\]=\$MAIN/t2s1/corpus)#[t2s]=$MAIN/t2s1/corpus [t2p]=$MAIN/t2p1/corpus [t2r]=$MAIN/t2r1/corpus [t2q]=$MAIN/t2q1/corpus)#' tools/integration/t2k20/run.sh > "$E/.run9.sh"
sed "s#tools/integration/t2k20/run.sh#bash $E/.run9.sh#" tools/integration/t2k22/an9.sh > "$E/.an9.sh"
bash "$E/.an9.sh" "$N" "$C" "$E"
