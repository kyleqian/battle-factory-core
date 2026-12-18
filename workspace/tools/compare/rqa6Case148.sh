#!/bin/bash
# rqa6 #148: stage a player attacker's move x4 over TURNS turns vs an opponent Splash target, probe body NTH twice (fresh mGBA runs), write the receipt.
# usage: rqa6Case148.sh KEY PLAYER_ID PLAYER_NAME MOVE_ID MOVE_NAME OPP_ID OPP_NAME TURNS NTH OUT_FIXTURE PRECEDING_JSON   (Env EVROOT, QUICK=1 for one probe)
set -e
cd "$(dirname "$0")/../.."
RUNS="1 2"; [ -n "$QUICK" ] && RUNS="1"
K=$1; PID=$2; PN=$3; MV=$4; MN=$5; OID=$6; ON=$7; TURNS=$8; NTH=$9; OUT=${10}; PREC=${11}
ELF=reference/pokeemerald/pokeemerald.elf
S0=Move_$MN
S1=$(arm-none-eabi-nm -n $ELF | awk -v s="$S0" '$3==s{f=1;next} f&&$3 ~ /^Move_/{print $3; exit}')
lc() { echo "$1" | tr 'A-Z_' 'a-z-'; }
SC=tools/integration/fixtures/rqa6/mechanic-$(lc $MN)-body$NTH-player-$(lc $PN)-opponent-$(lc $ON).json
EV=${EVROOT:-.integration/evidence/rqa6}/rc-$K; rm -rf $EV; mkdir -p $EV
python3 tools/integration/rqa6/stage148.py $PID $MV $OID $TURNS $SC
for run in $RUNS; do
  PYTHONPATH=/srv/pokebench/vendor/libmgba-py nice -n 10 python3 tools/run-mgba-probe.py $EV/probe$run.json -- /srv/pokebench/vendor/mgba-venv/bin/python tools/compare/moveBodyProbe.py $SC $EV/probe$run.json $EV/rgb$run $S0 $S1 $MV $NTH >/dev/null 2>&1
done
python3 - $SC $OUT $EV $PN $ON $MN $S0 $S1 $MV $NTH "$PREC" <<'P'
import json,sys,hashlib,os
sc,out,ev,pn,on,mn,s0,s1,mv,nth,prec=sys.argv[1:]; nth=int(nth)
p=json.load(open(ev+'/probe1.json')); g=json.load(open(sc))['overrides']['parties']
sha=lambda b: hashlib.sha256(b).hexdigest()
q=not os.path.exists(ev+'/probe2.json')
e1=sha(open(ev+'/probe1.json','rb').read()); e2=e1 if q else sha(open(ev+'/probe2.json','rb').read())
w=p['sourceWindow']; fr=w['frameCount']
hs=[[sha(open(f'{ev}/{rgb}/{f:05d}.rgb','rb').read()) for f in range(w['startFrame'],w['endFrame']+1)] for rgb in (('rgb1',) if q else ('rgb1','rgb2'))]
assert q or hs[0]==hs[1],'fresh runs differ'
h=p['hp']
f=json.load(open('tools/compare/fixtures/quick-attack-opponent-rattata-player-onix.json'))
f['scenario']=sc; f['probeArgs']=[s0,s1,mv]+([str(nth)] if nth>1 else []); f['move']=mn; f['orientation']='player-to-opponent'
f['pair']=f"{pn} (player-back) -> {on} (opponent-front); all-{mn} {pn} vs Splash {on}, level 50 IV31 friendship 255, body {nth} (rqa6 #148)"
f['denseWindow']={'startFrame':w['startFrame'],'endFrame':w['endFrame'],'frameCount':fr}
f['attacker']={'species':pn,'geometry':{'side':'player'}}; f['target']={'species':on,'geometry':{'side':'opponent'}}
f['fieldProfile']={'playerHp':h[0],'playerMaxHp':h[1],'opponentHp':h[2],'opponentMaxHp':h[3],'playerGender':g['player'][0]['gender'],'opponentGender':g['opponent'][0]['gender']}
f.pop('rqa1ResidualBeforeFix',None)
f['precedingBodies']=json.loads(prec)
f['evidenceSha256']=e1; f['secondFreshEvidenceSha256']=e2
f['romFrameSha256']=hs[0]
f['acceptance']={'status':'pending','framebufferMatching':0}
json.dump(f,open(out,'w'),indent=1)
print(out,e1==e2,w)
P
