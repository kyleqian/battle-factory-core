#!/bin/bash
# usage: etk3SeedScan.sh case seed...   ROM-only probe of etk3-<case>-off with a lab seed; prints the first frame of each interesting script label (miss rows, faints, the win).
c=$1; shift
cd "$(dirname "$0")/../.."
D=.integration/evidence/etk3/seeds; mkdir -p $D
for s in "$@"; do
 python3 - $c $s <<'P'
import json,sys
c,s=sys.argv[1],int(sys.argv[2])
d=json.load(open(f"tools/battle-lab/etk3-{c}-off.json")); d["seed"]=s
json.dump(d,open(f".integration/evidence/etk3/seeds/{c}{s}.json","w"))
P
 nice -n 10 python3 tools/run-mgba-probe.py $D/$c$s.rom.json -- python3 tools/integration/hcr3mProbe.py $D/$c$s.rom.json $D/$c$s.json --profile off >/dev/null 2>&1
 python3 - $c $s <<'P'
import json,sys
c,s=sys.argv[1],sys.argv[2]
d=json.load(open(f".integration/evidence/etk3/seeds/{c}{s}.rom.json")); n=d['names']
first={}
for r in d['rows']:
    l=n.get(hex(r[1]),'?').split('+')[0]
    if l in('BattleScript_FaintAttacker','BattleScript_ButItFailed','BattleScript_MoveMissed','BattleScript_FrontierTrainerBattleWon','BattleScript_PrintMoveMissed'):
        first.setdefault(l,[])
        if not first[l] or r[0]-first[l][-1]>50: first[l].append(r[0])
print(c,s,json.dumps(first))
P
done
