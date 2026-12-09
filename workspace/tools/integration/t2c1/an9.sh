#!/usr/bin/env bash
# t2c1: t2l1/an9.sh for the the fresh corpora of score9/corpora.tsv ($MAIN/<dir>/corpus; t2k20/run.sh's SRC table has no t2n entry, so a patched copy is run from OUT_DIR; t2k20 is untouched).
# AN9_SCENES=off runs a one-scene score9 run (default "on off").
# usage: an9.sh SCORE9_NAME [CORPUS=t2c] [OUT_DIR=.integration/evidence/t2c1]
set -eu
N=$1; C=${2:-t2c}; E=${3:-.integration/evidence/t2c1}; mkdir -p "$E"
SRC=$( (python3 tools/integration/score9/corpora.py dirs fresh; python3 tools/integration/score9/corpora.py dirs tune) | sed 's#^\([a-z0-9]*\)=\(.*\)#[\1]=$MAIN/\2#' | tr '\n' ' ')  # the fresh + tune (T2Q) corpora come from the registry (score9/corpora.tsv)
sed "s#\[t2s\]=\$MAIN/t2s1/corpus)#[t2s]=\$MAIN/t2s1/corpus $SRC)#" tools/integration/t2k20/run.sh > "$E/.run9.sh"
sed "s#tools/integration/t2k20/run.sh#bash $E/.run9.sh#; s#for sc in on off#for sc in ${AN9_SCENES:-on off}#" tools/integration/t2k22/an9.sh > "$E/.an9.sh"
bash "$E/.an9.sh" "$N" "$C" "$E"
