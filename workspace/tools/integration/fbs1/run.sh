#!/usr/bin/env bash
# fbs1: labCompare of the 16 secondary-effect labs, each with its engine seed (engineSeeds-all.txt: "<lab> <ENGINE_RNG_SEED> ..."). usage: run.sh OUTDIR SEEDS.txt [lab-name-filter]   (--reuse-rom after the first pass)
cd "$(dirname "$0")/../../.."
O=$1; SEEDS=$2; F=${3:-.}; mkdir -p "$O"
grep -- "$F" "$SEEDS" | while read -r lab seed _; do
  ENGINE_RNG_SEED=$seed tools/integration/labCompare.sh --scene auto --reuse-rom --out "$O" --rom-from "${ROMFROM:-.integration/evidence/fbs1}" "$lab" 2>&1 | grep -E "^SUMMARY|PRINTS|DAMAGE" | cut -c1-240 | sed "s/^/$lab: /"
done
