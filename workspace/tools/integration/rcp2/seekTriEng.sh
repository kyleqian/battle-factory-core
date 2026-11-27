#!/usr/bin/env bash
# rcp2: engine-only seed search for a Tri Attack lab whose ROM capture is in OUT (labCompare --out OUT already ran): first ENGINE_RNG_SEED whose hp changes equal the ROM's AND whose engine run lands the lab's status (burn / paralysis / freeze in the name),
# then prints the labCompare table for it. usage: seekTriEng.sh OUT LAB_NAME SCENE [max_seed]    (run from workspace/; writes OUT/LAB.SCENE.table.txt)
set -u
OUT=$1; N=$2; S=$3; MAX=${4:-400}; K=$N.$S; F=$OUT/$K
case $N in *-burn-*) W=BRN ;; *-paralysis-*) W=PRZ ;; *) W=FRZ ;; esac
for seed in $(seq 0 "$MAX"); do
  rm -f "$F.eng.json"
  ENGINE_RNG_SEED=$seed node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts "$N" "$F.eng.json" --scene "$S" >/dev/null 2>&1
  [ -s "$F.eng.json" ] || continue
  python3 tools/integration/labCompare.py table "$OUT" "$K" --kinds se --ignore-ids 5 --rows > "$F.table.txt"
  if ! grep -q '^DAMAGE .*: DIFFERS' "$F.table.txt" && grep -q "status-animation mv$W" "$F.table.txt"; then
    echo "SEED $seed $K"; echo "ENGINE_RNG_SEED=$seed" > "$F.engseed"; grep '^SUMMARY' "$F.table.txt" | cut -c1-200; exit 0
  fi
done
echo "NOSEED $K"; exit 1
