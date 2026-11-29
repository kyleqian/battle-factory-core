#!/usr/bin/env bash
# shb2: for a lab whose ROM run paralyzes, find the engine RNG seeds (0..M) that reproduce the ROM's hp changes AND the ROM's sound rows (the damage seek ignores the status roll). usage: seekPar.sh ROMDIR LAB-NAME SCENE(on|off) [M]; run from workspace/
D=$1; N=$2; S=$3; M=${4:-300}; T=$(mktemp -d); cp "$D/$N.$S".{rom,se}.json "$T/"
one() {
  k=$1; mkdir -p "$T/$k"; cp "$T/$N.$S".{rom,se}.json "$T/$k/"
  ENGINE_RNG_SEED=$k node --experimental-strip-types --no-warnings tools/integration/b4mEngine.ts "$N" "$T/$k/$N.$S.eng.json" --scene "$S" >/dev/null 2>&1 || return
  python3 tools/integration/labCompare.py table "$T/$k" "$N.$S" --kinds se --ignore-ids 5 > "$T/$k/t.txt" 2>/dev/null
  grep -q '^DAMAGE.*same' "$T/$k/t.txt" && ! grep -E '^ *(se|print) .*(missing|extra)' "$T/$k/t.txt" | grep -vq 'MoveEnd+0x9' && echo "SEED $k $(grep '^SUMMARY' "$T/$k/t.txt")"
}
export -f one; export T N S
seq 0 "$M" | xargs -P 4 -I{} bash -c 'one {}'
rm -rf "$T"
