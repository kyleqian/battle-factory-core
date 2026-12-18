#!/usr/bin/env bash
# dgh1: oracle-vs-app scan of one lab over a sparse frame window. usage: scan.sh LAB START END STEP TAG [GAMEDIR]   (GAMEDIR = workspace to run compare in; default here)
set -e
LAB=$1; S=$2; E=$3; ST=$4; TAG=$5; G=${6:-.}; R=$(pwd); O=$R/.integration/evidence/dgh1/cmp
python3 - "$LAB" $S $E $ST "$G" <<'P'
import json, sys
lab, s, e, st, g = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
d = json.load(open(f"tools/compare/traces/dgh1-{lab}-on.json")); d["captureFrames"] = list(range(s, e + 1, st))[:256]
json.dump(d, open(f"{g}/tools/compare/traces/zz-dgh1-{lab}-scan.json", "w"), separators=(",", ":"))
P
cd $G && nice -n 10 timeout 300 npm run compare -- tools/compare/traces/zz-dgh1-$LAB-scan.json $O/$LAB-$TAG --summary > $O/$LAB-$TAG.log 2>&1 || true
tail -1 $O/$LAB-$TAG.log | cut -c1-120
