#!/bin/bash
# rqa2: stage one opponent-attacker move body vs player ONIX, probe it twice (fresh mGBA runs) and write the hermetic receipt.
# usage: rqa2Case.sh KEY SPECIES_ID SPECIES MOVE_ID MOVE_NAME TURNS NTH OUT_FIXTURE [MOVES_CSV]
#   NTH = which body of MOVE_NAME (1 = first). MOVES_CSV overrides the opponent's four moves (default: MOVE_ID x4).
# Env PLAYER_ID / PLAYER_NAME (default 95 ONIX) set the player-side target species.
# QUICK=skip sets only probe 1 (scan mode; a receipt needs the second fresh probe).
# Receipt evidence goes to .integration/evidence/rqa2/rc-KEY; the staging scenario to tools/integration/fixtures/rqa2/.
set -e
cd "$(dirname "$0")/../.."
RUNS="1 2"; [ -n "$QUICK" ] && RUNS="1"
K=$1; ID=$2; SN=$3; MV=$4; MN=$5; TURNS=$6; NTH=$7; OUT=$8; MOVES=${9:-$MV,$MV,$MV,$MV}
PLAYER_ID=${PLAYER_ID:-95}; PLAYER_NAME=${PLAYER_NAME:-ONIX}
ELF=reference/pokeemerald/pokeemerald.elf
S0=Move_$MN
S1=$(arm-none-eabi-nm -n $ELF | awk -v s="$S0" '$3==s{f=1;next} f&&$3 ~ /^Move_/{print $3; exit}')
lc() { echo "$1" | tr 'A-Z_' 'a-z-'; }
SC=tools/integration/fixtures/rqa2/mechanic-$(lc $MN)-opponent-$(lc $SN)-player-$(lc $PLAYER_NAME)-body$NTH.json
EV=${EVROOT:-.integration/evidence/rqa2}/rc-$K; rm -rf $EV; mkdir -p $EV tools/integration/fixtures/rqa2
python3 tools/integration/rqa2Stage.py $ID $MOVES $TURNS $SC $PLAYER_ID
for run in $RUNS; do
  PYTHONPATH=/srv/pokebench/vendor/libmgba-py nice -n 10 python3 tools/run-mgba-probe.py $EV/probe$run.json -- /srv/pokebench/vendor/mgba-venv/bin/python tools/compare/moveBodyProbe.py $SC $EV/probe$run.json $EV/rgb$run $S0 $S1 $MV $NTH >/dev/null 2>&1
done
python3 - $SC $OUT $EV $SN $MN $S0 $S1 $MV $NTH $PLAYER_NAME <<'P'
import json,sys,hashlib
sc,out,ev,sn,mn,s0,s1,mv,nth,pn=sys.argv[1:]; nth=int(nth)
p=json.load(open(ev+'/probe1.json')); sc_j=json.load(open(sc)); g=sc_j['overrides']['parties']['opponent'][0]['gender']
sha=lambda b: hashlib.sha256(b).hexdigest()
import os
q=not os.path.exists(ev+'/probe2.json')
e1=sha(open(ev+'/probe1.json','rb').read()); e2=e1 if q else sha(open(ev+'/probe2.json','rb').read())
w=p['sourceWindow']; fr=w['frameCount']
hs=[[sha(open(f'{ev}/{rgb}/{f:05d}.rgb','rb').read()) for f in range(w['startFrame'],w['endFrame']+1)] for rgb in (('rgb1',) if q else ('rgb1','rgb2'))]
assert q or hs[0]==hs[1],'fresh runs differ'
h=p['hp']
f=json.load(open('tools/compare/fixtures/quick-attack-opponent-rattata-player-onix.json'))
f['scenario']=sc; f['probeArgs']=[s0,s1,mv]+([str(nth)] if nth>1 else []); f['move']=mn
f['pair']=f"{sn} (opponent-front) -> {pn} (player-back); all-{mn} {sn} vs Splash {pn} (speed IV 0), level 50 IV31, body {nth} (rqa2)"
f['denseWindow']={'startFrame':w['startFrame'],'endFrame':w['endFrame'],'frameCount':fr}
f['attacker']['species']=sn; f['target']['species']=pn
f['fieldProfile']={'playerHp':h[0],'playerMaxHp':h[1],'opponentHp':h[2],'opponentMaxHp':h[3],'playerGender':__import__('os').environ.get('PLAYER_GENDER') or 'male','opponentGender':g}
f.pop('rqa1ResidualBeforeFix',None)
if nth>1: f['precedingBodies']=[b for _ in range(nth-1) for b in ({'moveId':int(mv),'side':'opponent'},{'moveId':150,'side':'player'})]
f['evidenceSha256']=e1; f['secondFreshEvidenceSha256']=e2
f['romFrameSha256']=hs[0]
f['acceptance']={'status':'pending','framebufferMatching':0}
json.dump(f,open(out,'w'),indent=1)
print(out,e1==e2,w)
P
