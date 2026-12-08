#!/usr/bin/env bash
# t2f1: re-read an existing ROM probe capture on the CURRENT engine (no ROM run): re-replays the engine command trace, then prints the hcr3mCmp window.
# usage: reprobe.sh SRC_P_DIR CORPUS SEED SCENE DECISION [SPAN=-40:1500]   SRC_P_DIR = an-CORPUS/p of an earlier step (holds SEED-on.{rom,drive,frozen,setup}.json); outputs in .integration/evidence/t2f1/an-CORPUS/p/SCENE/
set -e
SRC=$1; C=$2; S=$3; SC=$4; DEC=$5; SPAN=${6:--40:1500}; D=.integration/evidence/t2f1/an-$C/p/$SC; T=.integration/evidence/t2f1/an-$C
mkdir -p "$D"
for k in rom drive frozen setup snd; do [ -f "$D/$S-on.$k.json" ] || cp "$SRC/$SC/$S-on.$k.json" "$D/$S-on.$k.json"; done
[ -f "$D/$S-on.eng-cmd.json.cur" ] || { nice -n 10 node --experimental-strip-types --no-warnings tools/integration/soundCensusRomReplay.ts replay --seed=$S --scene=$SC --setup=$D/$S-on.setup.json --romdrive=$D/$S-on.drive.json --cmdtrace=1 --out=$D/$S-on.eng-cmd.json >/dev/null && touch "$D/$S-on.eng-cmd.json.cur"; }
python3 tools/integration/hcr3mCmp.py $D $S --decision $DEC --span $SPAN > $D/$S-d$DEC.cmp.txt; wc -l $D/$S-d$DEC.cmp.txt
