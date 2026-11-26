#!/usr/bin/env bash
# fbs1: engine seed per lab from the ROM seek lines ("<lab> SEED n <side> <kind> hp H/M"): first-hit damage = M - H (- M/8 end-turn burn tick). usage: seeds.sh seek.txt... > engineSeeds.txt ("<lab> <ENGINE_RNG_SEED>")
cd "$(dirname "$0")/../../.."
cat "$@" | while read -r lab _ rseed _ kind _ hp; do
  H=${hp%/*}; M=${hp#*/}; D=$((M - H)); [ "$kind" = burn ] && D=$((D - M / 8)); A=FRZ; [ "$kind" = burn ] && A=BRN
  S=$(node --experimental-strip-types --no-warnings tools/integration/fbs1/engineSeek.ts "$lab" "$D" "$A" 6000 | sed 's/SEED //')
  echo "$lab $S $D $A"
done
