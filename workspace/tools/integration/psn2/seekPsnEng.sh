#!/usr/bin/env bash
# psn2: engine-only seed search for a psn2 lab whose ROM capture is in OUT (labCompare --out OUT already ran): first ENGINE_RNG_SEED whose hp changes equal the ROM's AND whose engine run lands the poison
# (a "status-animation mvPSN" row), then writes the labCompare table for it (Scene OFF: no ROM print row missing in the engine, as OFF has no status animation to look for). usage: seekPsnEng.sh OUT LAB_NAME SCENE [max_seed]    (run from workspace/; writes OUT/LAB.SCENE.{table.txt,engseed})
set -u
OUT=$1; N=$2; S=$3; MAX=${4:-600}; K=$N.$S; F=$OUT/$K
for seed in $(seq 0 "$MAX"); do
  rm -f "$F.eng.json"
  ENGINE_RNG_SEED=$seed node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts "$N" "$F.eng.json" --scene "$S" >/dev/null 2>&1
  [ -s "$F.eng.json" ] || continue
  python3 tools/integration/labCompare.py table "$OUT" "$K" --kinds se --ignore-ids 5 --rows > "$F.table.txt"
  if [ "$S" = off ]; then ok=$(grep -q "ENG    -- missing" "$F.table.txt" && echo 0 || echo 1); else ok=$(grep -q "status-animation mvPSN" "$F.table.txt" && echo 1 || echo 0); fi  # Scene OFF draws no PSN animation: no missing print row = the proc landed
  if ! grep -q '^DAMAGE .*: DIFFERS' "$F.table.txt" && ! grep -q "COUNTS DIFFER" "$F.table.txt" && [ "$ok" = 1 ]; then
    echo "SEED $seed $K"; echo "ENGINE_RNG_SEED=$seed" > "$F.engseed"; grep '^SUMMARY' "$F.table.txt" | cut -c1-200; exit 0
  fi
done
echo "NOSEED $K"; exit 1
