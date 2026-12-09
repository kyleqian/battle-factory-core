#!/usr/bin/env bash
# dig5: re-read an existing ROM probe capture on the CURRENT engine (engine replay only) and print the hcr3mCmp window to OUT/SEED-dN.txt.
# usage: rewin.sh SRC_DIR SEED SCENE DECISION OUT [SPAN=-40:1500]   SRC_DIR holds SEED-on.{rom,drive,frozen,setup,snd}.json
set -e
SRC=$1; S=$2; SC=$3; DEC=$4; OUT=$5; SPAN=${6:--40:1500}
D=$OUT/$SC-$S; mkdir -p "$D"
for k in rom drive frozen setup snd; do [ -f "$D/$S-on.$k.json" ] || cp "$SRC/$S-on.$k.json" "$D/$S-on.$k.json"; done
[ -f "$D/$S-on.eng-cmd.json" ] || nice -n 10 node --experimental-strip-types --no-warnings tools/integration/soundCensusRomReplay.ts replay --seed=$S --scene=$SC --setup=$D/$S-on.setup.json --romdrive=$D/$S-on.drive.json --cmdtrace=1 --out=$D/$S-on.eng-cmd.json >/dev/null
python3 tools/integration/hcr3mCmp.py $D $S --decision $DEC --span $SPAN > $D/d$DEC.txt
