#!/usr/bin/env bash
# usage: seedloop.sh LAB N0 N1 OUTBASE  -- engine-seed loop over a lab with a reused ROM capture; prints SUMMARY lines per seed
LAB=$1; A=$2; B=$3; O=$4
for n in $(seq $A $B); do
  nice -n 15 tools/integration/labCompare.sh --engine-seed $n --reuse-rom --rom-from .integration/evidence/cnf6 --out $O/$n $LAB >/dev/null 2>&1
  echo "seed $n: $(grep -h 'SUMMARY' $O/$n/summary.txt | cut -c1-140)"
done
