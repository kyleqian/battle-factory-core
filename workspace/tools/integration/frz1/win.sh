#!/usr/bin/env bash
# frz1: engine-only re-run of a T2R window already ROM-probed by t2k25 (the ROM capture is copied from the main checkout's .integration/evidence/t2k25/an-t2r/p/SCENE);
#   usage: win.sh SEED SCENE DECISION [SPAN]   -> .integration/evidence/frz1/w/SCENE/SEED-dDEC.cmp.txt (printed)
cd "$(dirname "$0")/../../.." || exit 2
S=$1; SC=$2; DEC=$3; SPAN=${4:--40:1500}
SRC=/srv/pokebench/pokeemerald-factory-core/workspace/.integration/evidence/t2k25/an-t2r/p/$SC
D=.integration/evidence/frz1/w/$SC; mkdir -p "$D"
for k in drive snd frozen setup rom; do [ -f "$D/$S-on.$k.json" ] || cp "$SRC/$S-on.$k.json" "$D/$S-on.$k.json"; done
nice -n 10 node --experimental-strip-types --no-warnings tools/integration/soundCensusRomReplay.ts replay --seed=$S --scene=$SC --setup=$D/$S-on.setup.json --romdrive=$D/$S-on.drive.json --cmdtrace=1 --out=$D/$S-on.eng-cmd.json >/dev/null
python3 tools/integration/hcr3mCmp.py $D $S --decision $DEC --span $SPAN > $D/$S-d$DEC.cmp.txt
cat $D/$S-d$DEC.cmp.txt
