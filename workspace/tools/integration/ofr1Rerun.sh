#!/usr/bin/env bash
# ofr1: engine-only re-run of labs against ROM captures in OUT with the engine seeds in OUT/LAB.SCENE.engseed; prints each PRINTS / SUMMARY line.
# usage: ofr1Rerun.sh OUT SCENE LAB...   (run from workspace/; LAB is a bare lab name)
set -u
OUT=$1; S=$2; shift 2
for N in "$@"; do
  K=$N.$S; F=$OUT/$K
  [ -f "$F.engseed" ] && . "$F.engseed" && export ENGINE_RNG_SEED
  rm -f "$F.eng.json"
  node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts "$N" "$F.eng.json" --scene "$S" >/dev/null 2>&1
  python3 tools/integration/labCompare.py table "$OUT" "$K" --kinds se --ignore-ids 5 --rows > "$F.table.txt"
  grep -E '^(PRINTS|SUMMARY)' "$F.table.txt" | cut -c1-170
done
