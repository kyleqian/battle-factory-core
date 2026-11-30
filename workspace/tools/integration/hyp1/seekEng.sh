#!/usr/bin/env bash
# cbr1: engine-only seed search for a cbr1 lab whose ROM capture is in OUT (labCompare --out OUT already ran): first ENGINE_RNG_SEED whose hp changes equal the ROM's and whose run has no missing se row
# , then leaves the labCompare table and OUT/LAB.SCENE.engseed. usage: seekEng.sh OUT LAB_NAME SCENE [max_seed]    (run from workspace/)
set -u
OUT=$1; N=$2; S=$3; MAX=${4:-800}; K=$N.$S; F=$OUT/$K
for seed in $(seq 0 "$MAX"); do
  rm -f "$F.eng.json"
  ENGINE_RNG_SEED=$seed node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts "$N" "$F.eng.json" --scene "$S" >/dev/null 2>&1
  [ -s "$F.eng.json" ] || continue
  python3 tools/integration/labCompare.py table "$OUT" "$K" --kinds se --ignore-ids 5 --rows > "$F.table.txt"
  if grep -q '^DAMAGE .*: DIFFERS' "$F.table.txt" || grep -q "COUNTS DIFFER" "$F.table.txt"; then continue; fi
  if [ "$S" = off ]; then { grep -q "BerryCure" "$F.table.txt" && ! grep -q "ENG    -- missing.*BerryCure" "$F.table.txt"; } || continue
  else grep -q "^SUMMARY.* missing 0 / extra 0" "$F.table.txt" || continue; fi
  {
    echo "SEED $seed $K"; echo "ENGINE_RNG_SEED=$seed" > "$F.engseed"; grep '^SUMMARY' "$F.table.txt" | cut -c1-200; exit 0
  }
done
echo "NOSEED $K"; exit 1
