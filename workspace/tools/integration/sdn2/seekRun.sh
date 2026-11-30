#!/usr/bin/env bash
# sdn2: for a lab whose ROM rolled the secondary drop, find an ENGINE_RNG_SEED that reproduces the ROM hp changes AND prints "fell" (b4mEngine --seek-damage --want-text), then re-run the engine for that seed.
# usage: seekRun.sh ROMDIR OUTDIR LAB-NAME(without .json) [MAXSEED]; both scenes; engine-only (--reuse-rom from ROMDIR)
set -u
cd "$(dirname "$0")/../../.."
ROMDIR=$1; OUT=$2; LAB=$3; MAX=${4:-3000}
mkdir -p "$OUT"
for scene in on off; do
  hps="$ROMDIR/$LAB.$scene.romhps.json"
  [ -f "$hps" ] || { echo "SEEKRUN $LAB.$scene: no romhps"; continue; }
  r=$(node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts "$LAB" /dev/null --scene "$scene" --seek-damage "$hps" --seeds "$MAX" --want-text fell 2>&1 | grep -E '^(SEED|NOSEED)' | head -1)
  echo "SEEKRUN $LAB.$scene: $r"
  seed=${r#SEED }
  if [ "$r" != "${r#SEED}" ]; then
    ENGINE_RNG_SEED=$seed tools/integration/labCompare.sh --scene "$scene" --rows --reuse-rom --rom-from "$ROMDIR" --out "$OUT/$scene-s$seed" "$LAB" >/dev/null 2>&1
    echo "SEEKRUN $LAB.$scene seed $seed done"
  fi
done
