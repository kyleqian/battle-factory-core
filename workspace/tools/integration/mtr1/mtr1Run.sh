#!/usr/bin/env bash
# mtr1: labCompare for the Metronome labs whose engine ENGINE_RNG_SEED calls the same move as the ROM lab seed. usage: [SCENE=on|off] mtr1Run.sh OUTDIR [labSeed:engineSeed ...]; ROM captures are reused from .integration/evidence/mtr1/{scan1..4 (on), offscan1..2 (off)}.
cd "$(dirname "$0")/../../.."
SCENE=${SCENE:-on}
if [ "$SCENE" = on ]; then ROMS="scan1 scan2 scan3 scan4"; else ROMS="offscan1 offscan2"; fi
FROM=(); for d in $ROMS; do FROM+=(--rom-from ".integration/evidence/mtr1/$d"); done
OUT=$1; shift; mkdir -p "$OUT"
for pair in "$@"; do
  L=${pair%%:*}; E=${pair##*:}
  ENGINE_RNG_SEED=$E nice -n 10 tools/integration/labCompare.sh --scene "$SCENE" --reuse-rom "${FROM[@]}" --out "$OUT/s$L" "mtr1-s$L-$SCENE" > "$OUT/s$L.log" 2>&1
done
grep -h "^SUMMARY\|^PRINTS\|^DAMAGE" "$OUT"/s*/summary.txt "$OUT"/s*/damage.txt | cut -c1-200
