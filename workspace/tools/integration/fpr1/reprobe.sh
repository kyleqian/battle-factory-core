#!/usr/bin/env bash
# fpr1: t2g1/reprobe.sh into .integration/evidence/fpr1/an-CORPUS/p/SCENE (re-read an existing ROM probe capture on the CURRENT engine; no ROM run).
# usage: reprobe.sh SRC_P_DIR CORPUS SEED SCENE DECISION [SPAN=-40:1500]
set -e
SRC=$1; C=$2; S=$3; SC=$4; DEC=$5; SPAN=${6:--40:1500}; D=.integration/evidence/fpr1/an-$C/p/$SC
mkdir -p "$D"
for k in rom drive frozen setup snd; do [ -f "$D/$S-on.$k.json" ] || cp "$SRC/$SC/$S-on.$k.json" "$D/$S-on.$k.json"; done
rm -f "$D/$S-on.eng-cmd.json.cur"
nice -n 10 node --experimental-strip-types --no-warnings tools/integration/soundCensusRomReplay.ts replay --seed=$S --scene=$SC --setup=$D/$S-on.setup.json --romdrive=$D/$S-on.drive.json --cmdtrace=1 --out=$D/$S-on.eng-cmd.json >/dev/null
python3 tools/integration/hcr3mCmp.py $D $S --decision $DEC --span $SPAN > $D/$S-d$DEC.cmp.txt; wc -l $D/$S-d$DEC.cmp.txt
