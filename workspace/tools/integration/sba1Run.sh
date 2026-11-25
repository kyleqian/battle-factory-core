#!/usr/bin/env bash
# sba1: per-species frame table. Usage: tools/integration/sba1Run.sh LABEL OUT.jsonl [species...]  (default: the 8 sba1 species)
cd "$(dirname "$0")/../.." || exit 2
LABEL=$1; OUT=$2; shift 2
SPECIES=${*:-"95 6 3 9 17 20 340 314"}
for s in $SPECIES; do
  for path in switch faint; do
    python3 tools/integration/sba1Labs.py $path $s >/dev/null
    case $path in switch) R=290:545 ;; faint) R=740:995 ;; esac
    /srv/pokebench/vendor/mgba-venv/bin/python tools/integration/sba1Window.py sba1-$path-s$s-off $R | python3 -c "import json,sys; d=json.load(sys.stdin); d['label']='$LABEL'; d['species']=$s; d['path']='$path'; print(json.dumps(d))" >> "$OUT"
  done
done
