#!/usr/bin/env bash
# usage: tools/integration/t2k14/labpass.sh OUTDIR [N]  (run from workspace/; engine-only labCompare over the first N labs, default 140, that have a ROM capture in an earlier evidence dir; then the labs ranked by SE mass)
set -u
O=${1:?}; N=${2:-140}; E=${LABEVID:-.integration/evidence}; mkdir -p "$O"
RF=(); for d in ptc2 cbf1 etp1 sep1 fcl1 nve1 dgt1 hsw1; do [ -d "$E/$d" ] && RF+=(--rom-from "$E/$d"); done
LABS=$(for d in ptc2 cbf1 etp1 sep1 fcl1 nve1 dgt1 hsw1; do find "$E/$d" -maxdepth 3 -name '*.rom.json' 2>/dev/null; done | sed 's#.*/##; s#\.\(on\|off\)\.rom\.json##' | sort -u | grep -v '^aud241b' | while read l; do [ -f "tools/battle-lab/$l.json" ] && echo "$l"; done | head -"$N")
timeout 480 tools/integration/labCompare.sh --scene auto --reuse-rom --no-prints --out "$O" $LABS "${RF[@]}" > "$O/run.log" 2>&1
grep -h '^SUMMARY' "$O"/*.table.txt | awk -F'mass ' '{split($2,a," "); gsub(",","",a[1]); print a[1]"\t"$0}' | sort -rn | cut -c1-200 | head -40
