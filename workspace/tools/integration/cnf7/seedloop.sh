#!/usr/bin/env bash
# usage: seedloop.sh SCENE LAB N0 N1 OUTBASE [ROMFROM] -- engine-seed loop over a lab with a reused ROM capture; one line per seed: SUMMARY + DAMAGE verdict
# (keep seeds whose SUMMARY has missing 0 / extra 0 and DAMAGE same: the engine's confusion path and hp changes are the ROM's)
SC=$1; LAB=$2; A=$3; B=$4; O=$5; RF=${6:-.integration/evidence/cnf7}
for n in $(seq $A $B); do
  nice -n 10 tools/integration/labCompare.sh --scene $SC --engine-seed $n --reuse-rom --rom-from $RF --out $O/$n $LAB >/dev/null 2>&1
  echo "seed $n: $(grep -h '^SUMMARY' $O/$n/summary.txt | sed 's/SUMMARY [^:]*: //' | cut -c1-90) | $(grep -h DAMAGE $O/$n/damage.txt | head -1 | sed 's/DAMAGE [^:]*: //' | cut -c1-14)"
done
