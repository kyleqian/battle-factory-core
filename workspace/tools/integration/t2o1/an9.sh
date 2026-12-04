#!/usr/bin/env bash
# t2o1: t2n1/an9.sh for the T2N + T2O corpora (keys t2n / t2o, $MAIN/t2n1/corpus and $MAIN/t2o1/corpus; t2k20/run.sh's SRC table has no t2n entry, so a patched copy is run from OUT_DIR; t2k20 is untouched).
# AN9_SCENES=off runs a one-scene score9 run (default "on off").
# usage: an9.sh SCORE9_NAME [CORPUS=t2o] [OUT_DIR=.integration/evidence/t2o1]
set -eu
N=$1; C=${2:-t2o}; E=${3:-.integration/evidence/t2o1}; mkdir -p "$E"
sed 's#\[t2s\]=\$MAIN/t2s1/corpus)#[t2s]=$MAIN/t2s1/corpus [t2n]=$MAIN/t2n1/corpus [t2o]=$MAIN/t2o1/corpus)#' tools/integration/t2k20/run.sh > "$E/.run9.sh"
sed "s#tools/integration/t2k20/run.sh#bash $E/.run9.sh#; s#for sc in on off#for sc in ${AN9_SCENES:-on off}#" tools/integration/t2k22/an9.sh > "$E/.an9.sh"
bash "$E/.an9.sh" "$N" "$C" "$E"
