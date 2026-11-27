#!/usr/bin/env bash
# psn2: engine-only re-run of psn2 labs against the ROM captures in OUT, with the engine seeds seekPsnEng.sh recorded (OUT/LAB.SCENE.engseed): prints each SUMMARY.
# usage: rerun.sh OUT SCENE LAB...   (run from workspace/; LAB is a bare lab name, e.g. psn2-lum-on)
set -u
OUT=$1; S=$2; shift 2
for N in "$@"; do
  K=$N.$S; F=$OUT/$K
  [ -f "$F.engseed" ] || { echo "no engseed for $K"; continue; }
  . "$F.engseed"; export ENGINE_RNG_SEED
  rm -f "$F.eng.json"
  node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts "$N" "$F.eng.json" --scene "$S" >/dev/null 2>&1
  python3 tools/integration/labCompare.py table "$OUT" "$K" --kinds se --ignore-ids 5 --rows > "$F.table.txt"
  grep '^SUMMARY' "$F.table.txt" | cut -c1-200
done
