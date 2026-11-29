#!/usr/bin/env bash
# cbr1: engine-only re-run of cbr1 labs against the ROM captures in OUT with the engine seeds recorded in OUT/LAB.SCENE.engseed (seekEng.sh; the ON seeds also fit Scene OFF: the engine's RNG does not depend on the scene).
# usage: rerun.sh OUT SCENE LAB...   (run from workspace/; LAB is a bare lab name, e.g. cbr1-flame-rawst-on); prints each SUMMARY (and PRINTS) and leaves OUT/LAB.SCENE.table.txt
set -u
OUT=$1; S=$2; shift 2
for N in "$@"; do
  K=$N.$S; F=$OUT/$K
  [ -f "$F.engseed" ] || { echo "no engseed for $K"; continue; }
  . "$F.engseed"; export ENGINE_RNG_SEED
  rm -f "$F.eng.json"
  node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts "$N" "$F.eng.json" --scene "$S" >/dev/null 2>&1
  python3 tools/integration/labCompare.py table "$OUT" "$K" --kinds se --ignore-ids 5 --rows > "$F.table.txt"
  grep -E '^(PRINTS|SUMMARY)' "$F.table.txt" | cut -c1-170
done
