#!/usr/bin/env bash
# psm1: rescore single seeds and print the soundScoreboard TOTAL per cell. usage: seedScore.sh OUT SRC_DIR SEED... (both scenes)
O=$1; S=$2; shift 2; mkdir -p "$O"
for s in "$@"; do for sc in on off; do tools/audio/aud249Rescore.sh "$S" "$O" "$s" "$sc" >/dev/null 2>"$O/$s-$sc.err" || echo "FAIL $s $sc"; done; done
for sc in on off; do mkdir -p "$O/$sc"; for s in "$@"; do ln -sf "$(realpath "$O")"/$s-$sc.* "$O/$sc/" ; done; echo "$sc: $(python3 tools/audio/soundScoreboard.py "$O/$sc" | grep TOTAL)"; done
