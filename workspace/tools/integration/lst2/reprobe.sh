#!/usr/bin/env bash
# lst2: re-read an existing ROM probe capture on the CURRENT engine (no ROM run): re-replays the engine command trace, then writes the hcr3mCmp window.
# usage: reprobe.sh SRC_DIR SEED SCENE DECISION [SPAN=-40:1500]   SRC_DIR holds SEED-on.{rom,drive,frozen,setup,snd}.json; output in .integration/evidence/lst2/p/SCENE/ (cmp file SEED-dN.cmp.txt)
set -e
SRC=$1; S=$2; SC=$3; DEC=$4; SPAN=${5:--40:1500}; D=${LST2_DIR:-.integration/evidence/lst2}/p/$SC
mkdir -p "$D"
for k in rom drive frozen setup snd; do [ -f "$D/$S-on.$k.json" ] || cp "$SRC/$S-on.$k.json" "$D/$S-on.$k.json"; done
nice -n 10 node --experimental-strip-types --no-warnings tools/integration/soundCensusRomReplay.ts replay --seed=$S --scene=$SC --setup=$D/$S-on.setup.json --romdrive=$D/$S-on.drive.json --cmdtrace=1 --out=$D/$S-on.eng-cmd.json >/dev/null
python3 tools/integration/hcr3mCmp.py $D $S --decision $DEC --span $SPAN > $D/$S-d$DEC.cmp.txt; wc -l $D/$S-d$DEC.cmp.txt
